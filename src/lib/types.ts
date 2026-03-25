export interface Product {
  id: string
  name_en: string
  name_mm: string
  description_en: string
  description_mm: string
  price: number
  sale_price: number | null
  category_id: string
  stock: number
  is_active: boolean
  created_at: string
  product_images: ProductImage[]
  categories?: Category
}

export interface ProductImage {
  id: string
  product_id: string
  image_url: string
  display_order: number
  created_at: string
}

export interface Category {
  id: string
  name_en: string
  name_mm: string
  icon: string
  display_order: number
}

export interface Order {
  id: string
  user_id: string
  total_amount: number
  status: 'pending' | 'approved' | 'shipped' | 'delivered' | 'cancelled'
  payment_screenshot_url: string | null
  delivery_code: string | null
  tracking_url: string | null
  admin_note: string | null
  full_name: string
  phone: string
  address: string
  note: string | null
  created_at: string
  updated_at: string
  order_items: OrderItem[]
  profiles?: {
    full_name: string | null
    email: string
    avatar_url: string | null
  }
}

export interface OrderItem {
  id: string
  order_id: string
  product_id: string
  quantity: number
  price_at_purchase: number
  products?: Product
}

export interface Review {
  id: string
  user_id: string
  product_id: string
  rating: number
  comment_en: string
  comment_mm: string
  is_approved: boolean
  created_at: string
  profiles?: {
    full_name: string | null
    avatar_url: string | null
  }
}

export interface Profile {
  id: string
  email: string
  full_name: string | null
  phone: string | null
  address: string | null
  avatar_url: string | null
  role: 'user' | 'admin'
  lang_preference: string
  created_at: string
}
