import { NextRequest, NextResponse } from 'next/server'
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

    const limitsCheck = await UsageTrackingService.checkUsageLimits(userId)

    return NextResponse.json({
      success: true,
      ...limitsCheck
    })
  } catch (error) {
    console.error('Error checking usage limits:', error)
    
    return NextResponse.json(
      { error: 'Failed to check usage limits' },
      { status: 500 }
    )
  }
}