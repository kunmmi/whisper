# API Endpoints Quick Reference

## Base URL
```
Production: https://your-backend-url.railway.app
Development: http://localhost:3000
```

## Authentication Header
```
Authorization: Bearer <token>
```

---

## Endpoints

### Authentication
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | No | Register new user |
| POST | `/api/auth/login` | No | Login user |
| GET | `/api/auth/me` | Yes | Get current user |

### Users
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/users/search?username=` | Yes | Search users |
| GET | `/api/users/online-status/:userId` | Yes | Get user online status |
| GET | `/api/users/online-status?userIds=` | Yes | Get multiple online statuses |
| PUT | `/api/users/profile-picture` | Yes | Update profile picture |

### Chats
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/chats` | Yes | Get all chats |
| POST | `/api/chats/private` | Yes | Create private chat |
| POST | `/api/chats/group` | Yes | Create group chat |
| POST | `/api/chats/:chatId/add-user` | Yes | Add user to group |
| POST | `/api/chats/:chatId/remove-user` | Yes | Remove user from group |
| POST | `/api/chats/:chatId/leave` | Yes | Leave group |
| PUT | `/api/chats/:chatId/rename` | Yes | Rename group |
| DELETE | `/api/chats/:chatId` | Yes | Delete/leave chat |

### Messages
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/messages/:chatId?limit=&offset=` | Yes | Get messages |
| POST | `/api/messages/:chatId` | Yes | Send message |
| POST | `/api/messages/:chatId/read` | Yes | Mark as read |

### Uploads
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/upload/image` | Yes | Upload image (max 5MB) |
| POST | `/api/upload/video` | Yes | Upload video (max 50MB) |
| POST | `/api/upload/audio` | Yes | Upload audio (max 10MB) |

---

## WebSocket Events

### Client → Server
- `join_chat` - Join a chat room
- `send_message` - Send a message
- `typing_start` - User started typing
- `typing_stop` - User stopped typing

### Server → Client
- `receive_message` - New message received
- `user_typing` - User is typing
- `user_stopped_typing` - User stopped typing
- `user_online` - User came online
- `user_offline` - User went offline
- `joined_chat` - Successfully joined chat
- `error` - Error occurred

---

## Request/Response Examples

### Register
```json
POST /api/auth/register
{
  "email": "user@example.com",
  "username": "johndoe",
  "password": "password123"
}

Response: { token, user }
```

### Login
```json
POST /api/auth/login
{
  "email": "user@example.com",  // or "username"
  "password": "password123"
}

Response: { token, user }
```

### Get Chats
```json
GET /api/chats
Headers: Authorization: Bearer <token>

Response: { chats: [...], count: 2 }
```

### Send Message (REST)
```json
POST /api/messages/:chatId
Headers: Authorization: Bearer <token>
{
  "content": "Hello!",
  "reply_to_message_id": null,  // optional
  "media_url": null,  // optional
  "media_type": null  // optional: 'image', 'video', 'audio', 'file'
}

Response: { message: {...} }
```

### Send Message (WebSocket)
```javascript
socket.emit('send_message', {
  chatId: 1,
  content: "Hello!",
  reply_to_message_id: null,
  media_url: null,
  media_type: null
});
```

### Upload Image
```javascript
POST /api/upload/image
Headers: Authorization: Bearer <token>
Content-Type: multipart/form-data
Body: FormData with 'image' field

Response: { url: "/uploads/image-123.jpg", filename: "..." }
```

---

## Media Types
- `image` - Images (jpeg, jpg, png, gif, webp)
- `video` - Videos (mp4, webm, mov, avi, mkv, etc.)
- `audio` - Audio files (mp3, wav, ogg, m4a, aac, webm, opus)
- `file` - Other files

---

## File Size Limits
- Images: 5MB
- Videos: 50MB
- Audio: 10MB

---

## Socket.IO Connection
```javascript
import { io } from 'socket.io-client';

const socket = io('https://your-backend-url.railway.app', {
  auth: {
    token: 'your-jwt-token'
  }
});
```

---

## Media URL Construction
Server returns relative URLs like `/uploads/image-123.jpg`

Full URL = Base URL + Relative URL
- Dev: `http://localhost:3000/uploads/image-123.jpg`
- Prod: `https://your-backend-url.railway.app/uploads/image-123.jpg`

