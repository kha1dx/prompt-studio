import { supabase, getServiceRoleClient } from './supabase'
import { ConversationMessage } from './types'

export interface Conversation {
  id: string
  user_id: string
  title: string
  category?: string
  created_at: string
  updated_at: string
  metadata: Record<string, any>
}

export interface SavedMessage {
  id: string
  conversation_id: string
  role: 'user' | 'assistant'
  content: string
  tokens_used: number
  cost: number
  created_at: string
  metadata: Record<string, any>
}

export interface SavedPrompt {
  id: string
  user_id: string
  conversation_id?: string
  title: string
  content: string
  category?: string
  tokens_used: number
  cost: number
  is_favorite: boolean
  created_at: string
  updated_at: string
  metadata: Record<string, any>
}

export class ConversationService {
  
  static async createConversation(
    userId: string, 
    title: string, 
    category?: string
  ): Promise<Conversation | null> {
    try {
      const serviceClient = getServiceRoleClient()
      const { data, error } = await serviceClient
        .from('conversations')
        .insert([
          {
            user_id: userId,
            title,
            category,
            metadata: {}
          }
        ])
        .select()
        .single()

      if (error) {
        console.error('Error creating conversation:', error)
        return null
      }

      return data
    } catch (error) {
      console.error('Error creating conversation:', error)
      return null
    }
  }

  static async getConversations(userId: string): Promise<Conversation[]> {
    try {
      const serviceClient = getServiceRoleClient()
      const { data, error } = await serviceClient
        .from('conversations')
        .select('*')
        .eq('user_id', userId)
        .order('updated_at', { ascending: false })

      if (error) {
        console.error('Error fetching conversations:', error)
        return []
      }

      return data || []
    } catch (error) {
      console.error('Error fetching conversations:', error)
      return []
    }
  }

  static async getConversation(
    conversationId: string, 
    userId: string
  ): Promise<Conversation | null> {
    try {
      const serviceClient = getServiceRoleClient()
      const { data, error } = await serviceClient
        .from('conversations')
        .select('*')
        .eq('id', conversationId)
        .eq('user_id', userId)
        .single()

      if (error) {
        console.error('Error fetching conversation:', error)
        return null
      }

      return data
    } catch (error) {
      console.error('Error fetching conversation:', error)
      return null
    }
  }

  static async updateConversationTitle(
    conversationId: string,
    userId: string,
    title: string
  ): Promise<boolean> {
    try {
      const serviceClient = getServiceRoleClient()
      const { error } = await serviceClient
        .from('conversations')
        .update({ title })
        .eq('id', conversationId)
        .eq('user_id', userId)

      if (error) {
        console.error('Error updating conversation title:', error)
        return false
      }

      return true
    } catch (error) {
      console.error('Error updating conversation title:', error)
      return false
    }
  }

  static async deleteConversation(
    conversationId: string,
    userId: string
  ): Promise<boolean> {
    try {
      const serviceClient = getServiceRoleClient()
      const { error } = await serviceClient
        .from('conversations')
        .delete()
        .eq('id', conversationId)
        .eq('user_id', userId)

      if (error) {
        console.error('Error deleting conversation:', error)
        return false
      }

      return true
    } catch (error) {
      console.error('Error deleting conversation:', error)
      return false
    }
  }

  static async saveMessage(
    conversationId: string,
    role: 'user' | 'assistant',
    content: string,
    tokensUsed: number = 0,
    cost: number = 0
  ): Promise<SavedMessage | null> {
    try {
      const serviceClient = getServiceRoleClient()
      const { data, error } = await serviceClient
        .from('messages')
        .insert([
          {
            conversation_id: conversationId,
            role,
            content,
            tokens_used: tokensUsed,
            cost,
            metadata: {}
          }
        ])
        .select()
        .single()

      if (error) {
        console.error('Error saving message:', error)
        return null
      }

      return data
    } catch (error) {
      console.error('Error saving message:', error)
      return null
    }
  }

  static async getMessages(conversationId: string): Promise<ConversationMessage[]> {
    try {
      const serviceClient = getServiceRoleClient()
      const { data, error } = await serviceClient
        .from('messages')
        .select('*')
        .eq('conversation_id', conversationId)
        .order('created_at', { ascending: true })

      if (error) {
        console.error('Error fetching messages:', error)
        return []
      }

      // Convert to ConversationMessage format
      return (data || []).map((msg: SavedMessage) => ({
        id: msg.id,
        role: msg.role,
        content: msg.content,
        timestamp: msg.created_at
      }))
    } catch (error) {
      console.error('Error fetching messages:', error)
      return []
    }
  }

  static async savePrompt(
    userId: string,
    title: string,
    content: string,
    category?: string,
    conversationId?: string,
    tokensUsed: number = 0,
    cost: number = 0
  ): Promise<SavedPrompt | null> {
    try {
      const serviceClient = getServiceRoleClient()
      const { data, error } = await serviceClient
        .from('prompts')
        .insert([
          {
            user_id: userId,
            conversation_id: conversationId,
            title,
            content,
            category,
            tokens_used: tokensUsed,
            cost,
            is_favorite: false,
            metadata: {}
          }
        ])
        .select()
        .single()

      if (error) {
        console.error('Error saving prompt:', error)
        return null
      }

      return data
    } catch (error) {
      console.error('Error saving prompt:', error)
      return null
    }
  }

  static async getPrompts(userId: string): Promise<SavedPrompt[]> {
    try {
      const serviceClient = getServiceRoleClient()
      const { data, error } = await serviceClient
        .from('prompts')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })

      if (error) {
        console.error('Error fetching prompts:', error)
        return []
      }

      return data || []
    } catch (error) {
      console.error('Error fetching prompts:', error)
      return []
    }
  }

  static async generateConversationTitle(messages: ConversationMessage[]): Promise<string> {
    // Get the first user message to generate a meaningful title
    const firstUserMessage = messages.find(msg => msg.role === 'user')?.content || ''
    
    // Extract key words and create a title
    const words = firstUserMessage.split(' ').slice(0, 6)
    let title = words.join(' ')
    
    // Truncate if too long
    if (title.length > 50) {
      title = title.substring(0, 47) + '...'
    }
    
    return title || 'New Conversation'
  }

  static async updateConversationFromMessages(
    conversationId: string,
    userId: string,
    messages: ConversationMessage[]
  ): Promise<void> {
    try {
      // Generate title from first user message
      const title = await this.generateConversationTitle(messages)
      
      // Update conversation title
      await this.updateConversationTitle(conversationId, userId, title)
    } catch (error) {
      console.error('Error updating conversation from messages:', error)
    }
  }

  static async getMessage(messageId: string, userId: string): Promise<SavedMessage | null> {
    try {
      const serviceClient = getServiceRoleClient()
      const { data, error } = await serviceClient
        .from('messages')
        .select('*')
        .eq('id', messageId)
        .single()

      if (error) {
        console.error('Error fetching message:', error)
        return null
      }

      return data
    } catch (error) {
      console.error('Error fetching message:', error)
      return null
    }
  }

  static async starMessage(messageId: string, userId: string): Promise<boolean> {
    try {
      const serviceClient = getServiceRoleClient()
      const { error } = await serviceClient
        .from('messages')
        .update({ is_starred: true })
        .eq('id', messageId)

      if (error) {
        console.error('Error starring message:', error)
        return false
      }

      return true
    } catch (error) {
      console.error('Error starring message:', error)
      return false
    }
  }

  static async unstarMessage(messageId: string, userId: string): Promise<boolean> {
    try {
      const serviceClient = getServiceRoleClient()
      const { error } = await serviceClient
        .from('messages')
        .update({ is_starred: false })
        .eq('id', messageId)

      if (error) {
        console.error('Error unstarring message:', error)
        return false
      }

      return true
    } catch (error) {
      console.error('Error unstarring message:', error)
      return false
    }
  }
}