"use client"

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowLeft, Clock, CheckCircle2, Truck, Package, XCircle, ExternalLink, Copy, Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { useLanguage } from '@/lib/i18n/context'
import { useAuth } from '@/lib/auth-context'
import { createClient } from '@/lib/supabase/client'
import { Order } from '@/lib/types'

const statusSteps = [
  { key: 'pending', icon: Clock, label_en: 'Pending', label_mm: 'စောင့်ဆိုင်းဆဲ' },
  { key: 'approved', icon: CheckCircle2, label_en: 'Approved', label_mm: 'အတည်ပြုပြီး' },
  { key: 'shipped', icon: Truck, label_en: 'Shipped', label_mm: 'ပို့ဆောင်ပြီး' },
  { key: 'delivered', icon: Package, label_en: 'Delivered', label_mm: 'ရောက်ရှိပြီး' },
]

export default function OrderDetailPage() {
  const { t, lang } = useLanguage()
  const { user } = useAuth()
  const params = useParams()
  const router = useRouter()
  const [order, setOrder] = useState<Order | null>(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    const fetchOrder = async () => {
      if (!user) return
      try {
        const supabase = createClient()
        const { data } = await supabase
          .from('orders')
          .select('*, order_items(*, products(*, product_images(*)))')
          .eq('id', params.id)
          .eq('user_id', user.id)
          .single()

        if (data) setOrder(data)
      } catch {
        // demo
      }
    }
    fetchOrder()
  }, [user, params.id])

  const formatPrice = (price: number) => new Intl.NumberFormat('en-US').format(price)
  const formatDate = (date: string) => new Date(date).toLocaleDateString(lang === 'en' ? 'en-US' : 'my-MM', {
    year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit'
  })

  const copyDeliveryCode = () => {
    if (order?.delivery_code) {
      navigator.clipboard.writeText(order.delivery_code)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const getCurrentStep = () => {
    if (!order) return -1
    if (order.status === 'cancelled') return -1
    return statusSteps.findIndex(s => s.key === order.status)
  }

  if (!order) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <p>{t.common.loading}</p>
      </main>
    )
  }

  const currentStep = getCurrentStep()

  return (
    <main className="min-h-screen py-8">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <Button variant="ghost" onClick={() => router.back()} className="mb-6 gap-2">
          <ArrowLeft className="h-4 w-4" />
          {t.common.back}
        </Button>

        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold">
              {lang === 'en' ? 'Order' : 'အော်ဒါ'} #{order.id.slice(0, 8)}
            </h1>
            <p className="text-sm text-muted-foreground mt-1">{formatDate(order.created_at)}</p>
          </div>
          {order.status === 'cancelled' ? (
            <Badge className="status-cancelled gap-1">
              <XCircle className="h-3 w-3" />
              {t.dashboard.cancelled}
            </Badge>
          ) : (
            <Badge className={`status-${order.status} gap-1`}>
              {t.dashboard[order.status as keyof typeof t.dashboard]}
            </Badge>
          )}
        </div>

        {/* Order Progress */}
        {order.status !== 'cancelled' && (
          <Card className="mb-8">
            <CardContent className="p-6">
              <div className="flex items-center justify-between relative">
                {/* Progress line */}
                <div className="absolute top-5 left-0 right-0 h-0.5 bg-muted" />
                <div
                  className="absolute top-5 left-0 h-0.5 bg-primary transition-all duration-500"
                  style={{ width: `${(currentStep / (statusSteps.length - 1)) * 100}%` }}
                />
                
                {statusSteps.map((step, idx) => {
                  const StepIcon = step.icon
                  const isComplete = idx <= currentStep
                  const isCurrent = idx === currentStep
                  return (
                    <div key={step.key} className="flex flex-col items-center relative z-10">
                      <div
                        className={`h-10 w-10 rounded-full flex items-center justify-center transition-all ${
                          isComplete
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-muted text-muted-foreground'
                        } ${isCurrent ? 'ring-4 ring-primary/20' : ''}`}
                      >
                        <StepIcon className="h-5 w-5" />
                      </div>
                      <span className={`text-xs mt-2 ${isComplete ? 'text-foreground font-medium' : 'text-muted-foreground'}`}>
                        {lang === 'en' ? step.label_en : step.label_mm}
                      </span>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Delivery Code & Tracking */}
        {order.delivery_code && (
          <Card className="mb-8 border-primary/20 bg-primary/5">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">{t.dashboard.deliveryCode}</p>
                  <p className="text-2xl font-bold text-primary mt-1">{order.delivery_code}</p>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={copyDeliveryCode} className="gap-2">
                    {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                    {copied ? 'Copied!' : 'Copy'}
                  </Button>
                  {order.tracking_url && (
                    <a href={order.tracking_url} target="_blank" rel="noopener noreferrer">
                      <Button size="sm" className="gap-2">
                        {t.dashboard.trackOrder}
                        <ExternalLink className="h-4 w-4" />
                      </Button>
                    </a>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="grid md:grid-cols-2 gap-6">
          {/* Order Items */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">
                {lang === 'en' ? 'Order Items' : 'အော်ဒါပစ္စည်းများ'}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {order.order_items?.map((item) => (
                <div key={item.id} className="flex gap-3">
                  <div className="relative w-14 h-16 rounded-lg overflow-hidden bg-muted shrink-0">
                    <Image
                      src={item.products?.product_images?.[0]?.image_url || '/placeholder.jpg'}
                      alt={lang === 'en' ? (item.products?.name_en || '') : (item.products?.name_mm || '')}
                      fill
                      className="object-cover"
                      sizes="56px"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">
                      {lang === 'en' ? item.products?.name_en : item.products?.name_mm}
                    </p>
                    <p className="text-xs text-muted-foreground">x{item.quantity}</p>
                    <p className="text-sm font-semibold text-primary">
                      {formatPrice(item.price_at_purchase * item.quantity)} {t.common.mmk}
                    </p>
                  </div>
                </div>
              ))}
              <Separator />
              <div className="flex justify-between font-semibold">
                <span>{t.cart.total}</span>
                <span className="text-primary">{formatPrice(order.total_amount)} {t.common.mmk}</span>
              </div>
            </CardContent>
          </Card>

          {/* Delivery Info */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">
                {lang === 'en' ? 'Delivery Details' : 'ပို့ဆောင်ရေးအသေးစိတ်'}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div>
                <p className="text-muted-foreground">{t.checkout.fullName}</p>
                <p className="font-medium">{order.full_name}</p>
              </div>
              <div>
                <p className="text-muted-foreground">{t.checkout.phone}</p>
                <p className="font-medium">{order.phone}</p>
              </div>
              <div>
                <p className="text-muted-foreground">{t.checkout.address}</p>
                <p className="font-medium">{order.address}</p>
              </div>
              {order.note && (
                <div>
                  <p className="text-muted-foreground">{t.checkout.note}</p>
                  <p className="font-medium">{order.note}</p>
                </div>
              )}
              {order.admin_note && (
                <div className="pt-2 border-t">
                  <p className="text-muted-foreground">Admin Note</p>
                  <p className="font-medium">{order.admin_note}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </main>
  )
}
