# Prompt Studio - AI-Powered Prompt Engineering

[![Next.js](https://img.shields.io/badge/Next.js-15.5.0-black)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-19.1.0-blue)](https://reactjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue)](https://www.typescriptlang.org)
[![Supabase](https://img.shields.io/badge/Supabase-Database-green)](https://supabase.com)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4.0-38B2AC)](https://tailwindcss.com)

Transform vague ideas into optimized prompts through natural conversation with AI. A modern, responsive prompt engineering studio built with Next.js and powered by OpenAI.

![Prompt Studio Screenshot](https://images.unsplash.com/photo-1677442136019-21780ecad995?w=1200&h=600&fit=crop)

## 🚀 Features

### 🤖 AI-Powered Conversations
- **Natural chat interface** with GPT-4 integration
- **Real-time message streaming** for responsive interactions
- **Conversation history** with automatic title generation
- **Message actions**: copy, regenerate, delete

### ✨ Prompt Optimization
- **Convert conversations to optimized prompts** automatically
- **Prompt library management** with categories and tags
- **Export functionality** for easy sharing and reuse
- **Favorites system** for quick access to best prompts

### 📱 Modern User Experience
- **Mobile-first responsive design** that works on all devices
- **3-panel layout**: conversations, chat, and prompts
- **Dark/light theme support** with system preference detection
- **Markdown rendering** with syntax highlighting for code
- **Infinite scroll** for smooth browsing of long conversations

### 💰 Usage & Billing
- **Tiered pricing plans**: Free, Pro, Enterprise
- **Real-time usage tracking** with transparent token counting
- **Cost estimation** before AI interactions
- **Usage statistics** and historical data
- **Stripe integration** for seamless payments

### 🔐 Security & Authentication
- **Google OAuth integration** via Supabase Auth
- **Row-level security** for data protection
- **Proper redirect handling** for auth flows
- **Input validation** with Zod schemas
- **Rate limiting** to prevent abuse

## 🏗️ Architecture

### Tech Stack
- **Frontend**: Next.js 15.5.0 + React 19.1.0 + TypeScript
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth with Google OAuth
- **AI Integration**: OpenAI via GitHub Models API
- **State Management**: Zustand with persistence
- **Styling**: Tailwind CSS + Radix UI components
- **Deployment**: Vercel

### Key Components
- **ChatLayout**: Responsive 3-panel layout with collapsible sidebars
- **ChatArea**: Main chat interface with message streaming
- **ChatSidebar**: Conversation management and search
- **PromptSidebar**: Saved prompts library with categorization
- **UsageTracking**: Real-time usage monitoring and limits

## 🚀 Getting Started

### Prerequisites
- Node.js 18.0 or later
- npm, yarn, pnpm, or bun
- Supabase account
- OpenAI API key (or GitHub Models access)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/kha1dx/prompt-studio.git
   cd prompt-studio
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   # or
   pnpm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.local.example .env.local
   ```

   Configure your `.env.local`:
   ```env
   # Supabase Configuration
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

   # AI Configuration
   GITHUB_TOKEN=your_github_token
   GITHUB_MODELS_ENDPOINT=https://models.inference.ai.azure.com
   GITHUB_MODEL_NAME=gpt-4o

   # Application URLs
   NEXT_PUBLIC_URL=http://localhost:3000
   NEXT_PUBLIC_PRODUCTION_URL=https://your-domain.com

   # Stripe Configuration (Optional)
   STRIPE_PUBLISHABLE_KEY=your_stripe_publishable_key
   STRIPE_SECRET_KEY=your_stripe_secret_key
   ```

4. **Set up the database**
   ```bash
   # Install Supabase CLI
   npm install -g @supabase/cli

   # Initialize and start local development
   supabase init
   supabase start
   
   # Apply database migrations
   supabase db reset
   ```

5. **Run the development server**
   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000) to see your application.

## 📝 API Routes

### Conversations
- `GET /api/conversations` - List user conversations
- `POST /api/conversations` - Create new conversation
- `GET /api/conversations/[id]` - Get specific conversation
- `PUT /api/conversations/[id]` - Update conversation
- `DELETE /api/conversations/[id]` - Delete conversation

### Messages
- `GET /api/messages` - List messages for conversation
- `POST /api/messages` - Send new message
- `GET /api/messages/[id]` - Get specific message
- `PUT /api/messages/[id]` - Update message
- `DELETE /api/messages/[id]` - Delete message

### AI Operations
- `POST /api/ai/generate` - Generate AI response
- `POST /api/ai/optimize` - Optimize conversation to prompt

### Usage & Billing
- `GET /api/usage/check` - Check usage limits
- `GET /api/usage/stats` - Get usage statistics
- `POST /api/usage/track` - Track usage events

## 🗄️ Database Schema

### Core Tables
- **conversations**: Store chat conversations with metadata
- **messages**: Individual messages with role, content, and tokens
- **prompts**: Optimized prompts generated from conversations
- **profiles**: User profile information
- **user_plans**: Subscription plans and limits
- **usage_tracking**: Detailed usage analytics
- **usage_summaries**: Aggregated usage statistics

For detailed schema information, see [Database Documentation](./docs/database-schema.md).

## 🧪 Testing

```bash
# Run unit tests
npm run test

# Run e2e tests
npm run test:e2e

# Run linting
npm run lint

# Type checking
npm run typecheck
```

## 🚀 Deployment

### Vercel (Recommended)
1. Push your code to GitHub
2. Connect your repository to Vercel
3. Add environment variables in Vercel dashboard
4. Deploy automatically on push to main

### Manual Deployment
```bash
# Build the application
npm run build

# Start production server
npm start
```

### Environment Setup
- **Development**: Uses `localhost:3000`
- **Production**: Configure `NEXT_PUBLIC_PRODUCTION_URL`
- **Database**: Set up Supabase project and configure connection
- **Authentication**: Configure Google OAuth in Supabase and Google Cloud Console

## 📚 Documentation

- **[AI Implementation Guide](./AI-implementation.md)** - Comprehensive chatbot implementation
- **[Authentication Setup](./docs/SUPABASE_AUTH_SETUP.md)** - Google OAuth configuration
- **[API Documentation](./docs/api-documentation.md)** - Detailed API reference
- **[Deployment Guide](./docs/deployment.md)** - Production deployment instructions

## 🛠️ Development

### Project Structure
```
src/
├── app/                    # Next.js app router pages
│   ├── api/               # API routes
│   ├── auth/              # Authentication pages
│   └── studio/            # Main app pages
├── components/            # React components
│   ├── auth/              # Authentication components
│   ├── chat/              # Chat interface components
│   ├── dashboard/         # Dashboard components
│   └── ui/                # Reusable UI components
├── lib/                   # Utility functions
├── stores/                # Zustand state management
└── types/                 # TypeScript type definitions
```

### Key Technologies
- **Next.js App Router** for modern React development
- **Supabase** for backend-as-a-service
- **Zustand** for lightweight state management
- **Radix UI** for accessible component primitives
- **Tailwind CSS** for utility-first styling
- **React Hook Form** for form handling
- **Zod** for schema validation

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guide](./CONTRIBUTING.md) for details.

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m 'Add amazing feature'`
4. Push to the branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](./LICENSE) file for details.

## 🐛 Issues & Support

- **Bug Reports**: [GitHub Issues](https://github.com/kha1dx/prompt-studio/issues)
- **Feature Requests**: [GitHub Discussions](https://github.com/kha1dx/prompt-studio/discussions)
- **Documentation**: Check our [docs](./docs/) directory

## 🙏 Acknowledgments

- **Next.js Team** for the amazing framework
- **Supabase** for the backend infrastructure
- **OpenAI** for AI capabilities
- **Vercel** for hosting and deployment
- **Radix UI** for accessible components
- **Tailwind CSS** for styling utilities

---

**Built with ❤️ by [khal1dx](https://github.com/kha1dx)**

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/kha1dx/prompt-studio)

## 🔗 Links

- **Live Demo**: [promptstudio.khal1dx.com](https://promptstudio.khal1dx.com)
- **Documentation**: [docs/](./docs/)
- **GitHub**: [repository](https://github.com/kha1dx/prompt-studio)
- **Issues**: [bug reports](https://github.com/kha1dx/prompt-studio/issues)