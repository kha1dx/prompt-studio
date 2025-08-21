import OpenAI from 'openai'
import { ConversationMessage } from './types'
import { SYSTEM_PROMPTS } from './constants'

// GitHub Models configuration
const client = new OpenAI({
  baseURL: process.env.GITHUB_MODELS_ENDPOINT!,
  apiKey: process.env.GITHUB_TOKEN!
})

const MODEL_NAME = process.env.GITHUB_MODEL_NAME || 'gpt-4o'

export interface AIResponse {
  content: string
  tokensUsed: number
  cost: number
}

export async function generateConversationResponse(
  conversationHistory: ConversationMessage[],
  category?: string
): Promise<AIResponse> {
  try {
    // Prepare messages for the AI
    const messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[] = [
      {
        role: 'system',
        content: SYSTEM_PROMPTS.promptEngineer
      }
    ]

    // Add conversation history
    conversationHistory.forEach(msg => {
      messages.push({
        role: msg.role as 'user' | 'assistant',
        content: msg.content
      })
    })

    // Make API call
    const response = await client.chat.completions.create({
      model: MODEL_NAME,
      messages,
      temperature: 0.7,
      max_tokens: 500,
    })

    const content = response.choices[0]?.message?.content || 'I apologize, but I encountered an issue generating a response.'
    const tokensUsed = response.usage?.total_tokens || 0
    
    // Estimate cost (GitHub Models pricing - approximate)
    const cost = tokensUsed * 0.00003 // Rough estimate

    return {
      content,
      tokensUsed,
      cost
    }
  } catch (error) {
    console.error('AI API Error:', error)
    
    // Fallback response
    return {
      content: "I'm sorry, I'm having trouble connecting right now. Could you please try again?",
      tokensUsed: 0,
      cost: 0
    }
  }
}

export async function generateOptimizedPrompt(
  conversationHistory: ConversationMessage[],
  category?: string
): Promise<AIResponse> {
  try {
    // Create context summary from conversation
    const conversationSummary = conversationHistory
      .map(msg => `${msg.role}: ${msg.content}`)
      .join('\n\n')

    const messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[] = [
      {
        role: 'system',
        content: SYSTEM_PROMPTS.promptOptimizer
      },
      {
        role: 'user',
        content: `Based on this conversation, create an optimized prompt:

${conversationSummary}

Category: ${category || 'General'}

Generate a comprehensive, well-structured prompt that incorporates all the requirements and context discussed.`
      }
    ]

    const response = await client.chat.completions.create({
      model: MODEL_NAME,
      messages,
      temperature: 0.3, // Lower temperature for more consistent prompt generation
      max_tokens: 1000,
    })

    const content = response.choices[0]?.message?.content || 'Unable to generate optimized prompt at this time.'
    const tokensUsed = response.usage?.total_tokens || 0
    const cost = tokensUsed * 0.00003

    return {
      content,
      tokensUsed,
      cost
    }
  } catch (error) {
    console.error('Prompt Generation Error:', error)
    
    return {
      content: "I encountered an error while generating your optimized prompt. Please try again.",
      tokensUsed: 0,
      cost: 0
    }
  }
}

// Usage tracking helper
export async function trackAIUsage(
  userId: string,
  conversationId: string,
  tokensUsed: number,
  cost: number
) {
  // This will be implemented when we add Supabase integration
  console.log('AI Usage:', { userId, conversationId, tokensUsed, cost })
}