"use client"

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Package, Clock, CheckCircle2, Truck, XCircle, User, Settings } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Separator } from '@/components/ui/separator'
import { useLanguage } from '@/lib/i18n/context'
import { useAuth } from '@/lib/auth-context'
import { createClient } from '@/lib/supabase/client'
import { Order } from '@/lib/types'

const statusConfig = {
  pending: { icon: Clock, class: 'status-pending', color: 'bg-amber-500' },
  approved: { icon: CheckCircle2, class: 'status-approved', color: 'bg-blue-500' },
  shipped: { icon: Truck, class: 'status-shipped', color: 'bg-purple-500' },
  delivered: { icon: Package, class: 'status-delivered', color: 'bg-emerald-500' },
  cancelled: { icon: XCircle, class: 'status-cancelled', color: 'bg-red-500' },
}

export default function DashboardPage() {
  const { t, lang } = useLanguage()
  const { user, profile, refreshProfile } = useAuth()
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [editProfile, setEditProfile] = useState(false)
  const [formData, setFormData] = useState({
    full_name: profile?.full_name || '',
    phone: profile?.phone || '',
    address: profile?.address || '',
  })

  useEffect(() => {
    if (profile) {
      setFormData({
        full_name: profile.full_name || '',
        phone: profile.phone || '',
        address: profile.address || '',
      })
    }
  }, [profile])

  useEffect(() => {
    const fetchOrders = async () => {
      if (!user) return
      try {
        const supabase = createClient()
        const { data } = await supabase
          .from('orders')
          .select('*, order_items(*, products(*, product_images(*)))')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })

        if (data) setOrders(data)
      } catch {
        // demo
      }
      setLoading(false)
    }
    fetchOrders()
  }, [user])

  const handleSaveProfile = async () => {
    if (!user) return
    try {
      const supabase = createClient()
      await supabase
        .from('profiles')
        .update(formData)
        .eq('id', user.id)
      
      await refreshProfile()
      setEditProfile(false)
    } catch (error) {
      console.error(error)
    }
  }

  const formatPrice = (price: number) => new Intl.NumberFormat('en-US').format(price)
  const formatDate = (date: string) => new Date(date).toLocaleDateString(lang === 'en' ? 'en-US' : 'my-MM', { 
    year: 'numeric', month: 'short', day: 'numeric'
  })

  const orderStats = {
    total: orders.length,
    pending: orders.filter(o => o.status === 'pending').length,
    shipped: orders.filter(o => o.status === 'shipped').length,
    delivered: orders.filter(o => o.status === 'delivered').length,
  }

  return (
    <main className="min-h-screen py-8">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Avatar className="h-16 w-16">
            <AvatarImage src={profile?.avatar_url || ''} />
            <AvatarFallback className="bg-gradient-to-br from-rose to-lavender text-white text-xl">
              {profile?.full_name?.charAt(0) || user?.email?.charAt(0) || 'U'}
            </AvatarFallback>
          </Avatar>
          <div>
            <h1 className="text-2xl font-bold">{t.dashboard.title}</h1>
            <p className="text-muted-foreground">{user?.email}</p>
          </div>
        </div>

        <Tabs defaultValue="orders" className="space-y-6">
          <TabsList className="grid grid-cols-2 w-full max-w-md">
            <TabsTrigger value="orders" className="gap-2">
              <Package className="h-4 w-4" />
              {t.dashboard.orders}
            </TabsTrigger>
            <TabsTrigger value="profile" className="gap-2">
              <User className="h-4 w-4" />
              {t.dashboard.profile}
            </TabsTrigger>
          </TabsList>

          {/* Orders Tab */}
          <TabsContent value="orders" className="space-y-6">
            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: lang === 'en' ? 'Total' : 'စုစုပေါင်း', value: orderStats.total, icon: Package },
                { label: t.dashboard.pending, value: orderStats.pending, icon: Clock },
                { label: t.dashboard.shipped, value: orderStats.shipped, icon: Truck },
                { label: t.dashboard.delivered, value: orderStats.delivered, icon: CheckCircle2 },
              ].map((stat, i) => (
                <Card key={i}>
                  <CardContent className="p-4 flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
                      <stat.icon className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">{stat.value}</p>
                      <p className="text-xs text-muted-foreground">{stat.label}</p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Order List */}
            {orders.length === 0 ? (
              <div className="text-center py-16">
                <Package className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">{t.dashboard.noOrders}</p>
                <Link href="/products">
                  <Button className="mt-4 rounded-full">{t.cart.continueShopping}</Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map((order) => {
                  const config = statusConfig[order.status]
                  const StatusIcon = config.icon
                  return (
                    <Link key={order.id} href={`/dashboard/orders/${order.id}`}>
                      <Card className="hover:shadow-md transition-shadow cursor-pointer">
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-medium">
                                #{order.id.slice(0, 8)}
                              </span>
                              <Badge className={config.class}>
                                <StatusIcon className="h-3 w-3 mr-1" />
                                {t.dashboard[order.status as keyof typeof t.dashboard]}
                              </Badge>
                            </div>
                            <span className="text-sm text-muted-foreground">
                              {formatDate(order.created_at)}
                            </span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-muted-foreground">
                              {order.order_items?.length || 0} {lang === 'en' ? 'items' : 'ခု'}
                            </span>
                            <span className="font-semibold text-primary">
                              {formatPrice(order.total_amount)} {t.common.mmk}
                            </span>
                          </div>
                          {order.delivery_code && (
                            <div className="mt-2 pt-2 border-t flex items-center gap-2">
                              <Truck className="h-4 w-4 text-primary" />
                              <span className="text-sm">
                                {t.dashboard.deliveryCode}: <strong>{order.delivery_code}</strong>
                              </span>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    </Link>
                  )
                })}
              </div>
            )}
          </TabsContent>

          {/* Profile Tab */}
          <TabsContent value="profile">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>{t.dashboard.profile}</CardTitle>
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-2"
                  onClick={() => setEditProfile(!editProfile)}
                >
                  <Settings className="h-4 w-4" />
                  {editProfile ? t.common.cancel : t.common.edit}
                </Button>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>{t.checkout.fullName}</Label>
                  {editProfile ? (
                    <Input
                      value={formData.full_name}
                      onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                    />
                  ) : (
                    <p className="text-sm text-muted-foreground py-2">{profile?.full_name || '-'}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label>{t.checkout.phone}</Label>
                  {editProfile ? (
                    <Input
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    />
                  ) : (
                    <p className="text-sm text-muted-foreground py-2">{profile?.phone || '-'}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label>{t.checkout.address}</Label>
                  {editProfile ? (
                    <Textarea
                      value={formData.address}
                      onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                      rows={3}
                    />
                  ) : (
                    <p className="text-sm text-muted-foreground py-2">{profile?.address || '-'}</p>
                  )}
                </div>
                {editProfile && (
                  <Button onClick={handleSaveProfile} className="gap-2">
                    {t.common.save}
                  </Button>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </main>
  )
}
