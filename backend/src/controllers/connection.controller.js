import { Connection } from '../models/Connection.js';
import { Conversation } from '../models/Conversation.js';
import { User } from '../models/User.js';
import { AppError, asyncHandler } from '../middleware/errorHandler.js';
import { sanitizePublicUser } from '../utils/sanitize.js';
import { calculateCompatibility } from '../utils/compatibility.js';

export function buildParticipantKey(idA, idB) {
  return [idA.toString(), idB.toString()].sort().join(':');
}

export const getConnections = asyncHandler(async (req, res) => {
  const userId = req.user._id.toString();
  const blockedSet = new Set((req.user.blockedUsers || []).map((b) => b.toString()));

  const connections = await Connection.find({
    $or: [{ requester: userId }, { recipient: userId }],
  })
    .populate('requester')
    .populate('recipient')
    .sort({ updatedAt: -1 });

  const accepted = [];
  const incoming = [];
  const outgoing = [];

  for (const conn of connections) {
    if (!conn.requester || !conn.recipient) continue;
    const isRequester = conn.requester._id.toString() === userId;
    const other = isRequester ? conn.recipient : conn.requester;
    if (blockedSet.has(other._id.toString()) || other.accountStatus !== 'active') continue;

    const item = {
      _id: conn._id,
      status: conn.status,
      introMessage: conn.introMessage,
      createdAt: conn.createdAt,
      respondedAt: conn.respondedAt,
      user: sanitizePublicUser(other),
      compatibility: calculateCompatibility(req.user, other),
    };

    if (conn.status === 'accepted') {
      accepted.push(item);
    } else if (conn.status === 'pending') {
      if (isRequester) outgoing.push(item);
      else incoming.push(item);
    }
  }

  res.json({
    success: true,
    accepted,
    incoming,
    outgoing,
  });
});

export const sendConnectionRequest = asyncHandler(async (req, res) => {
  const { recipientId, introMessage = '' } = req.body;
  const requesterId = req.user._id.toString();

  if (!recipientId) {
    throw new AppError('Recipient user ID is required.', 400);
  }
  if (recipientId === requesterId) {
    throw new AppError('You cannot send a connection request to yourself.', 400);
  }

  const recipient = await User.findById(recipientId).select('+blockedUsers');
  if (!recipient || recipient.accountStatus !== 'active') {
    throw new AppError('Recipient flatmate profile not found.', 404);
  }

  const isBlocked =
    (req.user.blockedUsers || []).some((b) => b.toString() === recipientId) ||
    (recipient.blockedUsers || []).some((b) => b.toString() === requesterId);

  if (isBlocked) {
    throw new AppError('Cannot connect with this user.', 403);
  }

  const existing = await Connection.findOne({
    $or: [
      { requester: requesterId, recipient: recipientId },
      { requester: recipientId, recipient: requesterId },
    ],
  });

  if (existing) {
    if (existing.status === 'accepted') {
      throw new AppError('You are already connected with this flatmate.', 409);
    }
    if (existing.status === 'pending') {
      if (existing.requester.toString() === recipientId) {
        // Mutual interest! Auto-accept
        existing.status = 'accepted';
        existing.respondedAt = new Date();
        await existing.save();

        const participantKey = buildParticipantKey(requesterId, recipientId);
        const conv = await Conversation.findOneAndUpdate(
          { participantKey },
          {
            $setOnInsert: {
              participants: [requesterId, recipientId],
              participantKey,
            },
          },
          { upsert: true, new: true }
        );

        const io = req.app.get('io');
        if (io) {
          io.to(`user:${recipientId}`).emit('connection:accepted', {
            connectionId: existing._id,
            byUser: sanitizePublicUser(req.user),
            conversationId: conv._id,
          });
          io.to(`user:${requesterId}`).emit('connection:updated', {
            connectionId: existing._id,
            status: 'accepted',
            conversationId: conv._id,
          });
        }

        return res.json({
          success: true,
          message: 'Mutual interest! You are now connected.',
          connection: existing,
          connectionStatus: 'accepted',
          conversationId: conv._id,
        });
      }
      throw new AppError('Connection request already sent.', 409);
    }
    // If previously rejected, allow re-sending by updating
    existing.requester = req.user._id;
    existing.recipient = recipient._id;
    existing.status = 'pending';
    existing.introMessage = introMessage.trim().slice(0, 400);
    existing.respondedAt = undefined;
    await existing.save();

    const io = req.app.get('io');
    if (io) {
      io.to(`user:${recipientId}`).emit('connection:received', {
        connectionId: existing._id,
        requester: sanitizePublicUser(req.user),
        introMessage: existing.introMessage,
      });
    }

    return res.status(201).json({
      success: true,
      message: 'Connection request sent.',
      connection: existing,
      connectionStatus: 'pending_sent',
    });
  }

  const connection = await Connection.create({
    requester: req.user._id,
    recipient: recipient._id,
    introMessage: introMessage.trim().slice(0, 400),
    status: 'pending',
  });

  const io = req.app.get('io');
  if (io) {
    io.to(`user:${recipientId}`).emit('connection:received', {
      connectionId: connection._id,
      requester: sanitizePublicUser(req.user),
      introMessage: connection.introMessage,
    });
  }

  res.status(201).json({
    success: true,
    message: 'Connection request sent.',
    connection,
    connectionStatus: 'pending_sent',
  });
});

export const respondToRequest = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { action } = req.body; // 'accept' | 'reject'

  if (!['accept', 'reject'].includes(action)) {
    throw new AppError('Action must be either "accept" or "reject".', 400);
  }

  const connection = await Connection.findById(id);
  if (!connection) {
    throw new AppError('Connection request not found.', 404);
  }

  if (connection.recipient.toString() !== req.user._id.toString()) {
    throw new AppError('Only the recipient can respond to this request.', 403);
  }

  if (connection.status !== 'pending') {
    throw new AppError(`Connection request has already been ${connection.status}.`, 400);
  }

  connection.status = action === 'accept' ? 'accepted' : 'rejected';
  connection.respondedAt = new Date();
  await connection.save();

  let conversation = null;
  if (action === 'accept') {
    const participantKey = buildParticipantKey(connection.requester, connection.recipient);
    conversation = await Conversation.findOneAndUpdate(
      { participantKey },
      {
        $setOnInsert: {
          participants: [connection.requester, connection.recipient],
          participantKey,
        },
      },
      { upsert: true, new: true }
    );
  }

  const io = req.app.get('io');
  if (io) {
    if (action === 'accept') {
      io.to(`user:${connection.requester.toString()}`).emit('connection:accepted', {
        connectionId: connection._id,
        byUser: sanitizePublicUser(req.user),
        conversationId: conversation?._id || null,
      });
    }
    io.to(`user:${connection.requester.toString()}`).emit('connection:updated', {
      connectionId: connection._id,
      status: connection.status,
      conversationId: conversation?._id || null,
    });
    io.to(`user:${connection.recipient.toString()}`).emit('connection:updated', {
      connectionId: connection._id,
      status: connection.status,
      conversationId: conversation?._id || null,
    });
  }

  res.json({
    success: true,
    message: action === 'accept' ? 'Connection accepted! You can now chat.' : 'Request declined.',
    connection,
    conversationId: conversation?._id || null,
  });
});

export const removeConnection = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const userId = req.user._id.toString();

  const connection = await Connection.findById(id);
  if (!connection) {
    throw new AppError('Connection not found.', 404);
  }

  const isParticipant =
    connection.requester.toString() === userId || connection.recipient.toString() === userId;

  if (!isParticipant) {
    throw new AppError('You are not authorized to remove this connection.', 403);
  }

  const reqUserId = connection.requester.toString();
  const recUserId = connection.recipient.toString();
  await connection.deleteOne();

  const io = req.app.get('io');
  if (io) {
    io.to(`user:${reqUserId}`).emit('connection:updated', { connectionId: id, status: 'removed' });
    io.to(`user:${recUserId}`).emit('connection:updated', { connectionId: id, status: 'removed' });
  }

  res.json({
    success: true,
    message: 'Connection removed.',
  });
});
