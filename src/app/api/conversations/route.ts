import { NextRequest, NextResponse } from 'next/server'
import { ConversationService } from '@/lib/conversations'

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

    const conversations = await ConversationService.getConversations(userId)

    return NextResponse.json({
      success: true,
      conversations
    })
  } catch (error) {
    console.error('Error fetching conversations:', error)
    
    return NextResponse.json(
      { error: 'Failed to fetch conversations' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const { userId, title, category } = await request.json()

    if (!userId || !title) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    const conversation = await ConversationService.createConversation(
      userId,
      title,
      category
    )

    if (!conversation) {
      return NextResponse.json(
        { error: 'Failed to create conversation' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      conversation
    })
  } catch (error) {
    console.error('Error creating conversation:', error)
    
    return NextResponse.json(
      { error: 'Failed to create conversation' },
      { status: 500 }
    )
  }
}