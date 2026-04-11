import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL as string;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY as string;

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn(
    'Supabase environment variables are not set. Please create a .env.local file based on .env.example.'
  );
}

export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseAnonKey || 'placeholder-key',
  {
    auth: {
      storage: AsyncStorage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
    },
  }
);

export type Database = {
  public: {
    Tables: {
      meals: {
        Row: {
          id: string;
          user_id: string;
          meal_type: 'lunch' | 'dinner';
          name: string;
          notes: string | null;
          ingredients: string[] | null;
          photo_url: string | null;
          eaten_at: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          meal_type: 'lunch' | 'dinner';
          name: string;
          notes?: string | null;
          ingredients?: string[] | null;
          photo_url?: string | null;
          eaten_at?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          meal_type?: 'lunch' | 'dinner';
          name?: string;
          notes?: string | null;
          ingredients?: string[] | null;
          photo_url?: string | null;
          eaten_at?: string;
          created_at?: string;
        };
      };
    };
  };
};

export type Meal = Database['public']['Tables']['meals']['Row'];
export type MealInsert = Database['public']['Tables']['meals']['Insert'];
