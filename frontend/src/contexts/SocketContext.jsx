import { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext(null);

export const useSocket = () => {
    const context = useContext(SocketContext);
    if (!context) {
        throw new Error('useSocket must be used within a SocketProvider');
    }
    return context;
};

export const SocketProvider = ({ children }) => {
    const [socket, setSocket] = useState(null);
    const [connected, setConnected] = useState(false);
    const [processingUpdates, setProcessingUpdates] = useState({});
    const { user, isAuthenticated } = useAuth();

    useEffect(() => {
        if (isAuthenticated && user) {
            const newSocket = io('http://localhost:5000', {
                transports: ['websocket', 'polling']
            });

            newSocket.on('connect', () => {
                console.log('Socket connected');
                setConnected(true);
                newSocket.emit('joinUserRoom', user.id);
            });

            newSocket.on('disconnect', () => {
                console.log('Socket disconnected');
                setConnected(false);
            });

            newSocket.on('processingProgress', (data) => {
                console.log('Processing update:', data);
                setProcessingUpdates(prev => ({
                    ...prev,
                    [data.videoId]: data
                }));
            });

            setSocket(newSocket);

            return () => {
                newSocket.close();
            };
        }
    }, [isAuthenticated, user]);

    const joinVideoRoom = (videoId) => {
        if (socket) {
            socket.emit('joinVideoRoom', videoId);
        }
    };

    const leaveVideoRoom = (videoId) => {
        if (socket) {
            socket.emit('leaveVideoRoom', videoId);
        }
    };

    const clearUpdate = (videoId) => {
        setProcessingUpdates(prev => {
            const newUpdates = { ...prev };
            delete newUpdates[videoId];
            return newUpdates;
        });
    };

    const value = {
        socket,
        connected,
        processingUpdates,
        joinVideoRoom,
        leaveVideoRoom,
        clearUpdate
    };

    return (
        <SocketContext.Provider value={value}>
            {children}
        </SocketContext.Provider>
    );
};

export default SocketContext;
