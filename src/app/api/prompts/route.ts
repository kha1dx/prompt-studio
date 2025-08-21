import { NextRequest, NextResponse } from 'next/server'
import { ConversationService } from '@/lib/conversations'
import { UsageTrackingService } from '@/lib/usage-tracking'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')

    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      )
    }

    const prompts = await ConversationService.getPrompts(userId)

    return NextResponse.json({
      success: true,
      prompts
    })
  } catch (error) {
    console.error('Error fetching prompts:', error)
    
    return NextResponse.json(
      { error: 'Failed to fetch prompts' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const { 
      userId, 
      title, 
      content, 
      category, 
      conversationId, 
      tokensUsed, 
      cost 
    } = await request.json()

    if (!userId || !title || !content) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    const prompt = await ConversationService.savePrompt(
      userId,
      title,
      content,
      category,
      conversationId,
      tokensUsed || 0,
      cost || 0
    )

    if (!prompt) {
      return NextResponse.json(
        { error: 'Failed to save prompt' },
        { status: 500 }
      )
    }

    // Track prompt save usage
    await UsageTrackingService.trackUsage(
      userId,
      'prompt_save',
      0, // Saving doesn't use tokens
      0, // No cost for saving
      'system',
      conversationId,
      prompt.id,
      undefined, // sessionId
      request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'unknown',
      request.headers.get('user-agent') || undefined
    )

    return NextResponse.json({
      success: true,
      prompt
    })
  } catch (error) {
    console.error('Error saving prompt:', error)
    
    return NextResponse.json(
      { error: 'Failed to save prompt' },
      { status: 500 }
    )
  }
}