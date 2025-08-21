'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthContext } from '@/components/auth/auth-provider'
import { ChatLayout } from '@/components/chat/chat-layout'

export default function StudioPage() {
  const { user, loading } = useAuthContext()
  const router = useRouter()
  const [generatedPrompt] = useState<string>('')
  const [selectedCategory] = useState<string>('')

  useEffect(() => {
    if (!loading && !user) {
      router.push('/auth/login')
    }
  }, [user, loading, router])




  const handleSavePrompt = async (title: string, category: string) => {
    if (!user || !generatedPrompt) return

    try {
      const response = await fetch('/api/prompts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          title,
          content: generatedPrompt,
          category,
          tokensUsed: Math.floor(generatedPrompt.length / 4),
          cost: (generatedPrompt.length / 4) * 0.00003
        })
      })

      const data = await response.json()
      if (data.success) {
        console.log('Prompt saved successfully:', data.prompt)
      }
    } catch (error) {
      console.error('Error saving prompt:', error)
    }
  }


  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    )
  }

  if (!user) {
    return null
  }

  return (
    <div className="h-screen bg-gray-50 overflow-hidden">
      <ChatLayout
        generatedPrompt={generatedPrompt}
        onSavePrompt={handleSavePrompt}
        promptMetadata={{
          category: selectedCategory,
          tokensUsed: Math.floor(generatedPrompt.length / 4),
          estimatedCost: (generatedPrompt.length / 4) * 0.00003
        }}
      />
    </div>
  )
}