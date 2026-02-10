-- Add missing columns to jobs table
ALTER TABLE public.jobs 
ADD COLUMN IF NOT EXISTS acknowledged_at TIMESTAMP WITH TIME ZONE;

ALTER TABLE public.jobs 
ADD COLUMN IF NOT EXISTS closed_at TIMESTAMP WITH TIME ZONE;
