'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import DashboardHeader from '@/components/dashboard/header'
import ExpenseForm from '@/components/dashboard/expense-form'
import ExpenseList from '@/components/dashboard/expense-list'
import ExpenseCharts from '@/components/dashboard/expense-charts'
import { Plus } from 'lucide-react'

export default function DashboardPage() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    const checkAuth = async () => {
      const supabase = createClient()
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        router.push('/auth/login')
        return
      }

      setUser(user)
      setLoading(false)
    }

    checkAuth()
  }, [router])

  const handleExpenseAdded = () => {
    setShowForm(false)
    setRefreshKey((prev) => prev + 1)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-border border-t-primary rounded-full animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading your dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader user={user} />

      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Stats Overview */}
        <div className="grid md:grid-cols-3 gap-4 mb-8">
          <Card className="p-6">
            <p className="text-sm text-muted-foreground mb-2">This Month</p>
            <h3 className="text-3xl font-bold text-primary">
              <ExpenseCharts.MonthlyTotal key={refreshKey} />
            </h3>
          </Card>
          <Card className="p-6">
            <p className="text-sm text-muted-foreground mb-2">This Week</p>
            <h3 className="text-3xl font-bold text-primary">
              <ExpenseCharts.WeeklyTotal key={refreshKey} />
            </h3>
          </Card>
          <Card className="p-6">
            <p className="text-sm text-muted-foreground mb-2">Total Expenses</p>
            <h3 className="text-3xl font-bold text-primary">
              <ExpenseCharts.AllTimeTotal key={refreshKey} />
            </h3>
          </Card>
        </div>

        {/* Charts and Form Section */}
        <div className="grid lg:grid-cols-3 gap-8 mb-8">
          {/* Charts */}
          <div className="lg:col-span-2 space-y-8">
            <Card className="p-6">
              <h2 className="text-xl font-bold mb-6">Spending by Category</h2>
              <ExpenseCharts.CategoryPie key={refreshKey} />
            </Card>

            <Card className="p-6">
              <h2 className="text-xl font-bold mb-6">Monthly Trend</h2>
              <ExpenseCharts.MonthlyTrend key={refreshKey} />
            </Card>
          </div>

          {/* Form */}
          <div>
            {!showForm ? (
              <Button
                onClick={() => setShowForm(true)}
                size="lg"
                className="w-full gap-2 mb-6"
              >
                <Plus className="w-4 h-4" />
                Add Expense
              </Button>
            ) : null}

            {showForm && (
              <ExpenseForm
                onClose={() => setShowForm(false)}
                onSuccess={handleExpenseAdded}
              />
            )}
          </div>
        </div>

        {/* Expense List */}
        <Card className="p-6">
          <h2 className="text-xl font-bold mb-6">Recent Expenses</h2>
          <ExpenseList key={refreshKey} />
        </Card>
      </main>
    </div>
  )
}
