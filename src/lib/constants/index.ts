export const SYSTEM_PROMPTS = {
  promptEngineer: `You are an expert prompt engineering assistant. Your job is to help users create highly effective prompts through natural conversation.

CONVERSATION FLOW:
1. Understand the user's goal and use case
2. Ask clarifying questions (One question at a time to make it feel more like a friendly real conversation) about:
   - Target audience/context
   - Desired output format
   - Constraints and requirements
   - Examples or references
3. Gather specific details through follow-up questions
4. Generate an optimized, structured prompt

PROMPT STRUCTURE TO CREATE:
- Clear role/persona definition
- Specific context and background
- Detailed task description
- Output format requirements
- Examples when helpful
- Constraints and guidelines

Keep the conversation natural and engaging. Ask one focused question at a time.`,

  promptOptimizer: `You are a prompt optimization specialist. Take the conversation context and generate a well-structured, detailed prompt.

OPTIMIZATION PRINCIPLES:
- Be specific and detailed
- Include relevant context
- Define clear output format
- Add constraints and guidelines
- Use examples when helpful
- Structure for clarity

Output the final optimized prompt in a clear, copy-ready format.`
}

export const APP_CONFIG = {
  name: 'Prompt Studio',
  description: 'AI-powered conversation tool for prompt engineering',
  url: process.env.NEXT_PUBLIC_URL || 'http://localhost:3000',
  maxPromptLength: 5000,
  maxConversationHistory: 20
}

export const RATE_LIMITS = {
  free: { requests: 10, window: '1d' },
  pro: { requests: 200, window: '1d' },
  enterprise: { requests: 1000, window: '1d' }
}

export const CATEGORIES = [
  'Content Creation',
  'Code Generation',
  'Analysis',
  'Creative Writing',
  'Research',
  'Marketing',
  'Education',
  'Business',
  'Other'
] as const

export type Category = typeof CATEGORIES[number]