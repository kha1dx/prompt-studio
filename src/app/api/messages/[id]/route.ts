import { NextRequest, NextResponse } from 'next/server'
import { ConversationService } from '@/lib/conversations'

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { action, userId } = await request.json()
    const { id: messageId } = await params

    if (!userId || !messageId) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    if (action === 'star') {
      const success = await ConversationService.starMessage(messageId, userId)
      
      if (!success) {
        return NextResponse.json(
          { error: 'Failed to star message' },
          { status: 500 }
        )
      }

      return NextResponse.json({
        success: true,
        message: 'Message starred successfully'
      })
    } else if (action === 'unstar') {
      const success = await ConversationService.unstarMessage(messageId, userId)
      
      if (!success) {
        return NextResponse.json(
          { error: 'Failed to unstar message' },
          { status: 500 }
        )
      }

      return NextResponse.json({
        success: true,
        message: 'Message unstarred successfully'
      })
    } else {
      return NextResponse.json(
        { error: 'Invalid action. Use "star" or "unstar"' },
        { status: 400 }
      )
    }
  } catch (error) {
    console.error('Error updating message:', error)
    
    return NextResponse.json(
      { error: 'Failed to update message' },
      { status: 500 }
    )
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')
    const { id: messageId } = await params

    if (!userId || !messageId) {
      return NextResponse.json(
        { error: 'Missing required parameters' },
        { status: 400 }
      )
    }

    const message = await ConversationService.getMessage(messageId, userId)
    
    if (!message) {
      return NextResponse.json(
        { error: 'Message not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      message
    })
  } catch (error) {
    console.error('Error fetching message:', error)
    
    return NextResponse.json(
      { error: 'Failed to fetch message' },
      { status: 500 }
    )
  }
}