/**
 * Authentication redirect utilities
 * Handles storing and retrieving intended destinations for auth flows
 */

const REDIRECT_KEY = 'auth_redirect_destination'

/**
 * Store the intended destination before starting auth flow
 */
export function storeIntendedDestination(destination?: string): string {
  const intendedDestination = destination || (typeof window !== 'undefined' ? window.location.pathname + window.location.search : '/studio')
  
  if (typeof window !== 'undefined') {
    localStorage.setItem(REDIRECT_KEY, intendedDestination)
  }
  
  return intendedDestination
}

/**
 * Retrieve and clear the stored intended destination
 */
export function getAndClearIntendedDestination(): string {
  if (typeof window === 'undefined') {
    return '/studio'
  }
  
  const stored = localStorage.getItem(REDIRECT_KEY)
  localStorage.removeItem(REDIRECT_KEY)
  
  return stored && isValidRedirectPath(stored) ? stored : '/studio'
}

/**
 * Get the intended destination without clearing it
 */
export function getIntendedDestination(): string {
  if (typeof window === 'undefined') {
    return '/studio'
  }
  
  const stored = localStorage.getItem(REDIRECT_KEY)
  return stored && isValidRedirectPath(stored) ? stored : '/studio'
}

/**
 * Clear the stored intended destination
 */
export function clearIntendedDestination(): void {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(REDIRECT_KEY)
  }
}

/**
 * Validate if a path is safe for redirect
 */
export function isValidRedirectPath(path: string): boolean {
  // Must start with / and not be a protocol-relative URL
  if (!path.startsWith('/') || path.startsWith('//')) {
    return false
  }

  // Prevent redirect to auth pages (would create loops)
  if (path.startsWith('/auth/')) {
    return false
  }

  // Define allowed paths
  const allowedPaths = [
    '/dashboard',
    '/studio', 
    '/pricing',
    '/profile',
    '/settings'
  ]
  
  // Allow exact matches or paths that start with allowed prefixes
  return allowedPaths.some(allowedPath => 
    path === allowedPath || path.startsWith(allowedPath + '/')
  )
}

/**
 * Get the appropriate redirect URL based on environment
 */
export function getRedirectUrl(): string {
  if (typeof window === 'undefined') {
    return process.env.NODE_ENV === 'production' 
      ? process.env.NEXT_PUBLIC_PRODUCTION_URL || ''
      : process.env.NEXT_PUBLIC_URL || ''
  }
  
  return process.env.NODE_ENV === 'production' 
    ? process.env.NEXT_PUBLIC_PRODUCTION_URL || window.location.origin
    : window.location.origin
}