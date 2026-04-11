-- Meal Tracker App - Supabase Schema
-- Run this in your Supabase SQL Editor at https://app.supabase.com

-- Enable UUID extension (usually already enabled)
create extension if not exists "uuid-ossp";

-- Create meals table
create table if not exists public.meals (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  meal_type text check (meal_type in ('lunch', 'dinner')) not null,
  name text not null,
  notes text,
  ingredients text[],
  photo_url text,
  eaten_at timestamptz default now() not null,
  created_at timestamptz default now() not null
);

-- Enable Row Level Security
alter table public.meals enable row level security;

-- Create policy: users can only access their own meals
create policy "Users can manage own meals"
  on public.meals
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Create index for faster queries by user and date
create index if not exists meals_user_id_eaten_at_idx
  on public.meals (user_id, eaten_at desc);

-- Create index for meal type queries
create index if not exists meals_user_id_meal_type_idx
  on public.meals (user_id, meal_type);

-- Optional: Storage bucket for meal photos
-- Run this separately if you want photo upload support:
--
-- insert into storage.buckets (id, name, public)
-- values ('meal-photos', 'meal-photos', true);
--
-- create policy "Users can upload their own meal photos"
--   on storage.objects for insert
--   with check (bucket_id = 'meal-photos' and auth.uid()::text = (storage.foldername(name))[1]);
--
-- create policy "Meal photos are publicly accessible"
--   on storage.objects for select
--   using (bucket_id = 'meal-photos');
--
-- create policy "Users can delete their own meal photos"
--   on storage.objects for delete
--   using (bucket_id = 'meal-photos' and auth.uid()::text = (storage.foldername(name))[1]);
