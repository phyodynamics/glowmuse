"use client"

import { useEffect, useState, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import { Search, SlidersHorizontal, X } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { ProductCard } from '@/components/product-card'
import { useLanguage } from '@/lib/i18n/context'
import { createClient } from '@/lib/supabase/client'
import { Product, Category } from '@/lib/types'

const demoProducts: Product[] = [
  {
    id: '1', name_en: 'Rose Petal Moisturizer', name_mm: 'နှင်းဆီပွင့် အစိုဓာတ်ထိန်းခရင်မ်',
    description_en: 'A luxurious moisturizer infused with rose petal extract.', description_mm: 'နှင်းဆီပွင့်အနှစ်ဖြင့် ပြုလုပ်ထားသော ခရင်မ်',
    price: 35000, sale_price: 28000, category_id: '1', stock: 50, is_active: true, created_at: new Date().toISOString(),
    product_images: [{ id: '1', product_id: '1', image_url: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=400&h=500&fit=crop', display_order: 0, created_at: '' }],
    categories: { id: '1', name_en: 'Skincare', name_mm: 'အသားအရေ', icon: 'sparkles', display_order: 0 },
  },
  {
    id: '2', name_en: 'Velvet Matte Lipstick', name_mm: 'ဗယ်လဗက် မက်တ် နှုတ်ခမ်းနီ',
    description_en: 'Long-lasting velvet matte finish lipstick.', description_mm: 'ကြာရှည်ခံ ဗယ်လဗက် မက်တ် နှုတ်ခမ်းနီ',
    price: 15000, sale_price: null, category_id: '2', stock: 100, is_active: true, created_at: new Date().toISOString(),
    product_images: [{ id: '2', product_id: '2', image_url: 'https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=400&h=500&fit=crop', display_order: 0, created_at: '' }],
    categories: { id: '2', name_en: 'Lips', name_mm: 'နှုတ်ခမ်း', icon: 'heart', display_order: 1 },
  },
  {
    id: '3', name_en: 'Glow Serum Foundation', name_mm: 'ဂလိုး ဆီရမ် ဖောင်ဒေးရှင်း',
    description_en: 'Lightweight serum foundation with natural glow finish.', description_mm: 'သဘာဝတောက်ပမှုနဲ့ ပေါ့ပါးတဲ့ ဆီရမ် ဖောင်ဒေးရှင်း',
    price: 42000, sale_price: 35000, category_id: '3', stock: 30, is_active: true, created_at: new Date().toISOString(),
    product_images: [{ id: '3', product_id: '3', image_url: 'https://images.unsplash.com/photo-1631214540553-ff044a3ff1ea?w=400&h=500&fit=crop', display_order: 0, created_at: '' }],
    categories: { id: '3', name_en: 'Face', name_mm: 'မျက်နှာ', icon: 'sparkles', display_order: 2 },
  },
  {
    id: '4', name_en: 'Cherry Blossom Perfume', name_mm: 'ချယ်ရီပန်း ရေမွှေး',
    description_en: 'Delicate cherry blossom scented perfume.', description_mm: 'ချယ်ရီပန်းရနံ့ ရေမွှေး',
    price: 55000, sale_price: null, category_id: '4', stock: 25, is_active: true, created_at: new Date().toISOString(),
    product_images: [{ id: '4', product_id: '4', image_url: 'https://images.unsplash.com/photo-1541643600914-78b084683601?w=400&h=500&fit=crop', display_order: 0, created_at: '' }],
    categories: { id: '4', name_en: 'Fragrance', name_mm: 'ရေမွှေး', icon: 'sparkles', display_order: 3 },
  },
  {
    id: '5', name_en: 'Silk Eye Shadow Palette', name_mm: 'ဆလ်ခ် မျက်ခွံအရိပ် ပက်လက်',
    description_en: 'Silky smooth eye shadow palette with 12 shades.', description_mm: 'ပိုးချော မျက်ခွံအရိပ် ၁၂ ရောင်',
    price: 38000, sale_price: 32000, category_id: '5', stock: 45, is_active: true, created_at: new Date().toISOString(),
    product_images: [{ id: '5', product_id: '5', image_url: 'https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=400&h=500&fit=crop', display_order: 0, created_at: '' }],
    categories: { id: '5', name_en: 'Eyes', name_mm: 'မျက်လုံး', icon: 'sparkles', display_order: 4 },
  },
  {
    id: '6', name_en: 'Hydrating Face Mist', name_mm: 'အစိုဓာတ်ထိန်း မျက်နှာမှုန်',
    description_en: 'Refreshing face mist with hyaluronic acid.', description_mm: 'ဟိုင်ယာလူရိုနစ်အက်စစ်ပါ မျက်နှာမှုန်',
    price: 22000, sale_price: null, category_id: '1', stock: 60, is_active: true, created_at: new Date().toISOString(),
    product_images: [{ id: '6', product_id: '6', image_url: 'https://images.unsplash.com/photo-1571781926291-c477ebfd024b?w=400&h=500&fit=crop', display_order: 0, created_at: '' }],
    categories: { id: '1', name_en: 'Skincare', name_mm: 'အသားအရေ', icon: 'sparkles', display_order: 0 },
  },
]

const demoCategories: Category[] = [
  { id: '1', name_en: 'Skincare', name_mm: 'အသားအရေ', icon: 'sparkles', display_order: 0 },
  { id: '2', name_en: 'Lips', name_mm: 'နှုတ်ခမ်း', icon: 'heart', display_order: 1 },
  { id: '3', name_en: 'Face', name_mm: 'မျက်နှာ', icon: 'sparkles', display_order: 2 },
  { id: '4', name_en: 'Fragrance', name_mm: 'ရေမွှေး', icon: 'sparkles', display_order: 3 },
  { id: '5', name_en: 'Eyes', name_mm: 'မျက်လုံး', icon: 'sparkles', display_order: 4 },
]

function ProductsContent() {
  const { t, lang } = useLanguage()
  const searchParams = useSearchParams()
  const categoryParam = searchParams.get('category')

  const [products, setProducts] = useState<Product[]>(demoProducts)
  const [categories, setCategories] = useState<Category[]>(demoCategories)
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string>(categoryParam || 'all')
  const [sortBy, setSortBy] = useState('newest')

  useEffect(() => {
    if (categoryParam) setSelectedCategory(categoryParam)
  }, [categoryParam])

  useEffect(() => {
    const fetchData = async () => {
      try {
        const supabase = createClient()
        const { data: prods } = await supabase
          .from('products')
          .select('*, product_images(*), categories(*)')
          .eq('is_active', true)
          .order('created_at', { ascending: false })

        if (prods && prods.length > 0) setProducts(prods)

        const { data: cats } = await supabase
          .from('categories')
          .select('*')
          .order('display_order')

        if (cats && cats.length > 0) setCategories(cats)
      } catch {
        // use demo data
      }
    }
    fetchData()
  }, [])

  const filteredProducts = products
    .filter(p => {
      if (selectedCategory !== 'all' && p.category_id !== selectedCategory) return false
      if (search) {
        const q = search.toLowerCase()
        return p.name_en.toLowerCase().includes(q) || p.name_mm.includes(q)
      }
      return true
    })
    .sort((a, b) => {
      if (sortBy === 'price-asc') return (a.sale_price ?? a.price) - (b.sale_price ?? b.price)
      if (sortBy === 'price-desc') return (b.sale_price ?? b.price) - (a.sale_price ?? a.price)
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    })

  return (
    <main className="min-h-screen py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold">{t.products.title}</h1>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder={t.nav.search}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
            {search && (
              <Button
                variant="ghost"
                size="icon"
                className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7"
                onClick={() => setSearch('')}
              >
                <X className="h-3 w-3" />
              </Button>
            )}
          </div>

          <Select value={sortBy} onValueChange={(v) => v && setSortBy(v)}>
            <SelectTrigger className="w-[180px]">
              <SlidersHorizontal className="h-4 w-4 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">{t.products.newest}</SelectItem>
              <SelectItem value="price-asc">{t.products.priceLowHigh}</SelectItem>
              <SelectItem value="price-desc">{t.products.priceHighLow}</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Category filters */}
        <div className="flex gap-2 mb-8 overflow-x-auto pb-2">
          <Button
            variant={selectedCategory === 'all' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setSelectedCategory('all')}
            className="rounded-full shrink-0"
          >
            {t.products.all}
          </Button>
          {categories.map((cat) => (
            <Button
              key={cat.id}
              variant={selectedCategory === cat.id ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSelectedCategory(cat.id)}
              className="rounded-full shrink-0"
            >
              {lang === 'en' ? cat.name_en : cat.name_mm}
            </Button>
          ))}
        </div>

        {/* Products Grid */}
        {filteredProducts.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <p className="text-muted-foreground">{t.products.noProducts}</p>
          </div>
        )}
      </div>
    </main>
  )
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen py-20 text-center text-muted-foreground">Loading...</div>}>
      <ProductsContent />
    </Suspense>
  )
}
