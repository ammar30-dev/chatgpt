# QuickGPT - Backend Server Documentation

## Table of Contents
1. [Project Overview](#project-overview)
2. [Architecture & Structure](#architecture--structure)
3. [Tech Stack](#tech-stack)
4. [Installation & Setup](#installation--setup)
5. [Environment Configuration](#environment-configuration)
6. [Database Schema](#database-schema)
7. [API Architecture](#api-architecture)
8. [Controllers & Business Logic](#controllers--business-logic)
9. [Authentication & Middleware](#authentication--middleware)
10. [Route Definitions](#route-definitions)
11. [Request/Response Flow](#requestresponse-flow)
12. [Data Flow Diagrams](#data-flow-diagrams)
13. [User Management](#user-management)
14. [Chat Management](#chat-management)
15. [Message Processing](#message-processing)
16. [Credits & Payments](#credits--payments)
17. [Error Handling](#error-handling)
18. [Security Best Practices](#security-best-practices)
19. [Deployment](#deployment)
20. [Troubleshooting](#troubleshooting)

---

## Project Overview

**QuickGPT Backend** is a Node.js/Express server that provides RESTful APIs for:
- User authentication and management
- Chat creation and management
- AI message generation (text and image)
- Credit-based payment system
- Stripe payment integration
- Community image management

The server integrates with multiple external services:
- **MongoDB**: NoSQL database for data persistence
- **Google Gemini API**: For AI text generation
- **ImageKit**: For AI image generation and storage
- **Stripe**: For payment processing
- **JWT**: For token-based authentication

---

## Architecture & Structure

```
server/
├── configs/                    # Configuration files
│   ├── db.js                  # MongoDB connection
│   ├── openai.js              # Gemini API client
│   └── imageKit.js            # ImageKit client
│
├── controllers/               # Business logic handlers
│   ├── userController.js      # User auth & profile
│   ├── chatController.js      # Chat CRUD operations
│   ├── messageController.js   # Message generation (text/image)
│   ├── creditsController.js   # Credit plans & purchases
│   └── webhooks.js            # Stripe webhooks
│
├── middlewares/               # Request interceptors
│   └── auth.js                # JWT authentication
│
├── models/                    # Mongoose schemas
│   ├── User.js                # User schema
│   ├── Chat.js                # Chat schema
│   └── Transaction.js         # Payment transaction schema
│
├── routes/                    # API endpoints
│   ├── userRouter.js          # User routes
│   ├── chatRoutes.js          # Chat routes
│   ├── messageRoutes.js       # Message routes
│   └── creditsRoute.js        # Credit routes
│
├── server.js                  # Main application entry point
├── package.json               # Dependencies
├── vercel.json                # Deployment configuration
└── .env                       # Environment variables (NOT TRACKED)
```

---

## Tech Stack

| Technology | Purpose | Version |
|-----------|---------|---------|
| **Node.js** | JavaScript runtime | 16+ |
| **Express.js** | Web framework | 5.1.0 |
| **MongoDB** | NoSQL database | Latest |
| **Mongoose** | ODM (Object Data Modeling) | 8.19.3 |
| **JWT** | Token authentication | 9.0.2 |
| **Bcryptjs** | Password hashing | 3.0.3 |
| **Axios** | HTTP client | 1.13.2 |
| **Stripe** | Payment processing | 19.3.0 |
| **Google Gemini** | Text generation AI | Latest |
| **ImageKit** | Image generation & storage | 6.0.0 |
| **CORS** | Cross-Origin Resource Sharing | 2.8.5 |
| **Dotenv** | Environment variables | 17.2.3 |
| **Nodemon** | Auto-restart on changes | 3.1.10 |

---

## Installation & Setup

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- MongoDB instance (local or cloud)
- Stripe account
- Google API credentials
- ImageKit account

### Installation Steps

```bash
# Navigate to server directory
cd server

# Install dependencies
npm install

# Create .env file
cp .env.example .env  # (if available)
# Or create manually with required variables (see below)

# Start development server with hot reload
npm run server

# Start production server
npm start
```

### Development Workflow

```bash
# Terminal 1: Backend
cd server
npm run server

# Terminal 2: Frontend
cd client
npm run dev

# Access the application
# Frontend: http://localhost:5173
# Backend: http://localhost:3000
```

---

## Environment Configuration

### Required Environment Variables

Create a `.env` file in the server root directory:

```env
# Database Configuration
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/quickgpt

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_change_in_production

# Google Gemini API
GEMINI_API_KEY=your_gemini_api_key

# ImageKit Configuration
IMAGEKIT_PUBLIC_KEY=your_imagekit_public_key
IMAGEKIT_PRIVATE_KEY=your_imagekit_private_key
IMAGEKIT_URL_ENDPOINT=https://ik.imagekit.io/your_imagekit_id

# Stripe Configuration
STRIPE_SECRET_KEY=sk_live_or_test_key
STRIPE_WEBHOOK_SECRET=whsec_webhook_secret

# Server Configuration
PORT=3000
NODE_ENV=development
```

### Getting API Keys

#### MongoDB Atlas
1. Create account at mongodb.com/cloud/atlas
2. Create cluster
3. Get connection string
4. Add IP address to whitelist
5. Copy URI to MONGO_URI

#### Google Gemini API
1. Visit Google AI Studio (ai.google.dev)
2. Create new API key
3. Copy to GEMINI_API_KEY

#### ImageKit
1. Sign up at imagekit.io
2. Get Public Key, Private Key
3. Get URL Endpoint
4. Configure in environment

#### Stripe
1. Create account at stripe.com
2. Get Secret Key (not publishable)
3. Create webhook endpoint
4. Get webhook secret
5. Configure both keys

---

## Database Schema

### User Model

```javascript
{
  _id: ObjectId,           // Auto-generated MongoDB ID
  name: String,            // User's full name
  email: String,           // Unique email address
  password: String,        // Hashed password (bcryptjs)
  credits: Number,         // Available credits (default: 20)
  createdAt: Date,         // Timestamp
  updatedAt: Date          // Timestamp
}
```

**Validation Rules:**
- Email: unique, required
- Password: hashed before save, minimum 6 characters (client-side)
- Name: required
- Credits: default 20 on creation

**Indexes:**
- email (unique)

**Pre-save Hooks:**
- Hash password if modified
- Never store plain-text passwords

---

### Chat Model

```javascript
{
  _id: ObjectId,
  userId: ObjectId,        // Reference to User
  userName: String,        // User's name (denormalized)
  name: String,            // Chat name (default: "New chat")
  messages: [
    {
      isImage: Boolean,    // Is content an image URL?
      isPublished: Boolean,// Visible in community?
      role: String,        // "user" or "assistant"
      content: String,     // Message text or image URL
      timestamp: Number,   // Unix timestamp in milliseconds
      _id: ObjectId        // Auto-generated
    }
  ],
  createdAt: Date,
  updatedAt: Date
}
```

**Validation Rules:**
- userId: required, must exist
- userName: required
- messages: array of objects with required fields
- Compound index: (userId, updatedAt)

**Features:**
- Messages stored as sub-documents
- Timestamps for chronological ordering
- Image URL validation
- Published flag for community sharing

---

### Transaction Model

```javascript
{
  _id: ObjectId,
  userId: ObjectId,        // Reference to User
  planId: String,          // Basic, Pro, or Premium
  amount: Number,          // Price in USD (cents: $10 = 1000)
  credits: Number,         // Credits to add
  isPaid: Boolean,         // Payment completed?
  createdAt: Date,
  updatedAt: Date
}
```

**Validation Rules:**
- userId: required
- planId: must be valid (basic, pro, premium)
- amount: required, positive
- credits: required, positive
- isPaid: default false

**Workflow:**
1. Created with isPaid: false
2. Stripe processes payment
3. Webhook updates isPaid: true
4. Credits added to user
5. Record maintained for history

---

## API Architecture

### REST API Design Principles

```
HTTP Method  URL Pattern           Purpose
─────────────────────────────────────────────────
GET          /api/resource         Read (list/get)
POST         /api/resource         Create
PUT          /api/resource/:id     Replace
PATCH        /api/resource/:id     Partial update
DELETE       /api/resource/:id     Delete
```

### Authentication Pattern

```
All protected routes require:
Header: Authorization: <JWT_TOKEN>

Example:
GET /api/user/data
Authorization: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Response Format

**Success Response:**
```javascript
{
  success: true,
  data: {
    // Response payload
  }
}
```

**Error Response:**
```javascript
{
  success: false,
  message: "Error description"
}
```

### Status Codes
- **200**: OK - Request successful
- **201**: Created - Resource created
- **400**: Bad Request - Invalid input
- **401**: Unauthorized - Invalid/missing token
- **404**: Not Found - Resource not found
- **500**: Server Error - Internal error

---

## Controllers & Business Logic

### 1. User Controller (`userController.js`)

#### Function: `generateToken(id)`
**Purpose:** Generate JWT token for user

```javascript
const generateToken = (id) => {
  return jwt.sign({id}, process.env.JWT_SECRET, {
    expiresIn: '30d'
  })
}
```

**Parameters:**
- `id`: User MongoDB ID

**Returns:** JWT token string

**Expires:** 30 days

---

#### Function: `registerUser(req, res)`
**Purpose:** Create new user account

**Endpoint:** `POST /api/user/register`

**Request Body:**
```javascript
{
  name: String,
  email: String,
  password: String
}
```

**Process:**
```
1. Extract name, email, password from request
2. Check if user exists (email lookup)
3. If exists: return error "User already exists"
4. Create new User document
   - Password auto-hashed by schema
   - Credits initialized to 20
5. Generate JWT token
6. Return { success: true, token }
```

**Response:**
```javascript
{
  success: true,
  token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Error Responses:**
```javascript
{ success: false, message: "User already exists" }
{ success: false, message: "Error message" }
```

---

#### Function: `loginUser(req, res)`
**Purpose:** Authenticate user and return token

**Endpoint:** `POST /api/user/login`

**Request Body:**
```javascript
{
  email: String,
  password: String
}
```

**Process:**
```
1. Extract email and password
2. Find user by email
3. If not found: return error
4. Compare password with hashed password (bcryptjs)
5. If mismatch: return error
6. Generate JWT token
7. Return { success: true, token }
```

**Response:**
```javascript
{
  success: true,
  token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Error Responses:**
```javascript
{ success: false, message: "Invalid email and password" }
```

---

#### Function: `getUser(req, res)`
**Purpose:** Retrieve authenticated user data

**Endpoint:** `GET /api/user/data`

**Authentication:** Required (middleware: protect)

**Process:**
```
1. Extract user from req.user (set by auth middleware)
2. Return user object
```

**Response:**
```javascript
{
  success: true,
  user: {
    _id: ObjectId,
    name: String,
    email: String,
    credits: Number
  }
}
```

---

#### Function: `getPublishedImages(req, res)`
**Purpose:** Retrieve all community images

**Endpoint:** `GET /api/user/published-images`

**Authentication:** Required

**Process:**
```javascript
1. Use MongoDB aggregation pipeline:
   {
     $unwind: "$messages"              // Flatten messages array
   },
   {
     $match: {                         // Filter for published images
       "messages.isPublished": true,
       "messages.isImage": true
     }
   },
   {
     $project: {                       // Select fields
       _id: 0,
       imageUrl: "$messages.content",
       userName: "$userName"
     }
   }

2. Reverse array (newest first)
3. Return all images
```

**Response:**
```javascript
{
  success: true,
  images: [
    {
      imageUrl: "https://...",
      userName: "User Name"
    },
    ...
  ]
}
```

---

### 2. Chat Controller (`chatController.js`)

#### Function: `createChat(req, res)`
**Purpose:** Create new chat for user

**Endpoint:** `GET /api/chat/create`

**Authentication:** Required

**Process:**
```
1. Extract userId from req.user._id
2. Create chatData object:
   {
     userId: userId,
     messages: [],
     name: "New chat",
     userName: req.user.name
   }
3. Save to database
4. Return success response
```

**Response:**
```javascript
{
  success: true,
  message: "Chat created"
}
```

---

#### Function: `getChat(req, res)`
**Purpose:** Get all chats for user

**Endpoint:** `GET /api/chat/get`

**Authentication:** Required

**Process:**
```
1. Extract userId
2. Query Chat collection:
   find({userId: userId})
3. Sort by updatedAt (newest first)
4. Return array of chats
```

**Response:**
```javascript
{
  success: true,
  chats: [
    {
      _id: ObjectId,
      userId: ObjectId,
      userName: String,
      name: String,
      messages: Array,
      updatedAt: Date
    },
    ...
  ]
}
```

---

#### Function: `deleteChat(req, res)`
**Purpose:** Delete specific chat

**Endpoint:** `DELETE /api/chat/delete`

**Authentication:** Required

**Request Body:**
```javascript
{
  chatId: ObjectId
}
```

**Process:**
```
1. Extract userId and chatId
2. Delete chat matching both:
   deleteOne({_id: chatId, userId: userId})
3. Return success
```

**Security Note:**
- Ensures user can only delete own chats
- Uses userId filter to prevent unauthorized deletion

**Response:**
```javascript
{
  success: true,
  message: "Chat Deleted"
}
```

---

### 3. Message Controller (`messageController.js`)

#### Function: `textMessageController(req, res)`
**Purpose:** Generate AI text response

**Endpoint:** `POST /api/message/text`

**Authentication:** Required

**Request Body:**
```javascript
{
  chatId: ObjectId,
  prompt: String,
  isPublished: Boolean
}
```

**Process:**
```
1. Extract userId from req.user
2. CHECK CREDITS:
   if (user.credits < 1) return error
   
3. Find chat by ID and userId
4. Add user message to chat.messages:
   {
     role: "user",
     content: prompt,
     timestamp: Date.now(),
     isImage: false
   }

5. Call Gemini API:
   openai.chat.completions.create({
     model: "gemini-2.0-flash",
     messages: [{role: "user", content: prompt}]
   })

6. Extract AI response from choices[0].message

7. Format reply:
   {
     role: "assistant",
     content: ai_response,
     timestamp: Date.now(),
     isImage: false
   }

8. Send reply to client immediately:
   res.json({success: true, reply})

9. In background:
   - Add reply to chat
   - Save chat
   - Deduct 1 credit from user
```

**Response:**
```javascript
{
  success: true,
  reply: {
    role: "assistant",
    content: "AI generated text...",
    timestamp: 1700650000000,
    isImage: false
  }
}
```

**Error Responses:**
```javascript
{ success: false, message: "Not enough credits" }
{ success: false, message: "Chat not found" }
{ success: false, message: "Error message" }
```

---

#### Function: `imageMessageController(req, res)`
**Purpose:** Generate AI image

**Endpoint:** `POST /api/message/image`

**Authentication:** Required

**Request Body:**
```javascript
{
  chatId: ObjectId,
  prompt: String,
  isPublished: Boolean
}
```

**Process:**
```
1. Extract userId
2. CHECK CREDITS:
   if (user.credits < 2) return error

3. Find chat by ID and userId
4. Validate chat exists

5. Add user message to chat.messages

6. Encode prompt for URL:
   encodedPrompt = encodeURIComponent(prompt)

7. Build ImageKit URL:
   URL = "${IMAGEKIT_ENDPOINT}/ik-genimg-prompt-${encodedPrompt}/chatgpt/${timestamp}.png?tr=w-800,h-800"

8. Fetch generated image:
   axios.get(URL, {
     responseType: "arraybuffer",
     headers: {
       Authorization: "Basic " + base64(IMAGEKIT_KEY:)
     }
   })

9. Convert to base64:
   base64Image = "data:image/png;base64," + buffer.toString("base64")

10. Upload to ImageKit media library:
    uploadResponse = imagekit.upload({
      file: base64Image,
      fileName: "${timestamp}.png",
      folder: "Chatgpt"
    })

11. Format reply:
    {
      role: "assistant",
      content: uploadResponse.url,
      timestamp: Date.now(),
      isImage: true,
      isPublished: isPublished
    }

12. Save chat with reply
13. Deduct 2 credits
14. Return reply to client
```

**Response:**
```javascript
{
  success: true,
  reply: {
    role: "assistant",
    content: "https://ik.imagekit.io/...",
    timestamp: 1700650000000,
    isImage: true,
    isPublished: true/false
  }
}
```

**Error Responses:**
```javascript
{ success: false, message: "Not enough credits" }
{ success: false, message: "Chat not found" }
{ success: false, message: "ImageKit error" }
```

---

### 4. Credits Controller (`creditsController.js`)

#### Plans Configuration
```javascript
const plans = [
  {
    _id: "basic",
    name: "Basic",
    price: 10,
    credits: 100,
    features: [...]
  },
  {
    _id: "pro",
    name: "Pro",
    price: 20,
    credits: 500,
    features: [...]
  },
  {
    _id: "premium",
    name: "Premium",
    price: 30,
    credits: 1000,
    features: [...]
  }
]
```

#### Function: `getPlans(req, res)`
**Purpose:** Get available credit plans

**Endpoint:** `GET /api/credit/plan`

**Authentication:** Not required

**Response:**
```javascript
{
  success: true,
  plans: [
    {
      _id: "basic",
      name: "Basic",
      price: 10,
      credits: 100,
      features: ["100 text generations", ...]
    },
    ...
  ]
}
```

---

#### Function: `purchasePlan(req, res)`
**Purpose:** Initiate Stripe checkout for credit purchase

**Endpoint:** `POST /api/credit/purchase`

**Authentication:** Required

**Request Body:**
```javascript
{
  planName: String,  // "Basic", "Pro", or "Premium"
  userId: ObjectId
}
```

**Process:**
```
1. Find plan by name
2. Validate plan exists

3. Create Transaction record:
   {
     userId: userId,
     planId: plan._id,
     amount: plan.price,
     credits: plan.credits,
     isPaid: false
   }

4. Create Stripe checkout session:
   {
     line_items: [
       {
         price_data: {
           currency: "usd",
           unit_amount: plan.price * 100,  // Convert to cents
           product_data: {name: plan.name}
         },
         quantity: 1
       }
     ],
     mode: 'payment',
     success_url: "http://localhost:5173/loading?transactionId=${transaction._id}",
     cancel_url: "http://localhost:5173/",
     metadata: {
       transactionId: transaction._id.toString(),
       appId: "chatgpt"
     }
   }

5. Return Stripe checkout URL to client
```

**Response:**
```javascript
{
  success: true,
  url: "https://checkout.stripe.com/pay/cs_xxx..."
}
```

---

#### Function: `confirmPurchase(req, res)`
**Purpose:** Confirm payment and add credits

**Endpoint:** `POST /api/credit/confirm`

**Authentication:** Not required (used from redirect)

**Request Body:**
```javascript
{
  transactionId: ObjectId
}
```

**Process:**
```
1. Find transaction by ID
2. Validate exists

3. Check if already paid:
   if (isPaid) return "Already paid"

4. Update user credits:
   User.findByIdAndUpdate(
     transaction.userId,
     {$inc: {credits: transaction.credits}}
   )

5. Mark transaction as paid:
   transaction.isPaid = true
   transaction.save()

6. Return success
```

**Response:**
```javascript
{
  success: true,
  message: "Payment confirmed, credits updated"
}
```

---

### 5. Webhooks Controller (`webhooks.js`)

#### Function: `stripeWebhook(req, res)`
**Purpose:** Handle Stripe payment events

**Endpoint:** `POST /api/stripe`

**Authentication:** Verified via Stripe signature

**Process:**
```
1. Construct event from request:
   event = stripe.webhooks.constructEvent(
     req.body,
     sig (from headers),
     WEBHOOK_SECRET
   )
   // Validates signature and integrity

2. Handle event type:
   if (event.type === "checkout.session.completed") {
     
     const session = event.data.object
     const {transactionId, appId} = session.metadata

     if (appId === "chatgpt") {
       const transaction = await Transaction.findOne({
         _id: transactionId,
         isPaid: false
       })

       if (transaction) {
         // Add credits to user
         await User.updateOne(
           {_id: transaction.userId},
           {$inc: {credits: transaction.credits}}
         )

         // Mark as paid
         transaction.isPaid = true
         await transaction.save()
       }
     }
   }

3. Return success acknowledgment
```

**Security:**
- Signature verification prevents forged webhooks
- Only processes unpaid transactions
- Idempotent (safe to retry)

**Response:**
```javascript
{
  received: true
}
```

---

## Authentication & Middleware

### Auth Middleware (`middlewares/auth.js`)

#### Function: `protect(req, res, next)`
**Purpose:** Verify JWT token and authenticate request

**Usage:** Applied to protected routes

**Process:**
```
1. Extract token from request header:
   token = req.headers.authorization

2. Verify token:
   decoded = jwt.verify(token, JWT_SECRET)
   userId = decoded.id

3. Find user by ID:
   user = User.findById(userId)

4. Check user exists:
   if (!user) return error "user not found"

5. Attach user to request:
   req.user = user

6. Call next middleware/controller:
   next()
```

**Error Handling:**
```javascript
// Invalid/expired token
res.status(401).json({message: "Not authorized, token failed"})

// User not found
res.json({success: false, message: "not authorized, user not found"})
```

**Token Structure:**
```javascript
{
  id: ObjectId,      // User ID
  iat: timestamp,    // Issued at
  exp: timestamp     // Expires at (30 days)
}
```

---

## Route Definitions

### User Routes (`routes/userRouter.js`)

```javascript
POST   /api/user/register       → registerUser()
POST   /api/user/login          → loginUser()
GET    /api/user/data           → protect → getUser()
GET    /api/user/published-images → protect → getPublishedImages()
```

### Chat Routes (`routes/chatRoutes.js`)

```javascript
GET    /api/chat/create         → protect → createChat()
GET    /api/chat/get            → protect → getChat()
DELETE /api/chat/delete         → protect → deleteChat()
```

### Message Routes (`routes/messageRoutes.js`)

```javascript
POST   /api/message/text        → protect → textMessageController()
POST   /api/message/image       → protect → imageMessageController()
```

### Credit Routes (`routes/creditsRoute.js`)

```javascript
GET    /api/credit/plan         → getPlans()
POST   /api/credit/purchase     → protect → purchasePlan()
POST   /api/credit/confirm      → confirmPurchase()
```

### Stripe Webhook

```javascript
POST   /api/stripe              → stripeWebhook()
```

---

## Request/Response Flow

### Complete User Journey Flow

```
┌─────────────────────────────────────────────────────────────┐
│                    USER REGISTRATION FLOW                    │
└─────────────────────────────────────────────────────────────┘

1. CLIENT SENDS REQUEST
   POST /api/user/register
   {name: "John", email: "john@example.com", password: "password"}
         ↓
2. SERVER RECEIVES REQUEST
   Express parses JSON body
   req.body = {name, email, password}
         ↓
3. CONTROLLER PROCESSES
   registerUser(req, res)
   ├─ Check if email exists
   │  └─ SELECT * FROM users WHERE email = ?
   │     → No results found
   ├─ Create new user
   │  └─ CREATE user {name, email, hashed_password, credits: 20}
   │     Password hashed by pre-save hook
   └─ Generate token
      └─ JWT.sign({id: user._id}, SECRET, {expiresIn: '30d'})
             ↓
4. SERVER SENDS RESPONSE
   {success: true, token: "eyJ..."}
         ↓
5. CLIENT RECEIVES RESPONSE
   ├─ Store token in localStorage
   ├─ Set token in context
   └─ Trigger fetchUser()
             ↓
6. CLIENT SENDS AUTHENTICATED REQUEST
   GET /api/user/data
   Headers: {Authorization: token}
         ↓
7. MIDDLEWARE PROCESSES
   protect() middleware
   ├─ Extract token from headers
   ├─ Verify JWT signature
   ├─ Extract userId
   ├─ Find user by ID
   └─ Set req.user = user
             ↓
8. CONTROLLER PROCESSES
   getUser(req, res)
   └─ Return req.user
             ↓
9. SERVER SENDS RESPONSE
   {success: true, user: {...}}
         ↓
10. CLIENT DISPLAYS USER INFO
    Update state, show dashboard
```

---

## Data Flow Diagrams

### Text Message Generation Flow

```
┌────────────────────────────────────────────────────────────────┐
│                 TEXT MESSAGE GENERATION FLOW                    │
└────────────────────────────────────────────────────────────────┘

CLIENT                          SERVER                          API
  │                               │                              │
  ├─ User types prompt           │                              │
  ├─ Click send                  │                              │
  │                              │                              │
  ├─ POST /api/message/text ────>│                              │
  │  {chatId, prompt}            │                              │
  │                              ├─ Check credits              │
  │                              │  └─ credits >= 1? ✓          │
  │                              │                              │
  │                              ├─ Find chat                  │
  │                              │  └─ Chat.findOne()          │
  │                              │                              │
  │                              ├─ Add user message           │
  │                              │  └─ chat.messages.push()    │
  │                              │                              │
  │                              ├─ Call Gemini API ──────────>│
  │                              │  {model, messages, prompt}  │
  │                              │                            │
  │                              │<──── AI Response ───────────│
  │                              │  {role: "assistant", ...}   │
  │                              │                              │
  │                              ├─ Format reply               │
  │                              │  ├─ role: "assistant"       │
  │                              │  ├─ content: AI response     │
  │                              │  └─ timestamp: now()         │
  │                              │                              │
  │<──── {success, reply} ────────│                              │
  │                              │ [Background Tasks]           │
  │ Show AI response             ├─ Save chat                  │
  │ to messages                  │ Update DB                   │
  │ Display loading done         │                              │
  │                              ├─ Deduct credits            │
  │                              │ User.updateOne()            │
  │                              │                              │
  │ Display "20/21" credits      │ Confirm complete            │
  │                              │                              │
```

### Image Generation with Publishing Flow

```
┌────────────────────────────────────────────────────────────────┐
│           IMAGE GENERATION WITH COMMUNITY PUBLISH FLOW          │
└────────────────────────────────────────────────────────────────┘

CLIENT                    SERVER               IMAGEKIT         DB
  │                         │                    │              │
  ├─ Select "Image" mode   │                    │              │
  ├─ Check publish box    │                    │              │
  ├─ Enter prompt         │                    │              │
  └─ Click send          │                    │              │
           │               │                    │              │
           ├─ Validate credits ───────────────>│              │
           │ (need 2)     │                    │              │
           │ ✓            │                    │              │
           │               │                    │              │
           ├─ Find chat   │                    │              │
           │               │                    │              │
           ├─ Add user msg│                    │              │
           │               │                    │              │
           ├─ Encode prompt
           │               │                    │              │
           ├─ Build ImageKit URL
           │               │ GET AI Image ────>│              │
           │               │                   │ Generate     │
           │               │                   │ Image        │
           │               │<──── Binary ──────│              │
           │               │                   │              │
           ├─ Convert to base64
           │               │                    │              │
           ├─ Upload to ImageKit ─────────────>│              │
           │               │                   │ Upload &     │
           │               │<──── URL ─────────│ Store        │
           │               │                    │              │
           ├─ Create reply object
           │  ├─ role: assistant
           │  ├─ content: image URL
           │  ├─ isImage: true
           │  └─ isPublished: true/false
           │               │                    │              │
           │<─── Reply ────│                    │              │
           │               │                    │              │
           │ Show image    │ [Background]       │              │
           │ in chat       ├─ Add to chat.messages ────────────>│
           │               │                    │ Save Chat   │
           │               │                    │              │
           │               ├─ Deduct 2 credits────────────────>│
           │               │                    │ Update User │
           │               │                    │              │
           │               ├─ Chat marked      │              │
           │               │ for publishing    │              │
           │               │ (if isPublished)  │              │
           │               │                    │              │
           │ [Community]   │                    │              │
           │ Can view image (if published)      │              │
           │                                    │              │
```

### Payment & Credit Purchase Flow

```
┌──────────────────────────────────────────────────────────────────┐
│              STRIPE PAYMENT & CREDIT PURCHASE FLOW                │
└──────────────────────────────────────────────────────────────────┘

CLIENT              SERVER               STRIPE              DB
  │                   │                    │                 │
  ├─ Click "Buy Now" │                    │                 │
  │  (Basic Plan)    │                    │                 │
  │                  │                    │                 │
  ├─ POST /credit/purchase ───────────────>│                 │
  │  {planName, userId}                    │                 │
  │                  │                    │                 │
  │                  ├─ Create Transaction ──────────────────>│
  │                  │ {userId, planId, amount, credits,    │
  │                  │  isPaid: false}                       │
  │                  │                    │ Saved in DB
  │                  │                    │                 │
  │                  ├─ Create Stripe Session ──────────────>│
  │                  │ {line_items, mode, success_url,      │
  │                  │  cancel_url, metadata}               │
  │                  │                    │ Session created │
  │                  │                    │ with transactionId
  │                  │<───── Checkout URL ──────────────────│
  │                  │                    │                 │
  │<─ URL ─────────────                   │                 │
  │                  │                    │                 │
  │ Redirect to Stripe
  ├─ User at Stripe checkout ───────────────────>│          │
  │ ├─ Enter payment details                   │          │
  │ └─ Click "Pay"                             │          │
  │                  │                    │ Process payment │
  │                  │                    │ charge card     │
  │                  │                    │ success ✓       │
  │                  │                    │                 │
  │                  │<─ Payment Event ─────────────────────│
  │                  │ (via webhook)                        │
  │                  │ checkout.session.completed          │
  │                  │                    │                 │
  │                  ├─ Process webhook   │                 │
  │                  │ ├─ Verify signature│                 │
  │                  │ ├─ Find transaction│                 │
  │                  │ ├─ Add credits ───────────────────────>│
  │                  │ │ User.updateOne(credits += 100)     │
  │                  │ └─ Mark paid ─────────────────────────>│
  │                  │    Transaction.isPaid = true         │
  │                  │                    │                 │
  │ Stripe redirects to:                  │                 │
  │ /loading?transactionId=xxx ──────────────>│             │
  │                  │                    │                 │
  │                  ├─ POST /credit/confirm ──────────────>│
  │                  │  {transactionId}                     │
  │                  │                    │                 │
  │                  │ [Display "Payment successful"]        │
  │                  │ [Auto-redirect after 8s]             │
  │                  │                    │                 │
  │ Success page     │ Verify transaction│                 │
  │ Home redirect    │                    │                 │
  │                  │ Credits added: ────>│ Credit balance │
  │ Can use new      │ 20 → 120            │ updated        │
  │ credits!         │                    │                 │
  │                  │                    │                 │
```

### Chat Selection & Message Display Flow

```
┌─────────────────────────────────────────────────────────────┐
│         CHAT SELECTION & MESSAGE DISPLAY FLOW               │
└─────────────────────────────────────────────────────────────┘

SIDEBAR                    CONTEXT              CHATBOX
  │                          │                    │
  ├─ Display recent chats    │                    │
  │  [Chat 1]                │                    │
  │  [Chat 2]                │                    │
  │  [Chat 3]                │                    │
  │                          │                    │
  ├─ User clicks Chat 2     │                    │
  │                          │                    │
  ├─ setSelectedChat(chat2) ─>│                    │
  │                          │                    │
  │                          ├─ Update selectedChat
  │                          │  state             │
  │                          │                    │
  │                          └───────────────────>│
  │                          Chat data available │
  │                          in AppContext       │
  │                          │                    │
  │                          │ useEffect()       │
  │                          │ [selectedChat]    │
  │                          │                    │
  │                          │ ├─ Load messages  │
  │                          │ │ from chat2      │
  │                          │ └─ setMessages(...)
  │                          │                    │
  │                          │<────────────────────
  │                          │ Messages loaded   │
  │                          │ Component renders │
  │                          │                    │
  │ Chat list item           │ Display messages  │
  │ highlighted              │ with timestamps   │
  │ Menu closes (mobile)     │ Show AI responses │
  │ Scroll to bottom         │ with formatting   │
  │                          │                    │
  │                          │ useEffect()       │
  │                          │ [messages]        │
  │                          │ Auto-scroll to    │
  │                          │ latest message    │
  │                          │                    │
```

---

## User Management

### User Lifecycle

```
1. SIGNUP
   ├─ User provides name, email, password
   ├─ Server creates User document
   ├─ Password hashed (bcryptjs)
   ├─ Credits initialized: 20
   ├─ JWT token generated
   └─ User logged in

2. ACTIVE STATE
   ├─ Token stored in client
   ├─ Included in all API requests
   ├─ User can:
   │  ├─ Create chats
   │  ├─ Send messages
   │  ├─ Generate images
   │  ├─ Purchase credits
   │  └─ View community
   └─ Credits deducted per action

3. CREDIT MANAGEMENT
   ├─ Text message: -1 credit
   ├─ Image generation: -2 credits
   ├─ Purchase adds credits
   │  ├─ Basic: +100 credits
   │  ├─ Pro: +500 credits
   │  └─ Premium: +1000 credits
   └─ Tracking in User.credits field

4. LOGOUT
   ├─ Client removes token
   ├─ Session cleared
   ├─ Data persists on server
   └─ Can login again anytime
```

### Password Security

```javascript
// Hashing (Pre-save middleware)
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Verification (Login)
const isMatch = await bcrypt.compare(
  inputPassword,
  storedHashedPassword
);
```

---

## Chat Management

### Chat Lifecycle

```
1. CREATE
   ├─ User clicks "New Chat"
   ├─ POST /api/chat/create
   ├─ Chat document created
   │  ├─ userId: current user
   │  ├─ userName: current user name
   │  ├─ name: "New chat"
   │  └─ messages: []
   └─ Returned to client

2. POPULATE MESSAGES
   ├─ User sends messages/generates images
   ├─ Each message added to chat.messages
   ├─ Chat.updatedAt: timestamp
   └─ Chat persisted to database

3. VIEW HISTORY
   ├─ GET /api/chat/get
   ├─ Returns all user chats (sorted newest first)
   ├─ Each chat includes full message history
   └─ Client displays in sidebar

4. SELECT CHAT
   ├─ User clicks chat in sidebar
   ├─ Chat marked as selected
   ├─ Messages loaded in ChatBox
   └─ User can continue conversation

5. DELETE CHAT
   ├─ User clicks delete icon
   ├─ Confirmation dialog
   ├─ DELETE /api/chat/delete
   ├─ Chat removed from database
   ├─ Chat list refreshed
   └─ Auto-select first remaining chat (or create new)
```

---

## Message Processing

### Message Types

#### 1. User Messages
```javascript
{
  role: "user",
  content: "What is AI?",
  timestamp: 1700650000000,
  isImage: false,
  isPublished: false
}
```

#### 2. AI Text Responses
```javascript
{
  role: "assistant",
  content: "AI stands for Artificial Intelligence...",
  timestamp: 1700650005000,
  isImage: false,
  isPublished: false
}
```

#### 3. Generated Images
```javascript
{
  role: "assistant",
  content: "https://ik.imagekit.io/abc123/image.png",
  timestamp: 1700650010000,
  isImage: true,
  isPublished: true  // Only if user checked publish
}
```

### Message Flow Summary

```
User Input → Validation → Processing → Response → Save → Return
```

---

## Credits & Payments

### Credit Cost Model

```
ACTION                  COST    DESCRIPTION
─────────────────────────────────────────────
Text Message            1       AI text generation
Image Generation        2       AI image generation
Community Publish       0       No additional cost
```

### Purchase Plans

| Plan | Price | Credits | Value |
|------|-------|---------|-------|
| Basic | $10 | 100 | $0.10 per credit |
| Pro | $20 | 500 | $0.04 per credit |
| Premium | $30 | 1000 | $0.03 per credit |

### Payment Processing

```javascript
1. User selects plan
2. Click "Buy Now"
3. Create transaction (isPaid: false)
4. Generate Stripe checkout URL
5. Client redirected to Stripe
6. User enters card details
7. Stripe processes payment
8. Webhook notifies server
9. Transaction marked paid
10. Credits added to user
11. Client redirected to confirmation
12. Success message displayed
```

---

## Error Handling

### Error Categories

#### 1. Authentication Errors
```javascript
"Invalid email and password"
"not authorized, user not found"
"Not authorized, token failed"
```

#### 2. Validation Errors
```javascript
"User already exists"
"Invalid Plan"
"Chat not found"
```

#### 3. Business Logic Errors
```javascript
"Not enough credits"
"Transaction not found"
"Transaction already paid"
```

#### 4. Server Errors
```javascript
"Internal Server Error"
Generic error messages logged internally
```

### Error Response Format

```javascript
{
  success: false,
  message: "Descriptive error message"
}
```

---

## Security Best Practices

### 1. Authentication Security
✅ JWT tokens with 30-day expiration
✅ Tokens validated on every protected request
✅ Passwords hashed with bcryptjs (salt 10)
✅ Never store plain-text passwords

### 2. Data Validation
✅ Input validation on all endpoints
✅ Type checking on request bodies
✅ User ID verification (prevent accessing others' data)
✅ Chat ID ownership verification

### 3. Authorization
✅ Protected middleware on sensitive routes
✅ User can only access own chats
✅ User can only delete own chats
✅ User can only view own profile

### 4. API Security
✅ CORS configured
✅ Express JSON parser limits
✅ Stripe webhook signature verification
✅ Environment variables for secrets

### 5. Database Security
✅ MongoDB connection uses credentials
✅ Unique indexes on sensitive fields (email)
✅ User ID stored in all user-specific records
✅ Query filters prevent data leakage

### 6. Payment Security
✅ Stripe handles card data (PCI compliant)
✅ Server never touches card details
✅ Webhook signature verification
✅ Idempotent payment processing (safe retries)

---

## Deployment

### Deployment Options

#### 1. Vercel (Recommended)
```bash
# Configuration in vercel.json already set up
vercel deploy

# Automatic deployment on git push (if connected)
```

#### 2. Heroku
```bash
heroku create chatgpt-backend
heroku config:set MONGO_URI=<uri>
heroku config:set JWT_SECRET=<secret>
# ... set other env vars
git push heroku main
```

#### 3. Railway / Render
- Similar process to Heroku
- Set environment variables in dashboard
- Connect GitHub repo for auto-deploy

#### 4. Docker (Self-hosted)
```dockerfile
FROM node:18
WORKDIR /app
COPY package.json .
RUN npm install --production
COPY . .
EXPOSE 3000
CMD ["npm", "start"]
```

### Environment Variables (Production)
```env
# Use strong, random values
JWT_SECRET=<strong-random-string>
MONGO_URI=<production-mongodb-url>
STRIPE_SECRET_KEY=sk_live_<key>
STRIPE_WEBHOOK_SECRET=whsec_<key>
# ... other keys
```

---

## Troubleshooting

### Issue: "Cannot find module 'dotenv'"
```bash
npm install dotenv
# Ensure it's in package.json dependencies
```

### Issue: MongoDB Connection Fails
```
Check:
1. MONGO_URI format (mongodb+srv://...)
2. IP address whitelisted in Atlas
3. Username/password correct
4. Network connectivity
```

### Issue: "Invalid email and password" on Login
```
Check:
1. User exists in database
2. Password correct
3. Email format valid
4. No extra spaces in credentials
```

### Issue: "Not enough credits"
```
Check:
1. User credits actually zero
2. Cost calculation correct (1 for text, 2 for image)
3. Credits updated after purchase
```

### Issue: Stripe Webhook Not Working
```
Check:
1. Webhook endpoint configured in Stripe dashboard
2. Webhook secret matches STRIPE_WEBHOOK_SECRET
3. Endpoint publicly accessible
4. Request body is raw JSON
```

### Issue: Images Not Generating
```
Check:
1. ImageKit credentials correct
2. ImageKit account has quota
3. Prompt encoding working
4. IMAGEKIT_PRIVATE_KEY includes "-----BEGIN...-----END-----"
```

### Issue: CORS Errors
```
Check:
1. CORS middleware enabled in server.js
2. Frontend URL allowed in CORS config
3. Preflight requests handled (OPTIONS)
4. Credentials mode set correctly on client
```

---

## Conclusion

The QuickGPT backend is a robust, production-ready Node.js application with comprehensive APIs for an AI chat platform. It demonstrates modern backend development practices including:

- RESTful API design
- JWT authentication
- Third-party service integration
- Payment processing
- Error handling
- Security best practices

For questions or issues, refer to troubleshooting section or check server logs for detailed error messages.

---

**Last Updated**: November 22, 2025
**Version**: 1.0.0
**Status**: Active Development
**Environment**: Node.js 16+ | Express 5.1.0 | MongoDB 8.19.3
