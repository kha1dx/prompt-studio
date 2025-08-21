'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Zap, TrendingUp, Calendar, CreditCard } from 'lucide-react'
import { UsageStats } from '@/lib/usage-tracking'

interface UsageStatsProps {
  userId: string
}

export function UsageStatsComponent({ userId }: UsageStatsProps) {
  const [stats, setStats] = useState<UsageStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchUsageStats()
  }, [userId])

  const fetchUsageStats = async () => {
    try {
      setLoading(true)
      const response = await fetch(`/api/usage/stats?userId=${userId}`)
      const data = await response.json()

      if (data.success) {
        setStats(data.stats)
      } else {
        setError('Failed to fetch usage statistics')
      }
    } catch (err) {
      setError('Error loading usage statistics')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <Card key={i}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <div className="h-4 w-20 bg-gray-200 rounded animate-pulse" />
              <div className="h-4 w-4 bg-gray-200 rounded animate-pulse" />
            </CardHeader>
            <CardContent>
              <div className="h-8 w-16 bg-gray-200 rounded animate-pulse mb-2" />
              <div className="h-3 w-full bg-gray-200 rounded animate-pulse" />
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  if (error || !stats) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="text-center text-red-600">
            {error || 'Unable to load usage statistics'}
          </div>
        </CardContent>
      </Card>
    )
  }

  const getPlanBadgeColor = (plan: string) => {
    switch (plan) {
      case 'free':
        return 'secondary'
      case 'pro':
        return 'default'
      case 'enterprise':
        return 'destructive'
      default:
        return 'secondary'
    }
  }

  const formatNumber = (num: number) => {
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K'
    }
    return num.toLocaleString()
  }

  const formatCost = (cost: number) => {
    return `$${cost.toFixed(4)}`
  }

  return (
    <div className="space-y-6">
      {/* Plan Overview */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="h-5 w-5" />
              Current Plan
            </CardTitle>
            <CardDescription>
              Your usage limits and current consumption
            </CardDescription>
          </div>
          <Badge variant={getPlanBadgeColor(stats.currentPlan.plan_name)}>
            {stats.currentPlan.plan_name.toUpperCase()}
          </Badge>
        </CardHeader>
      </Card>

      {/* Usage Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Token Usage */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Token Usage</CardTitle>
            <Zap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatNumber(stats.monthlyUsage.tokens)}
            </div>
            <div className="text-xs text-muted-foreground mb-2">
              of {formatNumber(stats.currentPlan.tokens_limit)} this month
            </div>
            <Progress 
              value={stats.usagePercentage} 
              className="h-2"
            />
            <div className="text-xs text-muted-foreground mt-1">
              {formatNumber(stats.remainingTokens)} remaining
            </div>
          </CardContent>
        </Card>

        {/* Request Count */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Requests</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {stats.monthlyUsage.requests}
            </div>
            <div className="text-xs text-muted-foreground mb-2">
              of {stats.currentPlan.requests_limit} this month
            </div>
            <Progress 
              value={(stats.monthlyUsage.requests / stats.currentPlan.requests_limit) * 100} 
              className="h-2"
            />
            <div className="text-xs text-muted-foreground mt-1">
              {stats.remainingRequests} remaining
            </div>
          </CardContent>
        </Card>

        {/* Total Cost */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Cost</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCost(stats.monthlyUsage.cost)}
            </div>
            <div className="text-xs text-muted-foreground">
              Total API costs this month
            </div>
          </CardContent>
        </Card>

        {/* Today's Usage */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatNumber(stats.todayUsage?.total_tokens || 0)}
            </div>
            <div className="text-xs text-muted-foreground">
              tokens used today
            </div>
            <div className="text-xs text-muted-foreground">
              {stats.todayUsage?.total_requests || 0} requests
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Usage Warning */}
      {stats.usagePercentage >= 80 && (
        <Card className="border-yellow-200 bg-yellow-50">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-yellow-100 rounded-full flex items-center justify-center">
                  ⚠️
                </div>
              </div>
              <div className="flex-1">
                <h4 className="font-medium text-yellow-800">
                  {stats.usagePercentage >= 95 ? 'Usage Limit Almost Reached' : 'High Usage Warning'}
                </h4>
                <p className="text-sm text-yellow-700">
                  You've used {stats.usagePercentage}% of your monthly token limit. 
                  {stats.currentPlan.plan_name === 'free' && ' Consider upgrading to Pro for higher limits.'}
                </p>
              </div>
              {stats.currentPlan.plan_name === 'free' && (
                <Button size="sm" variant="outline">
                  Upgrade Plan
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}