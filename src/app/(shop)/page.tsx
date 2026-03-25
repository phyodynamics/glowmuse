"use client"

import { useEffect, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import {
  ArrowRight,
  Sparkles,
  Truck,
  Shield,
  Heart,
  Star,
  Package,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { FadeUpWord } from '@/components/ui/fade-up-word'
import { Marquee } from '@/components/ui/marquee'
import { ProductCard } from '@/components/product-card'
import { useLanguage } from '@/lib/i18n/context'
import { createClient } from '@/lib/supabase/client'
import { Product, Category, Review } from '@/lib/types'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'

// Demo data for when Supabase isn't set up yet
const demoProducts: Product[] = [
  {
    id: '1',
    name_en: 'Rose Petal Moisturizer',
    name_mm: 'နှင်းဆီပွင့် အစိုဓာတ်ထိန်းခရင်မ်',
    description_en: 'A luxurious moisturizer infused with rose petal extract for deep hydration.',
    description_mm: 'နှင်းဆီပွင့်အနှစ်ဖြင့် ပြုလုပ်ထားသော ခံ့ညားသော အစိုဓာတ်ထိန်းခရင်မ်',
    price: 35000,
    sale_price: 28000,
    category_id: '1',
    stock: 50,
    is_active: true,
    created_at: new Date().toISOString(),
    product_images: [{ id: '1', product_id: '1', image_url: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=400&h=500&fit=crop', display_order: 0, created_at: '' }],
    categories: { id: '1', name_en: 'Skincare', name_mm: 'အသားအရေ', icon: 'sparkles', display_order: 0 },
  },
  {
    id: '2',
    name_en: 'Velvet Matte Lipstick',
    name_mm: 'ဗယ်လဗက် မက်တ် နှုတ်ခမ်းနီ',
    description_en: 'Long-lasting velvet matte finish lipstick in gorgeous shades.',
    description_mm: 'ကြာရှည်ခံ ဗယ်လဗက် မက်တ် နှုတ်ခမ်းနီ',
    price: 15000,
    sale_price: null,
    category_id: '2',
    stock: 100,
    is_active: true,
    created_at: new Date().toISOString(),
    product_images: [{ id: '2', product_id: '2', image_url: 'https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=400&h=500&fit=crop', display_order: 0, created_at: '' }],
    categories: { id: '2', name_en: 'Lips', name_mm: 'နှုတ်ခမ်း', icon: 'heart', display_order: 1 },
  },
  {
    id: '3',
    name_en: 'Glow Serum Foundation',
    name_mm: 'ဂလိုး ဆီရမ် ဖောင်ဒေးရှင်း',
    description_en: 'Lightweight serum foundation with natural glow finish.',
    description_mm: 'သဘာဝတောက်ပမှုနဲ့ ပေါ့ပါးတဲ့ ဆီရမ် ဖောင်ဒေးရှင်း',
    price: 42000,
    sale_price: 35000,
    category_id: '3',
    stock: 30,
    is_active: true,
    created_at: new Date().toISOString(),
    product_images: [{ id: '3', product_id: '3', image_url: 'https://images.unsplash.com/photo-1631214540553-ff044a3ff1ea?w=400&h=500&fit=crop', display_order: 0, created_at: '' }],
    categories: { id: '3', name_en: 'Face', name_mm: 'မျက်နှာ', icon: 'sparkles', display_order: 2 },
  },
  {
    id: '4',
    name_en: 'Cherry Blossom Perfume',
    name_mm: 'ချယ်ရီပန်း ရေမွှေး',
    description_en: 'Delicate cherry blossom scented perfume for everyday elegance.',
    description_mm: 'နေ့စဉ်အတွက် ချယ်ရီပန်းရနံ့ ရေမွှေး',
    price: 55000,
    sale_price: null,
    category_id: '4',
    stock: 25,
    is_active: true,
    created_at: new Date().toISOString(),
    product_images: [{ id: '4', product_id: '4', image_url: 'https://images.unsplash.com/photo-1541643600914-78b084683601?w=400&h=500&fit=crop', display_order: 0, created_at: '' }],
    categories: { id: '4', name_en: 'Fragrance', name_mm: 'ရေမွှေး', icon: 'sparkles', display_order: 3 },
  },
]

const demoCategories: Category[] = [
  { id: '1', name_en: 'Skincare', name_mm: 'အသားအရေ', icon: 'sparkles', display_order: 0 },
  { id: '2', name_en: 'Lips', name_mm: 'နှုတ်ခမ်း', icon: 'heart', display_order: 1 },
  { id: '3', name_en: 'Face', name_mm: 'မျက်နှာ', icon: 'sparkles', display_order: 2 },
  { id: '4', name_en: 'Fragrance', name_mm: 'ရေမွှေး', icon: 'sparkles', display_order: 3 },
  { id: '5', name_en: 'Eyes', name_mm: 'မျက်လုံး', icon: 'sparkles', display_order: 4 },
  { id: '6', name_en: 'Nails', name_mm: 'လက်သည်း', icon: 'sparkles', display_order: 5 },
]

const demoReviews = [
  { id: '1', name: 'Aye Thandar', avatar: '', rating: 5, comment: 'The rose moisturizer is absolutely divine! My skin feels so hydrated and soft. Will definitely repurchase!' },
  { id: '2', name: 'Su Su Hlaing', avatar: '', rating: 5, comment: 'Best lipstick I have ever used! The color stays on all day and the matte finish is perfect.' },
  { id: '3', name: 'Thin Thin Aye', avatar: '', rating: 4, comment: 'Love the packaging and the quality. GlowMuse never disappoints! Delivery was super fast too.' },
  { id: '4', name: 'May Zin Oo', avatar: '', rating: 5, comment: 'The serum foundation gives the most natural look. I get compliments every time I wear it.' },
  { id: '5', name: 'Wai Wai Lin', avatar: '', rating: 5, comment: 'Cherry blossom perfume smells heavenly! It lasts all day and I always get asked what I am wearing.' },
  { id: '6', name: 'Ei Ei Mon', avatar: '', rating: 4, comment: 'Great products at affordable prices. Customer service is excellent too! Highly recommend GlowMuse.' },
]

const categoryIcons: Record<string, React.ReactNode> = {
  sparkles: <Sparkles className="h-5 w-5" />,
  heart: <Heart className="h-5 w-5" />,
}

export default function HomePage() {
  const { t, lang } = useLanguage()
  const [products, setProducts] = useState<Product[]>(demoProducts)
  const [categories, setCategories] = useState<Category[]>(demoCategories)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const supabase = createClient()
        
        const { data: prods } = await supabase
          .from('products')
          .select('*, product_images(*), categories(*)')
          .eq('is_active', true)
          .order('created_at', { ascending: false })
          .limit(8)

        if (prods && prods.length > 0) {
          setProducts(prods)
        }

        const { data: cats } = await supabase
          .from('categories')
          .select('*')
          .order('display_order')

        if (cats && cats.length > 0) {
          setCategories(cats)
        }
      } catch {
        // Use demo data if Supabase not configured
      }
    }

    fetchData()
  }, [])

  return (
    <main className="min-h-screen">
      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center overflow-hidden">
        {/* Background decoration */}
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-20 left-10 w-72 h-72 bg-rose/30 rounded-full blur-3xl animate-float" />
          <div className="absolute top-40 right-20 w-96 h-96 bg-lavender/20 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }} />
          <div className="absolute bottom-20 left-1/3 w-80 h-80 bg-sky/20 rounded-full blur-3xl animate-float" style={{ animationDelay: '4s' }} />
        </div>

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 grid lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-8">
            <Badge variant="secondary" className="px-4 py-1.5 text-sm gap-2 bg-primary/10 text-primary border-primary/20">
              <Sparkles className="h-3.5 w-3.5" />
              New Collection 2026
            </Badge>

            <FadeUpWord as="h1" className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-tight">
              {t.hero.title}
            </FadeUpWord>

            <p className="text-lg text-muted-foreground max-w-lg leading-relaxed">
              {t.hero.subtitle}
            </p>

            <div className="flex flex-wrap gap-4">
              <Link href="/products">
                <Button size="lg" className="gap-2 bg-gradient-to-r from-rose-dark to-lavender hover:opacity-90 text-white rounded-full px-8 h-12 text-base shadow-lg shadow-primary/25">
                  {t.hero.cta}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/products">
                <Button size="lg" variant="outline" className="rounded-full px-8 h-12 text-base border-2">
                  {t.hero.explore}
                </Button>
              </Link>
            </div>

            {/* Trust badges */}
            <div className="flex flex-wrap gap-6 pt-4">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Truck className="h-4 w-4 text-primary" />
                <span>Free Shipping</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Shield className="h-4 w-4 text-primary" />
                <span>100% Authentic</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Package className="h-4 w-4 text-primary" />
                <span>Easy Returns</span>
              </div>
            </div>
          </div>

          {/* Hero Image Grid */}
          <div className="relative hidden lg:block">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-4 pt-8">
                <div className="rounded-3xl overflow-hidden shadow-2xl shadow-primary/20 aspect-[3/4]">
                  <Image
                    src="https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=400&h=500&fit=crop"
                    alt="Cosmetics"
                    width={400}
                    height={500}
                    className="w-full h-full object-cover"
                    priority
                  />
                </div>
              </div>
              <div className="space-y-4">
                <div className="rounded-3xl overflow-hidden shadow-2xl shadow-primary/20 aspect-[3/4]">
                  <Image
                    src="https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=400&h=500&fit=crop"
                    alt="Lipstick"
                    width={400}
                    height={500}
                    className="w-full h-full object-cover"
                    priority
                  />
                </div>
              </div>
            </div>
            {/* Floating card */}
            <div className="absolute -left-6 bottom-20 glass rounded-2xl px-4 py-3 shadow-lg animate-float" style={{ animationDelay: '1s' }}>
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-gradient-to-br from-rose to-lavender flex items-center justify-center">
                  <Star className="h-5 w-5 text-white fill-white" />
                </div>
                <div>
                  <p className="text-sm font-semibold">2,500+</p>
                  <p className="text-xs text-muted-foreground">Happy Customers</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-2xl font-bold">{t.products.category}</h2>
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-4">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/products?category=${cat.id}`}
                className="group"
              >
                <div className="flex flex-col items-center gap-3 p-4 rounded-2xl border bg-card hover:border-primary/50 hover:shadow-md hover:shadow-primary/10 transition-all duration-300 hover:-translate-y-1">
                  <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-rose/20 to-lavender/20 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                    {categoryIcons[cat.icon] || <Sparkles className="h-5 w-5" />}
                  </div>
                  <span className="text-xs font-medium text-center">
                    {lang === 'en' ? cat.name_en : cat.name_mm}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-16 bg-muted/30">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-12">
            <div>
              <h2 className="text-2xl font-bold">{t.products.title}</h2>
              <p className="text-muted-foreground mt-1">{t.products.newest}</p>
            </div>
            <Link href="/products">
              <Button variant="ghost" className="gap-2">
                {t.common.viewAll}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {products.slice(0, 8).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Marquee */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-2xl font-bold">{t.feedback.title}</h2>
          </div>
        </div>
        <Marquee duration={40} className="py-4">
          {demoReviews.map((review) => (
            <Card key={review.id} className="w-[340px] mx-3 shrink-0 border bg-card/50 backdrop-blur-sm">
              <CardContent className="p-5">
                <div className="flex items-center gap-3 mb-3">
                  <Avatar className="h-10 w-10">
                    <AvatarFallback className="bg-gradient-to-br from-rose to-lavender text-white text-sm">
                      {review.name.split(' ').map(n => n[0]).join('')}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium text-sm">{review.name}</p>
                    <div className="flex gap-0.5">
                      {Array.from({ length: review.rating }).map((_, i) => (
                        <Star key={i} className="h-3 w-3 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed line-clamp-3">
                  {review.comment}
                </p>
              </CardContent>
            </Card>
          ))}
        </Marquee>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-rose-dark via-lavender to-sky p-12 text-center">
            <div className="absolute inset-0 bg-black/10" />
            <div className="relative z-10 space-y-6">
              <h2 className="text-3xl md:text-4xl font-bold text-white">
                {lang === 'en' ? 'Ready to Glow?' : 'တောက်ပဖို့ အဆင်သင့်ဖြစ်ပြီလား?'}
              </h2>
              <p className="text-white/80 max-w-lg mx-auto">
                {lang === 'en'
                  ? 'Join thousands of happy customers and discover your perfect beauty routine today.'
                  : 'ပျော်ရွှင်သော ဖောက်သည်ထောင်ပေါင်းများစွာနှင့် သင့်ပြီးပြည့်စုံသော အလှအပလုပ်ငန်းစဉ်ကို ယနေ့ ရှာဖွေပါ။'}
              </p>
              <Link href="/products">
                <Button size="lg" className="bg-white text-foreground hover:bg-white/90 rounded-full px-8 h-12 text-base shadow-lg mt-4">
                  {t.hero.cta}
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}
