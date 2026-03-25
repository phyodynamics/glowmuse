"use client"

import Image from 'next/image'
import Link from 'next/link'
import { ShoppingBag, Star } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useLanguage } from '@/lib/i18n/context'
import { useCart } from '@/lib/cart-context'
import { Product } from '@/lib/types'

interface ProductCardProps {
  product: Product
}

export function ProductCard({ product }: ProductCardProps) {
  const { t, lang } = useLanguage()
  const { addItem } = useCart()

  const name = lang === 'en' ? product.name_en : product.name_mm
  const mainImage = product.product_images?.[0]?.image_url || '/placeholder.jpg'
  const hasDiscount = product.sale_price && product.sale_price < product.price
  const discountPercent = hasDiscount
    ? Math.round(((product.price - product.sale_price!) / product.price) * 100)
    : 0

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    addItem({
      id: product.id,
      product_id: product.id,
      name: name,
      price: product.price,
      sale_price: product.sale_price,
      image_url: mainImage,
    })
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US').format(price)
  }

  return (
    <Link href={`/products/${product.id}`} className="group">
      <div className="bg-card rounded-2xl border overflow-hidden transition-all duration-300 hover:shadow-lg hover:shadow-primary/10 hover:-translate-y-1">
        {/* Image */}
        <div className="relative aspect-[3/4] img-zoom bg-muted">
          <Image
            src={mainImage}
            alt={name}
            fill
            className="object-cover"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          />
          {hasDiscount && (
            <Badge className="absolute top-3 left-3 bg-destructive text-white text-xs">
              -{discountPercent}%
            </Badge>
          )}
          {product.stock <= 0 && (
            <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
              <Badge variant="secondary" className="text-sm">
                {t.products.outOfStock}
              </Badge>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          
          {/* Quick Add Button */}
          {product.stock > 0 && (
            <Button
              size="icon"
              onClick={handleAddToCart}
              className="absolute bottom-3 right-3 opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-300 rounded-full h-10 w-10 bg-white text-foreground hover:bg-primary hover:text-primary-foreground shadow-lg"
            >
              <ShoppingBag className="h-4 w-4" />
            </Button>
          )}
        </div>

        {/* Info */}
        <div className="p-4 space-y-2">
          <p className="text-xs text-muted-foreground uppercase tracking-wider">
            {lang === 'en' ? product.categories?.name_en : product.categories?.name_mm}
          </p>
          <h3 className="font-medium text-sm line-clamp-1 group-hover:text-primary transition-colors">
            {name}
          </h3>
          <div className="flex items-center gap-2">
            {hasDiscount ? (
              <>
                <span className="font-semibold text-primary">
                  {formatPrice(product.sale_price!)} {t.common.mmk}
                </span>
                <span className="text-xs text-muted-foreground line-through">
                  {formatPrice(product.price)} {t.common.mmk}
                </span>
              </>
            ) : (
              <span className="font-semibold">
                {formatPrice(product.price)} {t.common.mmk}
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  )
}
