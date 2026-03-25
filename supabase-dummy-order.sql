-- Run this in Supabase SQL Editor to create a test order
DO $$
DECLARE
  new_order_id UUID;
  user_id UUID := 'efa21ae6-07db-4b5f-8081-66e3b248d441'; -- Phyo Zin Ko
  product_id UUID := '8e885ad2-0764-440e-81c9-fc813f2227bb'; -- Rose Petal Moisturizer
BEGIN
  -- 1. Insert an order
  INSERT INTO orders (
    user_id,
    total_amount,
    status,
    full_name,
    phone,
    address,
    note
  ) VALUES (
    user_id,
    28000,
    'pending',
    'Phyo Zin Ko',
    '09123456789',
    'No 123, Test Street, Yangon',
    'Please deliver in the evening'
  ) RETURNING id INTO new_order_id;

  -- 2. Insert order items
  INSERT INTO order_items (
    order_id,
    product_id,
    quantity,
    price_at_purchase
  ) VALUES (
    new_order_id,
    product_id,
    1,
    28000
  );
END $$;
