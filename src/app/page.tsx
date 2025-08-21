import Link from 'next/link'
import { Button } from '@/components/ui/button'

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Navigation */}
      <nav className="flex items-center justify-between p-6">
        <div className="text-2xl font-bold text-gray-900">
          Prompt Studio
        </div>
        <div className="flex gap-4">
          <Link href="/auth/login">
            <Button variant="outline">Sign In</Button>
          </Link>
          <Link href="/auth/signup">
            <Button>Get Started</Button>
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="container mx-auto px-6 py-20">
        <div className="text-center max-w-4xl mx-auto">
          <h1 className="text-5xl font-bold text-gray-900 mb-6">
            Transform Ideas into Perfect Prompts
          </h1>
          <p className="text-xl text-gray-600 mb-8 leading-relaxed">
            AI-powered conversation tool that helps you create highly effective prompts 
            through natural dialogue. Stop guessing, start succeeding with AI.
          </p>
          <div className="flex gap-4 justify-center mb-16">
            <Link href="/auth/signup">
              <Button size="lg" className="px-8 py-4">
                Start Creating Prompts
              </Button>
            </Link>
            <Link href="/pricing">
              <Button variant="outline" size="lg" className="px-8 py-4">
                View Pricing
              </Button>
            </Link>
          </div>

          {/* Features Grid */}
          <div className="grid md:grid-cols-3 gap-8 mt-20">
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4 mx-auto">
                💬
              </div>
              <h3 className="text-xl font-semibold mb-3">Conversational AI</h3>
              <p className="text-gray-600">
                Natural dialogue that extracts all the context and requirements for your perfect prompt
              </p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4 mx-auto">
                ⚡
              </div>
              <h3 className="text-xl font-semibold mb-3">Instant Optimization</h3>
              <p className="text-gray-600">
                Get structured, detailed prompts ready to copy and paste into any LLM
              </p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4 mx-auto">
                📚
              </div>
              <h3 className="text-xl font-semibold mb-3">Template Library</h3>
              <p className="text-gray-600">
                Save your best prompts and access community templates for common use cases
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
