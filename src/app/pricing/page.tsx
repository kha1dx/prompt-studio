import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Check, ArrowLeft } from 'lucide-react'
import { SUBSCRIPTION_TIERS } from '@/lib/types'

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Navigation */}
      <nav className="flex items-center justify-between p-6">
        <Link href="/" className="flex items-center gap-2 text-gray-700 hover:text-gray-900">
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </Link>
        <div className="flex gap-4">
          <Link href="/auth/login">
            <Button variant="outline">Sign In</Button>
          </Link>
          <Link href="/auth/signup">
            <Button>Get Started</Button>
          </Link>
        </div>
      </nav>

      {/* Pricing Header */}
      <main className="container mx-auto px-6 py-12">
        <div className="text-center mb-16">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Simple, Transparent Pricing
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Choose the plan that fits your prompt engineering needs. 
            Upgrade or downgrade at any time.
          </p>
        </div>

        {/* Pricing Cards */}
        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {Object.entries(SUBSCRIPTION_TIERS).map(([key, tier]) => (
            <Card 
              key={key} 
              className={`relative ${key === 'pro' ? 'border-blue-500 shadow-lg scale-105' : 'border-gray-200'}`}
            >
              {key === 'pro' && (
                <Badge className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-blue-600">
                  Most Popular
                </Badge>
              )}
              
              <CardHeader className="text-center pb-8">
                <CardTitle className="text-2xl">{tier.name}</CardTitle>
                <div className="mt-4">
                  <span className="text-4xl font-bold">
                    ${tier.price / 100}
                  </span>
                  {tier.price > 0 && (
                    <span className="text-gray-600">/month</span>
                  )}
                </div>
                <CardDescription className="mt-2">
                  {tier.monthly_prompts === -1 
                    ? 'Unlimited prompts' 
                    : `${tier.monthly_prompts} prompts per month`
                  }
                </CardDescription>
              </CardHeader>

              <CardContent>
                <ul className="space-y-3">
                  {tier.features.map((feature, index) => (
                    <li key={index} className="flex items-center gap-3">
                      <Check className="h-5 w-5 text-green-500 flex-shrink-0" />
                      <span className="text-sm">{feature}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>

              <CardFooter>
                <Link href="/auth/signup" className="w-full">
                  <Button 
                    className="w-full" 
                    variant={key === 'pro' ? 'default' : 'outline'}
                  >
                    {key === 'free' ? 'Get Started Free' : `Choose ${tier.name}`}
                  </Button>
                </Link>
              </CardFooter>
            </Card>
          ))}
        </div>

        {/* FAQ Section */}
        <div className="mt-20">
          <h2 className="text-3xl font-bold text-center mb-12">
            Frequently Asked Questions
          </h2>
          
          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            <div>
              <h3 className="text-lg font-semibold mb-2">
                What counts as a prompt?
              </h3>
              <p className="text-gray-600">
                Each conversation that results in a generated, optimized prompt counts as one prompt. 
                You can have unlimited conversations, but the final prompt generation is what counts toward your limit.
              </p>
            </div>

            <div>
              <h3 className="text-lg font-semibold mb-2">
                Can I upgrade or downgrade anytime?
              </h3>
              <p className="text-gray-600">
                Yes! You can change your plan at any time. Upgrades take effect immediately, 
                and downgrades take effect at the end of your current billing cycle.
              </p>
            </div>

            <div>
              <h3 className="text-lg font-semibold mb-2">
                What AI models do you use?
              </h3>
              <p className="text-gray-600">
                We use state-of-the-art language models including GPT-4 and Claude to provide 
                the best prompt engineering assistance. Different models may be used based on your needs.
              </p>
            </div>

            <div>
              <h3 className="text-lg font-semibold mb-2">
                Is there a free trial?
              </h3>
              <p className="text-gray-600">
                Yes! Our Free plan gives you 5 prompts per month to try out the platform. 
                No credit card required to get started.
              </p>
            </div>

            <div>
              <h3 className="text-lg font-semibold mb-2">
                Do you offer refunds?
              </h3>
              <p className="text-gray-600">
                We offer a 30-day money-back guarantee for all paid plans. 
                If you're not satisfied, contact us for a full refund.
              </p>
            </div>

            <div>
              <h3 className="text-lg font-semibold mb-2">
                What about enterprise needs?
              </h3>
              <p className="text-gray-600">
                Our Enterprise plan includes API access, custom integrations, white-labeling, 
                and dedicated support. Contact us for custom pricing and features.
              </p>
            </div>
          </div>
        </div>

        {/* CTA Section */}
        <div className="text-center mt-20">
          <h2 className="text-2xl font-bold mb-4">
            Ready to create better prompts?
          </h2>
          <p className="text-gray-600 mb-8">
            Join thousands of users who are already creating amazing prompts with AI assistance.
          </p>
          <Link href="/auth/signup">
            <Button size="lg" className="px-8 py-4">
              Start Creating Prompts
            </Button>
          </Link>
        </div>
      </main>
    </div>
  )
}