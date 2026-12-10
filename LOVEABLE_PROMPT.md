# Loveable Frontend Development Prompt

## Project Overview

Build a modern, professional real-time chat application frontend called **"whisper"** with a smooth, sweet user experience. This is a full-featured chat app with private messaging, group chats, media sharing, voice messages, typing indicators, and real-time updates.

---

## Design Requirements

### Visual Style
- **Modern & Clean**: Minimalist design with plenty of white space
- **Professional**: Polished, production-ready interface
- **Smooth Animations**: Subtle transitions and micro-interactions throughout
- **Sweet UX**: Delightful user experience with smooth scrolling, responsive feedback, and intuitive interactions
- **Mobile-First**: Fully responsive design that works beautifully on mobile, tablet, and desktop
- **Color Scheme**: Use a modern, soft color palette (suggestions: soft blues, grays, with accent colors for actions)
- **Typography**: Clean, readable fonts with the app name "whisper" displayed in a cursive/handwritten style font (like Caveat or similar)

### UI Components Needed
- Login/Register pages with smooth form validation
- Chat list sidebar with unread badges
- Chat window with message bubbles
- Message input area with emoji picker, file attachment, and voice recording
- User search modal
- Group creation modal
- Profile/avatar displays
- Typing indicators
- Online/offline status indicators
- Media viewers (image lightbox, video player, audio player)
- Reply-to-message UI
- Loading states and skeletons
- Error messages and toast notifications

---

## Core Features

### 1. Authentication
- **Login Page**: Email/username + password login
- **Register Page**: Email, username, password registration
- **Form Validation**: Real-time validation with helpful error messages
- **Token Management**: Store JWT token securely (localStorage or secure cookie)
- **Auto-redirect**: Redirect authenticated users away from login/register pages

### 2. Chat List View
- **Sidebar Layout**: Left sidebar showing all chats
- **Chat Items**: Display chat name (username for private, group name for groups), last message preview, timestamp, unread count badge
- **Avatar Display**: Show user avatars or group icons
- **Online Status**: Show green dot for online users
- **Search/Filter**: Ability to search through chats
- **Create Chat Button**: Button to start new private chat or create group
- **Empty State**: Nice empty state when no chats exist

### 3. Chat Window
- **Message Display**: 
  - Sent messages aligned right (your messages)
  - Received messages aligned left (other users)
  - Show sender username in group chats
  - Display timestamps (relative time like "2m ago" or absolute for older messages)
  - Show read receipts if applicable
- **Message Types**:
  - Text messages with emoji support
  - Image messages (display as thumbnails, expandable)
  - Video messages (embedded player)
  - Audio/voice messages (custom audio player with waveform if possible)
  - File attachments
  - Reply-to messages (show quoted message above)
- **Message Actions**: 
  - Long-press or right-click for reply, copy, delete options
  - Smooth animations for interactions
- **Typing Indicators**: Show "User is typing..." when someone is typing
- **Scroll Behavior**: Auto-scroll to bottom on new messages, smooth scrolling
- **Load More**: Infinite scroll or "Load older messages" button

### 4. Message Input Area
- **Text Input**: Multi-line textarea with emoji picker integration
- **Emoji Picker**: Clickable emoji button that opens emoji picker (use emoji-picker-react or similar)
- **File Attachment**: Button to attach images, videos, files
- **Voice Recording**: Button to record and send voice messages
- **Send Button**: Send message on Enter key or button click
- **Reply Bar**: Show when replying to a message with option to cancel
- **Typing Detection**: Automatically send typing indicators when user types

### 5. User Search & Chat Creation
- **New Chat Modal**: Search for users by username
- **Create Group Modal**: Enter group name, search and add multiple users
- **User List**: Display search results with avatars and usernames
- **Smooth Modals**: Animated modal dialogs with backdrop

### 6. Group Chat Features
- **Group Info**: View group members, group name
- **Add Members**: Admin-only button to add users
- **Remove Members**: Admin-only option to remove users
- **Leave Group**: Option for members to leave
- **Rename Group**: Admin-only option to rename group

### 7. Media Handling
- **Image Upload**: Drag & drop or click to upload, show preview before sending
- **Video Upload**: Upload and display videos with custom player
- **Audio/Voice**: Record voice messages, display custom audio player
- **File Attachments**: Show file name, size, download option
- **Media Gallery**: View all media in a chat (optional feature)

### 8. Real-time Features
- **WebSocket Connection**: Maintain persistent connection
- **Live Messages**: Messages appear instantly without refresh
- **Typing Indicators**: Real-time typing status
- **Online Status**: Real-time online/offline status updates
- **Connection Status**: Show connection indicator (connected/disconnected/reconnecting)

---

## Technical Requirements

### Tech Stack
- **Framework**: React (with Vite or Create React App)
- **Styling**: Tailwind CSS for styling
- **State Management**: React Context API or Zustand/Redux
- **HTTP Client**: Axios or Fetch API
- **WebSocket**: Socket.IO client
- **Routing**: React Router
- **Forms**: React Hook Form (optional but recommended)
- **Emoji Picker**: emoji-picker-react
- **Icons**: Lucide React or React Icons
- **Date Formatting**: date-fns or dayjs

### API Integration

**Base URL**: Use environment variable `VITE_API_URL` (default: `http://localhost:3000/api`)
**Socket URL**: Use environment variable `VITE_SOCKET_URL` (default: `http://localhost:3000`)

**Authentication**: 
- Store JWT token in localStorage after login/register
- Include token in all API requests: `Authorization: Bearer <token>`
- Include token in Socket.IO connection: `auth: { token: '<token>' }`

**Key API Endpoints** (see API_DOCUMENTATION.md for full details):
- `POST /api/auth/register` - Register user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user
- `GET /api/chats` - Get all chats
- `POST /api/chats/private` - Create private chat
- `POST /api/chats/group` - Create group chat
- `GET /api/messages/:chatId` - Get messages
- `POST /api/messages/:chatId` - Send message (REST)
- `POST /api/upload/image` - Upload image
- `POST /api/upload/video` - Upload video
- `POST /api/upload/audio` - Upload audio
- `GET /api/users/search?username=` - Search users

**WebSocket Events**:
- `join_chat` - Join a chat room
- `send_message` - Send a message
- `receive_message` - Receive new message
- `typing_start` / `typing_stop` - Typing indicators
- `user_typing` / `user_stopped_typing` - Receive typing status
- `user_online` / `user_offline` - Online status updates

### File Structure
```
src/
  ├── components/
  │   ├── ui/              # Reusable UI components (buttons, inputs, modals)
  │   ├── chat/            # Chat-specific components
  │   │   ├── ChatList.jsx
  │   │   ├── ChatWindow.jsx
  │   │   ├── MessageBubble.jsx
  │   │   ├── MessageInput.jsx
  │   │   └── TypingIndicator.jsx
  │   ├── auth/            # Auth components
  │   │   ├── Login.jsx
  │   │   └── Register.jsx
  │   └── modals/          # Modal components
  │       ├── NewChatModal.jsx
  │       ├── CreateGroupModal.jsx
  │       └── UserSearchModal.jsx
  ├── services/
  │   ├── api.js           # REST API service
  │   └── socket.js        # Socket.IO service
  ├── hooks/
  │   ├── useAuth.js       # Authentication hook
  │   ├── useChat.js       # Chat functionality hook
  │   └── useSocket.js     # Socket connection hook
  ├── context/
  │   ├── AuthContext.jsx  # Auth state management
  │   └── SocketContext.jsx # Socket state management
  ├── utils/
  │   ├── formatDate.js
  │   └── constants.js
  └── App.jsx
```

---

## User Experience Flow

### 1. First Visit (Unauthenticated)
- Show login page
- Option to switch to register
- Smooth form validation
- Error messages displayed clearly

### 2. After Login
- Redirect to chat list
- Show loading skeleton while fetching chats
- Display empty state if no chats exist
- Show "New Chat" button prominently

### 3. Creating a Chat
- Click "New Chat" button
- Modal opens with user search
- Type to search users
- Click user to create/open chat
- Smooth transition to chat window

### 4. Chatting
- Messages appear in real-time
- Smooth scroll to new messages
- Typing indicators show when others type
- Can attach files, images, videos
- Can record and send voice messages
- Can reply to specific messages
- Can react with emojis

### 5. Mobile Experience
- On mobile: Show chat list OR chat window (not both)
- Swipe gestures for navigation
- Bottom sheet modals
- Optimized touch targets
- Keyboard-aware input area

---

## Specific UI/UX Details

### Message Bubbles
- **Sent messages**: Right-aligned, primary color background, rounded corners
- **Received messages**: Left-aligned, light gray background, rounded corners
- **Group messages**: Show sender username above message
- **Media messages**: Show thumbnail/preview with play button overlay
- **Reply messages**: Show quoted message in smaller bubble above
- **Timestamps**: Show on hover or below message (compact format)
- **Read receipts**: Show checkmarks or "Read" status

### Chat List
- **Layout**: Vertical list with avatars on left
- **Hover effects**: Subtle background color change
- **Active chat**: Highlighted with accent color
- **Unread badge**: Red dot with count, positioned on avatar or top-right
- **Last message**: Truncated with ellipsis if too long
- **Timestamp**: "Just now", "5m ago", "2h ago", or date

### Input Area
- **Sticky**: Fixed at bottom of chat window
- **Expandable**: Grows as user types (max height)
- **Emoji button**: Opens emoji picker overlay
- **Attachment button**: Opens file picker
- **Voice button**: Hold to record, release to send
- **Send button**: Enabled when text entered or media attached
- **Reply bar**: Shows above input when replying, with cancel button

### Animations
- **Page transitions**: Smooth fade/slide transitions
- **Message appearance**: Fade in from bottom
- **Typing indicator**: Animated dots
- **Loading states**: Skeleton loaders or spinners
- **Button clicks**: Subtle scale animation
- **Modal open/close**: Fade + scale animation

### Responsive Breakpoints
- **Mobile**: < 768px - Single column, chat list OR chat window
- **Tablet**: 768px - 1024px - Side-by-side layout
- **Desktop**: > 1024px - Full sidebar + chat window layout

---

## Branding

### App Name
- Display "whisper" prominently in the header/navbar
- Use a cursive/handwritten font (like Caveat, Kalam, or similar Google Font)
- Style it as a logo/brand element

### Color Palette Suggestions
- **Primary**: Soft blue (#3B82F6 or similar)
- **Secondary**: Purple or teal accent
- **Background**: Light gray (#F9FAFB) or white
- **Text**: Dark gray (#111827) for primary text, medium gray (#6B7280) for secondary
- **Success**: Green (#10B981)
- **Error**: Red (#EF4444)
- **Warning**: Yellow (#F59E0B)

---

## Error Handling

- **Network Errors**: Show user-friendly error messages
- **Authentication Errors**: Redirect to login if token invalid
- **Socket Disconnection**: Show reconnecting indicator, auto-reconnect
- **Upload Errors**: Show specific error (file too large, wrong format, etc.)
- **API Errors**: Display error messages from server response
- **Validation Errors**: Show inline validation errors in forms

---

## Performance Considerations

- **Lazy Loading**: Lazy load chat windows and modals
- **Message Pagination**: Load messages in chunks (50 at a time)
- **Image Optimization**: Show thumbnails, lazy load full images
- **Debouncing**: Debounce typing indicators (send after 1-2 seconds of inactivity)
- **Memoization**: Use React.memo for message components
- **Virtual Scrolling**: Consider virtual scrolling for very long message lists

---

## Accessibility

- **Keyboard Navigation**: Full keyboard support
- **ARIA Labels**: Proper labels for screen readers
- **Focus Management**: Visible focus indicators
- **Color Contrast**: WCAG AA compliant colors
- **Alt Text**: Alt text for images and avatars

---

## Testing Considerations

- Test on multiple screen sizes
- Test with slow network (show loading states)
- Test WebSocket reconnection
- Test file uploads (various sizes and types)
- Test voice recording on different devices
- Test form validation
- Test error scenarios

---

## Deliverables

1. **Complete React Application** with all features listed above
2. **Clean, well-commented code** following React best practices
3. **Responsive design** that works on all devices
4. **Environment variable setup** for API URLs
5. **README.md** with setup instructions
6. **Package.json** with all dependencies

---

## Additional Notes

- Focus on creating a **delightful user experience** - smooth animations, instant feedback, intuitive interactions
- Make it feel **modern and professional** - polished UI, consistent spacing, beautiful typography
- Ensure **real-time updates work seamlessly** - messages appear instantly, typing indicators are smooth
- **Mobile experience is crucial** - optimize for touch interactions, responsive layouts
- Use **modern React patterns** - hooks, context API, custom hooks for reusable logic
- **Code organization** - keep components modular, services separate, utilities reusable

---

## API Documentation Reference

Full API documentation is available in `API_DOCUMENTATION.md`. Key points:
- All endpoints require `Authorization: Bearer <token>` header
- WebSocket requires token in connection: `auth: { token: '<token>' }`
- Media URLs are relative (prepend base URL): `/uploads/image-123.jpg` → `https://backend-url.railway.app/uploads/image-123.jpg`
- File uploads: Upload first, then send message with returned URL
- Real-time: Use WebSocket for sending/receiving, REST API for initial data

---

**Build this frontend with attention to detail, smooth animations, and a delightful user experience. Make it feel professional and modern while being intuitive and fun to use.**

