'use client'

import { useState, useRef, useEffect } from 'react'
import { ConversationMessage } from '@/lib/types'
import { MessageBubble } from './message-bubble'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Skeleton } from '@/components/ui/skeleton'

interface ChatInterfaceProps {
  conversation: ConversationMessage[]
  onSendMessage: (message: string) => void
  isLoading: boolean
  placeholder?: string
}

export function ChatInterface({
  conversation,
  onSendMessage,
  isLoading,
  placeholder = "Describe what you want to create a prompt for..."
}: ChatInterfaceProps) {
  const [input, setInput] = useState('')
  const scrollRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [conversation])

  // Focus input when component mounts
  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus()
    }
  }, [])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (input.trim() && !isLoading) {
      onSendMessage(input.trim())
      setInput('')
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit(e)
    }
  }

  return (
    <Card className="flex h-[600px] flex-col">
      {/* Header */}
      <div className="border-b p-4">
        <h3 className="font-semibold">Prompt Engineering Assistant</h3>
        <p className="text-sm text-gray-600">
          Let's create the perfect prompt through conversation
        </p>
      </div>

      {/* Messages Area */}
      <ScrollArea className="flex-1 p-4">
        <div className="space-y-4">
          {conversation.length === 0 ? (
            <div className="text-center text-gray-500 py-8">
              <div className="text-4xl mb-4">💬</div>
              <h4 className="text-lg font-medium mb-2">Start the conversation</h4>
              <p className="text-sm">
                Tell me what kind of prompt you'd like to create, and I'll help you make it perfect!
              </p>
            </div>
          ) : (
            <>
              {conversation.map((message, index) => (
                <MessageBubble
                  key={message.id}
                  message={message}
                  isLast={index === conversation.length - 1}
                />
              ))}
              
              {/* Loading state */}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="flex max-w-[85%] gap-3">
                    <div className="flex h-8 w-8 shrink-0 select-none items-center justify-center rounded-full bg-gray-100 text-gray-700 border text-sm">
                      🤖
                    </div>
                    <Card className="px-4 py-3 bg-white border-gray-200">
                      <div className="space-y-2">
                        <Skeleton className="h-4 w-[200px]" />
                        <Skeleton className="h-4 w-[150px]" />
                        <Skeleton className="h-4 w-[180px]" />
                      </div>
                    </Card>
                  </div>
                </div>
              )}
            </>
          )}
          <div ref={scrollRef} />
        </div>
      </ScrollArea>

      {/* Input Area */}
      <div className="border-t p-4">
        <form onSubmit={handleSubmit} className="flex gap-2">
          <Input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            disabled={isLoading}
            className="flex-1"
            maxLength={1000}
          />
          <Button 
            type="submit" 
            disabled={!input.trim() || isLoading}
            className="px-6"
          >
            {isLoading ? 'Thinking...' : 'Send'}
          </Button>
        </form>
        <div className="flex justify-between items-center mt-2 text-xs text-gray-500">
          <span>Press Enter to send, Shift+Enter for new line</span>
          <span>{input.length}/1000</span>
        </div>
      </div>
    </Card>
  )
}