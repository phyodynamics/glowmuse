-- Set admin role
UPDATE profiles SET role = 'admin' WHERE email = 'bababoi134459@gmail.com';

-- Insert sample products (using actual category IDs from the database)
-- First get the category IDs
DO $$
DECLARE
  skincare_id UUID;
  lips_id UUID;
  face_id UUID;
  fragrance_id UUID;
  eyes_id UUID;
  nails_id UUID;
  p1 UUID;
  p2 UUID;
  p3 UUID;
  p4 UUID;
  p5 UUID;
  p6 UUID;
BEGIN
  SELECT id INTO skincare_id FROM categories WHERE name_en = 'Skincare' LIMIT 1;
  SELECT id INTO lips_id FROM categories WHERE name_en = 'Lips' LIMIT 1;
  SELECT id INTO face_id FROM categories WHERE name_en = 'Face' LIMIT 1;
  SELECT id INTO fragrance_id FROM categories WHERE name_en = 'Fragrance' LIMIT 1;
  SELECT id INTO eyes_id FROM categories WHERE name_en = 'Eyes' LIMIT 1;
  SELECT id INTO nails_id FROM categories WHERE name_en = 'Nails' LIMIT 1;

  -- Product 1: Rose Petal Moisturizer
  INSERT INTO products (name_en, name_mm, description_en, description_mm, price, sale_price, category_id, stock, is_active)
  VALUES (
    'Rose Petal Moisturizer',
    'နှင်းဆီပွင့် အစိုဓာတ်ထိန်းခရင်မ်',
    'A luxurious moisturizer infused with rose petal extract for deep hydration. Rich in antioxidants, this non-greasy formula absorbs quickly for silky smooth skin.',
    'နှင်းဆီပွင့်အနှစ်ဖြင့် ပြုလုပ်ထားသော ခံ့ညားသော အစိုဓာတ်ထိန်းခရင်မ်။ အသားအရေကို ပိုးချောစေပါသည်။',
    35000, 28000, skincare_id, 50, true
  ) RETURNING id INTO p1;

  -- Product 2: Velvet Matte Lipstick
  INSERT INTO products (name_en, name_mm, description_en, description_mm, price, sale_price, category_id, stock, is_active)
  VALUES (
    'Velvet Matte Lipstick',
    'ဗယ်လဗက် မက်တ် နှုတ်ခမ်းနီ',
    'Long-lasting velvet matte finish lipstick in gorgeous shades. Lightweight, comfortable, and doesn''t dry your lips.',
    'ကြာရှည်ခံ ဗယ်လဗက် မက်တ် နှုတ်ခမ်းနီ။ ပေါ့ပါးပြီး နှုတ်ခမ်းကို မခြောက်စေပါ။',
    15000, NULL, lips_id, 100, true
  ) RETURNING id INTO p2;

  -- Product 3: Glow Serum Foundation
  INSERT INTO products (name_en, name_mm, description_en, description_mm, price, sale_price, category_id, stock, is_active)
  VALUES (
    'Glow Serum Foundation',
    'ဂလိုး ဆီရမ် ဖောင်ဒေးရှင်း',
    'Lightweight serum foundation with natural glow finish. Buildable coverage with skin-loving ingredients for a flawless look.',
    'သဘာဝတောက်ပမှုနဲ့ ပေါ့ပါးတဲ့ ဆီရမ် ဖောင်ဒေးရှင်း။ အသားအရေနဲ့ သဟဇာတ ဖြစ်ပါတယ်။',
    42000, 35000, face_id, 30, true
  ) RETURNING id INTO p3;

  -- Product 4: Cherry Blossom Perfume
  INSERT INTO products (name_en, name_mm, description_en, description_mm, price, sale_price, category_id, stock, is_active)
  VALUES (
    'Cherry Blossom Perfume',
    'ချယ်ရီပန်း ရေမွှေး',
    'Delicate cherry blossom scented perfume with a sweet floral aroma. Long-lasting fragrance that transitions beautifully day to night.',
    'ချယ်ရီပန်းရနံ့ ရေမွှေး။ နေ့နဲ့ည ကြာရှည်ခံသော အနံ့မွှေးပါသည်။',
    55000, NULL, fragrance_id, 25, true
  ) RETURNING id INTO p4;

  -- Product 5: Silk Eye Shadow Palette
  INSERT INTO products (name_en, name_mm, description_en, description_mm, price, sale_price, category_id, stock, is_active)
  VALUES (
    'Silk Eye Shadow Palette',
    'ဆလ်ခ် မျက်ခွံအရိပ် ပက်လက်',
    'Silky smooth eye shadow palette with 12 highly pigmented shades. Blend effortlessly for dramatic or everyday looks.',
    'ပိုးချော မျက်ခွံအရိပ် ၁၂ ရောင်။ နေ့စဉ်သုံး သို့ dramatic look အတွက် အဆင်ပြေပါတယ်။',
    38000, 32000, eyes_id, 45, true
  ) RETURNING id INTO p5;

  -- Product 6: Hydrating Face Mist
  INSERT INTO products (name_en, name_mm, description_en, description_mm, price, sale_price, category_id, stock, is_active)
  VALUES (
    'Hydrating Face Mist',
    'အစိုဓာတ်ထိန်း မျက်နှာမှုန်',
    'Refreshing face mist with hyaluronic acid and rose water. Instant hydration boost for a dewy, fresh look throughout the day.',
    'ဟိုင်ယာလူရိုနစ်အက်စစ်နှင့် နှင်းဆီရေပါ မျက်နှာမှုန်။ ချက်ချင်းအစိုဓာတ်ဖြည့်ပေးပါတယ်။',
    22000, NULL, skincare_id, 60, true
  ) RETURNING id INTO p6;

  -- Add product images
  INSERT INTO product_images (product_id, image_url, display_order) VALUES
    (p1, 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=600&h=700&fit=crop', 0),
    (p1, 'https://images.unsplash.com/photo-1571781926291-c477ebfd024b?w=600&h=700&fit=crop', 1),
    (p2, 'https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=600&h=700&fit=crop', 0),
    (p2, 'https://images.unsplash.com/photo-1583241800698-e8ab01830a07?w=600&h=700&fit=crop', 1),
    (p3, 'https://images.unsplash.com/photo-1557205465-f3762edea6d3?w=600&h=700&fit=crop', 0),
    (p4, 'https://images.unsplash.com/photo-1541643600914-78b084683601?w=600&h=700&fit=crop', 0),
    (p4, 'https://images.unsplash.com/photo-1588405748880-12d1d2a59f75?w=600&h=700&fit=crop', 1),
    (p5, 'https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=600&h=700&fit=crop', 0),
    (p5, 'https://images.unsplash.com/photo-1583241119625-e926a9f0b89d?w=600&h=700&fit=crop', 1),
    (p6, 'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=600&h=700&fit=crop', 0);
END $$;
