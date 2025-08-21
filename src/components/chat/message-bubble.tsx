'use client'

import { ConversationMessage } from '@/lib/types'
import { Card } from '@/components/ui/card'
import { cn } from '@/lib/utils'

interface MessageBubbleProps {
  message: ConversationMessage
  isLast?: boolean
}

export function MessageBubble({ message, isLast }: MessageBubbleProps) {
  const isUser = message.role === 'user'
  
  return (
    <div
      className={cn(
        'flex w-full mb-4',
        isUser ? 'justify-end' : 'justify-start'
      )}
    >
      <div
        className={cn(
          'flex max-w-[85%] gap-3',
          isUser ? 'flex-row-reverse' : 'flex-row'
        )}
      >
        {/* Avatar */}
        <div
          className={cn(
            'flex h-8 w-8 shrink-0 select-none items-center justify-center rounded-full text-sm font-medium',
            isUser
              ? 'bg-blue-600 text-white'
              : 'bg-gray-100 text-gray-700 border'
          )}
        >
          {isUser ? 'You' : '🤖'}
        </div>

        {/* Message Content */}
        <Card
          className={cn(
            'px-4 py-3 text-sm',
            isUser
              ? 'bg-blue-600 text-white border-blue-600'
              : 'bg-white border-gray-200',
            isLast && !isUser && 'animate-in slide-in-from-left-2'
          )}
        >
          <div className="whitespace-pre-wrap break-words">
            {message.content}
          </div>
          <div
            className={cn(
              'mt-2 text-xs opacity-70',
              isUser ? 'text-blue-100' : 'text-gray-500'
            )}
          >
            {new Date(message.timestamp).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit'
            })}
          </div>
        </Card>
      </div>
    </div>
  )
}