'use client'

import { useState, useEffect } from 'react'
import { useAuthContext } from '@/components/auth/auth-provider'
import { useChatStore } from '@/stores/chat-store'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { 
  Sparkles, 
  Copy, 
  Save, 
  Star, 
  Clock, 
  Tag,
  X,
  Download,
  Share,
  Zap
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { formatDistanceToNow } from 'date-fns'

interface PromptSidebarProps {
  className?: string
  generatedPrompt?: string
  onSavePrompt?: (title: string, category: string) => void
  promptMetadata?: {
    category?: string
    tokensUsed?: number
    estimatedCost?: number
  }
}

interface SavedPrompt {
  id: string
  title: string
  content: string
  category?: string
  created_at: string
  is_favorite: boolean
  tokens_used: number
  cost: number
}

export function PromptSidebar({ 
  className, 
  generatedPrompt, 
  onSavePrompt,
  promptMetadata 
}: PromptSidebarProps) {
  const { user } = useAuthContext()
  const [savedPrompts, setSavedPrompts] = useState<SavedPrompt[]>([])
  const [isLoadingSavedPrompts, setIsLoadingSavedPrompts] = useState(false)
  const [selectedPrompt, setSelectedPrompt] = useState<SavedPrompt | null>(null)
  const [showSaveDialog, setShowSaveDialog] = useState(false)
  const [saveTitle, setSaveTitle] = useState('')
  const [saveCategory, setSaveCategory] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  
  const {
    uiState,
    toggleRightSidebar
  } = useChatStore()

  useEffect(() => {
    if (user) {
      fetchSavedPrompts()
    }
  }, [user])

  const fetchSavedPrompts = async () => {
    if (!user) return
    
    setIsLoadingSavedPrompts(true)
    try {
      const response = await fetch(`/api/prompts?userId=${user.id}`)
      const data = await response.json()
      
      if (data.success) {
        setSavedPrompts(data.prompts)
      }
    } catch (error) {
      console.error('Error fetching saved prompts:', error)
    } finally {
      setIsLoadingSavedPrompts(false)
    }
  }

  const handleSavePrompt = () => {
    if (!generatedPrompt || !user) return
    
    // Set default values and open dialog
    setSaveTitle('')
    setSaveCategory(promptMetadata?.category || 'General')
    setShowSaveDialog(true)
  }

  const confirmSavePrompt = async () => {
    if (!saveTitle.trim() || !onSavePrompt) return
    
    setIsSaving(true)
    try {
      await onSavePrompt(saveTitle, saveCategory)
      fetchSavedPrompts() // Refresh the list
      setShowSaveDialog(false)
      setSaveTitle('')
      setSaveCategory('')
    } catch (error) {
      console.error('Error saving prompt:', error)
    } finally {
      setIsSaving(false)
    }
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
    // Add toast notification here
  }

  const formatPromptPreview = (content: string, maxLength: number = 100) => {
    return content.length > maxLength 
      ? content.substring(0, maxLength) + '...'
      : content
  }

  const getCategoryColor = (category: string) => {
    const colors = {
      'Content Creation': 'bg-blue-100 text-blue-800',
      'Code Generation': 'bg-green-100 text-green-800',
      'Analysis': 'bg-purple-100 text-purple-800',
      'Writing': 'bg-yellow-100 text-yellow-800',
      'General': 'bg-gray-100 text-gray-800'
    }
    return colors[category as keyof typeof colors] || colors.General
  }

  return (
    <div className={cn(
      "flex flex-col h-full bg-white border-l border-gray-200 overflow-hidden",
      "w-80 min-w-80",
      className
    )}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200 flex-shrink-0">
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-purple-600" />
          <h2 className="font-semibold text-gray-900">Prompts</h2>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={toggleRightSidebar}
          className="lg:hidden"
        >
          <X className="h-4 w-4" />
        </Button>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-4">
          <Tabs defaultValue="current" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="current">Current</TabsTrigger>
              <TabsTrigger value="saved">Saved</TabsTrigger>
            </TabsList>
            
            <TabsContent value="current" className="space-y-4 mt-4">
              {generatedPrompt ? (
                <Card>
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-sm font-medium">
                        Generated Prompt
                      </CardTitle>
                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => copyToClipboard(generatedPrompt)}
                          className="h-8 w-8 p-0"
                        >
                          <Copy className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={handleSavePrompt}
                          className="h-8 w-8 p-0"
                        >
                          <Save className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 p-0"
                        >
                          <Share className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    {promptMetadata && (
                      <div className="flex items-center gap-2 text-xs text-gray-500">
                        {promptMetadata.category && (
                          <Badge variant="outline" className="text-xs">
                            {promptMetadata.category}
                          </Badge>
                        )}
                        {promptMetadata.tokensUsed && (
                          <span className="flex items-center gap-1">
                            <Zap className="h-3 w-3" />
                            {promptMetadata.tokensUsed} tokens
                          </span>
                        )}
                        {promptMetadata.estimatedCost && (
                          <span>${promptMetadata.estimatedCost.toFixed(4)}</span>
                        )}
                      </div>
                    )}
                  </CardHeader>
                  <CardContent>
                    <div className="bg-gray-50 rounded-lg p-3 max-h-64 overflow-y-auto">
                      <pre className="text-xs whitespace-pre-wrap text-gray-700 font-mono">
                        {generatedPrompt}
                      </pre>
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <Card>
                  <CardContent className="pt-6">
                    <div className="text-center text-gray-500">
                      <Sparkles className="h-8 w-8 mx-auto mb-2 text-gray-400" />
                      <p className="text-sm">
                        Continue the conversation to generate your optimized prompt
                      </p>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Quick Templates */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium">Quick Templates</CardTitle>
                  <CardDescription className="text-xs">
                    Common prompt patterns to get started
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {[
                      {
                        title: "Content Creation",
                        description: "Blog posts, articles, social media",
                        color: "bg-blue-50 border-blue-200"
                      },
                      {
                        title: "Code Generation", 
                        description: "Functions, scripts, documentation",
                        color: "bg-green-50 border-green-200"
                      },
                      {
                        title: "Analysis & Research",
                        description: "Data analysis, summaries, insights",
                        color: "bg-purple-50 border-purple-200"
                      }
                    ].map((template, index) => (
                      <Button
                        key={index}
                        variant="outline"
                        size="sm"
                        className={cn(
                          "w-full justify-start h-auto p-3 text-left",
                          template.color
                        )}
                      >
                        <div>
                          <div className="font-medium text-xs">{template.title}</div>
                          <div className="text-xs text-gray-500 mt-0.5">
                            {template.description}
                          </div>
                        </div>
                      </Button>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="saved" className="space-y-4 mt-4">
              {isLoadingSavedPrompts ? (
                <div className="space-y-3">
                  {[...Array(3)].map((_, i) => (
                    <Card key={i}>
                      <CardContent className="pt-4">
                        <div className="animate-pulse space-y-2">
                          <div className="h-4 bg-gray-200 rounded w-3/4" />
                          <div className="h-3 bg-gray-200 rounded w-full" />
                          <div className="h-3 bg-gray-200 rounded w-1/2" />
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : savedPrompts.length === 0 ? (
                <Card>
                  <CardContent className="pt-6">
                    <div className="text-center text-gray-500">
                      <Save className="h-8 w-8 mx-auto mb-2 text-gray-400" />
                      <p className="text-sm">No saved prompts yet</p>
                      <p className="text-xs mt-1">
                        Generate and save prompts to build your library
                      </p>
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-3">
                  {savedPrompts.map((prompt) => (
                    <Card 
                      key={prompt.id} 
                      className={cn(
                        "group cursor-pointer transition-colors hover:bg-gray-50",
                        selectedPrompt?.id === prompt.id && "ring-2 ring-purple-200 bg-purple-50"
                      )}
                      onClick={() => setSelectedPrompt(
                        selectedPrompt?.id === prompt.id ? null : prompt
                      )}
                    >
                      <CardContent className="pt-4">
                        <div className="flex items-start justify-between mb-2">
                          <h4 className="font-medium text-sm text-gray-900 line-clamp-1">
                            {prompt.title}
                          </h4>
                          <div className="flex items-center gap-1 ml-2">
                            {prompt.is_favorite && (
                              <Star className="h-3 w-3 text-yellow-500 fill-current" />
                            )}
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100"
                              onClick={(e) => {
                                e.stopPropagation()
                                copyToClipboard(prompt.content)
                              }}
                            >
                              <Copy className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                        
                        <p className="text-xs text-gray-600 mb-2 line-clamp-2">
                          {formatPromptPreview(prompt.content)}
                        </p>
                        
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            {prompt.category && (
                              <Badge 
                                variant="outline" 
                                className={cn("text-xs", getCategoryColor(prompt.category))}
                              >
                                {prompt.category}
                              </Badge>
                            )}
                          </div>
                          
                          <div className="flex items-center gap-2 text-xs text-gray-500">
                            <Clock className="h-3 w-3" />
                            {formatDistanceToNow(new Date(prompt.created_at), { addSuffix: true })}
                          </div>
                        </div>

                        {selectedPrompt?.id === prompt.id && (
                          <div className="mt-3 pt-3 border-t border-gray-200">
                            <div className="bg-gray-50 rounded-md p-2 max-h-32 overflow-y-auto">
                              <pre className="text-xs whitespace-pre-wrap text-gray-700 font-mono">
                                {prompt.content}
                              </pre>
                            </div>
                            <div className="flex items-center justify-between mt-2 text-xs text-gray-500">
                              <span>{prompt.tokens_used} tokens • ${prompt.cost.toFixed(4)}</span>
                              <div className="flex items-center gap-1">
                                <Button variant="ghost" size="sm" className="h-6 px-2 text-xs">
                                  Edit
                                </Button>
                                <Button variant="ghost" size="sm" className="h-6 px-2 text-xs">
                                  Export
                                </Button>
                              </div>
                            </div>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </ScrollArea>

      {/* Save Prompt Dialog */}
      <Dialog open={showSaveDialog} onOpenChange={setShowSaveDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Save Prompt</DialogTitle>
            <DialogDescription>
              Save this optimized prompt to your library for future use.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                value={saveTitle}
                onChange={(e) => setSaveTitle(e.target.value)}
                placeholder="Enter a descriptive title..."
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="category">Category</Label>
              <Select value={saveCategory} onValueChange={setSaveCategory}>
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Select a category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Content Creation">Content Creation</SelectItem>
                  <SelectItem value="Code Generation">Code Generation</SelectItem>
                  <SelectItem value="Analysis">Analysis</SelectItem>
                  <SelectItem value="Writing">Writing</SelectItem>
                  <SelectItem value="General">General</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowSaveDialog(false)}
              disabled={isSaving}
            >
              Cancel
            </Button>
            <Button
              onClick={confirmSavePrompt}
              disabled={!saveTitle.trim() || isSaving}
            >
              {isSaving ? 'Saving...' : 'Save Prompt'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}