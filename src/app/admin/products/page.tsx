"use client"

import { useEffect, useState, useRef } from 'react'
import Image from 'next/image'
import { Plus, Pencil, Trash2, Upload, X, Search, ImageIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '@/components/ui/table'
import { useLanguage } from '@/lib/i18n/context'
import { createClient } from '@/lib/supabase/client'
import { Product, Category } from '@/lib/types'
import imageCompression from 'browser-image-compression'

interface ProductForm {
  name_en: string
  name_mm: string
  description_en: string
  description_mm: string
  price: number
  sale_price: number | null
  category_id: string
  stock: number
  is_active: boolean
}

const defaultForm: ProductForm = {
  name_en: '', name_mm: '', description_en: '', description_mm: '',
  price: 0, sale_price: null, category_id: '', stock: 0, is_active: true,
}

export default function AdminProductsPage() {
  const { t, lang } = useLanguage()
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [search, setSearch] = useState('')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [form, setForm] = useState<ProductForm>(defaultForm)
  const [images, setImages] = useState<(File | null)[]>([null, null, null])
  const [imagePreviews, setImagePreviews] = useState<(string | null)[]>([null, null, null])
  const [loading, setLoading] = useState(false)
  const fileInputRefs = [useRef<HTMLInputElement>(null), useRef<HTMLInputElement>(null), useRef<HTMLInputElement>(null)]

  useEffect(() => {
    fetchProducts()
    fetchCategories()
  }, [])

  const fetchProducts = async () => {
    try {
      const supabase = createClient()
      const { data } = await supabase
        .from('products')
        .select('*, product_images(*), categories(*)')
        .order('created_at', { ascending: false })
      if (data) setProducts(data)
    } catch { /* demo */ }
  }

  const fetchCategories = async () => {
    try {
      const supabase = createClient()
      const { data } = await supabase
        .from('categories')
        .select('*')
        .order('display_order')
      if (data) setCategories(data)
    } catch { /* demo */ }
  }

  const handleImageChange = async (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Compress image
    try {
      const options = {
        maxSizeMB: 1,
        maxWidthOrHeight: 1200,
        useWebWorker: true,
      }
      const compressed = await imageCompression(file, options)
      
      const newImages = [...images]
      newImages[index] = compressed
      setImages(newImages)

      const reader = new FileReader()
      reader.onload = () => {
        const newPreviews = [...imagePreviews]
        newPreviews[index] = reader.result as string
        setImagePreviews(newPreviews)
      }
      reader.readAsDataURL(compressed)
    } catch {
      // fallback: use original
      const newImages = [...images]
      newImages[index] = file
      setImages(newImages)
    }
  }

  const removeImage = (index: number) => {
    const newImages = [...images]
    newImages[index] = null
    setImages(newImages)
    const newPreviews = [...imagePreviews]
    newPreviews[index] = null
    setImagePreviews(newPreviews)
  }

  const openCreateDialog = () => {
    setEditingProduct(null)
    setForm(defaultForm)
    setImages([null, null, null])
    setImagePreviews([null, null, null])
    setDialogOpen(true)
  }

  const openEditDialog = (product: Product) => {
    setEditingProduct(product)
    setForm({
      name_en: product.name_en,
      name_mm: product.name_mm,
      description_en: product.description_en,
      description_mm: product.description_mm,
      price: product.price,
      sale_price: product.sale_price,
      category_id: product.category_id,
      stock: product.stock,
      is_active: product.is_active,
    })
    const previews = product.product_images
      ?.sort((a, b) => a.display_order - b.display_order)
      .map(img => img.image_url) || []
    setImagePreviews([previews[0] || null, previews[1] || null, previews[2] || null])
    setImages([null, null, null])
    setDialogOpen(true)
  }

  const handleSubmit = async () => {
    setLoading(true)
    try {
      const supabase = createClient()

      if (editingProduct) {
        // Update product
        await supabase.from('products').update(form).eq('id', editingProduct.id)

        // Upload new images
        for (let i = 0; i < 3; i++) {
          if (images[i]) {
            const ext = images[i]!.name.split('.').pop()
            const fileName = `${editingProduct.id}/${Date.now()}-${i}.${ext}`
            const { data: uploadData } = await supabase.storage
              .from('products')
              .upload(fileName, images[i]!)
            
            if (uploadData) {
              const { data: { publicUrl } } = supabase.storage
                .from('products')
                .getPublicUrl(uploadData.path)
              
              // Check if image already exists for this order
              const existing = editingProduct.product_images?.find(img => img.display_order === i)
              if (existing) {
                await supabase.from('product_images')
                  .update({ image_url: publicUrl })
                  .eq('id', existing.id)
              } else {
                await supabase.from('product_images').insert({
                  product_id: editingProduct.id,
                  image_url: publicUrl,
                  display_order: i,
                })
              }
            }
          }
        }
      } else {
        // Create product
        const { data: newProduct, error } = await supabase
          .from('products')
          .insert(form)
          .select()
          .single()

        if (error) throw error

        // Upload images
        for (let i = 0; i < 3; i++) {
          if (images[i]) {
            const ext = images[i]!.name.split('.').pop()
            const fileName = `${newProduct.id}/${Date.now()}-${i}.${ext}`
            const { data: uploadData } = await supabase.storage
              .from('products')
              .upload(fileName, images[i]!)
            
            if (uploadData) {
              const { data: { publicUrl } } = supabase.storage
                .from('products')
                .getPublicUrl(uploadData.path)
              
              await supabase.from('product_images').insert({
                product_id: newProduct.id,
                image_url: publicUrl,
                display_order: i,
              })
            }
          }
        }
      }

      setDialogOpen(false)
      fetchProducts()
    } catch (error) {
      console.error(error)
    }
    setLoading(false)
  }

  const handleDelete = async (id: string) => {
    if (!confirm(lang === 'en' ? 'Are you sure you want to delete this product?' : 'ဤထုတ်ကုန်ကို ဖျက်ချင်သေချာပါ​သလား?')) return
    try {
      const supabase = createClient()
      await supabase.from('product_images').delete().eq('product_id', id)
      await supabase.from('products').delete().eq('id', id)
      fetchProducts()
    } catch (error) {
      console.error(error)
    }
  }

  const formatPrice = (price: number) => new Intl.NumberFormat('en-US').format(price)

  const filteredProducts = products.filter(p => {
    if (!search) return true
    const q = search.toLowerCase()
    return p.name_en.toLowerCase().includes(q) || p.name_mm.includes(q)
  })

  return (
    <main className="min-h-screen py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl font-bold">{t.admin.products}</h1>
          <Button onClick={openCreateDialog} className="gap-2">
            <Plus className="h-4 w-4" />
            {t.admin.addProduct}
          </Button>
        </div>

        {/* Search */}
        <div className="relative max-w-md mb-6">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder={t.nav.search}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Products Table */}
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{lang === 'en' ? 'Image' : 'ပုံ'}</TableHead>
                  <TableHead>{t.admin.productName}</TableHead>
                  <TableHead>{t.admin.category}</TableHead>
                  <TableHead>{t.admin.productPrice}</TableHead>
                  <TableHead>{t.admin.stock}</TableHead>
                  <TableHead>{lang === 'en' ? 'Status' : 'အခြေအနေ'}</TableHead>
                  <TableHead className="text-right">{lang === 'en' ? 'Actions' : 'လုပ်ဆောင်ချက်'}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredProducts.map((product) => (
                  <TableRow key={product.id}>
                    <TableCell>
                      <div className="relative w-12 h-14 rounded-lg overflow-hidden bg-muted">
                        {product.product_images?.[0] ? (
                          <Image
                            src={product.product_images[0].image_url}
                            alt={product.name_en}
                            fill
                            className="object-cover"
                            sizes="48px"
                          />
                        ) : (
                          <div className="flex items-center justify-center h-full">
                            <ImageIcon className="h-5 w-5 text-muted-foreground" />
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <p className="font-medium text-sm">{lang === 'en' ? product.name_en : product.name_mm}</p>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="text-xs">
                        {lang === 'en' ? product.categories?.name_en : product.categories?.name_mm}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className={`text-sm ${product.sale_price ? 'line-through text-muted-foreground' : 'font-medium'}`}>
                          {formatPrice(product.price)}
                        </p>
                        {product.sale_price && (
                          <p className="text-sm font-medium text-primary">{formatPrice(product.sale_price)}</p>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={product.stock > 0 ? 'secondary' : 'destructive'} className="text-xs">
                        {product.stock}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={product.is_active ? 'default' : 'secondary'} className="text-xs">
                        {product.is_active ? 'Active' : 'Inactive'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex gap-1 justify-end">
                        <Button variant="ghost" size="icon" onClick={() => openEditDialog(product)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="text-destructive" onClick={() => handleDelete(product.id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Create/Edit Dialog */}
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingProduct ? t.admin.editProduct : t.admin.addProduct}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>{t.admin.productName} (EN)</Label>
                  <Input
                    value={form.name_en}
                    onChange={(e) => setForm({ ...form, name_en: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>{t.admin.productName} (MM)</Label>
                  <Input
                    value={form.name_mm}
                    onChange={(e) => setForm({ ...form, name_mm: e.target.value })}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>{t.admin.productDescription} (EN)</Label>
                  <Textarea
                    value={form.description_en}
                    onChange={(e) => setForm({ ...form, description_en: e.target.value })}
                    rows={3}
                  />
                </div>
                <div className="space-y-2">
                  <Label>{t.admin.productDescription} (MM)</Label>
                  <Textarea
                    value={form.description_mm}
                    onChange={(e) => setForm({ ...form, description_mm: e.target.value })}
                    rows={3}
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>{t.admin.productPrice} ({t.common.mmk})</Label>
                  <Input
                    type="number"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>{t.admin.salePrice} ({t.common.mmk})</Label>
                  <Input
                    type="number"
                    value={form.sale_price || ''}
                    onChange={(e) => setForm({ ...form, sale_price: e.target.value ? Number(e.target.value) : null })}
                    placeholder="Optional"
                  />
                </div>
                <div className="space-y-2">
                  <Label>{t.admin.stock}</Label>
                  <Input
                    type="number"
                    value={form.stock}
                    onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>{t.admin.category}</Label>
                <Select value={form.category_id} onValueChange={(v) => v && setForm({ ...form, category_id: v })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((cat) => (
                      <SelectItem key={cat.id} value={cat.id}>
                        {lang === 'en' ? cat.name_en : cat.name_mm}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Image Uploads */}
              <div className="space-y-2">
                <Label>{t.admin.images}</Label>
                <div className="grid grid-cols-3 gap-4">
                  {[0, 1, 2].map((idx) => (
                    <div key={idx}>
                      {imagePreviews[idx] ? (
                        <div className="relative aspect-[3/4] rounded-xl overflow-hidden border">
                          <Image
                            src={imagePreviews[idx]!}
                            alt={`Product image ${idx + 1}`}
                            fill
                            className="object-cover"
                            sizes="200px"
                          />
                          <Button
                            variant="destructive"
                            size="icon"
                            className="absolute top-2 right-2 h-6 w-6 rounded-full"
                            onClick={() => removeImage(idx)}
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </div>
                      ) : (
                        <button
                          onClick={() => fileInputRefs[idx].current?.click()}
                          className="w-full aspect-[3/4] rounded-xl border-2 border-dashed flex flex-col items-center justify-center gap-2 hover:border-primary/50 hover:bg-muted/30 transition-colors"
                        >
                          <Upload className="h-6 w-6 text-muted-foreground" />
                          <span className="text-xs text-muted-foreground">Image {idx + 1}</span>
                        </button>
                      )}
                      <input
                        ref={fileInputRefs[idx]}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handleImageChange(idx, e)}
                      />
                    </div>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground">
                  {lang === 'en' ? 'Images will be automatically optimized.' : 'ပုံများ အလိုအလျောက် ပိုကောင်းအောင်လုပ်ပါမည်။'}
                </p>
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <Button variant="outline" onClick={() => setDialogOpen(false)}>
                  {t.common.cancel}
                </Button>
                <Button onClick={handleSubmit} disabled={loading}>
                  {loading ? t.common.loading : t.common.save}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </main>
  )
}
