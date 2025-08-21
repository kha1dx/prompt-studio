import { getServiceRoleClient } from './supabase'

export interface UserPlan {
  id: string
  user_id: string
  plan_name: 'free' | 'pro' | 'enterprise'
  tokens_limit: number
  requests_limit: number
  plan_start_date: string
  plan_end_date?: string
  is_active: boolean
  created_at: string
  updated_at: string
  metadata: Record<string, any>
}

export interface UsageRecord {
  id: string
  user_id: string
  session_id?: string
  request_type: 'conversation' | 'prompt_optimization' | 'prompt_save'
  tokens_used: number
  cost: number
  model_used: string
  conversation_id?: string
  prompt_id?: string
  ip_address?: string
  user_agent?: string
  created_at: string
  metadata: Record<string, any>
}

export interface UsageSummary {
  id: string
  user_id: string
  summary_date: string
  total_tokens: number
  total_requests: number
  total_cost: number
  conversation_requests: number
  prompt_optimization_requests: number
  prompt_save_requests: number
  created_at: string
  updated_at: string
}

export interface UsageStats {
  currentPlan: UserPlan
  todayUsage: UsageSummary | null
  monthlyUsage: {
    tokens: number
    requests: number
    cost: number
  }
  remainingTokens: number
  remainingRequests: number
  usagePercentage: number
}

export class UsageTrackingService {
  
  static async getUserPlan(userId: string): Promise<UserPlan | null> {
    try {
      const serviceClient = getServiceRoleClient()
      const { data, error } = await serviceClient
        .from('user_plans')
        .select('*')
        .eq('user_id', userId)
        .eq('is_active', true)
        .single()

      if (error) {
        console.error('Error fetching user plan:', error)
        return null
      }

      return data
    } catch (error) {
      console.error('Error fetching user plan:', error)
      return null
    }
  }

  static async trackUsage(
    userId: string,
    requestType: 'conversation' | 'prompt_optimization' | 'prompt_save',
    tokensUsed: number,
    cost: number,
    modelUsed: string = 'gpt-4o',
    conversationId?: string,
    promptId?: string,
    sessionId?: string,
    ipAddress?: string,
    userAgent?: string
  ): Promise<boolean> {
    try {
      const serviceClient = getServiceRoleClient()
      
      // Insert usage record
      const { error: usageError } = await serviceClient
        .from('usage_tracking')
        .insert([
          {
            user_id: userId,
            session_id: sessionId,
            request_type: requestType,
            tokens_used: tokensUsed,
            cost,
            model_used: modelUsed,
            conversation_id: conversationId,
            prompt_id: promptId,
            ip_address: ipAddress,
            user_agent: userAgent,
            metadata: {}
          }
        ])

      if (usageError) {
        console.error('Error tracking usage:', usageError)
        return false
      }

      // Update usage summary using stored function
      const { error: summaryError } = await serviceClient
        .rpc('update_usage_summary', {
          p_user_id: userId,
          p_tokens: tokensUsed,
          p_cost: cost,
          p_request_type: requestType
        })

      if (summaryError) {
        console.error('Error updating usage summary:', summaryError)
        // Don't return false here - the main tracking succeeded
      }

      return true
    } catch (error) {
      console.error('Error tracking usage:', error)
      return false
    }
  }

  static async checkUsageLimits(userId: string): Promise<{
    canMakeRequest: boolean
    reason?: string
    remainingTokens: number
    remainingRequests: number
  }> {
    try {
      const serviceClient = getServiceRoleClient()
      
      // Get user plan
      const plan = await this.getUserPlan(userId)
      if (!plan) {
        return {
          canMakeRequest: false,
          reason: 'No active plan found',
          remainingTokens: 0,
          remainingRequests: 0
        }
      }

      // Get current month usage
      const startOfMonth = new Date()
      startOfMonth.setDate(1)
      startOfMonth.setHours(0, 0, 0, 0)

      const { data: monthlyUsage, error } = await serviceClient
        .from('usage_summaries')
        .select('*')
        .eq('user_id', userId)
        .gte('summary_date', startOfMonth.toISOString().split('T')[0])
        .order('summary_date', { ascending: false })

      if (error) {
        console.error('Error fetching monthly usage:', error)
        return {
          canMakeRequest: true, // Allow on error, but log it
          remainingTokens: plan.tokens_limit,
          remainingRequests: plan.requests_limit
        }
      }

      // Calculate totals
      const totalTokens = monthlyUsage?.reduce((sum, day) => sum + day.total_tokens, 0) || 0
      const totalRequests = monthlyUsage?.reduce((sum, day) => sum + day.total_requests, 0) || 0

      const remainingTokens = Math.max(0, plan.tokens_limit - totalTokens)
      const remainingRequests = Math.max(0, plan.requests_limit - totalRequests)

      // Check limits
      if (totalTokens >= plan.tokens_limit) {
        return {
          canMakeRequest: false,
          reason: 'Monthly token limit exceeded',
          remainingTokens: 0,
          remainingRequests
        }
      }

      if (totalRequests >= plan.requests_limit) {
        return {
          canMakeRequest: false,
          reason: 'Monthly request limit exceeded',
          remainingTokens,
          remainingRequests: 0
        }
      }

      return {
        canMakeRequest: true,
        remainingTokens,
        remainingRequests
      }
    } catch (error) {
      console.error('Error checking usage limits:', error)
      // Allow on error to prevent blocking users
      return {
        canMakeRequest: true,
        remainingTokens: 0,
        remainingRequests: 0
      }
    }
  }

  static async getUserStats(userId: string): Promise<UsageStats | null> {
    try {
      const plan = await this.getUserPlan(userId)
      if (!plan) return null

      const serviceClient = getServiceRoleClient()
      const today = new Date().toISOString().split('T')[0]
      const startOfMonth = new Date()
      startOfMonth.setDate(1)

      // Get today's usage
      const { data: todayUsage } = await serviceClient
        .from('usage_summaries')
        .select('*')
        .eq('user_id', userId)
        .eq('summary_date', today)
        .single()

      // Get monthly usage
      const { data: monthlyUsage } = await serviceClient
        .from('usage_summaries')
        .select('*')
        .eq('user_id', userId)
        .gte('summary_date', startOfMonth.toISOString().split('T')[0])

      const monthlyTotals = monthlyUsage?.reduce(
        (acc, day) => ({
          tokens: acc.tokens + day.total_tokens,
          requests: acc.requests + day.total_requests,
          cost: acc.cost + parseFloat(day.total_cost.toString())
        }),
        { tokens: 0, requests: 0, cost: 0 }
      ) || { tokens: 0, requests: 0, cost: 0 }

      const remainingTokens = Math.max(0, plan.tokens_limit - monthlyTotals.tokens)
      const remainingRequests = Math.max(0, plan.requests_limit - monthlyTotals.requests)
      const usagePercentage = Math.round((monthlyTotals.tokens / plan.tokens_limit) * 100)

      return {
        currentPlan: plan,
        todayUsage: todayUsage || null,
        monthlyUsage: monthlyTotals,
        remainingTokens,
        remainingRequests,
        usagePercentage: Math.min(100, usagePercentage)
      }
    } catch (error) {
      console.error('Error fetching user stats:', error)
      return null
    }
  }

  static async getUsageHistory(
    userId: string,
    days: number = 30
  ): Promise<UsageSummary[]> {
    try {
      const serviceClient = getServiceRoleClient()
      const startDate = new Date()
      startDate.setDate(startDate.getDate() - days)

      const { data, error } = await serviceClient
        .from('usage_summaries')
        .select('*')
        .eq('user_id', userId)
        .gte('summary_date', startDate.toISOString().split('T')[0])
        .order('summary_date', { ascending: false })

      if (error) {
        console.error('Error fetching usage history:', error)
        return []
      }

      return data || []
    } catch (error) {
      console.error('Error fetching usage history:', error)
      return []
    }
  }

  static async upgradePlan(
    userId: string,
    newPlan: 'pro' | 'enterprise'
  ): Promise<boolean> {
    try {
      const serviceClient = getServiceRoleClient()
      
      // Deactivate current plan
      await serviceClient
        .from('user_plans')
        .update({ is_active: false })
        .eq('user_id', userId)
        .eq('is_active', true)

      // Create new plan
      const planLimits = {
        pro: { tokens: 100000, requests: 1000 },
        enterprise: { tokens: 1000000, requests: 10000 }
      }

      const { error } = await serviceClient
        .from('user_plans')
        .insert([
          {
            user_id: userId,
            plan_name: newPlan,
            tokens_limit: planLimits[newPlan].tokens,
            requests_limit: planLimits[newPlan].requests,
            is_active: true
          }
        ])

      if (error) {
        console.error('Error upgrading plan:', error)
        return false
      }

      return true
    } catch (error) {
      console.error('Error upgrading plan:', error)
      return false
    }
  }
}