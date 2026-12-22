import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export const ADMIN_PASSWORD = 'alinalin';

export interface CarListing {
  id: string;
  title: string;
  brand: string;
  model: string | null;
  year: number | null;
  price: number;
  mileage: number | null;
  fuel: string | null;
  gearbox: string | null;
  description: string;
  phone: string;
  image_url: string | null;
  created_at: string;
}

export interface NewListing {
  title: string;
  brand: string;
  model: string;
  year: number | null;
  price: number;
  mileage: number | null;
  fuel: string;
  gearbox: string;
  description: string;
  phone: string;
  image_url: string | null;
}
