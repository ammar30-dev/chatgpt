# QuickGPT - Frontend Client Documentation

## Table of Contents
1. [Project Overview](#project-overview)
2. [Architecture & Structure](#architecture--structure)
3. [Tech Stack](#tech-stack)
4. [Installation & Setup](#installation--setup)
5. [File Structure](#file-structure)
6. [Core Components](#core-components)
7. [State Management](#state-management)
8. [Context API](#context-api)
9. [API Integration](#api-integration)
10. [Features & Functionality](#features--functionality)
11. [User Flow](#user-flow)
12. [Component Interactions](#component-interactions)
13. [Styling & Design](#styling--design)
14. [Authentication Flow](#authentication-flow)
15. [Error Handling](#error-handling)
16. [Performance & Best Practices](#performance--best-practices)

---

## Project Overview

**QuickGPT Frontend** is a modern React-based web application that provides users with an intuitive interface for:
- AI-powered text chat interactions
- AI image generation
- Community image gallery
- Credit-based purchase system
- User authentication and management

The application follows a responsive design pattern supporting mobile, tablet, and desktop devices.

---

## Architecture & Structure

```
client/
├── public/                    # Static assets
├── src/
│   ├── assets/               # Images, icons, constants
│   ├── components/           # Reusable React components
│   ├── context/              # React Context for global state
│   ├── pages/                # Page components (routes)
│   ├── ZustandStore/         # Zustand state management
│   ├── App.jsx               # Main App component
│   ├── main.jsx              # Entry point
│   └── index.css             # Global styles
├── package.json              # Dependencies
├── vite.config.js            # Vite configuration
├── eslint.config.js          # ESLint rules
├── vercel.json               # Vercel deployment config
└── README.md                 # Project documentation
```

---

## Tech Stack

| Technology | Purpose | Version |
|-----------|---------|---------|
| **React** | UI Framework | 19.1.1 |
| **Vite** | Build tool & Dev server | 7.1.7 |
| **Tailwind CSS** | Utility-first CSS framework | 4.1.16 |
| **React Router** | Client-side routing | 7.9.4 |
| **Axios** | HTTP client | 1.13.2 |
| **Zustand** | Lightweight state management | 5.0.8 |
| **React Hot Toast** | Notifications | 2.6.0 |
| **React Markdown** | Markdown rendering | 10.1.0 |
| **Prism.js** | Code syntax highlighting | 1.30.0 |
| **Moment.js** | Date/time formatting | 2.30.1 |
| **ESLint** | Code linting | 9.36.0 |

---

## Installation & Setup

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn package manager

### Installation Steps

```bash
# Navigate to client directory
cd client

# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Run linting
npm run lint
```

### Environment Configuration

Create a `.env` file in the client root directory:

```env
VITE_SERVER_URL=http://localhost:3000
```

---

## File Structure

### `src/assets/`
- **assets.js**: Centralized asset imports (icons, images, constants)
- **prism.css**: Prism code highlighting styles

### `src/components/`
- **ChatBox.jsx**: Main chat interface with message input and display
- **Message.jsx**: Individual message component (user/AI)
- **Sidebar.jsx**: Navigation sidebar with chat list and menu options

### `src/pages/`
- **Login.jsx**: Authentication page (login/signup)
- **Credits.jsx**: Credit purchase and plan display
- **Community.jsx**: Community image gallery
- **Loading.jsx**: Payment loading and confirmation page

### `src/context/`
- **AppContext.jsx**: Global application context and state management

### `src/ZustandStore/`
- **zustandStore.js**: Zustand store for user authentication and theme

---

## Core Components

### 1. **App.jsx** (Root Component)
**Purpose**: Main application wrapper with routing logic

**Key Features:**
- Route definitions using React Router
- User authentication check
- Mobile menu toggle functionality
- Loading state handling
- Dark mode wrapper

**State Variables:**
- `user`: Current authenticated user
- `isMenuOpen`: Mobile sidebar visibility
- `loadingUser`: User loading state
- `pathname`: Current route path

**Routes:**
- `/`: ChatBox component
- `/credits`: Credits purchase page
- `/community`: Community gallery
- `/loading`: Payment confirmation

---

### 2. **ChatBox.jsx** (Chat Interface)
**Purpose**: Primary chat interface for AI interactions

**Key Features:**
- Message display and history
- Dual mode support (text/image generation)
- Real-time message loading indicator
- Auto-scroll to latest message
- Publishing images to community

**State Variables:**
```javascript
const [messages, setMessages] = useState([])        // Chat messages
const [loading, setLoading] = useState(false)       // API request loading
const [prompt, setPrompt] = useState('')            // User input
const [mode, setMode] = useState('text')            // text or image
const [isPublished, setIsPublished] = useState(false) // Publish to community
```

**Key Functions:**
- `onSubmit()`: Handles message submission to API
- `useEffect()`: Loads messages from selected chat
- `useEffect()`: Auto-scrolls to latest message

**Message Flow:**
```
User Input → onSubmit() → API Call → Update state → Display message → Deduct credits
```

---

### 3. **Sidebar.jsx** (Navigation Panel)
**Purpose**: Navigation, chat management, and user options

**Key Features:**
- Recent chats list with search functionality
- New chat creation
- Chat deletion with confirmation
- Dark/light theme toggle
- User account information
- Logout functionality
- Community and credits navigation

**State Variables:**
```javascript
const [search, setSearch] = useState('')  // Search filter for chats
```

**Key Functions:**
- `logout()`: Remove token and clear user state
- `deleteChat()`: Delete specific chat with confirmation
- Search filtering for chats

**UI Sections:**
1. Logo display
2. New Chat button
3. Search field
4. Recent chats list
5. Community link
6. Credits display
7. Dark mode toggle
8. User account section

---

### 4. **Message.jsx** (Message Display)
**Purpose**: Render individual messages with proper formatting

**Key Features:**
- Different styling for user vs AI messages
- Markdown rendering for AI responses
- Code syntax highlighting
- Timestamp display
- Image rendering for generated images
- Author attribution for community images

**Props:**
```javascript
message: {
  role: "user" | "assistant",
  content: string,
  timestamp: number,
  isImage: boolean,
  isPublished?: boolean
}
```

**Message Types:**
1. **User Messages**: Gray background, right-aligned
2. **AI Text Messages**: Purple background, Markdown formatted
3. **AI Image Messages**: Image display with timestamp

---

### 5. **Login.jsx** (Authentication)
**Purpose**: Handle user registration and login

**Key Features:**
- Toggle between login and signup modes
- Form validation
- Password encryption (backend)
- Token storage in localStorage
- Error handling

**State Variables:**
```javascript
const [state, setState] = useState("login")    // "login" or "register"
const [name, setName] = useState("")           // User name (register only)
const [email, setEmail] = useState("")         // User email
const [password, setPassword] = useState("")   // User password
```

**API Endpoints:**
- **POST** `/api/user/register`: Create new account
- **POST** `/api/user/login`: Authenticate user

**Response Handling:**
- Success: Store token in localStorage and context
- Error: Display toast notification

---

### 6. **Credits.jsx** (Credit Purchase)
**Purpose**: Display credit plans and handle purchases

**Key Features:**
- Fetch available credit plans from backend
- Display plan details (price, credits, features)
- Stripe integration for payment
- Loading state handling

**State Variables:**
```javascript
const [plans, setPlans] = useState([])      // Available plans
const [loading, setLoading] = useState(true) // Fetch loading state
```

**Key Functions:**
- `fetchPlans()`: Get all available plans
- `handleBuy()`: Initiate Stripe checkout

**Plan Structure:**
```javascript
{
  _id: string,
  name: string,
  price: number,
  credits: number,
  features: string[]
}
```

---

### 7. **Community.jsx** (Image Gallery)
**Purpose**: Display published images from community users

**Key Features:**
- Fetch published images from backend
- Image grid layout
- User attribution
- Hover effects
- External image link

**State Variables:**
```javascript
const [images, setImages] = useState([])    // Published images
const [loading, setLoading] = useState(true) // Fetch loading state
```

**Image Structure:**
```javascript
{
  imageUrl: string,
  userName: string
}
```

---

### 8. **Loading.jsx** (Payment Confirmation)
**Purpose**: Handle Stripe payment callback and status display

**Key Features:**
- Extract transaction ID from URL
- Confirm purchase on backend
- Display payment status
- Auto-redirect after confirmation
- Timeout handling

**Process Flow:**
1. Stripe redirects to `/loading?transactionId=xxx`
2. Extract transactionId from URL
3. Call `/api/credit/confirm` endpoint
4. Display status message
5. Auto-redirect to home after 8 seconds

---

## State Management

### Zustand Store (`zustandStore.js`)

**Store Structure:**
```javascript
{
  user: null,          // Current user object
  token: null,         // JWT authentication token
  theme: 'light',      // Current theme ('light' or 'dark')
  setCredentials: fn,  // Set user and token
  logout: fn,          // Clear user and token
  setTheme: fn,        // Set theme
  toggleTheme: fn      // Toggle between light and dark
}
```

**Features:**
- Persists data to sessionStorage
- Used for authentication state
- Theme preference storage
- Functions to update state

**Example Usage:**
```javascript
import { useAuthStore } from '../../ZustandStore/zustandStore';

const { theme, setTheme, toggleTheme } = useAuthStore();
```

---

## Context API

### AppContext (`context/AppContext.jsx`)

**Purpose**: Global application state management

**Context Value Object:**
```javascript
{
  navigate: useNavigate(),           // React Router navigation
  user: User | null,                 // Current user
  setUser: setState,                 // Update user
  fetchUser: fn,                     // Fetch user from API
  chats: Chat[],                     // User's chats
  setChats: setState,                // Update chats
  selectedChat: Chat | null,         // Currently selected chat
  setSelectedChat: setState,          // Update selected chat
  theme: string,                     // Current theme
  setTheme: fn,                      // Update theme
  createNewChat: fn,                 // Create new chat
  loadingUser: boolean,              // User loading state
  fetchUsersChats: fn,               // Fetch user's chats
  token: string | null,              // JWT token
  setToken: setState,                // Update token
  axios: axiosInstance               // Configured axios instance
}
```

### API Axios Configuration

```javascript
axios.defaults.baseURL = import.meta.env.VITE_SERVER_URL;
```

### Key Functions:

#### `fetchUser()`
- Calls `/api/user/data` endpoint
- Updates user state with response
- Handles errors with toast notifications

#### `fetchUsersChats()`
- Calls `/api/chat/get` endpoint
- Updates chats state
- Auto-creates chat if none exist
- Sets first chat as selected

#### `createNewChat()`
- Calls `/api/chat/create` endpoint
- Refreshes chat list
- Navigates to home route

---

## API Integration

### Base Configuration

```javascript
// Client/src/context/AppContext.jsx
axios.defaults.baseURL = import.meta.env.VITE_SERVER_URL;
```

### API Endpoints

#### User Management
```javascript
// Register
POST /api/user/register
Body: { name, email, password }
Response: { success, token }

// Login
POST /api/user/login
Body: { email, password }
Response: { success, token }

// Get User Data
GET /api/user/data
Headers: { Authorization: token }
Response: { success, user }

// Get Published Images
GET /api/user/published-images
Headers: { Authorization: token }
Response: { success, images }
```

#### Chat Management
```javascript
// Create Chat
GET /api/chat/create
Headers: { Authorization: token }
Response: { success, messages }

// Get Chats
GET /api/chat/get
Headers: { Authorization: token }
Response: { success, chats }

// Delete Chat
DELETE /api/chat/delete
Headers: { Authorization: token }
Body: { chatId }
Response: { success, message }
```

#### Messages
```javascript
// Send Text Message
POST /api/message/text
Headers: { Authorization: token }
Body: { chatId, prompt, isPublished }
Response: { success, reply }

// Generate Image
POST /api/message/image
Headers: { Authorization: token }
Body: { chatId, prompt, isPublished }
Response: { success, reply }
```

#### Credits
```javascript
// Get Plans
GET /api/credit/plan
Response: { success, plans }

// Purchase Plan
POST /api/credit/purchase
Headers: { Authorization: token }
Body: { planName, userId }
Response: { success, url }

// Confirm Purchase
POST /api/credit/confirm
Body: { transactionId }
Response: { success, message }
```

---

## Features & Functionality

### 1. Authentication System
**Flow:**
1. User navigates to `/` without token
2. Login component displays (signup/login options)
3. User enters credentials and submits
4. API validates and returns token
5. Token stored in localStorage
6. User state updated in context
7. App redirects to chat interface

**Token Storage:**
- Stored in `localStorage.token`
- Retrieved on app load
- Included in all API requests via Authorization header

### 2. Chat Management
**Features:**
- Create new chats
- View chat history (sorted by latest)
- Select and view specific chat
- Delete chats with confirmation
- Search chats by first message content

**Auto-Features:**
- Auto-creates first chat on signup
- Auto-loads first chat
- Auto-loads messages when chat selected
- Updates sidebar in real-time

### 3. Message Processing
**Text Message Flow:**
```
1. User types prompt → State updated
2. User clicks send → onSubmit() triggered
3. Prompt cleared, loading set to true
4. User message added to messages array
5. API call: POST /api/message/text
6. Response contains AI reply
7. Reply added to messages array
8. Credits decremented by 1
9. Loading set to false
```

**Image Generation Flow:**
```
1. User selects 'Image' mode
2. Checkbox appears: "Publish to Community"
3. User enters prompt and submits
4. Similar to text but:
   - isPublished state included in request
   - Credits decremented by 2 (not 1)
   - Response contains image URL
```

### 4. Credit System
**Initial Credits:** 20 (on user signup)

**Credit Costs:**
- Text generation: 1 credit
- Image generation: 2 credits

**Purchase Plans:**
| Plan | Price | Credits |
|------|-------|---------|
| Basic | $10 | 100 |
| Pro | $20 | 500 |
| Premium | $30 | 1000 |

**Purchase Flow:**
1. User navigates to `/credits`
2. Plans fetched from `/api/credit/plan`
3. User clicks "Buy Now"
4. POST to `/api/credit/purchase`
5. Stripe checkout URL returned
6. Redirect to Stripe
7. User completes payment
8. Stripe redirects to `/loading?transactionId=xxx`
9. Confirm endpoint verifies payment
10. Credits added to user account

### 5. Theme System
**Themes:** Light & Dark

**Implementation:**
- Stored in Zustand store
- Persisted in sessionStorage
- Class-based CSS using `dark:` prefix (Tailwind)

**Toggle Function:**
```javascript
const toggleTheme = () => {
  setTheme(theme === 'dark' ? 'light' : 'dark');
  // Document class updated in useEffect
  document.documentElement.classList.add/remove('dark');
}
```

### 6. Community Gallery
**Features:**
- Display all published images
- User attribution
- Direct links to full-size images
- Hover effects with user info

**Publishing:**
- Users can publish generated images
- Checkbox in ChatBox when in image mode
- Images stored with userName

---

## User Flow

### Complete User Journey

```
START
  ↓
[No Token?]
  ├─ YES → Login Page
  │         ├─ New User? → Register
  │         │              ↓
  │         │           Create Account
  │         │              ↓
  │         │           Token Generated
  │         │              ↓
  │         └─→ Chats Loaded
  │              ↓
  │         [Auto-Create Chat if None]
  │              ↓
  └─ NO → Chat Interface
            ↓
       [Select Chat/Create New]
            ↓
       Input Prompt
            ↓
       [Choose Mode]
            ├─ Text → 1 Credit
            │         ↓
            │      AI Response
            │
            └─ Image → 2 Credits
                       ├─ Publish to Community (Optional)
                       ↓
                    Generated Image
                       ↓
                    [Published?]
                    ├─ YES → Appears in Community
                    └─ NO → Private
            ↓
       [Check Credits]
       ├─ Low Credits? → Credits Page
       │                ↓
       │           Purchase Plan
       │                ↓
       │           Stripe Checkout
       │                ↓
       │           Payment Confirmation
       │                ↓
       │           Credits Added
       │
       ├─ View Community Images
       ├─ Change Theme
       ├─ Delete Chats
       └─ Logout
            ↓
           END
```

---

## Component Interactions

### Component Dependency Graph

```
App.jsx (Root)
├── Sidebar.jsx
│   ├── Uses: useAppContext
│   ├── Uses: useNavigate (React Router)
│   └── Calls: deleteChat, logout, createNewChat
│
├── ChatBox.jsx
│   ├── Uses: useAppContext
│   ├── Uses: useRef (scroll container)
│   ├── Uses: useState
│   └── Renders: Message components
│
└── Routes
    ├── /         → ChatBox.jsx
    ├── /credits  → Credits.jsx
    │              └── Stripe Integration
    ├── /community → Community.jsx
    └── /loading   → Loading.jsx
                    └── Payment Confirmation
```

### Context Flow

```
AppContextProvider (Wrapper)
    ↓
useAppContext() (Hook)
    ↓
Used in:
├── Sidebar.jsx
├── ChatBox.jsx
├── Login.jsx
├── Credits.jsx
├── Community.jsx
└── Loading.jsx
```

### State Updates Cascade

```
User Action
    ↓
Component State Updated
    ↓
API Call (if needed)
    ↓
Response Received
    ↓
Context/Store Updated
    ↓
Re-render Components Using State
    ↓
UI Updated
    ↓
User Sees Changes
```

---

## Styling & Design

### Tailwind CSS Configuration
- **Framework**: Tailwind CSS v4.1.16
- **Mode**: Dark mode supported with `dark:` prefix
- **Build**: Integrated via Vite plugin

### Design System

#### Color Palette
```
Primary: Purple gradient (#A456F7 → #3D81F6)
Dark Background: #242124 to #000000
Light Background: White with gray accents
Accent: Purple/Blue shades
Text: Gray shades with dark mode inversion
```

#### Responsive Breakpoints
- **sm**: 640px
- **md**: 768px
- **lg**: 1024px
- **xl**: 1280px
- **2xl**: 1536px

#### Utility Classes
```
max-md:         → Applies below md breakpoint
md:hidden       → Hides on md and above
dark:           → Applies in dark mode
not-dark:invert → Inverts color in light mode
group-hover:    → Hover states for group
```

### Key Styling Patterns

#### Chat Messages
```css
User Message:
- Right-aligned
- Light gray background
- Border with purple accent

AI Message:
- Left-aligned
- Purple background with opacity
- Markdown formatted content
```

#### Dark Mode Toggle
```javascript
if(theme === 'dark'){
  document.documentElement.classList.add('dark');
} else {
  document.documentElement.classList.remove('dark');
}
```

#### Responsive Sidebar
```
Desktop: Always visible, min-width: 288px (72 * 4)
Tablet/Mobile: 
  - Hidden by default (translate-x: -100%)
  - Shown with menu toggle
  - Absolute positioning
  - Backdrop blur
```

---

## Authentication Flow

### Token-Based Authentication

#### 1. Signup Process
```javascript
POST /api/user/register
Body: { name, email, password }
├─ Server hashes password
├─ Creates user document
├─ Generates JWT token
└─ Returns { success: true, token }

// Client
├─ Stores token in localStorage
├─ Sets token in context
├─ Triggers fetchUser()
└─ Redirects to chat
```

#### 2. Login Process
```javascript
POST /api/user/login
Body: { email, password }
├─ Server finds user by email
├─ Compares password hash
├─ Generates JWT token
└─ Returns { success: true, token }

// Client
├─ Stores token in localStorage
├─ Sets token in context
├─ Triggers fetchUser()
└─ Redirects to chat
```

#### 3. Token Validation
```javascript
// On App Load
useEffect(() => {
  if(token) {
    fetchUser()  // Validates token
  } else {
    setUser(null)
    setLoadingUser(false)
  }
}, [token])

// API Calls
axios.defaults.headers.common['Authorization'] = token
```

#### 4. Logout Process
```javascript
logout() {
  localStorage.removeItem('token')  // Clear storage
  setToken(null)                    // Clear context
  // User state auto-clears due to useEffect
}
```

---

## Error Handling

### Toast Notifications
Uses **React Hot Toast** for user feedback

#### Error Types
```javascript
// API Errors
toast.error(error.message)

// Success Messages
toast.success('Logged out successfully')

// Loading States
toast.promise(deleteChat(), {
  loading: 'deleting...',
  success: 'deleted',
  error: 'error'
})

// Info Messages
toast('Login to create new chat')
```

### Error Scenarios

#### Authentication Errors
- Invalid email/password → "Invalid email and password"
- User not found → "User already exists" (register)
- Token expired → Auto-logout on API error

#### Chat Errors
- Chat not found → "Chat not found"
- Delete confirmation cancelled → No action
- Delete fails → Error toast displayed

#### API Errors
- Network error → Caught in try-catch
- Server error → Error message displayed
- Invalid response → Generic error toast

#### Validation Errors
- Empty prompt → Form required attribute
- Login without credentials → Form validation
- Purchase without user → "User not logged in!"

### Error Recovery
- Users can retry actions
- Messages cleared on submission (prevent duplicates)
- Token refresh on next API call
- Graceful fallbacks displayed

---

## Performance & Best Practices

### Optimization Techniques

#### 1. Component Memoization
```javascript
// Message component renders per message
// ChatBox passes unique key for each
{messages.map((message, index) => 
  <Message key={index} message={message} />
)}
```

#### 2. Lazy Loading
```javascript
// Messages loaded when chat selected
useEffect(() => {
  if(selectedChat) {
    setMessages(selectedChat.messages)
  }
}, [selectedChat])
```

#### 3. Auto-Scroll Optimization
```javascript
// Only scrolls when messages change
useEffect(() => {
  if(containerRef.current){
    containerRef.current.scrollTo({
      top: containerRef.current.scrollHeight,
      behavior: "smooth",
    })
  }
}, [messages])
```

#### 4. Input Debouncing
- Search field updates instantly (lightweight)
- No debouncing needed for small chat lists

### Best Practices Followed

✅ **Component Structure**
- Functional components with hooks
- Separation of concerns
- Reusable components
- Props drilling minimized via context

✅ **State Management**
- Context for global state
- Local state for component-specific data
- Zustand for persistent user preferences

✅ **Code Organization**
- Assets centralized in assets.js
- Components logically grouped
- Routes organized in App.jsx
- Config in separate files

✅ **API Calls**
- Centralized axios configuration
- Token included in headers
- Error handling on all calls
- Loading states for UX

✅ **Performance**
- Vite for fast builds
- Code splitting via routes
- Minimal re-renders
- Efficient state updates

✅ **Security**
- Token stored securely (localStorage)
- Auth middleware on backend (enforced)
- Passwords hashed on backend
- HTTPS ready (Vercel deployment)

✅ **UX/DX**
- Toast notifications for feedback
- Loading indicators for async operations
- Responsive design for all devices
- Smooth transitions and animations
- Dark mode support

---

## Development Workflow

### Running Locally
```bash
cd client
npm install
npm run dev
# Server runs on http://localhost:5173
```

### Building for Production
```bash
npm run build
# Creates optimized build in dist/
```

### Deployment (Vercel)
```bash
# vercel.json configured
# Deploy via: vercel deploy
```

### Code Quality
```bash
npm run lint
# Checks for ESLint violations
```

---

## Troubleshooting Guide

### Issue: "Not enough credits"
- **Cause**: User ran out of credits
- **Solution**: Navigate to /credits and purchase a plan

### Issue: "Chat not found"
- **Cause**: Chat deleted or invalid ID
- **Solution**: Create new chat, reload page

### Issue: Dark mode not persisting
- **Cause**: sessionStorage cleared
- **Solution**: Use localStorage (modify zustandStore)

### Issue: Images not generating
- **Cause**: ImageKit API error or insufficient credits
- **Solution**: Check credits, verify API keys on backend

### Issue: Stripe redirect fails
- **Cause**: Invalid transaction ID in URL
- **Solution**: Try purchase again, check backend logs

### Issue: "Token failed" on API call
- **Cause**: Expired token or invalid token
- **Solution**: Logout and login again

---

## Future Enhancements

1. **Real-time Chat** - WebSocket integration for live updates
2. **User Profiles** - Profile customization and settings
3. **Chat Sharing** - Share chats with other users
4. **Voice Input** - Speech-to-text for prompts
5. **Export Chats** - Download chat history as PDF/JSON
6. **Favorites** - Mark and organize favorite chats
7. **Analytics** - User analytics dashboard
8. **Notification System** - Real-time notifications
9. **Advanced Search** - Full-text search across chats
10. **Mobile App** - Native mobile application

---

## Conclusion

The QuickGPT frontend is a comprehensive, well-structured React application that provides a seamless user experience for AI-powered interactions. It demonstrates modern React patterns, responsive design, and professional state management practices.

For more information or issues, refer to the backend documentation and API specifications.

---

**Last Updated**: November 22, 2025
**Version**: 1.0.0
**Status**: Active Development
