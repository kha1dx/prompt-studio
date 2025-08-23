import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { isValidRedirectPath } from '@/lib/auth-redirect'

export async function GET(request: NextRequest) {
  try {
    const { searchParams, origin } = new URL(request.url)
    const code = searchParams.get('code')
    const error = searchParams.get('error')
    const redirectUrl = process.env.NODE_ENV === 'production' 
      ? process.env.NEXT_PUBLIC_PRODUCTION_URL || origin
      : process.env.NEXT_PUBLIC_URL || origin

    // Handle OAuth errors
    if (error) {
      console.error('OAuth error:', error)
      return NextResponse.redirect(`${redirectUrl}/auth/error?message=${encodeURIComponent(error)}`)
    }

    if (!code) {
      console.error('No code found in auth callback')
      return NextResponse.redirect(`${redirectUrl}/auth/error?message=no_code`)
    }

    // Create Supabase client for server-side operations
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        auth: {
          flowType: 'pkce'
        }
      }
    )

    // Exchange the auth code for a session
    const { data, error: exchangeError } = await supabase.auth.exchangeCodeForSession(code)

    if (exchangeError) {
      console.error('Auth callback error:', exchangeError)
      return NextResponse.redirect(`${redirectUrl}/auth/error?message=${encodeURIComponent(exchangeError.message)}`)
    }

    if (!data.session) {
      console.error('No session returned from auth callback')
      return NextResponse.redirect(`${redirectUrl}/auth/error?message=no_session`)
    }

    // Get the intended destination - prioritize various sources
    let intendedDestination = '/studio' // Default fallback
    
    // 1. Check for next parameter in URL (highest priority)
    const next = searchParams.get('next')
    if (next && isValidRedirectPath(next)) {
      intendedDestination = next
    } else {
      // 2. Try to get from referrer if no next parameter
      const referrer = request.headers.get('referer')
      if (referrer) {
        try {
          const referrerUrl = new URL(referrer)
          const referrerPath = referrerUrl.pathname
          
          // Check if referrer is from our domain and is a valid path
          // Only use referrer if it's not the login page
          if (referrerUrl.origin === redirectUrl && 
              !referrerPath.startsWith('/auth/') && 
              isValidRedirectPath(referrerPath)) {
            intendedDestination = referrerPath
          }
        } catch (e) {
          // Invalid referrer URL, ignore
        }
      }
    }

    // Create response with redirect
    const response = NextResponse.redirect(`${redirectUrl}${intendedDestination}`)

    // Set the auth cookies with enhanced security
    response.cookies.set('sb-access-token', data.session.access_token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: data.session.expires_in || 3600,
    })

    response.cookies.set('sb-refresh-token', data.session.refresh_token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 30, // 30 days
    })

    // Set user info cookie for client-side access
    response.cookies.set('sb-user', JSON.stringify({
      id: data.user.id,
      email: data.user.email,
      user_metadata: data.user.user_metadata
    }), {
      httpOnly: false,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: data.session.expires_in || 3600,
    })

    console.log(`Auth successful, redirecting to: ${intendedDestination}`)
    return response
  } catch (error) {
    console.error('Auth callback unexpected error:', error)
    const redirectUrl = process.env.NODE_ENV === 'production' 
      ? process.env.NEXT_PUBLIC_PRODUCTION_URL || new URL(request.url).origin
      : process.env.NEXT_PUBLIC_URL || new URL(request.url).origin
    return NextResponse.redirect(`${redirectUrl}/auth/error?message=unexpected_error`)
  }
}

