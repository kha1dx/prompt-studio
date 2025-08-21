import { NextRequest, NextResponse } from 'next/server'
import { ConversationService } from '@/lib/conversations'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const conversationId = searchParams.get('conversationId')

    if (!conversationId) {
      return NextResponse.json(
        { error: 'Conversation ID is required' },
        { status: 400 }
      )
    }

    const messages = await ConversationService.getMessages(conversationId)

    return NextResponse.json({
      success: true,
      messages
    })
  } catch (error) {
    console.error('Error fetching messages:', error)
    
    return NextResponse.json(
      { error: 'Failed to fetch messages' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const { conversationId, role, content, tokensUsed, cost } = await request.json()

    if (!conversationId || !role || !content) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    const message = await ConversationService.saveMessage(
      conversationId,
      role,
      content,
      tokensUsed || 0,
      cost || 0
    )

    if (!message) {
      return NextResponse.json(
        { error: 'Failed to save message' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      message: {
        id: message.id,
        role: message.role,
        content: message.content,
        timestamp: message.created_at,
        status: 'sent'
      }
    })
  } catch (error) {
    console.error('Error saving message:', error)
    
    return NextResponse.json(
      { error: 'Failed to save message' },
      { status: 500 }
    )
  }
}