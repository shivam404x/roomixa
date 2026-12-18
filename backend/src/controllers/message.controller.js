import { Conversation } from '../models/Conversation.js';
import { Message } from '../models/Message.js';
import { Connection } from '../models/Connection.js';
import { Property } from '../models/Property.js';
import { User } from '../models/User.js';
import { AppError, asyncHandler } from '../middleware/errorHandler.js';
import { sanitizePublicUser } from '../utils/sanitize.js';
import { buildParticipantKey } from './connection.controller.js';

export const getConversations = asyncHandler(async (req, res) => {
  const userId = req.user._id.toString();
  const blockedSet = new Set((req.user.blockedUsers || []).map((b) => b.toString()));

  const conversations = await Conversation.find({ participants: req.user._id })
    .populate('participants')
    .populate('relatedProperty', 'title city locality monthlyRent images propertyType')
    .sort({ updatedAt: -1 });

  const formatted = conversations
    .map((conv) => {
      const other = conv.participants.find((p) => p._id.toString() !== userId);
      if (!other || blockedSet.has(other._id.toString())) return null;
      return {
        _id: conv._id,
        otherUser: sanitizePublicUser(other),
        relatedProperty: conv.relatedProperty || null,
        lastMessage: conv.lastMessage || null,
        unreadCount: conv.unreadCounts?.get(userId) || 0,
        updatedAt: conv.updatedAt,
      };
    })
    .filter(Boolean);

  res.json({
    success: true,
    conversations: formatted,
  });
});

export const startOrGetConversation = asyncHandler(async (req, res) => {
  const { participantId, propertyId } = req.body;
  const userId = req.user._id.toString();

  if (!participantId) {
    throw new AppError('Participant ID is required.', 400);
  }
  if (participantId === userId) {
    throw new AppError('Cannot start a conversation with yourself.', 400);
  }

  const otherUser = await User.findById(participantId).select('+blockedUsers');
  if (!otherUser || otherUser.accountStatus !== 'active') {
    throw new AppError('User not found.', 404);
  }

  const isBlocked =
    (req.user.blockedUsers || []).some((b) => b.toString() === participantId) ||
    (otherUser.blockedUsers || []).some((b) => b.toString() === userId);
  if (isBlocked) {
    throw new AppError('Messaging is unavailable for this user.', 403);
  }

  const connection = await Connection.findOne({
    $or: [
      { requester: userId, recipient: participantId, status: 'accepted' },
      { requester: participantId, recipient: userId, status: 'accepted' },
    ],
  });

  let relatedProperty = null;
  if (propertyId) {
    relatedProperty = await Property.findOne({
      _id: propertyId,
      owner: participantId,
      status: 'available',
    });
  }

  const canChatForPublicNeed = Boolean(otherUser.onboardingCompleted);

  if (!connection && !relatedProperty && !canChatForPublicNeed) {
    throw new AppError(
      'You can message connected flatmates, active roommate posts, or inquire directly with a property owner.',
      403
    );
  }

  const participantKey = buildParticipantKey(userId, participantId);
  let conversation = await Conversation.findOne({ participantKey })
    .populate('participants')
    .populate('relatedProperty', 'title city locality monthlyRent images propertyType');

  if (!conversation) {
    conversation = await Conversation.create({
      participants: [req.user._id, otherUser._id],
      participantKey,
      relatedProperty: relatedProperty?._id || null,
    });
    conversation = await Conversation.findById(conversation._id)
      .populate('participants')
      .populate('relatedProperty', 'title city locality monthlyRent images propertyType');
  } else if (relatedProperty && !conversation.relatedProperty) {
    conversation.relatedProperty = relatedProperty._id;
    await conversation.save();
    conversation = await Conversation.findById(conversation._id)
      .populate('participants')
      .populate('relatedProperty', 'title city locality monthlyRent images propertyType');
  }

  res.json({
    success: true,
    conversation: {
      _id: conversation._id,
      otherUser: sanitizePublicUser(otherUser),
      relatedProperty: conversation.relatedProperty || null,
      lastMessage: conversation.lastMessage || null,
      unreadCount: conversation.unreadCounts?.get(userId) || 0,
      updatedAt: conversation.updatedAt,
    },
  });
});

export const getMessages = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const userId = req.user._id.toString();

  const conversation = await Conversation.findById(id);
  if (!conversation) {
    throw new AppError('Conversation not found.', 404);
  }

  const isMember = conversation.participants.some((p) => p.toString() === userId);
  if (!isMember) {
    throw new AppError('Access denied to this conversation.', 403);
  }

  const messages = await Message.find({ conversation: id })
    .populate('sharedProperty', 'title city locality monthlyRent propertyType images availableRooms')
    .sort({ createdAt: 1 })
    .limit(200);

  // Reset unread count & mark read
  if ((conversation.unreadCounts?.get(userId) || 0) > 0) {
    conversation.unreadCounts.set(userId, 0);
    await conversation.save();
  }

  await Message.updateMany(
    { conversation: id, sender: { $ne: req.user._id }, readBy: { $ne: req.user._id } },
    { $addToSet: { readBy: req.user._id } }
  );

  res.json({
    success: true,
    messages,
  });
});

export const sendMessage = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { text = '', type = 'text', sharedPropertyId = null } = req.body;
  const userId = req.user._id.toString();

  const conversation = await Conversation.findById(id);
  if (!conversation) {
    throw new AppError('Conversation not found.', 404);
  }

  const isMember = conversation.participants.some((p) => p.toString() === userId);
  if (!isMember) {
    throw new AppError('Access denied to this conversation.', 403);
  }

  const otherId = conversation.participants.find((p) => p.toString() !== userId)?.toString();
  const otherUser = await User.findById(otherId).select('+blockedUsers');
  if (
    !otherUser ||
    otherUser.accountStatus !== 'active' ||
    (req.user.blockedUsers || []).some((b) => b.toString() === otherId) ||
    (otherUser.blockedUsers || []).some((b) => b.toString() === userId)
  ) {
    throw new AppError('Cannot send message because one user has blocked the other.', 403);
  }

  let sharedProperty = null;
  if (type === 'property_share' && sharedPropertyId) {
    sharedProperty = await Property.findById(sharedPropertyId);
    if (!sharedProperty || sharedProperty.status === 'removed') {
      throw new AppError('Shared property listing not found.', 404);
    }
  } else if (!text.trim()) {
    throw new AppError('Message text cannot be empty.', 400);
  }

  const message = await Message.create({
    conversation: conversation._id,
    sender: req.user._id,
    type: sharedProperty ? 'property_share' : 'text',
    text: text.trim() || (sharedProperty ? `Shared a property: ${sharedProperty.title}` : ''),
    sharedProperty: sharedProperty?._id || null,
    readBy: [req.user._id],
  });

  const populatedMessage = await Message.findById(message._id).populate(
    'sharedProperty',
    'title city locality monthlyRent propertyType images availableRooms'
  );

  conversation.lastMessage = {
    text: populatedMessage.text,
    sender: req.user._id,
    type: populatedMessage.type,
    createdAt: populatedMessage.createdAt,
  };
  const currentOtherUnread = conversation.unreadCounts?.get(otherId) || 0;
  conversation.unreadCounts.set(otherId, currentOtherUnread + 1);
  await conversation.save();

  const io = req.app.get('io');
  if (io) {
    io.to(`conversation:${id}`).emit('message:new', {
      conversationId: id,
      message: populatedMessage,
    });
    io.to(`user:${otherId}`).emit('conversation:updated', {
      conversationId: id,
      lastMessage: conversation.lastMessage,
    });
  }

  res.status(201).json({
    success: true,
    message: populatedMessage,
  });
});
