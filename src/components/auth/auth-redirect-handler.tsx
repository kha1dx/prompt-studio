'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthContext } from './auth-provider'
import { getAndClearIntendedDestination } from '@/lib/auth-redirect'

/**
 * Component to handle post-authentication redirects
 * Should be included in layouts where auth state changes need to be handled
 */
export function AuthRedirectHandler() {
  const { user, loading } = useAuthContext()
  const router = useRouter()

  useEffect(() => {
    // Only run after loading is complete and user is authenticated
    if (loading) return

    if (user) {
      // User just authenticated, check for intended destination
      const intendedDestination = getAndClearIntendedDestination()
      
      // Only redirect if we're currently on an auth page
      const currentPath = window.location.pathname
      if (currentPath.startsWith('/auth/')) {
        console.log('User authenticated, redirecting to:', intendedDestination)
        router.replace(intendedDestination)
      }
    }
  }, [user, loading, router])

  // This component doesn't render anything
  return null
}