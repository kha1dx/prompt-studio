import { NextRequest, NextResponse } from 'next/server'
import { generateConversationResponse } from '@/lib/ai'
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
        { status: 429 } // Too Many Requests
      )
    }

    // Generate AI response
    const aiResponse = await generateConversationResponse(conversationHistory, category)

    // Track usage in database
    await UsageTrackingService.trackUsage(
      userId,
      'conversation',
      aiResponse.tokensUsed,
      aiResponse.cost,
      'gpt-4o',
      undefined, // conversationId will be set later in studio page
      undefined, // promptId
      undefined, // sessionId - could be added later
      request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'unknown',
      request.headers.get('user-agent') || undefined
    )

    // Log usage (optional - for debugging)
    console.log('AI Response Generated:', {
      userId,
      tokensUsed: aiResponse.tokensUsed,
      cost: aiResponse.cost
    })

    return NextResponse.json({
      success: true,
      response: aiResponse.content,
      tokensUsed: aiResponse.tokensUsed,
      cost: aiResponse.cost
    })
  } catch (error) {
    console.error('AI Generation Error:', error)
    
    return NextResponse.json(
      { error: 'Failed to generate AI response' },
      { status: 500 }
    )
  }
}