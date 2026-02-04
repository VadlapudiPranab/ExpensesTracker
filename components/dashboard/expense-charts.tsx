'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import {
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D', '#FFC658']

export const MonthlyTotal = () => {
  const [total, setTotal] = useState(0)

  useEffect(() => {
    const fetchTotal = async () => {
      try {
        const supabase = createClient()
        const {
          data: { user },
        } = await supabase.auth.getUser()

        if (!user) return

        const now = new Date()
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)
          .toISOString()
          .split('T')[0]

        const { data, error } = await supabase
          .from('expenses')
          .select('amount')
          .eq('user_id', user.id)
          .gte('date', monthStart)

        if (error) throw error
        const sum = (data || []).reduce((acc: number, e: { amount: number }) => acc + e.amount, 0)
        setTotal(sum)
      } catch (err) {
        console.error('Error fetching monthly total:', err)
      }
    }

    fetchTotal()
  }, [])

  return `$${total.toFixed(2)}`
}

export const WeeklyTotal = () => {
  const [total, setTotal] = useState(0)

  useEffect(() => {
    const fetchTotal = async () => {
      try {
        const supabase = createClient()
        const {
          data: { user },
        } = await supabase.auth.getUser()

        if (!user) return

        const now = new Date()
        const weekStart = new Date(now.setDate(now.getDate() - now.getDay()))
          .toISOString()
          .split('T')[0]

        const { data, error } = await supabase
          .from('expenses')
          .select('amount')
          .eq('user_id', user.id)
          .gte('date', weekStart)

        if (error) throw error
        const sum = (data || []).reduce((acc: number, e: { amount: number }) => acc + e.amount, 0)
        setTotal(sum)
      } catch (err) {
        console.error('Error fetching weekly total:', err)
      }
    }

    fetchTotal()
  }, [])

  return `$${total.toFixed(2)}`
}

export const AllTimeTotal = () => {
  const [total, setTotal] = useState(0)

  useEffect(() => {
    const fetchTotal = async () => {
      try {
        const supabase = createClient()
        const {
          data: { user },
        } = await supabase.auth.getUser()

        if (!user) return

        const { data, error } = await supabase
          .from('expenses')
          .select('amount')
          .eq('user_id', user.id)

        if (error) throw error
        const sum = (data || []).reduce((acc: number, e: { amount: number }) => acc + e.amount, 0)
        setTotal(sum)
      } catch (err) {
        console.error('Error fetching all-time total:', err)
      }
    }

    fetchTotal()
  }, [])

  return `$${total.toFixed(2)}`
}

export const CategoryPie = () => {
  const [data, setData] = useState<any[]>([])

  useEffect(() => {
    const fetchData = async () => {
      try {
        const supabase = createClient()
        const {
          data: { user },
        } = await supabase.auth.getUser()

        if (!user) return

        const { data: expenses, error } = await supabase
          .from('expenses')
          .select('amount, categories(name)')
          .eq('user_id', user.id)

        if (error) throw error

        const categoryTotals: Record<string, number> = {}
        expenses?.forEach((expense: any) => {
          const categoryName =
            expense.categories?.name || 'Uncategorized'
          categoryTotals[categoryName] =
            (categoryTotals[categoryName] || 0) + expense.amount
        })

        const chartData = Object.entries(categoryTotals).map(
          ([name, value]) => ({
            name,
            value: parseFloat(value.toFixed(2)),
          })
        )

        setData(chartData)
      } catch (err) {
        console.error('Error fetching category data:', err)
      }
    }

    fetchData()
  }, [])

  return (
    <ResponsiveContainer width="100%" height={300}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          labelLine={false}
          label={({ name, value }) => `${name}: $${value}`}
          outerRadius={80}
          fill="#8884d8"
          dataKey="value"
        >
          {data.map((entry, index) => (
            <Cell
              key={`cell-${index}`}
              fill={COLORS[index % COLORS.length]}
            />
          ))}
        </Pie>
        <Tooltip formatter={(value) => `$${Number(value).toFixed(2)}`} />
      </PieChart>
    </ResponsiveContainer>
  )
}

export const MonthlyTrend = () => {
  const [data, setData] = useState<any[]>([])

  useEffect(() => {
    const fetchData = async () => {
      try {
        const supabase = createClient()
        const {
          data: { user },
        } = await supabase.auth.getUser()

        if (!user) return

        const { data: expenses, error } = await supabase
          .from('expenses')
          .select('amount, date')
          .eq('user_id', user.id)
          .gte(
            'date',
            new Date(new Date().setMonth(new Date().getMonth() - 6))
              .toISOString()
              .split('T')[0]
          )

        if (error) throw error

        const dailyTotals: Record<string, number> = {}
        expenses?.forEach((expense: any) => {
          const date = expense.date
          dailyTotals[date] = (dailyTotals[date] || 0) + expense.amount
        })

        const chartData = Object.entries(dailyTotals)
          .sort(([dateA], [dateB]) => dateA.localeCompare(dateB))
          .map(([date, total]) => ({
            date: new Date(date).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
            }),
            total: parseFloat(total.toFixed(2)),
          }))

        setData(chartData)
      } catch (err) {
        console.error('Error fetching monthly trend:', err)
      }
    }

    fetchData()
  }, [])

  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="date" />
        <YAxis />
        <Tooltip formatter={(value) => `$${Number(value).toFixed(2)}`} />
        <Legend />
        <Line
          type="monotone"
          dataKey="total"
          stroke="#3b82f6"
          strokeWidth={2}
          name="Daily Spending"
        />
      </LineChart>
    </ResponsiveContainer>
  )
}

export default {
  MonthlyTotal,
  WeeklyTotal,
  AllTimeTotal,
  CategoryPie,
  MonthlyTrend,
}
