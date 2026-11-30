import { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

const SocketContext = createContext({ socket: null, onlineUsers: [] });

export function SocketProvider({ children }) {
  const { user, refreshMe } = useAuth();
  const toast = useToast();
  const [socket, setSocket] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState([]);

  useEffect(() => {
    const token = localStorage.getItem('flatmate_token');
    if (!user || !token) {
      setSocket((prev) => {
        if (prev) prev.disconnect();
        return null;
      });
      setOnlineUsers([]);
      return;
    }

    const socketUrl =
      import.meta.env.VITE_SOCKET_URL ||
      (import.meta.env.VITE_API_URL && import.meta.env.VITE_API_URL.startsWith('http')
        ? import.meta.env.VITE_API_URL.replace(/\/api\/?$/, '')
        : window.location.origin);
    const s = io(socketUrl, {
      auth: { token },
      transports: ['websocket', 'polling'],
    });

    s.on('presence:online', (ids) => {
      setOnlineUsers(Array.isArray(ids) ? ids : []);
    });

    s.on('connection:received', (payload) => {
      refreshMe();
      const senderName = payload?.requester?.fullName || 'Someone';
      toast.info(`${senderName} sent you a connection request!`);
    });

    s.on('connection:accepted', (payload) => {
      refreshMe();
      const accepterName = payload?.byUser?.fullName || 'Your flatmate match';
      toast.success(`${accepterName} accepted your connection! You can now chat.`);
    });

    s.on('connection:updated', () => {
      refreshMe();
    });

    s.on('conversation:updated', () => {
      refreshMe();
    });

    s.on('notification:new', (notif) => {
      if (notif?.title) toast.info(notif.title);
      window.dispatchEvent(new CustomEvent('flatmate:notification', { detail: notif }));
    });

    setSocket(s);

    return () => {
      s.disconnect();
    };
  }, [user?._id, refreshMe, toast]);

  return (
    <SocketContext.Provider value={{ socket, onlineUsers }}>
      {children}
    </SocketContext.Provider>
  );
}

export const useSocket = () => useContext(SocketContext);
