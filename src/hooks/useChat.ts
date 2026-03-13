import React, { useState, useEffect, useRef } from 'react';
import { Message } from '../types';

export function useChat(userId: string | undefined, ticketId: string | null) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const socketRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    if (!userId) return;

    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const socket = new WebSocket(`${protocol}//${window.location.host}?userId=${userId}`);
    socketRef.current = socket;

    socket.onopen = () => setIsConnected(true);
    socket.onclose = () => setIsConnected(false);
    socket.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === 'NEW_MESSAGE' || data.type === 'MESSAGE_SENT') {
        if (data.payload.ticket_id === ticketId) {
          setMessages(prev => [...prev, data.payload]);
        }
      }
    };

    return () => {
      socket.close();
    };
  }, [userId, ticketId]);

  useEffect(() => {
    if (ticketId) {
      fetch(`/api/messages/${ticketId}`)
        .then(res => res.json())
        .then(setMessages);
    }
  }, [ticketId]);

  const sendMessage = (receiverId: string, content: string) => {
    if (socketRef.current?.readyState === WebSocket.OPEN && userId && ticketId) {
      socketRef.current.send(JSON.stringify({
        type: 'CHAT_MESSAGE',
        payload: {
          sender_id: userId,
          receiver_id: receiverId,
          ticket_id: ticketId,
          content
        }
      }));
    }
  };

  return { messages, sendMessage, isConnected };
}
