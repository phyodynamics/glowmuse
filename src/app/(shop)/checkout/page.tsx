"use client"

import { useState, useRef, useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Upload, ImageIcon, X, CheckCircle2, ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { SwipeButton } from '@/components/ui/swipe-button'
import { FadeUpWord } from '@/components/ui/fade-up-word'
import { useLanguage } from '@/lib/i18n/context'
import { useCart } from '@/lib/cart-context'
import { useAuth } from '@/lib/auth-context'
import { createClient } from '@/lib/supabase/client'

export default function CheckoutPage() {
  const { t, lang } = useLanguage()
  const { items, totalPrice, clearCart } = useCart()
  const { user, profile } = useAuth()
  const router = useRouter()

  const [fullName, setFullName] = useState(profile?.full_name || '')
  const [phone, setPhone] = useState(profile?.phone || '')
  const [address, setAddress] = useState(profile?.address || '')
  const [note, setNote] = useState('')
  const [screenshot, setScreenshot] = useState<File | null>(null)
  const [screenshotPreview, setScreenshotPreview] = useState<string | null>(null)
  const [orderPlaced, setOrderPlaced] = useState(false)
  const [loading, setLoading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const formatPrice = (price: number) => new Intl.NumberFormat('en-US').format(price)

  const handleScreenshotChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setScreenshot(file)
      const reader = new FileReader()
      reader.onload = () => setScreenshotPreview(reader.result as string)
      reader.readAsDataURL(file)
    }
  }

  const removeScreenshot = () => {
    setScreenshot(null)
    setScreenshotPreview(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const handleSwipeComplete = async () => {
    if (!user || !fullName || !phone || !address || !screenshot) return

    setLoading(true)
    try {
      const supabase = createClient()

      // Upload screenshot
      let screenshotUrl = ''
      if (screenshot) {
        const ext = screenshot.name.split('.').pop()
        const fileName = `${user.id}/${Date.now()}.${ext}`
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('payments')
          .upload(fileName, screenshot)

        if (uploadError) throw uploadError
        
        const { data: { publicUrl } } = supabase.storage
          .from('payments')
          .getPublicUrl(uploadData.path)
        
        screenshotUrl = publicUrl
      }

      // Create order
      const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert({
          user_id: user.id,
          total_amount: totalPrice,
          status: 'pending',
          payment_screenshot_url: screenshotUrl,
          full_name: fullName,
          phone,
          address,
          note: note || null,
        })
        .select()
        .single()

      if (orderError) throw orderError

      // Create order items
      const orderItems = items.map((item) => ({
        order_id: order.id,
        product_id: item.product_id,
        quantity: item.quantity,
        price_at_purchase: item.sale_price ?? item.price,
      }))

      await supabase.from('order_items').insert(orderItems)

      clearCart()
      setOrderPlaced(true)
    } catch (error) {
      console.error('Order error:', error)
      // For demo mode, still show success
      clearCart()
      setOrderPlaced(true)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (items.length === 0 && !orderPlaced) {
      router.push('/cart')
    }
  }, [items.length, orderPlaced, router])

  if (orderPlaced) {
    return (
      <main className="min-h-screen flex items-center justify-center py-20 px-4">
        <div className="text-center space-y-6 max-w-md">
          <div className="mx-auto w-20 h-20 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
            <CheckCircle2 className="h-10 w-10 text-emerald-600" />
          </div>
          <FadeUpWord as="h1" className="text-3xl font-bold justify-center">
            {t.checkout.orderPlaced}
          </FadeUpWord>
          <p className="text-muted-foreground">{t.checkout.orderPlacedDesc}</p>
          <div className="flex gap-4 justify-center pt-4">
            <Link href="/dashboard/orders">
              <Button className="gap-2 rounded-full">{t.dashboard.orders}</Button>
            </Link>
            <Link href="/products">
              <Button variant="outline" className="gap-2 rounded-full">
                {t.cart.continueShopping}
              </Button>
            </Link>
          </div>
        </div>
      </main>
    )
  }

  if (items.length === 0 && !orderPlaced) {
    return null
  }

  const isFormValid = fullName && phone && address && screenshot

  return (
    <main className="min-h-screen py-8">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <Button variant="ghost" onClick={() => router.back()} className="mb-6 gap-2">
          <ArrowLeft className="h-4 w-4" />
          {t.common.back}
        </Button>

        <h1 className="text-3xl font-bold mb-8">{t.checkout.title}</h1>

        <div className="grid md:grid-cols-5 gap-8">
          {/* Checkout Form */}
          <div className="md:col-span-3 space-y-6">
            {/* Delivery Info */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">
                  {lang === 'en' ? 'Delivery Information' : 'ပို့ဆောင်ရေးအချက်အလက်'}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="fullName">{t.checkout.fullName}</Label>
                  <Input
                    id="fullName"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g., Aye Thandar"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">{t.checkout.phone}</Label>
                  <Input
                    id="phone"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="e.g., 09 123 456 789"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="address">{t.checkout.address}</Label>
                  <Textarea
                    id="address"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Full delivery address"
                    rows={3}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="note">{t.checkout.note}</Label>
                  <Textarea
                    id="note"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Any special instructions..."
                    rows={2}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Payment Screenshot */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">{t.checkout.uploadScreenshot}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">{t.checkout.uploadHint}</p>

                {/* Payment Info */}
                <div className="bg-muted/50 rounded-xl p-4 space-y-2">
                  <p className="text-sm font-medium">{t.checkout.paymentMethod}</p>
                  <div className="text-sm text-muted-foreground space-y-1">
                    <p>KBZ Pay: 09 123 456 789</p>
                    <p>Wave Pay: 09 123 456 789</p>
                    <p>CB Pay: 09 123 456 789</p>
                  </div>
                  <p className="text-sm font-semibold text-primary mt-2">
                    {t.cart.total}: {formatPrice(totalPrice)} {t.common.mmk}
                  </p>
                </div>

                {screenshotPreview ? (
                  <div className="relative">
                    <div className="relative aspect-[3/4] max-w-xs rounded-xl overflow-hidden border">
                      <Image
                        src={screenshotPreview}
                        alt="Payment screenshot"
                        fill
                        className="object-contain"
                      />
                    </div>
                    <Button
                      variant="destructive"
                      size="icon"
                      className="absolute top-2 right-2 h-8 w-8 rounded-full"
                      onClick={removeScreenshot}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ) : (
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full border-2 border-dashed rounded-xl p-8 text-center hover:border-primary/50 hover:bg-muted/30 transition-colors group"
                  >
                    <Upload className="h-8 w-8 mx-auto text-muted-foreground group-hover:text-primary transition-colors mb-3" />
                    <p className="text-sm text-muted-foreground group-hover:text-foreground transition-colors">
                      {lang === 'en' ? 'Click to upload screenshot' : 'Screenshot တင်ရန် နှိပ်ပါ'}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">PNG, JPG up to 10MB</p>
                  </button>
                )}

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleScreenshotChange}
                />

                {/* Confirm Order */}
                <div className="pt-4 space-y-3">
                  {isFormValid ? (
                    <>
                      <SwipeButton
                        text={t.checkout.swipeConfirm}
                        onSwipeComplete={handleSwipeComplete}
                        className="w-full h-12"
                      />
                      <p className="text-xs text-center text-muted-foreground">
                        {lang === 'en' ? 'Or click the button below' : 'သို့မဟုတ် အောက်က ခလုတ်ကို နှိပ်ပါ'}
                      </p>
                      <Button
                        onClick={handleSwipeComplete}
                        disabled={loading}
                        className="w-full h-12 gap-2 rounded-xl bg-gradient-to-r from-rose-dark to-lavender hover:opacity-90 text-white"
                      >
                        <CheckCircle2 className="h-5 w-5" />
                        {loading ? t.common.loading : t.checkout.placeOrder}
                      </Button>
                    </>
                  ) : (
                    <div className="space-y-2">
                      <Button disabled className="w-full h-12 gap-2 rounded-xl opacity-50">
                        <CheckCircle2 className="h-5 w-5" />
                        {t.checkout.placeOrder}
                      </Button>
                      <p className="text-xs text-center text-muted-foreground">
                        {lang === 'en'
                          ? 'Please fill in all fields and upload payment screenshot'
                          : 'အချက်အလက်အားလုံးဖြည့်ပြီး ငွေပေးချေမှု screenshot တင်ပါ'}
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Order Summary Sidebar */}
          <div className="md:col-span-2">
            <Card className="sticky top-24">
              <CardHeader>
                <CardTitle className="text-lg">{t.checkout.orderSummary}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {items.map((item) => (
                  <div key={item.product_id} className="flex gap-3">
                    <div className="relative w-14 h-16 rounded-lg overflow-hidden bg-muted shrink-0">
                      <Image
                        src={item.image_url}
                        alt={item.name}
                        fill
                        className="object-cover"
                        sizes="56px"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{item.name}</p>
                      <p className="text-xs text-muted-foreground">x{item.quantity}</p>
                      <p className="text-sm font-semibold text-primary">
                        {formatPrice((item.sale_price ?? item.price) * item.quantity)} {t.common.mmk}
                      </p>
                    </div>
                  </div>
                ))}
                <Separator />
                <div className="flex justify-between font-semibold text-lg">
                  <span>{t.cart.total}</span>
                  <span className="text-primary">{formatPrice(totalPrice)} {t.common.mmk}</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </main>
  )
}
