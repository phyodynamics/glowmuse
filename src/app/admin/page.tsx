"use client"

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Package, ShoppingBag, Users, DollarSign, TrendingUp, ArrowRight } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useLanguage } from '@/lib/i18n/context'
import { useAuth } from '@/lib/auth-context'
import { createClient } from '@/lib/supabase/client'

interface Stats {
  totalProducts: number
  totalOrders: number
  totalCustomers: number
  totalRevenue: number
  pendingOrders: number
}

export default function AdminDashboardPage() {
  const { t, lang } = useLanguage()
  const { profile } = useAuth()
  const [stats, setStats] = useState<Stats>({
    totalProducts: 0,
    totalOrders: 0,
    totalCustomers: 0,
    totalRevenue: 0,
    pendingOrders: 0,
  })

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const supabase = createClient()
        
        const [productsRes, ordersRes, customersRes] = await Promise.all([
          supabase.from('products').select('id', { count: 'exact', head: true }),
          supabase.from('orders').select('id, total_amount, status'),
          supabase.from('profiles').select('id', { count: 'exact', head: true }).eq('role', 'user'),
        ])

        const orders = ordersRes.data || []
        setStats({
          totalProducts: productsRes.count || 0,
          totalOrders: orders.length,
          totalCustomers: customersRes.count || 0,
          totalRevenue: orders.reduce((sum, o) => sum + (o.total_amount || 0), 0),
          pendingOrders: orders.filter(o => o.status === 'pending').length,
        })
      } catch {
        // demo data
        setStats({
          totalProducts: 24,
          totalOrders: 156,
          totalCustomers: 89,
          totalRevenue: 4520000,
          pendingOrders: 5,
        })
      }
    }
    fetchStats()
  }, [])

  const formatPrice = (price: number) => new Intl.NumberFormat('en-US').format(price)

  const statCards = [
    {
      title: t.admin.totalProducts,
      value: stats.totalProducts.toString(),
      icon: Package,
      color: 'from-rose to-rose-dark',
      href: '/admin/products',
    },
    {
      title: t.admin.totalOrders,
      value: stats.totalOrders.toString(),
      icon: ShoppingBag,
      color: 'from-lavender to-lavender-light',
      href: '/admin/orders',
      badge: stats.pendingOrders > 0 ? `${stats.pendingOrders} pending` : undefined,
    },
    {
      title: t.admin.totalCustomers,
      value: stats.totalCustomers.toString(),
      icon: Users,
      color: 'from-sky to-sky',
      href: '/admin/customers',
    },
    {
      title: t.admin.totalRevenue,
      value: `${formatPrice(stats.totalRevenue)} ${t.common.mmk}`,
      icon: DollarSign,
      color: 'from-gold to-gold-light',
      href: '/admin/orders',
    },
  ]

  return (
    <main className="min-h-screen py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold">{t.admin.title}</h1>
            <p className="text-muted-foreground mt-1">
              {lang === 'en' ? 'Welcome back, Admin' : 'ပြန်လည်ကြိုဆိုပါသည်, Admin'}
            </p>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {statCards.map((card, i) => (
            <Link key={i} href={card.href}>
              <Card className="hover:shadow-md transition-all hover:-translate-y-0.5 cursor-pointer">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between">
                    <div className={`h-10 w-10 rounded-xl bg-gradient-to-br ${card.color} flex items-center justify-center`}>
                      <card.icon className="h-5 w-5 text-white" />
                    </div>
                    {card.badge && (
                      <Badge variant="secondary" className="text-xs">{card.badge}</Badge>
                    )}
                  </div>
                  <p className="text-2xl font-bold mt-3">{card.value}</p>
                  <p className="text-sm text-muted-foreground">{card.title}</p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-3 gap-4">
          <Link href="/admin/products">
            <Card className="hover:shadow-md transition-all hover:-translate-y-0.5 cursor-pointer group">
              <CardContent className="p-6 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Package className="h-5 w-5 text-primary" />
                  <span className="font-medium">{t.admin.products}</span>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-foreground group-hover:translate-x-1 transition-all" />
              </CardContent>
            </Card>
          </Link>
          <Link href="/admin/orders">
            <Card className="hover:shadow-md transition-all hover:-translate-y-0.5 cursor-pointer group">
              <CardContent className="p-6 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <ShoppingBag className="h-5 w-5 text-primary" />
                  <span className="font-medium">{t.admin.orders}</span>
                  {stats.pendingOrders > 0 && (
                    <Badge className="bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300">
                      {stats.pendingOrders}
                    </Badge>
                  )}
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-foreground group-hover:translate-x-1 transition-all" />
              </CardContent>
            </Card>
          </Link>
          <Link href="/admin/customers">
            <Card className="hover:shadow-md transition-all hover:-translate-y-0.5 cursor-pointer group">
              <CardContent className="p-6 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Users className="h-5 w-5 text-primary" />
                  <span className="font-medium">{t.admin.customers}</span>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-foreground group-hover:translate-x-1 transition-all" />
              </CardContent>
            </Card>
          </Link>
        </div>
      </div>
    </main>
  )
}
