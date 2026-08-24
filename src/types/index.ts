export interface Shop {
  id: number;
  name: string;
  category: string;
  rating: number;
  review_count: number;
  price_range: string;
  address: string;
  phone: string;
  hours: string;
  image: string;
  description: string;
  tags: string[];
}

export interface Review {
  id: number;
  shop_id: number;
  username: string;
  rating: number;
  content: string;
  date: string;
  created_at?: string;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
}

export const categories: Category[] = [
  { id: 'all', name: '全部', icon: '🍽️' },
  { id: 'food', name: '美食', icon: '🥢' },
  { id: 'movie', name: '电影', icon: '🎬' },
  { id: 'hotel', name: '酒店', icon: '🏨' },
  { id: 'shopping', name: '购物', icon: '🛍️' },
  { id: 'hair', name: '丽人', icon: '💇' },
  { id: 'sport', name: '运动', icon: '⚽' },
  { id: 'study', name: '学习', icon: '📚' },
];

// Supabase 数据库类型定义，用于 SDK 的类型推断
export interface Database {
  public: {
    Tables: {
      shops: {
        Row: Shop;
        Insert: Omit<Shop, 'id'>;
        Update: Partial<Omit<Shop, 'id'>>;
      };
      reviews: {
        Row: Review;
        Insert: Omit<Review, 'id'>;
        Update: Partial<Omit<Review, 'id'>>;
      };
    };
    Views: Record<string, unknown>;
    Functions: Record<string, unknown>;
    Enums: Record<string, unknown>;
  };
}
