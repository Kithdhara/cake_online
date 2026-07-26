export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string;
  image_url: string;
  sort_order: number;
}

export interface Cake {
  id: number;
  name: string;
  slug: string;
  description: string;
  category_id: number;
  base_price: number;
  image_url: string;
  featured: boolean;
  tags: string;
  serves_info: string;
  categories?: { id: number; name: string; slug: string } | null;
}

export interface CustomizationOption {
  id: number;
  option_type: string;
  name: string;
  price_delta: number;
  sort_order: number;
  description?: string;
}

export interface Review {
  id: number;
  customer_name: string;
  rating: number;
  comment: string;
  event_type: string;
  cake_name: string;
  image_url?: string;
  featured: boolean;
  created_at: string;
}

export interface ShowcaseItem {
  id: number;
  title: string;
  description: string;
  event_type: string;
  image_url: string;
  customer_name: string;
  occasion_date: string;
  featured: boolean;
}

export interface Order {
  id: number;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  event_type: string;
  event_date: string;
  cake_message: string;
  delivery_address: string;
  notes: string;
  total_price: number;
  cake_id: number | null;
  cake_name: string;
  customizations: Record<string, unknown>;
  is_custom_order: boolean;
  servings: number | null;
  status: string;
  created_at: string;
}
