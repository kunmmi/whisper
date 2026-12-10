# Frontend Integration Guide for Chat App

This guide provides quick reference and example code for integrating a frontend with the Chat App backend.

## Quick Setup

### 1. Environment Variables

Set these in your frontend environment:

```env
VITE_API_URL=https://your-backend-url.railway.app/api
VITE_SOCKET_URL=https://your-backend-url.railway.app
```

Or for development:
```env
VITE_API_URL=http://localhost:3000/api
VITE_SOCKET_URL=http://localhost:3000
```

### 2. Authentication Flow

```javascript
// 1. Register or Login
const response = await fetch(`${API_URL}/auth/login`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'user@example.com', // or username
    password: 'password123'
  })
});

const { token, user } = await response.json();

// 2. Store token
localStorage.setItem('token', token);
localStorage.setItem('user', JSON.stringify(user));

// 3. Use token in all subsequent requests
const token = localStorage.getItem('token');
```

### 3. Socket.IO Connection

```javascript
import { io } from 'socket.io-client';

const socket = io(VITE_SOCKET_URL, {
  auth: {
    token: localStorage.getItem('token')
  }
});

socket.on('connect', () => {
  console.log('Connected to server');
});

socket.on('disconnect', () => {
  console.log('Disconnected from server');
  // Implement reconnection logic
});
```

---

## Example: Complete Chat Implementation

### API Service (api.js)

```javascript
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';
const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:3000';

// Get auth token
const getToken = () => localStorage.getItem('token');

// API request helper
const apiRequest = async (endpoint, options = {}) => {
  const token = getToken();
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
      ...options.headers
    }
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Request failed');
  }

  return response.json();
};

// Auth API
export const authAPI = {
  register: (email, username, password) =>
    apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, username, password })
    }),

  login: (emailOrUsername, password) =>
    apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        [emailOrUsername.includes('@') ? 'email' : 'username']: emailOrUsername,
        password
      })
    }),

  getMe: () => apiRequest('/auth/me')
};

// Users API
export const usersAPI = {
  search: (username) =>
    apiRequest(`/users/search?username=${encodeURIComponent(username)}`),

  getOnlineStatus: (userId) =>
    apiRequest(`/users/online-status/${userId}`)
};

// Chats API
export const chatsAPI = {
  getAll: () => apiRequest('/chats'),

  createPrivate: (username) =>
    apiRequest('/chats/private', {
      method: 'POST',
      body: JSON.stringify({ username })
    }),

  createGroup: (name, usernames) =>
    apiRequest('/chats/group', {
      method: 'POST',
      body: JSON.stringify({ name, usernames })
    }),

  deleteChat: (chatId) =>
    apiRequest(`/chats/${chatId}`, { method: 'DELETE' })
};

// Messages API
export const messagesAPI = {
  getMessages: (chatId, limit = 50, offset = 0) =>
    apiRequest(`/messages/${chatId}?limit=${limit}&offset=${offset}`),

  sendMessage: (chatId, content, replyToMessageId = null, mediaUrl = null, mediaType = null) =>
    apiRequest(`/messages/${chatId}`, {
      method: 'POST',
      body: JSON.stringify({
        content,
        reply_to_message_id: replyToMessageId,
        media_url: mediaUrl,
        media_type: mediaType
      })
    }),

  markAsRead: (chatId) =>
    apiRequest(`/messages/${chatId}/read`, { method: 'POST' })
};

// Upload API
const getServerBaseURL = () => {
  const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';
  return apiUrl.replace('/api', '');
};

export const uploadAPI = {
  uploadImage: async (file) => {
    const formData = new FormData();
    formData.append('image', file);

    const token = getToken();
    const response = await fetch(`${API_URL}/upload/image`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
      },
      body: formData
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Upload failed');
    }

    const data = await response.json();
    return {
      ...data,
      fullUrl: `${getServerBaseURL()}${data.url}`
    };
  },

  uploadVideo: async (file) => {
    const formData = new FormData();
    formData.append('video', file);

    const token = getToken();
    const response = await fetch(`${API_URL}/upload/video`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
      },
      body: formData
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Upload failed');
    }

    const data = await response.json();
    return {
      ...data,
      fullUrl: `${getServerBaseURL()}${data.url}`
    };
  },

  uploadAudio: async (file) => {
    const formData = new FormData();
    formData.append('audio', file);

    const token = getToken();
    const response = await fetch(`${API_URL}/upload/audio`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
      },
      body: formData
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Upload failed');
    }

    const data = await response.json();
    return {
      ...data,
      fullUrl: `${getServerBaseURL()}${data.url}`
    };
  }
};
```

### Socket Service (socket.js)

```javascript
import { io } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:3000';

let socket = null;

export const socketService = {
  connect: (token) => {
    if (socket?.connected) {
      return socket;
    }

    socket = io(SOCKET_URL, {
      auth: { token },
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5
    });

    socket.on('connect', () => {
      console.log('Socket connected');
    });

    socket.on('disconnect', () => {
      console.log('Socket disconnected');
    });

    socket.on('error', (error) => {
      console.error('Socket error:', error);
    });

    return socket;
  },

  disconnect: () => {
    if (socket) {
      socket.disconnect();
      socket = null;
    }
  },

  joinChat: (chatId) => {
    if (socket) {
      socket.emit('join_chat', { chatId });
    }
  },

  sendMessage: (chatId, content, replyToMessageId = null, mediaUrl = null, mediaType = null) => {
    if (socket) {
      socket.emit('send_message', {
        chatId,
        content,
        reply_to_message_id: replyToMessageId,
        media_url: mediaUrl,
        media_type: mediaType
      });
    }
  },

  startTyping: (chatId) => {
    if (socket) {
      socket.emit('typing_start', { chatId });
    }
  },

  stopTyping: (chatId) => {
    if (socket) {
      socket.emit('typing_stop', { chatId });
    }
  },

  onMessage: (callback) => {
    if (socket) {
      socket.on('receive_message', callback);
    }
  },

  onUserTyping: (callback) => {
    if (socket) {
      socket.on('user_typing', callback);
    }
  },

  onUserStoppedTyping: (callback) => {
    if (socket) {
      socket.on('user_stopped_typing', callback);
    }
  },

  onUserOnline: (callback) => {
    if (socket) {
      socket.on('user_online', callback);
    }
  },

  onUserOffline: (callback) => {
    if (socket) {
      socket.on('user_offline', callback);
    }
  },

  off: (event, callback) => {
    if (socket) {
      socket.off(event, callback);
    }
  }
};
```

### React Hook Example (useChat.js)

```javascript
import { useState, useEffect, useCallback } from 'react';
import { socketService } from './socket';
import { messagesAPI, chatsAPI } from './api';

export const useChat = (chatId) => {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [typingUsers, setTypingUsers] = useState([]);

  // Load initial messages
  useEffect(() => {
    if (!chatId) return;

    const loadMessages = async () => {
      try {
        setLoading(true);
        const data = await messagesAPI.getMessages(chatId);
        setMessages(data.messages);
        
        // Join chat room
        socketService.joinChat(chatId);
        
        // Mark as read
        await messagesAPI.markAsRead(chatId);
      } catch (error) {
        console.error('Failed to load messages:', error);
      } finally {
        setLoading(false);
      }
    };

    loadMessages();
  }, [chatId]);

  // Listen for new messages
  useEffect(() => {
    const handleMessage = (message) => {
      if (message.chatId === parseInt(chatId)) {
        setMessages((prev) => [...prev, message]);
        // Mark as read if it's the current chat
        messagesAPI.markAsRead(chatId);
      }
    };

    socketService.onMessage(handleMessage);

    return () => {
      socketService.off('receive_message', handleMessage);
    };
  }, [chatId]);

  // Listen for typing indicators
  useEffect(() => {
    const handleTyping = (data) => {
      if (data.chatId === parseInt(chatId)) {
        setTypingUsers((prev) => {
          if (!prev.find(u => u.id === data.user.id)) {
            return [...prev, data.user];
          }
          return prev;
        });
      }
    };

    const handleStoppedTyping = (data) => {
      if (data.chatId === parseInt(chatId)) {
        setTypingUsers((prev) => prev.filter(u => u.id !== data.user.id));
      }
    };

    socketService.onUserTyping(handleTyping);
    socketService.onUserStoppedTyping(handleStoppedTyping);

    return () => {
      socketService.off('user_typing', handleTyping);
      socketService.off('user_stopped_typing', handleStoppedTyping);
    };
  }, [chatId]);

  const sendMessage = useCallback((content, replyToMessageId = null, mediaUrl = null, mediaType = null) => {
    socketService.sendMessage(chatId, content, replyToMessageId, mediaUrl, mediaType);
  }, [chatId]);

  const sendTyping = useCallback(() => {
    socketService.startTyping(chatId);
  }, [chatId]);

  const stopTyping = useCallback(() => {
    socketService.stopTyping(chatId);
  }, [chatId]);

  return {
    messages,
    loading,
    typingUsers,
    sendMessage,
    sendTyping,
    stopTyping
  };
};
```

### React Component Example (ChatWindow.jsx)

```javascript
import { useState, useEffect, useRef } from 'react';
import { useChat } from './useChat';
import { uploadAPI } from './api';

export const ChatWindow = ({ chatId }) => {
  const { messages, loading, typingUsers, sendMessage, sendTyping, stopTyping } = useChat(chatId);
  const [input, setInput] = useState('');
  const [replyingTo, setReplyingTo] = useState(null);
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleInputChange = (e) => {
    setInput(e.target.value);
    
    // Send typing indicator
    sendTyping();
    
    // Clear existing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
    
    // Stop typing after 3 seconds of inactivity
    typingTimeoutRef.current = setTimeout(() => {
      stopTyping();
    }, 3000);
  };

  const handleSend = async () => {
    if (!input.trim() && !replyingTo) return;

    sendMessage(input, replyingTo?.id, null, null);
    setInput('');
    setReplyingTo(null);
    stopTyping();
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      let uploadResult;
      if (file.type.startsWith('image/')) {
        uploadResult = await uploadAPI.uploadImage(file);
        sendMessage('', null, uploadResult.url, 'image');
      } else if (file.type.startsWith('video/')) {
        uploadResult = await uploadAPI.uploadVideo(file);
        sendMessage('', null, uploadResult.url, 'video');
      }
    } catch (error) {
      console.error('Upload failed:', error);
      alert('Failed to upload file');
    }
  };

  const handleVoiceMessage = async (audioBlob) => {
    try {
      const file = new File([audioBlob], 'voice.webm', { type: 'audio/webm' });
      const uploadResult = await uploadAPI.uploadAudio(file);
      sendMessage('', null, uploadResult.url, 'audio');
    } catch (error) {
      console.error('Voice upload failed:', error);
      alert('Failed to upload voice message');
    }
  };

  if (loading) {
    return <div>Loading messages...</div>;
  }

  return (
    <div className="chat-window">
      <div className="messages">
        {messages.map((message) => (
          <div key={message.id} className={`message ${message.sender.id === currentUserId ? 'sent' : 'received'}`}>
            {message.reply_to && (
              <div className="reply-preview">
                Replying to: {message.reply_to.content}
              </div>
            )}
            {message.media && (
              <div className="media">
                {message.media.type === 'image' && (
                  <img src={getServerBaseURL() + message.media.url} alt="Shared image" />
                )}
                {message.media.type === 'video' && (
                  <video src={getServerBaseURL() + message.media.url} controls />
                )}
                {message.media.type === 'audio' && (
                  <audio src={getServerBaseURL() + message.media.url} controls />
                )}
              </div>
            )}
            <div className="content">{message.content}</div>
            <div className="timestamp">{new Date(message.timestamp).toLocaleTimeString()}</div>
            <button onClick={() => setReplyingTo(message)}>Reply</button>
          </div>
        ))}
        {typingUsers.length > 0 && (
          <div className="typing-indicator">
            {typingUsers.map(u => u.username).join(', ')} typing...
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="input-area">
        {replyingTo && (
          <div className="reply-bar">
            Replying to: {replyingTo.content}
            <button onClick={() => setReplyingTo(null)}>Cancel</button>
          </div>
        )}
        <input
          type="text"
          value={input}
          onChange={handleInputChange}
          onKeyPress={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Type a message..."
        />
        <input
          type="file"
          accept="image/*,video/*"
          onChange={handleFileUpload}
          style={{ display: 'none' }}
          id="file-input"
        />
        <label htmlFor="file-input">📎</label>
        <button onClick={handleSend}>Send</button>
      </div>
    </div>
  );
};
```

---

## Key Implementation Tips

1. **Token Management:** Store JWT token securely and include it in all API requests and socket connections.

2. **Socket Lifecycle:** Connect socket after login, disconnect on logout. Implement reconnection logic.

3. **Real-time Updates:** Use WebSocket for sending/receiving messages. Use REST API for initial data loading.

4. **Media URLs:** Always prepend base URL to media paths returned from the server.

5. **Typing Indicators:** Debounce typing events (send `typing_start`, then `typing_stop` after 3 seconds of inactivity).

6. **Message Ordering:** Messages from API are oldest first. Reverse for display if needed, or prepend new messages.

7. **Error Handling:** Implement proper error handling for all API calls and show user-friendly messages.

8. **Pagination:** Implement infinite scroll for messages using `limit` and `offset` parameters.

9. **File Uploads:** Upload files first, then send message with the returned URL.

10. **Voice Messages:** Use MediaRecorder API to record audio, upload as blob, then send message.

---

## Testing Checklist

- [ ] User registration and login
- [ ] Token storage and retrieval
- [ ] Socket connection with authentication
- [ ] Loading chat list
- [ ] Creating private chat
- [ ] Creating group chat
- [ ] Sending text messages (REST and WebSocket)
- [ ] Receiving messages in real-time
- [ ] Typing indicators
- [ ] Image upload and display
- [ ] Video upload and display
- [ ] Audio/voice message upload and playback
- [ ] Reply to messages
- [ ] Online/offline status
- [ ] Error handling
- [ ] Reconnection on disconnect

