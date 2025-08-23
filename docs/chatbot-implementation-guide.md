# Chatbot Implementation Guide - Prompt Studio

This comprehensive guide documents the complete chatbot implementation for the AI-powered Prompt Engineering Studio. Use this guide to understand the architecture and implement similar chatbot systems.

## Table of Contents
1. [Architecture Overview](#architecture-overview)
2. [Database Schema](#database-schema)
3. [Frontend Components](#frontend-components)
4. [Backend API Routes](#backend-api-routes)
5. [State Management](#state-management)
6. [AI Integration](#ai-integration)
7. [Usage Tracking System](#usage-tracking-system)
8. [Data Flow](#data-flow)
9. [Implementation Steps](#implementation-steps)
10. [Security & Performance](#security--performance)

## Architecture Overview

### Tech Stack
- **Framework**: Next.js 15.5.0 (App Router)
- **Frontend**: React 19.1.0 + TypeScript
- **Database**: Supabase (PostgreSQL)
- **State Management**: Zustand with persistence
- **AI Provider**: OpenAI via GitHub Models API
- **UI Components**: Radix UI + Tailwind CSS
- **Authentication**: Supabase Auth with Google OAuth

### System Purpose
The chatbot is designed as an **AI Prompt Engineering Studio** that:
- Enables natural conversation with AI to develop prompts
- Optimizes user inputs into professional prompts
- Manages conversation history and prompt libraries
- Tracks usage with tiered pricing plans
- Provides mobile-first responsive chat experience

## Database Schema

### Core Tables

#### `conversations`
```sql
CREATE TABLE conversations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  category TEXT DEFAULT 'general',
  status TEXT DEFAULT 'active', -- active, archived, deleted
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  last_message_at TIMESTAMPTZ DEFAULT NOW()
);
```

#### `messages`
```sql
CREATE TABLE messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  conversation_id UUID REFERENCES conversations(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL, -- 'user', 'assistant', 'system'
  content TEXT NOT NULL,
  metadata JSONB DEFAULT '{}', -- tokens, model, etc.
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

#### `prompts`
```sql
CREATE TABLE prompts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  conversation_id UUID REFERENCES conversations(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  category TEXT DEFAULT 'general',
  tags TEXT[] DEFAULT '{}',
  is_favorite BOOLEAN DEFAULT FALSE,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

#### Usage Tracking Tables
```sql
-- User Plans
CREATE TABLE user_plans (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
  plan_type TEXT NOT NULL DEFAULT 'free', -- free, pro, enterprise
  monthly_limit INTEGER NOT NULL DEFAULT 1000,
  current_usage INTEGER DEFAULT 0,
  reset_date DATE DEFAULT (CURRENT_DATE + INTERVAL '1 month'),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Usage Tracking
CREATE TABLE usage_tracking (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  action_type TEXT NOT NULL, -- 'message_sent', 'prompt_generated', 'ai_response'
  tokens_used INTEGER DEFAULT 0,
  cost_cents INTEGER DEFAULT 0,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

## Frontend Components

### Component Hierarchy
```
src/components/chat/
├── chat-layout.tsx          # Main 3-panel layout
├── chat-area.tsx           # Central chat interface
├── chat-sidebar.tsx        # Conversation management
├── prompt-sidebar.tsx      # Saved prompts panel
├── message-bubble.tsx      # Individual message display
├── chat-interface.tsx      # Chat input and controls
└── welcome-message.tsx     # Initial chat state
```

### Key Component Responsibilities

#### `ChatLayout` (`src/components/chat/chat-layout.tsx`)
```typescript
// Responsive 3-panel layout with:
// - Left: Conversation sidebar (collapsible on mobile)
// - Center: Chat area (always visible)
// - Right: Prompt sidebar (collapsible on mobile)

interface ChatLayoutProps {
  children: React.ReactNode;
}

// Key features:
// - Mobile-first responsive design
// - Panel state management in Zustand
// - Conversation loading and management
// - Real-time conversation updates
```

#### `ChatArea` (`src/components/chat/chat-area.tsx`)
```typescript
// Main chat interface handling:
// - Message display with infinite scroll
// - Real-time message streaming
// - Message actions (copy, regenerate, etc.)
// - AI response generation
// - Typing indicators

interface Message {
  id: string;
  conversation_id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  metadata?: {
    tokens?: number;
    model?: string;
    timestamp?: string;
  };
}

// Key features:
// - Markdown rendering with syntax highlighting
// - Message status indicators
// - Error handling with retry logic
// - Optimistic updates
```

#### `ChatSidebar` (`src/components/chat/chat-sidebar.tsx`)
```typescript
// Conversation management with:
// - Conversation list with search
// - New conversation creation
// - Conversation renaming/deletion
// - Category organization
// - Archive functionality

// Key features:
// - Real-time conversation updates
// - Drag-and-drop reordering
// - Bulk actions
// - Search with debouncing
```

## Backend API Routes

### API Structure
```
src/app/api/
├── conversations/
│   ├── route.ts              # GET, POST conversations
│   └── [id]/route.ts         # GET, PUT, DELETE specific conversation
├── messages/
│   ├── route.ts              # GET, POST messages
│   └── [id]/route.ts         # GET, PUT, DELETE specific message
├── ai/
│   ├── generate/route.ts     # AI response generation
│   └── optimize/route.ts     # Prompt optimization
├── prompts/route.ts          # Prompt CRUD operations
└── usage/
    ├── check/route.ts        # Usage limit checking
    └── stats/route.ts        # Usage statistics
```

### Key API Implementations

#### Message Generation (`src/app/api/ai/generate/route.ts`)
```typescript
export async function POST(request: Request) {
  try {
    // 1. Validate user authentication
    const user = await validateUser(request);
    
    // 2. Check usage limits
    const canProceed = await checkUsageLimit(user.id, 'ai_response');
    if (!canProceed) {
      return Response.json({ error: 'Usage limit exceeded' }, { status: 429 });
    }
    
    // 3. Get conversation history
    const { conversationId, message } = await request.json();
    const history = await getConversationHistory(conversationId);
    
    // 4. Generate AI response
    const response = await openai.chat.completions.create({
      model: process.env.GITHUB_MODEL_NAME || 'gpt-4o',
      messages: [...history, { role: 'user', content: message }],
      stream: false
    });
    
    // 5. Track usage
    await trackUsage(user.id, {
      action_type: 'ai_response',
      tokens_used: response.usage?.total_tokens || 0,
      cost_cents: calculateCost(response.usage?.total_tokens || 0)
    });
    
    // 6. Save messages to database
    await saveMessages([
      { role: 'user', content: message, conversation_id: conversationId },
      { role: 'assistant', content: response.choices[0].message.content, conversation_id: conversationId }
    ]);
    
    return Response.json({ message: response.choices[0].message.content });
  } catch (error) {
    return Response.json({ error: 'Failed to generate response' }, { status: 500 });
  }
}
```

#### Conversation Management (`src/app/api/conversations/route.ts`)
```typescript
export async function GET(request: Request) {
  // Fetch user conversations with pagination, search, and filtering
}

export async function POST(request: Request) {
  // Create new conversation with title generation from first message
}
```

## State Management

### Zustand Store (`src/stores/chat-store.ts`)
```typescript
interface ChatState {
  // Conversations
  conversations: Conversation[];
  currentConversationId: string | null;
  
  // Messages
  messages: Message[];
  isLoading: boolean;
  error: string | null;
  
  // UI State
  isMobileMenuOpen: boolean;
  isPromptSidebarOpen: boolean;
  selectedMessageId: string | null;
  
  // Actions
  setCurrentConversation: (id: string) => void;
  addMessage: (message: Message) => void;
  updateMessage: (id: string, updates: Partial<Message>) => void;
  deleteMessage: (id: string) => void;
  
  // Async Actions
  loadConversations: () => Promise<void>;
  loadMessages: (conversationId: string) => Promise<void>;
  sendMessage: (content: string) => Promise<void>;
  createConversation: (title?: string) => Promise<Conversation>;
}

const useChatStore = create<ChatState>()(
  persist(
    (set, get) => ({
      // State implementation with proper error handling
      // Optimistic updates with rollback on failure
      // Real-time synchronization with server
    }),
    {
      name: 'chat-store',
      partialize: (state) => ({
        conversations: state.conversations,
        currentConversationId: state.currentConversationId
      })
    }
  )
);
```

## AI Integration

### OpenAI Configuration (`src/lib/ai.ts`)
```typescript
import OpenAI from 'openai';

const openai = new OpenAI({
  baseURL: process.env.GITHUB_MODELS_ENDPOINT,
  apiKey: process.env.GITHUB_TOKEN,
});

export async function generateResponse(messages: Message[]): Promise<string> {
  const response = await openai.chat.completions.create({
    model: process.env.GITHUB_MODEL_NAME || 'gpt-4o',
    messages: messages.map(m => ({
      role: m.role as 'user' | 'assistant' | 'system',
      content: m.content
    })),
    temperature: 0.7,
    max_tokens: 2000,
    stream: false
  });
  
  return response.choices[0].message.content || '';
}

export async function optimizePrompt(conversation: Message[]): Promise<string> {
  const systemPrompt = `You are a prompt engineering expert. Analyze this conversation and create an optimized prompt that captures the user's intent. The prompt should be:
  - Clear and specific
  - Well-structured with proper context
  - Optimized for AI model performance
  - Professional and reusable`;
  
  const messages = [
    { role: 'system' as const, content: systemPrompt },
    { role: 'user' as const, content: `Conversation to optimize:\n${JSON.stringify(conversation, null, 2)}` }
  ];
  
  return await generateResponse(messages);
}
```

## Usage Tracking System

### Usage Limit Checking (`src/lib/usage-tracking.ts`)
```typescript
export async function checkUsageLimit(userId: string, actionType: string): Promise<boolean> {
  // Get user's current plan and usage
  const userPlan = await getUserPlan(userId);
  const currentUsage = await getCurrentMonthUsage(userId);
  
  // Check against limits
  const actionCost = getActionCost(actionType);
  
  return (currentUsage + actionCost) <= userPlan.monthly_limit;
}

export async function trackUsage(userId: string, usage: UsageData): Promise<void> {
  // Record usage in database
  await supabase.from('usage_tracking').insert({
    user_id: userId,
    action_type: usage.action_type,
    tokens_used: usage.tokens_used,
    cost_cents: usage.cost_cents,
    metadata: usage.metadata
  });
  
  // Update user's current usage
  await updateUserUsage(userId, usage.tokens_used);
}

const PRICING = {
  'ai_response': 1, // tokens
  'prompt_optimization': 2,
  'message_sent': 0
};
```

## Data Flow

### User Message Flow
1. **Input**: User types message in `ChatInterface`
2. **Validation**: Check usage limits via `/api/usage/check`
3. **Optimistic Update**: Add message to Zustand store immediately
4. **API Call**: POST to `/api/messages` and `/api/ai/generate`
5. **AI Processing**: Generate response using OpenAI
6. **Usage Tracking**: Record tokens used and costs
7. **Database Update**: Save both user and AI messages
8. **UI Update**: Display AI response in chat
9. **Error Handling**: Rollback on failure, show retry options

### Conversation Management Flow
1. **Load**: Fetch conversations on app start
2. **Create**: Generate title from first message automatically
3. **Switch**: Load messages when switching conversations
4. **Update**: Real-time updates via database triggers
5. **Archive**: Soft delete with ability to restore

## Implementation Steps

### Phase 1: Core Infrastructure
1. **Database Setup**:
   ```bash
   # Create Supabase project and tables
   supabase init
   supabase db reset
   ```

2. **Authentication**:
   - Configure Supabase Auth with Google OAuth
   - Set up auth middleware and protected routes

3. **Basic API Routes**:
   - Implement conversations and messages CRUD
   - Set up OpenAI integration

### Phase 2: Frontend Components
1. **Layout Structure**:
   ```typescript
   // Implement responsive 3-panel layout
   <ChatLayout>
     <ChatSidebar />
     <ChatArea />
     <PromptSidebar />
   </ChatLayout>
   ```

2. **Message System**:
   - Real-time message display
   - Markdown rendering with syntax highlighting
   - Message actions (copy, delete, regenerate)

3. **State Management**:
   - Zustand store with persistence
   - Optimistic updates with error handling

### Phase 3: Advanced Features
1. **Usage Tracking**:
   - Implement usage limits and tracking
   - Add billing integration (Stripe)
   - Usage statistics dashboard

2. **Prompt Optimization**:
   - Conversation-to-prompt generation
   - Prompt library management
   - Export functionality

3. **Performance Optimization**:
   - Infinite scroll for messages
   - Virtual scrolling for large conversations
   - Image optimization and caching

### Phase 4: Production Ready
1. **Error Handling**:
   - Comprehensive error boundaries
   - Retry mechanisms
   - User-friendly error messages

2. **Testing**:
   - Unit tests for components and utilities
   - Integration tests for API routes
   - E2E tests for critical user flows

3. **Deployment**:
   - Vercel deployment configuration
   - Environment variable management
   - Database migrations

## Security & Performance

### Security Measures
- **Authentication**: Supabase Auth with JWT tokens
- **Authorization**: Row Level Security (RLS) policies
- **Input Validation**: Zod schemas for all API inputs
- **Rate Limiting**: Usage tracking prevents abuse
- **XSS Protection**: Proper sanitization of user content
- **CSRF Protection**: Next.js built-in protection

### Performance Optimizations
- **Database**: Proper indexing on frequently queried columns
- **Caching**: Redis for conversation summaries and user plans
- **Frontend**: React.memo, useMemo, useCallback for expensive operations
- **Bundle Size**: Dynamic imports for large components
- **Images**: Next.js Image optimization
- **API**: Pagination for large datasets

### Monitoring
- **Error Tracking**: Sentry integration
- **Performance**: Web Vitals monitoring
- **Usage Analytics**: Custom usage tracking
- **Database Performance**: Supabase monitoring dashboard

## Example Implementation

### Creating a New Message
```typescript
// Frontend component
const sendMessage = async (content: string) => {
  try {
    // Optimistic update
    const tempMessage = {
      id: `temp-${Date.now()}`,
      content,
      role: 'user' as const,
      conversation_id: currentConversationId!
    };
    
    addMessage(tempMessage);
    
    // API call
    const response = await fetch('/api/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        conversationId: currentConversationId,
        content
      })
    });
    
    if (!response.ok) throw new Error('Failed to send message');
    
    const { userMessage, aiMessage } = await response.json();
    
    // Replace temp message with real ones
    updateMessage(tempMessage.id, userMessage);
    addMessage(aiMessage);
    
  } catch (error) {
    // Handle error and remove temp message
    deleteMessage(tempMessage.id);
    showError('Failed to send message');
  }
};
```

### API Route Implementation
```typescript
// /api/messages/route.ts
export async function POST(request: Request) {
  const session = await getServerSession();
  if (!session) return unauthorizedResponse();
  
  const { conversationId, content } = await request.json();
  
  // Validate input
  const schema = z.object({
    conversationId: z.string().uuid(),
    content: z.string().min(1).max(10000)
  });
  
  const validation = schema.safeParse({ conversationId, content });
  if (!validation.success) {
    return badRequestResponse(validation.error);
  }
  
  // Check usage limits
  const canSend = await checkUsageLimit(session.user.id, 'message_sent');
  if (!canSend) return rateLimitResponse();
  
  // Save user message
  const userMessage = await saveMessage({
    conversation_id: conversationId,
    user_id: session.user.id,
    role: 'user',
    content
  });
  
  // Generate AI response
  const aiResponse = await generateAIResponse(conversationId, content);
  
  const aiMessage = await saveMessage({
    conversation_id: conversationId,
    user_id: session.user.id,
    role: 'assistant',
    content: aiResponse
  });
  
  // Track usage
  await trackUsage(session.user.id, {
    action_type: 'message_sent',
    tokens_used: estimateTokens(content + aiResponse)
  });
  
  return Response.json({ userMessage, aiMessage });
}
```

## Conclusion

This implementation provides a robust, scalable chatbot system with:
- Modern React/Next.js architecture
- Comprehensive state management
- Secure authentication and authorization
- Usage tracking and billing integration
- Mobile-first responsive design
- Production-ready error handling and monitoring

The modular design allows for easy extension and customization while maintaining code quality and performance standards.

## Additional Resources

- **Component Documentation**: See individual component files for detailed props and usage
- **API Documentation**: OpenAPI spec available at `/api/docs`
- **Database Migrations**: Located in `/supabase/migrations/`
- **Testing**: Test files in `/__tests__/` and `/cypress/`
- **Deployment**: Configuration in `/vercel.json` and `/docker/`

For questions or implementation support, refer to the inline code comments and TypeScript definitions throughout the codebase.