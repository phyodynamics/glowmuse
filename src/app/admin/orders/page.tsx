"use client"

import { useEffect, useState } from 'react'
import Image from 'next/image'
import {
  Clock, CheckCircle2, Truck, Package, XCircle, Eye, Search,
  ImageIcon, ExternalLink, Send,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '@/components/ui/table'
import { Separator } from '@/components/ui/separator'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useLanguage } from '@/lib/i18n/context'
import { createClient } from '@/lib/supabase/client'
import { Order } from '@/lib/types'

const statusConfig = {
  pending: { icon: Clock, class: 'status-pending', label: 'Pending' },
  approved: { icon: CheckCircle2, class: 'status-approved', label: 'Approved' },
  shipped: { icon: Truck, class: 'status-shipped', label: 'Shipped' },
  delivered: { icon: Package, class: 'status-delivered', label: 'Delivered' },
  cancelled: { icon: XCircle, class: 'status-cancelled', label: 'Cancelled' },
}

export default function AdminOrdersPage() {
  const { t, lang } = useLanguage()
  const [orders, setOrders] = useState<Order[]>([])
  const [statusFilter, setStatusFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [deliveryCode, setDeliveryCode] = useState('')
  const [trackingUrl, setTrackingUrl] = useState('')
  const [adminNote, setAdminNote] = useState('')
  const [updating, setUpdating] = useState(false)

  useEffect(() => {
    fetchOrders()
  }, [])

  const fetchOrders = async () => {
    try {
      const supabase = createClient()
      const { data } = await supabase
        .from('orders')
        .select('*, order_items(*, products(name_en, name_mm, product_images(image_url, display_order))), profiles(full_name, email, avatar_url)')
        .order('created_at', { ascending: false })

      if (data) setOrders(data)
    } catch {
      // demo
    }
  }

  const openOrderDialog = (order: Order) => {
    setSelectedOrder(order)
    setDeliveryCode(order.delivery_code || '')
    setTrackingUrl(order.tracking_url || '')
    setAdminNote(order.admin_note || '')
    setDialogOpen(true)
  }

  const updateOrderStatus = async (orderId: string, status: string) => {
    setUpdating(true)
    try {
      const supabase = createClient()
      const updates: Record<string, unknown> = { status, updated_at: new Date().toISOString() }
      
      if (status === 'shipped' && deliveryCode) {
        updates.delivery_code = deliveryCode
        updates.tracking_url = trackingUrl || null
      }
      if (adminNote) {
        updates.admin_note = adminNote
      }

      await supabase.from('orders').update(updates).eq('id', orderId)
      fetchOrders()
      setDialogOpen(false)
    } catch (error) {
      console.error(error)
    }
    setUpdating(false)
  }

  const formatPrice = (price: number) => new Intl.NumberFormat('en-US').format(price)
  const formatDate = (date: string) => new Date(date).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
  })

  const filteredOrders = orders.filter(o => {
    if (statusFilter !== 'all' && o.status !== statusFilter) return false
    if (search) {
      const q = search.toLowerCase()
      return (
        o.id.toLowerCase().includes(q) ||
        o.full_name.toLowerCase().includes(q) ||
        o.phone.includes(q)
      )
    }
    return true
  })

  const statusCounts = {
    all: orders.length,
    pending: orders.filter(o => o.status === 'pending').length,
    approved: orders.filter(o => o.status === 'approved').length,
    shipped: orders.filter(o => o.status === 'shipped').length,
    delivered: orders.filter(o => o.status === 'delivered').length,
    cancelled: orders.filter(o => o.status === 'cancelled').length,
  }

  return (
    <main className="min-h-screen py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h1 className="text-2xl font-bold mb-8">{t.admin.orders}</h1>

        {/* Status Tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          {(['all', 'pending', 'approved', 'shipped', 'delivered', 'cancelled'] as const).map((status) => (
            <Button
              key={status}
              variant={statusFilter === status ? 'default' : 'outline'}
              size="sm"
              onClick={() => setStatusFilter(status)}
              className="rounded-full shrink-0 gap-1.5"
            >
              {status === 'all' ? (lang === 'en' ? 'All' : 'အားလုံး') : t.dashboard[status as keyof typeof t.dashboard]}
              <Badge variant="secondary" className="text-[10px] h-5 px-1.5 ml-1">
                {statusCounts[status]}
              </Badge>
            </Button>
          ))}
        </div>

        {/* Search */}
        <div className="relative max-w-md mb-6">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by name, phone, or order ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Orders Table */}
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order ID</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Items</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredOrders.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-10 text-muted-foreground">
                      {lang === 'en' ? 'No orders found' : 'အော်ဒါ မတွေ့ပါ'}
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredOrders.map((order) => {
                    const config = statusConfig[order.status]
                    const StatusIcon = config.icon
                    return (
                      <TableRow key={order.id}>
                        <TableCell className="font-mono text-xs">
                          #{order.id.slice(0, 8)}
                        </TableCell>
                        <TableCell>
                          <div>
                            <p className="font-medium text-sm">{order.full_name}</p>
                            <p className="text-xs text-muted-foreground">{order.phone}</p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <span className="text-sm">{order.order_items?.length || 0}</span>
                        </TableCell>
                        <TableCell>
                          <span className="font-medium text-sm">
                            {formatPrice(order.total_amount)} {t.common.mmk}
                          </span>
                        </TableCell>
                        <TableCell>
                          <Badge className={`${config.class} gap-1 text-xs`}>
                            <StatusIcon className="h-3 w-3" />
                            {config.label}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {formatDate(order.created_at)}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => openOrderDialog(order)}
                            className="gap-1"
                          >
                            <Eye className="h-4 w-4" />
                            View
                          </Button>
                        </TableCell>
                      </TableRow>
                    )
                  })
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Order Detail Dialog */}
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            {selectedOrder && (
              <>
                <DialogHeader>
                  <DialogTitle className="flex items-center justify-between">
                    <span>Order #{selectedOrder.id.slice(0, 8)}</span>
                    <Badge className={statusConfig[selectedOrder.status].class}>
                      {statusConfig[selectedOrder.status].label}
                    </Badge>
                  </DialogTitle>
                </DialogHeader>
                <div className="space-y-6 pt-4">
                  {/* Customer Info */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <h4 className="text-sm font-medium mb-2">Customer</h4>
                      <div className="space-y-1 text-sm text-muted-foreground">
                        <p>{selectedOrder.full_name}</p>
                        <p>{selectedOrder.phone}</p>
                        <p>{selectedOrder.address}</p>
                        {selectedOrder.note && (
                          <p className="italic">&quot;{selectedOrder.note}&quot;</p>
                        )}
                      </div>
                    </div>
                    <div>
                      <h4 className="text-sm font-medium mb-2">Payment Screenshot</h4>
                      {selectedOrder.payment_screenshot_url ? (
                        <a
                          href={selectedOrder.payment_screenshot_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 text-sm text-primary hover:underline"
                        >
                          <ImageIcon className="h-4 w-4" />
                          View Screenshot
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      ) : (
                        <p className="text-sm text-muted-foreground">No screenshot uploaded</p>
                      )}
                    </div>
                  </div>

                  <Separator />

                  {/* Order Items */}
                  <div>
                    <h4 className="text-sm font-medium mb-3">Order Items</h4>
                    <div className="space-y-3">
                      {selectedOrder.order_items?.map((item) => (
                        <div key={item.id} className="flex gap-3 items-center">
                          <div className="relative w-10 h-12 rounded-lg overflow-hidden bg-muted shrink-0">
                            {item.products?.product_images?.[0] ? (
                              <Image
                                src={item.products.product_images[0].image_url}
                                alt=""
                                fill
                                className="object-cover"
                                sizes="40px"
                              />
                            ) : (
                              <div className="flex items-center justify-center h-full">
                                <ImageIcon className="h-4 w-4 text-muted-foreground" />
                              </div>
                            )}
                          </div>
                          <div className="flex-1">
                            <p className="text-sm font-medium">
                              {lang === 'en' ? item.products?.name_en : item.products?.name_mm}
                            </p>
                            <p className="text-xs text-muted-foreground">x{item.quantity}</p>
                          </div>
                          <p className="text-sm font-medium">
                            {formatPrice(item.price_at_purchase * item.quantity)} {t.common.mmk}
                          </p>
                        </div>
                      ))}
                    </div>
                    <Separator className="my-3" />
                    <div className="flex justify-between font-semibold">
                      <span>{t.cart.total}</span>
                      <span className="text-primary">
                        {formatPrice(selectedOrder.total_amount)} {t.common.mmk}
                      </span>
                    </div>
                  </div>

                  <Separator />

                  {/* Admin Actions */}
                  <div className="space-y-4">
                    <h4 className="text-sm font-medium">Admin Actions</h4>

                    {/* Delivery Code (for shipped status) */}
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>{t.admin.assignCode}</Label>
                        <Input
                          value={deliveryCode}
                          onChange={(e) => setDeliveryCode(e.target.value)}
                          placeholder="e.g., DEL-2026-001"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Tracking URL</Label>
                        <Input
                          value={trackingUrl}
                          onChange={(e) => setTrackingUrl(e.target.value)}
                          placeholder="https://tracking.example.com/..."
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label>Admin Note</Label>
                      <Textarea
                        value={adminNote}
                        onChange={(e) => setAdminNote(e.target.value)}
                        placeholder="Internal note..."
                        rows={2}
                      />
                    </div>

                    {/* Status Actions */}
                    <div className="flex flex-wrap gap-2 pt-2">
                      {selectedOrder.status === 'pending' && (
                        <>
                          <Button
                            onClick={() => updateOrderStatus(selectedOrder.id, 'approved')}
                            disabled={updating}
                            className="gap-2 bg-blue-600 hover:bg-blue-700 text-white"
                          >
                            <CheckCircle2 className="h-4 w-4" />
                            {t.admin.approve}
                          </Button>
                          <Button
                            variant="destructive"
                            onClick={() => updateOrderStatus(selectedOrder.id, 'cancelled')}
                            disabled={updating}
                            className="gap-2"
                          >
                            <XCircle className="h-4 w-4" />
                            {t.admin.reject}
                          </Button>
                        </>
                      )}
                      {selectedOrder.status === 'approved' && (
                        <Button
                          onClick={() => updateOrderStatus(selectedOrder.id, 'shipped')}
                          disabled={updating || !deliveryCode}
                          className="gap-2 bg-purple-600 hover:bg-purple-700 text-white"
                        >
                          <Send className="h-4 w-4" />
                          Mark as Shipped
                        </Button>
                      )}
                      {selectedOrder.status === 'shipped' && (
                        <Button
                          onClick={() => updateOrderStatus(selectedOrder.id, 'delivered')}
                          disabled={updating}
                          className="gap-2 bg-emerald-600 hover:bg-emerald-700 text-white"
                        >
                          <Package className="h-4 w-4" />
                          Mark as Delivered
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </main>
  )
}
