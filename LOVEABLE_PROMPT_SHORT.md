# Loveable Prompt - Chat App Frontend

Build a modern, professional real-time chat application frontend called **"whisper"** with a smooth, delightful user experience.

## Design Requirements
- Modern, clean, minimalist design with smooth animations
- Professional, production-ready interface
- Fully responsive (mobile-first)
- App name "whisper" displayed in cursive/handwritten font (Caveat or similar)
- Soft color palette (blues, grays with accent colors)
- Smooth transitions, micro-interactions, delightful UX

## Core Features

### 1. Authentication
- Login page (email/username + password)
- Register page (email, username, password)
- Form validation with error messages
- JWT token storage (localStorage)
- Auto-redirect authenticated users

### 2. Chat List (Sidebar)
- List of all chats (private + groups)
- Show: avatar, name, last message preview, timestamp, unread badge
- Online status indicators (green dot)
- Search/filter chats
- "New Chat" button
- Empty state when no chats

### 3. Chat Window
- Message bubbles (sent: right-aligned, received: left-aligned)
- Show sender username in group chats
- Timestamps (relative: "2m ago" or absolute)
- Message types: text, images, videos, audio/voice, files, replies
- Image thumbnails (expandable), video players, audio players
- Reply-to messages (show quoted message)
- Long-press/right-click for actions (reply, copy)
- Auto-scroll to new messages
- Load older messages (infinite scroll)

### 4. Message Input
- Multi-line textarea
- Emoji picker button (emoji-picker-react)
- File attachment button (images, videos, files)
- Voice recording button (hold to record, release to send)
- Send on Enter or button click
- Reply bar when replying (with cancel)
- Auto-send typing indicators

### 5. User Search & Chat Creation
- New chat modal: search users by username
- Create group modal: name + add multiple users
- Animated modals with backdrop

### 6. Group Features
- View group info (members, name)
- Add/remove members (admin only)
- Leave group
- Rename group (admin only)

### 7. Media Handling
- Image upload (drag & drop or click, preview before send)
- Video upload (custom player)
- Audio/voice messages (custom audio player)
- File attachments (show name, size, download)

### 8. Real-time Features
- WebSocket connection (Socket.IO)
- Live messages (appear instantly)
- Typing indicators ("User is typing...")
- Online/offline status updates
- Connection status indicator

## Tech Stack
- React (Vite)
- Tailwind CSS
- Socket.IO client
- React Router
- Axios/Fetch
- emoji-picker-react
- Lucide React icons
- date-fns or dayjs

## API Integration

**Base URLs**: Use env vars `VITE_API_URL` (default: `http://localhost:3000/api`) and `VITE_SOCKET_URL` (default: `http://localhost:3000`)

**Authentication**: Include JWT token in all requests:
- REST: `Authorization: Bearer <token>` header
- WebSocket: `auth: { token: '<token>' }` in connection

**Key Endpoints**:
- `POST /api/auth/register` - Register
- `POST /api/auth/login` - Login  
- `GET /api/auth/me` - Current user
- `GET /api/chats` - Get all chats
- `POST /api/chats/private` - Create private chat
- `POST /api/chats/group` - Create group
- `GET /api/messages/:chatId` - Get messages
- `POST /api/messages/:chatId` - Send message
- `POST /api/upload/image` - Upload image (max 5MB)
- `POST /api/upload/video` - Upload video (max 50MB)
- `POST /api/upload/audio` - Upload audio (max 10MB)
- `GET /api/users/search?username=` - Search users

**WebSocket Events**:
- Emit: `join_chat`, `send_message`, `typing_start`, `typing_stop`
- Listen: `receive_message`, `user_typing`, `user_stopped_typing`, `user_online`, `user_offline`

## UI/UX Details

**Message Bubbles**: Sent (right, primary color), Received (left, gray), Group (show username), Media (thumbnails), Replies (quoted above)

**Chat List**: Vertical list, avatars, hover effects, active highlight, unread badges, truncated last message, relative timestamps

**Input Area**: Sticky bottom, expandable textarea, emoji/attach/voice buttons, send button, reply bar

**Animations**: Smooth transitions, fade-in messages, animated typing dots, skeleton loaders, modal animations

**Responsive**: Mobile (<768px): single column, Tablet (768-1024px): side-by-side, Desktop (>1024px): full sidebar+window

## Mobile Experience
- Show chat list OR chat window (not both)
- Swipe gestures
- Bottom sheet modals
- Optimized touch targets
- Keyboard-aware input

## Error Handling
- Network errors: user-friendly messages
- Auth errors: redirect to login
- Socket disconnection: reconnecting indicator
- Upload errors: specific error messages
- Form validation: inline errors

## Performance
- Lazy load components
- Message pagination (50 at a time)
- Image thumbnails + lazy load
- Debounce typing indicators
- React.memo for messages

## Deliverables
- Complete React app with all features
- Clean, commented code
- Responsive design
- Environment variable setup
- README with setup instructions

**Focus on smooth animations, instant feedback, intuitive interactions. Make it feel modern, professional, and delightful to use.**

