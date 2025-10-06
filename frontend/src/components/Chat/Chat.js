import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import socketService from '../../services/socketService';
import { chatAPI, poolAPI } from '../../services/api';
import './Chat.css';

const Chat = () => {
  const { poolId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [pool, setPool] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  
  const messagesEndRef = useRef(null);

  useEffect(() => {
    loadPoolAndJoinChat();
    setupSocketListeners();

    return () => {
      // Cleanup: leave pool when component unmounts
      socketService.socket?.emit('leave_pool', poolId);
    };
  }, [poolId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const loadPoolAndJoinChat = async () => {
    try {
      // Load pool details
      const poolsResponse = await poolAPI.getMyPools();
      const foundPool = poolsResponse.data.find(p => p._id === poolId);
      
      if (!foundPool) {
        alert('Pool not found or access denied');
        navigate('/dashboard');
        return;
      }
      
      setPool(foundPool);
      
      // Load chat history
      const chatResponse = await chatAPI.getChatHistory(poolId);
      setMessages(chatResponse.data);
      
      // Join socket room
      socketService.joinPool(poolId);
      
    } catch (error) {
      console.error('Failed to load pool/chat:', error);
      alert('Failed to load chat');
    } finally {
      setLoading(false);
    }
  };

  const setupSocketListeners = () => {
    // Listen for new messages
    socketService.onNewMessage((message) => {
      setMessages(prev => [...prev, message]);
    });

    // Listen for chat history
    socketService.onChatHistory((history) => {
      setMessages(history);
    });

    // Listen for errors
    socketService.onError((error) => {
      alert(`Chat error: ${error}`);
    });
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    
    if (!newMessage.trim() || sending) return;
    
    setSending(true);
    
    try {
      socketService.sendMessage(poolId, newMessage.trim());
      setNewMessage('');
    } catch (error) {
      console.error('Failed to send message:', error);
      alert('Failed to send message');
    } finally {
      setSending(false);
    }
  };

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  if (loading) {
    return <div className="chat-loading">Loading chat...</div>;
  }

  if (!pool) {
    return (
      <div className="chat-error">
        <h2>Chat not available</h2>
        <button onClick={() => navigate('/dashboard')}>Back to Dashboard</button>
      </div>
    );
  }

  return (
    <div className="chat-container">
      <header className="chat-header">
        <div className="chat-info">
          <h2>Pool Chat</h2>
          <span className="chat-members">
            {pool.rideRequests.length} members
          </span>
        </div>
        <div className="chat-actions">
          <button 
            onClick={() => navigate(`/pools/${poolId}`)}
            className="view-pool-btn"
          >
            View Pool
          </button>
          <button 
            onClick={() => navigate('/dashboard')}
            className="back-btn"
          >
            Dashboard
          </button>
        </div>
      </header>

      <div className="chat-members-bar">
        <span>Members: </span>
        {pool.rideRequests.map((ride, index) => (
          <span key={ride._id} className="member-name">
            {ride.user.name}{index < pool.rideRequests.length - 1 ? ', ' : ''}
          </span>
        ))}
      </div>

      <div className="chat-messages">
        {messages.length === 0 ? (
          <div className="no-messages">
            <p>No messages yet. Start the conversation!</p>
          </div>
        ) : (
          messages.map((message) => (
            <div
              key={message._id || message.id}
              className={`message ${
                message.sender._id === user.id || message.sender.id === user.id
                  ? 'message-own'
                  : 'message-other'
              }`}
            >
              <div className="message-header">
                <span className="message-sender">
                  {message.sender.name}
                </span>
                <span className="message-time">
                  {formatTime(message.timestamp)}
                </span>
              </div>
              <div className="message-content">
                {message.message}
              </div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={sendMessage} className="chat-input-form">
        <div className="chat-input-container">
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Type your message..."
            className="chat-input"
            disabled={sending}
          />
          <button 
            type="submit" 
            disabled={!newMessage.trim() || sending}
            className="send-btn"
          >
            {sending ? '...' : '→'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default Chat;
