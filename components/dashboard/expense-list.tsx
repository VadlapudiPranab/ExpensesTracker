'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface Expense {
  id: string
  amount: number
  description: string
  date: string
  categories?: { name: string; icon: string }
}

export default function ExpenseList() {
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [loading, setLoading] = useState(true)
  const [deleting, setDeleting] = useState<string | null>(null)

  useEffect(() => {
    fetchExpenses()
  }, [])

  const fetchExpenses = async () => {
    try {
      const supabase = createClient()
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) return

      const { data, error } = await supabase
        .from('expenses')
        .select(
          `
          id,
          amount,
          description,
          date,
          categories(name, icon)
        `
        )
        .eq('user_id', user.id)
        .order('date', { ascending: false })
        .limit(50)

      if (error) throw error
      setExpenses(data || [])
    } catch (err) {
      console.error('Error fetching expenses:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    setDeleting(id)
    try {
      const supabase = createClient()
      const { error } = await supabase.from('expenses').delete().eq('id', id)

      if (error) throw error
      setExpenses(expenses.filter((e) => e.id !== id))
    } catch (err) {
      console.error('Error deleting expense:', err)
    } finally {
      setDeleting(null)
    }
  }

  if (loading) {
    return <div className="text-center py-8 text-muted-foreground">Loading expenses...</div>
  }

  if (expenses.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground mb-2">No expenses yet</p>
        <p className="text-sm text-muted-foreground">
          Start tracking by adding your first expense
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-2">
      {expenses.map((expense) => (
        <div
          key={expense.id}
          className="flex items-center justify-between p-4 border border-border rounded-lg hover:bg-muted/50 transition-colors"
        >
          <div className="flex items-center gap-4 flex-1">
            <div className="text-2xl">
              {(expense.categories as any)?.icon || '📌'}
            </div>
            <div className="flex-1">
              <p className="font-medium">
                {(expense.categories as any)?.name || 'Uncategorized'}
              </p>
              {expense.description && (
                <p className="text-sm text-muted-foreground">
                  {expense.description}
                </p>
              )}
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="font-semibold text-lg">
                ${expense.amount.toFixed(2)}
              </p>
              <p className="text-xs text-muted-foreground">
                {new Date(expense.date).toLocaleDateString()}
              </p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleDelete(expense.id)}
              disabled={deleting === expense.id}
              className="text-destructive hover:bg-destructive/10"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        </div>
      ))}
    </div>
  )
}
