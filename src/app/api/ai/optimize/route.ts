import { NextRequest, NextResponse } from 'next/server'
import { generateOptimizedPrompt } from '@/lib/ai'
import { UsageTrackingService } from '@/lib/usage-tracking'

export async function POST(request: NextRequest) {
  try {
    const { conversationHistory, category, userId } = await request.json()

    // Validate required fields
    if (!conversationHistory || !userId) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Check usage limits before processing
    const limitsCheck = await UsageTrackingService.checkUsageLimits(userId)
    if (!limitsCheck.canMakeRequest) {
      return NextResponse.json(
        { 
          error: limitsCheck.reason || 'Usage limit exceeded',
          limitExceeded: true,
          remainingTokens: limitsCheck.remainingTokens,
          remainingRequests: limitsCheck.remainingRequests
        },
        { status: 429 }
      )
    }

    // Generate optimized prompt
    const optimizedPrompt = await generateOptimizedPrompt(conversationHistory, category)

    // Track usage in database
    await UsageTrackingService.trackUsage(
      userId,
      'prompt_optimization',
      optimizedPrompt.tokensUsed,
      optimizedPrompt.cost,
      'gpt-4o',
      undefined, // conversationId
      undefined, // promptId
      undefined, // sessionId
      request.ip,
      request.headers.get('user-agent') || undefined
    )

    // Log usage
    console.log('Optimized Prompt Generated:', {
      userId,
      tokensUsed: optimizedPrompt.tokensUsed,
      cost: optimizedPrompt.cost
    })

    return NextResponse.json({
      success: true,
      prompt: optimizedPrompt.content,
      tokensUsed: optimizedPrompt.tokensUsed,
      cost: optimizedPrompt.cost
    })
  } catch (error) {
    console.error('Prompt Optimization Error:', error)
    
    return NextResponse.json(
      { error: 'Failed to generate optimized prompt' },
      { status: 500 }
    )
  }
}