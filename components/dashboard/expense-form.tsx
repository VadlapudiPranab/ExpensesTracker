'use client'

import React from "react"

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { X } from 'lucide-react'

const DEFAULT_CATEGORIES = [
  { name: 'Food & Dining', icon: '🍔', color: '#ff6b6b' },
  { name: 'Transportation', icon: '🚗', color: '#4ecdc4' },
  { name: 'Entertainment', icon: '🎬', color: '#ffd93d' },
  { name: 'Shopping', icon: '🛍️', color: '#95e1d3' },
  { name: 'Utilities', icon: '💡', color: '#a8dadc' },
  { name: 'Health', icon: '⚕️', color: '#f1faee' },
  { name: 'Other', icon: '📌', color: '#e9c46a' },
]

export default function ExpenseForm({
  onClose,
  onSuccess,
}: {
  onClose: () => void
  onSuccess: () => void
}) {
  const [formData, setFormData] = useState({
    amount: '',
    category: '',
    description: '',
    date: new Date().toISOString().split('T')[0],
  })
  const [categories, setCategories] = useState<any[]>(DEFAULT_CATEGORIES)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchCategories()
  }, [])

  const fetchCategories = async () => {
    try {
      const supabase = createClient()
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) return

      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: true })

      if (error) throw error
      if (data && data.length > 0) {
        setCategories(data)
      }
    } catch (err) {
      console.error('Error fetching categories:', err)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const supabase = createClient()
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user || !formData.amount || !formData.category) {
        throw new Error('Missing required fields')
      }

      // Ensure category exists
      let categoryId = formData.category
      if (formData.category.includes('Default')) {
        const defaultCat = DEFAULT_CATEGORIES.find(
          (c) => c.name === formData.category
        )
        if (!defaultCat) throw new Error('Invalid category')

        // Insert category if not exists
        const { data: existing } = await supabase
          .from('categories')
          .select('id')
          .eq('user_id', user.id)
          .eq('name', defaultCat.name)
          .single()

        if (!existing) {
          const { data: newCat } = await supabase
            .from('categories')
            .insert({
              user_id: user.id,
              name: defaultCat.name,
              icon: defaultCat.icon,
              color: defaultCat.color,
            })
            .select()
            .single()
          categoryId = newCat?.id || formData.category
        } else {
          categoryId = existing.id
        }
      }

      const { error: insertError } = await supabase.from('expenses').insert({
        user_id: user.id,
        category_id: categoryId,
        amount: parseFloat(formData.amount),
        description: formData.description,
        date: formData.date,
      })

      if (insertError) throw insertError

      setFormData({
        amount: '',
        category: '',
        description: '',
        date: new Date().toISOString().split('T')[0],
      })
      onSuccess()
    } catch (err: any) {
      setError(err.message || 'Failed to add expense')
      console.error('Error adding expense:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  return (
    <Card className="p-6 border-primary/20 bg-primary/5">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-bold">Add New Expense</h3>
        <button
          onClick={onClose}
          className="text-muted-foreground hover:text-foreground transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="bg-destructive/10 text-destructive text-sm p-3 rounded">
            {error}
          </div>
        )}

        <div>
          <label className="block text-sm font-medium mb-2">Amount *</label>
          <input
            type="number"
            name="amount"
            value={formData.amount}
            onChange={handleChange}
            placeholder="0.00"
            step="0.01"
            required
            className="w-full px-3 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Category *</label>
          <select
            name="category"
            value={formData.category}
            onChange={handleChange}
            required
            className="w-full px-3 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-primary/20"
          >
            <option value="">Select a category</option>
            {categories.map((cat) => (
              <option key={cat.name} value={cat.id || cat.name}>
                {cat.icon} {cat.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Description</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Optional details about this expense"
            rows={3}
            className="w-full px-3 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-primary/20 resize-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Date *</label>
          <input
            type="date"
            name="date"
            value={formData.date}
            onChange={handleChange}
            required
            className="w-full px-3 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>

        <div className="flex gap-2 pt-4">
          <Button
            type="submit"
            disabled={loading}
            className="flex-1"
          >
            {loading ? 'Adding...' : 'Add Expense'}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            className="flex-1 bg-transparent"
          >
            Cancel
          </Button>
        </div>
      </form>
    </Card>
  )
}
