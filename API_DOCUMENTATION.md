# Chat App Backend API Documentation

This document provides complete API documentation for connecting a frontend to the Chat App backend.

## Base URL

```
Production: https://your-backend-url.railway.app
Development: http://localhost:3000
```

## Authentication

All protected endpoints require a JWT token in the Authorization header:

```
Authorization: Bearer <token>
```

The token is obtained from login or registration endpoints.

---

## API Endpoints

### Authentication

#### Register User
**POST** `/api/auth/register`

**Request Body:**
```json
{
  "email": "user@example.com",
  "username": "johndoe",
  "password": "password123"
}
```

**Response (201):**
```json
{
  "message": "User registered successfully",
  "user": {
    "id": 1,
    "username": "johndoe",
    "email": "user@example.com",
    "profile_picture_url": null,
    "created_at": "2024-01-01T00:00:00.000Z"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Error Responses:**
- `400` - Email or username already exists
- `400` - Validation error (missing fields)

---

#### Login User
**POST** `/api/auth/login`

**Request Body:**
```json
{
  "email": "user@example.com",  // OR "username": "johndoe"
  "password": "password123"
}
```

**Response (200):**
```json
{
  "message": "Login successful",
  "user": {
    "id": 1,
    "username": "johndoe",
    "email": "user@example.com",
    "profile_picture_url": null,
    "created_at": "2024-01-01T00:00:00.000Z"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Error Responses:**
- `401` - Invalid email/username or password

---

#### Get Current User
**GET** `/api/auth/me`

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "user": {
    "id": 1,
    "username": "johndoe",
    "email": "user@example.com",
    "profile_picture_url": null,
    "created_at": "2024-01-01T00:00:00.000Z"
  }
}
```

---

### Users

#### Search Users
**GET** `/api/users/search?username=john`

**Headers:**
```
Authorization: Bearer <token>
```

**Query Parameters:**
- `username` (required) - Partial username to search for

**Response (200):**
```json
{
  "users": [
    {
      "id": 2,
      "username": "johndoe",
      "profile_picture_url": null
    },
    {
      "id": 3,
      "username": "johnsmith",
      "profile_picture_url": "https://example.com/avatar.jpg"
    }
  ]
}
```

---

#### Get Online Status
**GET** `/api/users/online-status/:userId`

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "userId": 2,
  "isOnline": true
}
```

---

#### Get Multiple Online Statuses
**GET** `/api/users/online-status?userIds=1,2,3`

**Headers:**
```
Authorization: Bearer <token>
```

**Query Parameters:**
- `userIds` (required) - Comma-separated list of user IDs

**Response (200):**
```json
{
  "statuses": [
    { "userId": 1, "isOnline": true },
    { "userId": 2, "isOnline": false },
    { "userId": 3, "isOnline": true }
  ]
}
```

---

#### Update Profile Picture
**PUT** `/api/users/profile-picture`

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "profile_picture_url": "https://example.com/avatar.jpg"
}
```

**Response (200):**
```json
{
  "message": "Profile picture updated successfully",
  "user": {
    "id": 1,
    "profile_picture_url": "https://example.com/avatar.jpg"
  }
}
```

---

### Chats

#### Get All Chats
**GET** `/api/chats`

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "chats": [
    {
      "id": 1,
      "is_group": false,
      "name": null,
      "created_at": "2024-01-01T00:00:00.000Z",
      "other_participant": {
        "id": 2,
        "username": "jane",
        "profile_picture_url": null
      },
      "last_message": {
        "id": 10,
        "content": "Hello!",
        "sender": {
          "id": 2,
          "username": "jane"
        },
        "timestamp": "2024-01-01T12:00:00.000Z"
      },
      "unread_count": 2,
      "members": [
        {
          "id": 1,
          "username": "johndoe",
          "role": "member",
          "profile_picture_url": null
        },
        {
          "id": 2,
          "username": "jane",
          "role": "member",
          "profile_picture_url": null
        }
      ]
    },
    {
      "id": 2,
      "is_group": true,
      "name": "Team Chat",
      "created_at": "2024-01-01T00:00:00.000Z",
      "other_participant": null,
      "last_message": {
        "id": 15,
        "content": "Meeting at 3pm",
        "sender": {
          "id": 3,
          "username": "bob"
        },
        "timestamp": "2024-01-01T14:00:00.000Z"
      },
      "unread_count": 0,
      "members": [
        {
          "id": 1,
          "username": "johndoe",
          "role": "admin",
          "profile_picture_url": null
        },
        {
          "id": 3,
          "username": "bob",
          "role": "member",
          "profile_picture_url": null
        }
      ]
    }
  ],
  "count": 2
}
```

---

#### Create Private Chat
**POST** `/api/chats/private`

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "username": "jane"
}
```

**Response (201):**
```json
{
  "chat": {
    "id": 1,
    "is_group": false,
    "name": null,
    "created_at": "2024-01-01T00:00:00.000Z",
    "other_participant": {
      "id": 2,
      "username": "jane",
      "profile_picture_url": null
    },
    "last_message": null,
    "members": [
      {
        "id": 1,
        "username": "johndoe",
        "role": "member"
      },
      {
        "id": 2,
        "username": "jane",
        "role": "member"
      }
    ]
  },
  "message": "Private chat created successfully"
}
```

**Note:** If chat already exists, returns `200` with existing chat.

**Error Responses:**
- `400` - Username is required
- `404` - User not found
- `400` - Cannot create chat with yourself

---

#### Create Group Chat
**POST** `/api/chats/group`

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "name": "Team Chat",
  "usernames": ["jane", "bob"]
}
```

**Response (201):**
```json
{
  "chat": {
    "id": 2,
    "is_group": true,
    "name": "Team Chat",
    "created_at": "2024-01-01T00:00:00.000Z",
    "members": [
      {
        "id": 1,
        "username": "johndoe",
        "role": "admin"
      },
      {
        "id": 2,
        "username": "jane",
        "role": "member"
      },
      {
        "id": 3,
        "username": "bob",
        "role": "member"
      }
    ],
    "member_count": 3
  },
  "message": "Group created successfully",
  "added_users": ["jane", "bob"],
  "not_found_users": ["invaliduser"]  // Optional, only if some users weren't found
}
```

**Error Responses:**
- `400` - Group name is required (3-50 characters)
- `400` - Group cannot have more than 50 members

---

#### Add User to Group
**POST** `/api/chats/:chatId/add-user`

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "username": "newuser"
}
```

**Response (200):**
```json
{
  "message": "User added to group successfully",
  "user": {
    "id": 4,
    "username": "newuser"
  },
  "member_count": 4
}
```

**Error Responses:**
- `403` - Only admins can add users
- `400` - Group has reached maximum size (50 members)
- `400` - User is already a member

---

#### Remove User from Group
**POST** `/api/chats/:chatId/remove-user`

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "username": "user"
}
```

**Response (200):**
```json
{
  "message": "User removed from group successfully",
  "user": {
    "id": 4,
    "username": "user"
  }
}
```

**Error Responses:**
- `403` - Only admins can remove users
- `400` - Cannot remove the last admin

---

#### Leave Group
**POST** `/api/chats/:chatId/leave`

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "message": "Left group successfully"
}
```

**Error Responses:**
- `400` - Cannot leave group as the last admin

---

#### Rename Group
**PUT** `/api/chats/:chatId/rename`

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "name": "New Group Name"
}
```

**Response (200):**
```json
{
  "message": "Group renamed successfully",
  "chat": {
    "id": 2,
    "name": "New Group Name"
  }
}
```

**Error Responses:**
- `403` - Only admins can rename the group
- `400` - Group name must be between 3 and 50 characters

---

#### Delete Chat
**DELETE** `/api/chats/:chatId`

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "message": "Chat deleted successfully"
}
```

**Note:** For private chats, this removes the user from the chat. For group chats, it removes the user from the group (same as leave, but cannot be last admin).

---

### Messages

#### Get Messages
**GET** `/api/messages/:chatId?limit=50&offset=0`

**Headers:**
```
Authorization: Bearer <token>
```

**Query Parameters:**
- `limit` (optional) - Number of messages to return (default: 50)
- `offset` (optional) - Number of messages to skip (default: 0)

**Response (200):**
```json
{
  "messages": [
    {
      "id": 1,
      "chatId": 1,
      "sender": {
        "id": 1,
        "username": "johndoe",
        "profile_picture_url": null
      },
      "content": "Hello!",
      "timestamp": "2024-01-01T12:00:00.000Z",
      "reply_to": null,
      "media": null,
      "is_read": true
    },
    {
      "id": 2,
      "chatId": 1,
      "sender": {
        "id": 2,
        "username": "jane",
        "profile_picture_url": null
      },
      "content": "Hi there!",
      "timestamp": "2024-01-01T12:01:00.000Z",
      "reply_to": {
        "id": 1,
        "content": "Hello!",
        "sender": {
          "id": 1,
          "username": "johndoe"
        }
      },
      "media": null,
      "is_read": true
    },
    {
      "id": 3,
      "chatId": 1,
      "sender": {
        "id": 1,
        "username": "johndoe",
        "profile_picture_url": null
      },
      "content": "",
      "timestamp": "2024-01-01T12:02:00.000Z",
      "reply_to": null,
      "media": {
        "url": "/uploads/image-1234567890.jpg",
        "type": "image"
      },
      "is_read": false
    }
  ],
  "count": 3,
  "limit": 50,
  "offset": 0
}
```

**Note:** Messages are returned in chronological order (oldest first). Messages are automatically marked as read when fetched.

---

#### Send Message (REST API)
**POST** `/api/messages/:chatId`

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body (Text Message):**
```json
{
  "content": "Hello, how are you?"
}
```

**Request Body (Reply Message):**
```json
{
  "content": "This is a reply",
  "reply_to_message_id": 5
}
```

**Request Body (Media Message):**
```json
{
  "content": "Check this out!",
  "media_url": "/uploads/image-1234567890.jpg",
  "media_type": "image"
}
```

**Media Types:** `image`, `video`, `audio`, `file`

**Response (201):**
```json
{
  "message": {
    "id": 10,
    "chatId": 1,
    "sender": {
      "id": 1,
      "username": "johndoe",
      "profile_picture_url": null
    },
    "content": "Hello, how are you?",
    "timestamp": "2024-01-01T12:00:00.000Z",
    "reply_to": null,
    "media": null
  }
}
```

**Error Responses:**
- `400` - Message content or media is required
- `400` - media_type is required when media_url is provided
- `400` - media_type must be one of: image, video, file, audio
- `404` - Chat not found
- `403` - You are not a member of this chat

---

#### Mark Messages as Read
**POST** `/api/messages/:chatId/read`

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "message": "Messages marked as read",
  "readStatus": {
    "chatId": 1,
    "userId": 1,
    "readAt": "2024-01-01T12:00:00.000Z"
  }
}
```

---

### File Uploads

#### Upload Image
**POST** `/api/upload/image`

**Headers:**
```
Authorization: Bearer <token>
Content-Type: multipart/form-data
```

**Form Data:**
- `image` (file) - Image file (jpeg, jpg, png, gif, webp)
- Max size: 5MB

**Response (200):**
```json
{
  "message": "Image uploaded successfully",
  "url": "/uploads/image-1234567890.jpg",
  "filename": "image-1234567890.jpg"
}
```

**Note:** Use the returned `url` as `media_url` when sending a message.

---

#### Upload Video
**POST** `/api/upload/video`

**Headers:**
```
Authorization: Bearer <token>
Content-Type: multipart/form-data
```

**Form Data:**
- `video` (file) - Video file (mp4, webm, mov, avi, mkv, flv, wmv, m4v)
- Max size: 50MB

**Response (200):**
```json
{
  "message": "Video uploaded successfully",
  "url": "/uploads/video-1234567890.mp4",
  "filename": "video-1234567890.mp4"
}
```

---

#### Upload Audio
**POST** `/api/upload/audio`

**Headers:**
```
Authorization: Bearer <token>
Content-Type: multipart/form-data
```

**Form Data:**
- `audio` (file) - Audio file (mp3, wav, ogg, m4a, aac, webm, opus)
- Max size: 10MB

**Response (200):**
```json
{
  "message": "Audio uploaded successfully",
  "url": "/uploads/audio-1234567890.mp3",
  "filename": "audio-1234567890.mp3"
}
```

**Note:** For voice messages, upload the audio file first, then send a message with the returned URL.

---

## WebSocket (Socket.IO)

### Connection

Connect to the Socket.IO server:

```javascript
import { io } from 'socket.io-client';

const socket = io('https://your-backend-url.railway.app', {
  auth: {
    token: 'your-jwt-token'
  },
  // OR use headers:
  // extraHeaders: {
  //   Authorization: 'Bearer your-jwt-token'
  // }
});
```

### Authentication

The socket connection requires authentication via:
- `auth.token` in connection options, OR
- `Authorization: Bearer <token>` header

### Events

#### Client → Server Events

##### Join Chat
```javascript
socket.emit('join_chat', {
  chatId: 1
});
```

**Response Events:**
- `joined_chat` - Successfully joined
- `error` - Error occurred

---

##### Send Message
```javascript
socket.emit('send_message', {
  chatId: 1,
  content: "Hello!",
  reply_to_message_id: null,  // Optional
  media_url: null,  // Optional
  media_type: null  // Optional: 'image', 'video', 'audio', 'file'
});
```

**Response Events:**
- `receive_message` - Message sent successfully (broadcasted to all chat members)
- `error` - Error occurred

---

##### Typing Start
```javascript
socket.emit('typing_start', {
  chatId: 1
});
```

**Broadcasts:** `user_typing` to other users in the chat

---

##### Typing Stop
```javascript
socket.emit('typing_stop', {
  chatId: 1
});
```

**Broadcasts:** `user_stopped_typing` to other users in the chat

---

#### Server → Client Events

##### Receive Message
```javascript
socket.on('receive_message', (data) => {
  console.log('New message:', data);
  // data structure:
  // {
  //   id: 10,
  //   chatId: 1,
  //   sender: {
  //     id: 1,
  //     username: "johndoe",
  //     profile_picture_url: null
  //   },
  //   content: "Hello!",
  //   timestamp: "2024-01-01T12:00:00.000Z",
  //   reply_to: null,  // or { id, content, sender }
  //   media: null  // or { url: "/uploads/image.jpg", type: "image" }
  // }
});
```

---

##### User Typing
```javascript
socket.on('user_typing', (data) => {
  console.log('User typing:', data);
  // data structure:
  // {
  //   chatId: 1,
  //   user: {
  //     id: 2,
  //     username: "jane"
  //   }
  // }
});
```

---

##### User Stopped Typing
```javascript
socket.on('user_stopped_typing', (data) => {
  console.log('User stopped typing:', data);
  // Same structure as user_typing
});
```

---

##### User Online
```javascript
socket.on('user_online', (data) => {
  console.log('User came online:', data);
  // data structure:
  // {
  //   userId: 2,
  //   username: "jane"
  // }
});
```

---

##### User Offline
```javascript
socket.on('user_offline', (data) => {
  console.log('User went offline:', data);
  // data structure:
  // {
  //   userId: 2,
  //   username: "jane"
  // }
});
```

---

##### Joined Chat
```javascript
socket.on('joined_chat', (data) => {
  console.log('Joined chat:', data);
  // data structure:
  // {
  //   chatId: 1,
  //   message: "Successfully joined chat"
  // }
});
```

---

##### Error
```javascript
socket.on('error', (data) => {
  console.error('Socket error:', data);
  // data structure:
  // {
  //   error: "Error message"
  // }
});
```

---

## Media URLs

When uploading files, the server returns a relative URL like `/uploads/image-1234567890.jpg`.

To construct the full URL for display:
- **Development:** `http://localhost:3000/uploads/image-1234567890.jpg`
- **Production:** `https://your-backend-url.railway.app/uploads/image-1234567890.jpg`

Always prepend the base URL to media URLs before displaying them.

---

## Error Handling

All endpoints return errors in the following format:

```json
{
  "error": "Error message here"
}
```

Common HTTP Status Codes:
- `200` - Success
- `201` - Created
- `400` - Bad Request (validation errors, invalid input)
- `401` - Unauthorized (invalid or missing token)
- `403` - Forbidden (not authorized for this action)
- `404` - Not Found (resource doesn't exist)
- `500` - Internal Server Error

---

## Example Flow: Sending a Message with Image

1. **Upload the image:**
```javascript
const formData = new FormData();
formData.append('image', imageFile);

const uploadResponse = await fetch('https://your-backend-url.railway.app/api/upload/image', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`
  },
  body: formData
});

const { url } = await uploadResponse.json();
// url = "/uploads/image-1234567890.jpg"
```

2. **Send message via WebSocket:**
```javascript
socket.emit('send_message', {
  chatId: 1,
  content: "Check this out!",
  media_url: url,  // Use the URL from upload
  media_type: "image"
});
```

3. **Or send via REST API:**
```javascript
await fetch('https://your-backend-url.railway.app/api/messages/1', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    content: "Check this out!",
    media_url: url,
    media_type: "image"
  })
});
```

---

## Example Flow: Voice Message

1. **Record audio** (using browser MediaRecorder API or similar)

2. **Upload audio:**
```javascript
const formData = new FormData();
formData.append('audio', audioBlob, 'voice-message.webm');

const uploadResponse = await fetch('https://your-backend-url.railway.app/api/upload/audio', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`
  },
  body: formData
});

const { url } = await uploadResponse.json();
```

3. **Send message:**
```javascript
socket.emit('send_message', {
  chatId: 1,
  content: "",  // Empty for voice-only messages
  media_url: url,
  media_type: "audio"
});
```

---

## Notes for Frontend Implementation

1. **Authentication:** Store the JWT token securely (localStorage, sessionStorage, or secure cookie) and include it in all API requests.

2. **WebSocket Connection:** Establish the socket connection after login and maintain it throughout the session. Reconnect on disconnect.

3. **Real-time Updates:** Use WebSocket events (`receive_message`, `user_typing`, etc.) for real-time features. REST API is for initial data loading and non-real-time operations.

4. **Media Handling:** Always construct full URLs for media by prepending the base URL. Handle different media types appropriately (images, videos, audio players).

5. **Error Handling:** Implement proper error handling for all API calls and socket events. Show user-friendly error messages.

6. **Pagination:** Use `limit` and `offset` query parameters when fetching messages for pagination/infinite scroll.

7. **Typing Indicators:** Emit `typing_start` when user starts typing, and `typing_stop` when they stop (with debouncing).

8. **Online Status:** Listen to `user_online` and `user_offline` events to update user status indicators in real-time.

9. **Chat List:** Poll or refresh `/api/chats` periodically to get updated last messages and unread counts, or update locally when receiving messages via WebSocket.

10. **File Size Limits:**
    - Images: 5MB max
    - Videos: 50MB max
    - Audio: 10MB max

