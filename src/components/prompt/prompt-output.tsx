'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'
import { Copy, Download, Save, Heart } from 'lucide-react'

interface PromptOutputProps {
  prompt: string
  onSave?: (title: string, category: string) => void
  onCopy?: () => void
  metadata?: {
    category?: string
    tokensUsed?: number
    estimatedCost?: number
  }
}

export function PromptOutput({ 
  prompt, 
  onSave, 
  onCopy,
  metadata = {}
}: PromptOutputProps) {
  const [isSaving, setIsSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(prompt)
      toast.success('Prompt copied to clipboard!')
      onCopy?.()
    } catch (error) {
      toast.error('Failed to copy prompt')
    }
  }

  const handleSave = async () => {
    if (!onSave) return
    
    setIsSaving(true)
    try {
      // For now, use default values. Later we'll add a modal for title/category
      const title = `Prompt created on ${new Date().toLocaleDateString()}`
      const category = metadata.category || 'General'
      
      await onSave(title, category)
      setSaved(true)
      toast.success('Prompt saved successfully!')
    } catch (error) {
      toast.error('Failed to save prompt')
    } finally {
      setIsSaving(false)
    }
  }

  const handleDownload = () => {
    const blob = new Blob([prompt], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `prompt-${Date.now()}.txt`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    toast.success('Prompt downloaded!')
  }

  const wordCount = prompt.split(/\s+/).filter(word => word.length > 0).length
  const charCount = prompt.length

  return (
    <Card className="h-[600px] flex flex-col">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              ✨ Your Optimized Prompt
              {metadata.category && (
                <Badge variant="secondary">{metadata.category}</Badge>
              )}
            </CardTitle>
            <CardDescription>
              Ready to copy and paste into any LLM
            </CardDescription>
          </div>
          <div className="flex gap-2">
            <Button 
              variant="outline" 
              size="sm"
              onClick={handleCopy}
              className="flex items-center gap-2"
            >
              <Copy className="h-4 w-4" />
              Copy
            </Button>
            <Button 
              variant="outline" 
              size="sm"
              onClick={handleDownload}
              className="flex items-center gap-2"
            >
              <Download className="h-4 w-4" />
              Download
            </Button>
            {onSave && (
              <Button 
                variant="outline" 
                size="sm"
                onClick={handleSave}
                disabled={isSaving || saved}
                className="flex items-center gap-2"
              >
                {saved ? (
                  <Heart className="h-4 w-4 fill-current text-red-500" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                {saved ? 'Saved' : isSaving ? 'Saving...' : 'Save'}
              </Button>
            )}
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="flex-1 flex flex-col">
        {/* Prompt Content */}
        <div className="flex-1 mb-4">
          <div className="bg-gray-50 rounded-lg p-4 h-full overflow-auto font-mono text-sm leading-relaxed border">
            <pre className="whitespace-pre-wrap break-words">
              {prompt}
            </pre>
          </div>
        </div>

        {/* Statistics */}
        <div className="border-t pt-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div className="text-center">
              <div className="font-semibold text-lg">{wordCount}</div>
              <div className="text-gray-600">Words</div>
            </div>
            <div className="text-center">
              <div className="font-semibold text-lg">{charCount}</div>
              <div className="text-gray-600">Characters</div>
            </div>
            {metadata.tokensUsed && (
              <div className="text-center">
                <div className="font-semibold text-lg">{metadata.tokensUsed}</div>
                <div className="text-gray-600">Tokens Used</div>
              </div>
            )}
            {metadata.estimatedCost && (
              <div className="text-center">
                <div className="font-semibold text-lg">
                  ${metadata.estimatedCost.toFixed(4)}
                </div>
                <div className="text-gray-600">Est. Cost</div>
              </div>
            )}
          </div>
        </div>

        {/* Tips */}
        <div className="mt-4 p-3 bg-blue-50 rounded-lg text-sm">
          <div className="font-medium text-blue-900 mb-1">💡 Pro Tip</div>
          <div className="text-blue-700">
            Test this prompt with different LLMs to see which gives you the best results. 
            Each AI model may interpret instructions slightly differently.
          </div>
        </div>
      </CardContent>
    </Card>
  )
}