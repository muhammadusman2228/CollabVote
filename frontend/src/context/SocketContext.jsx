import React, { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';

// 1. Create the Context
const SocketContext = createContext(null);

// 2. Define the Provider Component
export function SocketProvider({ children }) {
  const [socket, setSocket] = useState(null);
  const [voterId, setVoterId] = useState('');
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    // A. Generate or retrieve a persistent Voter ID from localStorage
    let storedVoterId = localStorage.getItem('voterId');
    if (!storedVoterId) {
      storedVoterId = crypto.randomUUID(); // Uses native browser UUID generator
      localStorage.setItem('voterId', storedVoterId);
    }
    setVoterId(storedVoterId);


    // B. Establish WebSocket Connection to the Backend
    const socketInstance = io('http://localhost:3000');

    socketInstance.on('connect', () => {
      setConnected(true);
      console.log('Connected to WebSocket Server:', socketInstance.id);
    });

    socketInstance.on('disconnect', () => {
      setConnected(false);
      console.log('Disconnected from WebSocket Server');
    });

    setSocket(socketInstance);


    return () => {
      socketInstance.disconnect();
    };
  }, []);

  return (
    <SocketContext.Provider value={{ socket, voterId, connected }}>
      {children}
    </SocketContext.Provider>
  );
}


export function useSocket() {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
}