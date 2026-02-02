import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export const metadata = {
  title: 'Setup - ExpenseTracker',
  description: 'Configure your Supabase credentials to get started',
}

export default function SetupPage() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-muted p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-2">
          <CardTitle className="text-2xl">Setup Required</CardTitle>
          <CardDescription>
            Configure your Supabase credentials to use ExpenseTracker
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-4">
            <div className="space-y-2">
              <h3 className="font-semibold text-sm">Step 1: Create a Supabase Project</h3>
              <p className="text-sm text-muted-foreground">
                Visit{' '}
                <a
                  href="https://supabase.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary underline hover:no-underline"
                >
                  supabase.com
                </a>{' '}
                and create a new project if you don&apos;t have one already.
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="font-semibold text-sm">Step 2: Get Your API Keys</h3>
              <ol className="text-sm text-muted-foreground space-y-1 list-decimal list-inside">
                <li>Go to your Supabase project dashboard</li>
                <li>Click &quot;Settings&quot; in the left sidebar</li>
                <li>Click &quot;API&quot;</li>
                <li>Copy your &quot;Project URL&quot;</li>
                <li>Copy your &quot;anon public&quot; key</li>
              </ol>
            </div>

            <div className="space-y-2">
              <h3 className="font-semibold text-sm">Step 3: Add Environment Variables</h3>
              <p className="text-sm text-muted-foreground mb-2">
                Add these environment variables to your Vercel project:
              </p>
              <div className="bg-muted p-3 rounded-md space-y-2 font-mono text-xs">
                <div>
                  <span className="text-primary">NEXT_PUBLIC_SUPABASE_URL</span>
                  <span className="text-muted-foreground">=your_project_url</span>
                </div>
                <div>
                  <span className="text-primary">NEXT_PUBLIC_SUPABASE_ANON_KEY</span>
                  <span className="text-muted-foreground">=your_anon_key</span>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="font-semibold text-sm">Step 4: Run Database Migration</h3>
              <p className="text-sm text-muted-foreground">
                Execute the SQL script from{' '}
                <code className="bg-muted px-2 py-1 rounded text-xs">/scripts/001_create_expenses_schema.sql</code>{' '}
                in your Supabase SQL Editor to set up the database tables.
              </p>
            </div>

            <div className="bg-blue-50 dark:bg-blue-950 p-3 rounded-md text-sm text-blue-900 dark:text-blue-100">
              After completing these steps, refresh this page and you&apos;ll be able to use ExpenseTracker!
            </div>
          </div>

          <div className="flex gap-3">
            <Button asChild variant="default" className="flex-1">
              <a href="https://supabase.com/dashboard" target="_blank" rel="noopener noreferrer">
                Go to Supabase
              </a>
            </Button>
            <Button asChild variant="outline" className="flex-1 bg-transparent">
              <Link href="/">Refresh</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </main>
  )
}
