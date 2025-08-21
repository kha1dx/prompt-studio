// Database Types
export interface Profile {
  id: string
  email: string
  full_name?: string
  avatar_url?: string
  stripe_customer_id?: string
  stripe_subscription_id?: string
  subscription_tier: 'free' | 'pro' | 'enterprise'
  created_at: string
  updated_at: string
}

export interface PromptConversation {
  id: string
  user_id: string
  title: string
  conversation_data: ConversationMessage[]
  generated_prompt?: string
  category?: string
  tags?: string[]
  is_template: boolean
  created_at: string
  updated_at: string
}

export interface ConversationMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: string
}

export interface UsageLog {
  id: string
  user_id: string
  conversation_id: string
  tokens_used: number
  cost_cents: number
  created_at: string
}

export interface UsageLimit {
  user_id: string
  monthly_prompts_used: number
  monthly_tokens_used: number
  last_reset_date: string
  updated_at: string
}

export interface PromptTemplate {
  id: string
  user_id: string
  name: string
  description?: string
  category: string
  conversation_template: ConversationMessage[]
  is_public: boolean
  usage_count: number
  created_at: string
}

// API Types
export interface PromptOptimizationRequest {
  userInput: string
  conversationHistory: ConversationMessage[]
  category?: string
  targetModel?: 'gpt-4' | 'claude-3' | 'general'
}

export interface PromptOptimizationResponse {
  success: boolean
  data?: {
    response: string
    conversationId?: string
    tokensUsed: number
  }
  error?: string
}

// Subscription Types
export interface SubscriptionTier {
  name: string
  price: number
  stripe_price_id?: string
  monthly_prompts: number
  features: string[]
}

export const SUBSCRIPTION_TIERS: Record<string, SubscriptionTier> = {
  free: {
    name: 'Free',
    price: 0,
    monthly_prompts: 5,
    features: ['Basic prompt optimization', 'Conversation history', 'Community support']
  },
  pro: {
    name: 'Pro',
    price: 1900, // $19.00 in cents
    stripe_price_id: 'price_pro_monthly',
    monthly_prompts: 100,
    features: ['Advanced prompt optimization', 'Template library', 'Priority support', 'Export options']
  },
  enterprise: {
    name: 'Enterprise',
    price: 9900, // $99.00 in cents
    stripe_price_id: 'price_enterprise_monthly',
    monthly_prompts: -1, // unlimited
    features: ['Unlimited prompts', 'API access', 'Custom templates', 'White-label options', 'Dedicated support']
  }
}