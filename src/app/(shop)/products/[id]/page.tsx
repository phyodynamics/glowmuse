"use client"

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowLeft, ShoppingBag, Minus, Plus, Star, Check, Heart } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { ProductCard } from '@/components/product-card'
import { useLanguage } from '@/lib/i18n/context'
import { useCart } from '@/lib/cart-context'
import { createClient } from '@/lib/supabase/client'
import { Product } from '@/lib/types'

const demoProduct: Product = {
  id: '1', name_en: 'Rose Petal Moisturizer', name_mm: 'နှင်းဆီပွင့် အစိုဓာတ်ထိန်းခရင်မ်',
  description_en: 'A luxurious moisturizer infused with rose petal extract for deep hydration. This premium formula combines natural rose water, hyaluronic acid, and vitamin E to deliver intense moisture while leaving your skin feeling silky smooth. Perfect for all skin types, our Rose Petal Moisturizer helps maintain your natural glow throughout the day.\n\nKey Benefits:\n• Deep hydration that lasts up to 24 hours\n• Rich in antioxidants from natural rose extract\n• Non-greasy formula that absorbs quickly\n• Suitable for sensitive skin\n• Paraben-free and cruelty-free',
  description_mm: 'နှင်းဆီပွင့်အနှစ်ဖြင့် ပြုလုပ်ထားသော ခံ့ညားသော အစိုဓာတ်ထိန်းခရင်မ်။ သဘာဝနှင်းဆီရေ၊ ဟိုင်ယာလူရိုနစ်အက်စစ်နှင့် ဗီတာမင်အီးတို့ကို ပေါင်းစပ်ထားပြီး အသားအရေကို ပိုးချောစေပါသည်။',
  price: 35000, sale_price: 28000, category_id: '1', stock: 50, is_active: true, created_at: new Date().toISOString(),
  product_images: [
    { id: '1', product_id: '1', image_url: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=600&h=700&fit=crop', display_order: 0, created_at: '' },
    { id: '2', product_id: '1', image_url: 'https://images.unsplash.com/photo-1571781926291-c477ebfd024b?w=600&h=700&fit=crop', display_order: 1, created_at: '' },
    { id: '3', product_id: '1', image_url: 'https://images.unsplash.com/photo-1631214540553-ff044a3ff1ea?w=600&h=700&fit=crop', display_order: 2, created_at: '' },
  ],
  categories: { id: '1', name_en: 'Skincare', name_mm: 'အသားအရေ', icon: 'sparkles', display_order: 0 },
}

export default function ProductDetailPage() {
  const { t, lang } = useLanguage()
  const { addItem } = useCart()
  const params = useParams()
  const router = useRouter()
  const [product, setProduct] = useState<Product>(demoProduct)
  const [selectedImage, setSelectedImage] = useState(0)
  const [quantity, setQuantity] = useState(1)
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([])
  const [addedToCart, setAddedToCart] = useState(false)

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const supabase = createClient()
        const { data } = await supabase
          .from('products')
          .select('*, product_images(*), categories(*)')
          .eq('id', params.id)
          .single()

        if (data) {
          setProduct(data)
          // Fetch related products
          const { data: related } = await supabase
            .from('products')
            .select('*, product_images(*), categories(*)')
            .eq('category_id', data.category_id)
            .neq('id', data.id)
            .eq('is_active', true)
            .limit(4)
          
          if (related) setRelatedProducts(related)
        }
      } catch {
        // use demo
      }
    }
    fetchProduct()
  }, [params.id])

  const name = lang === 'en' ? product.name_en : product.name_mm
  const description = lang === 'en' ? product.description_en : product.description_mm
  const images = product.product_images?.sort((a, b) => a.display_order - b.display_order) || []
  const hasDiscount = product.sale_price && product.sale_price < product.price
  const discountPercent = hasDiscount
    ? Math.round(((product.price - product.sale_price!) / product.price) * 100)
    : 0

  const formatPrice = (price: number) => new Intl.NumberFormat('en-US').format(price)

  const handleAddToCart = () => {
    for (let i = 0; i < quantity; i++) {
      addItem({
        id: product.id,
        product_id: product.id,
        name: name,
        price: product.price,
        sale_price: product.sale_price,
        image_url: images[0]?.image_url || '',
      })
    }
    setAddedToCart(true)
    setTimeout(() => setAddedToCart(false), 2000)
  }

  return (
    <main className="min-h-screen py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Back Button */}
        <Button variant="ghost" onClick={() => router.back()} className="mb-6 gap-2">
          <ArrowLeft className="h-4 w-4" />
          {t.common.back}
        </Button>

        <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
          {/* Image Gallery */}
          <div className="space-y-4">
            <div className="relative aspect-[3/4] rounded-2xl overflow-hidden bg-muted">
              <Image
                src={images[selectedImage]?.image_url || 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=600&h=700&fit=crop'}
                alt={name}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 50vw"
                priority
              />
              {hasDiscount && (
                <Badge className="absolute top-4 left-4 bg-destructive text-white">
                  -{discountPercent}%
                </Badge>
              )}
            </div>
            {/* Thumbnails */}
            {images.length > 1 && (
              <div className="flex gap-3">
                {images.map((img, idx) => (
                  <button
                    key={img.id}
                    onClick={() => setSelectedImage(idx)}
                    className={`relative w-20 h-24 rounded-xl overflow-hidden border-2 transition-all ${
                      selectedImage === idx
                        ? 'border-primary ring-2 ring-primary/20'
                        : 'border-transparent hover:border-muted-foreground/30'
                    }`}
                  >
                    <Image
                      src={img.image_url}
                      alt={`${name} ${idx + 1}`}
                      fill
                      className="object-cover"
                      sizes="80px"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="space-y-6">
            <div>
              <p className="text-sm text-muted-foreground uppercase tracking-wider mb-2">
                {lang === 'en' ? product.categories?.name_en : product.categories?.name_mm}
              </p>
              <h1 className="text-3xl font-bold">{name}</h1>
            </div>

            {/* Price */}
            <div className="flex items-baseline gap-3">
              {hasDiscount ? (
                <>
                  <span className="text-3xl font-bold text-primary">
                    {formatPrice(product.sale_price!)} {t.common.mmk}
                  </span>
                  <span className="text-lg text-muted-foreground line-through">
                    {formatPrice(product.price)} {t.common.mmk}
                  </span>
                </>
              ) : (
                <span className="text-3xl font-bold">
                  {formatPrice(product.price)} {t.common.mmk}
                </span>
              )}
            </div>

            <Separator />

            {/* Description */}
            <div>
              <h3 className="font-medium mb-2">{t.products.description}</h3>
              <p className="text-muted-foreground leading-relaxed whitespace-pre-line text-sm">
                {description}
              </p>
            </div>

            <Separator />

            {/* Quantity & Add to Cart */}
            <div className="space-y-4">
              {product.stock > 0 ? (
                <>
                  <div className="flex items-center gap-4">
                    <span className="text-sm font-medium">{t.cart.quantity}</span>
                    <div className="flex items-center gap-2 border rounded-lg overflow-hidden">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-10 w-10 rounded-none"
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      >
                        <Minus className="h-4 w-4" />
                      </Button>
                      <span className="w-12 text-center font-medium">{quantity}</span>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-10 w-10 rounded-none"
                        onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                      >
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {product.stock} in stock
                    </span>
                  </div>

                  <div className="flex gap-3">
                    <Button
                      size="lg"
                      onClick={handleAddToCart}
                      className="flex-1 h-12 gap-2 rounded-xl bg-gradient-to-r from-rose-dark to-lavender hover:opacity-90 text-white"
                      disabled={addedToCart}
                    >
                      {addedToCart ? (
                        <>
                          <Check className="h-5 w-5" />
                          Added!
                        </>
                      ) : (
                        <>
                          <ShoppingBag className="h-5 w-5" />
                          {t.products.addToCart}
                        </>
                      )}
                    </Button>
                    <Button size="lg" variant="outline" className="h-12 w-12 rounded-xl">
                      <Heart className="h-5 w-5" />
                    </Button>
                  </div>
                </>
              ) : (
                <Badge variant="secondary" className="text-sm py-2 px-4">
                  {t.products.outOfStock}
                </Badge>
              )}
            </div>
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section className="mt-20">
            <h2 className="text-2xl font-bold mb-8">{t.products.relatedProducts}</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
              {relatedProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  )
}
