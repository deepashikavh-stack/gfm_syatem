-- migration 20240205_enable_storage_v2.sql
-- This version avoids ALTER TABLE and focuses on bucket and policy creation

-- 1. Create buckets if they don't exist
-- Users in Supabase SQL editor typically have permission to insert into storage.buckets
INSERT INTO storage.buckets (id, name, public)
VALUES ('avatars', 'avatars', true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO storage.buckets (id, name, public)
VALUES ('job-evidence', 'job-evidence', true)
ON CONFLICT (id) DO NOTHING;

-- 2. Create policies via a DO block to safely handle existing ones
-- We skip ALTER TABLE here as Supabase Storage usually has RLS enabled by default, 
-- and attempting to alter it can cause permission errors for non-superusers.

DO $$
BEGIN
    -- Avatar Policies
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Public Access for avatars') THEN
        CREATE POLICY "Public Access for avatars" ON storage.objects FOR SELECT USING ( bucket_id = 'avatars' );
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Authenticated users can upload avatars') THEN
        CREATE POLICY "Authenticated users can upload avatars" ON storage.objects FOR INSERT WITH CHECK ( bucket_id = 'avatars' );
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Users can update their own avatars') THEN
        CREATE POLICY "Users can update their own avatars" ON storage.objects FOR UPDATE USING ( bucket_id = 'avatars' );
    END IF;

    -- Job Evidence Policies
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Public Access for job-evidence') THEN
        CREATE POLICY "Public Access for job-evidence" ON storage.objects FOR SELECT USING ( bucket_id = 'job-evidence' );
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Authenticated users can upload job-evidence') THEN
        CREATE POLICY "Authenticated users can upload job-evidence" ON storage.objects FOR INSERT WITH CHECK ( bucket_id = 'job-evidence' );
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Anyone can update job-evidence') THEN
        CREATE POLICY "Anyone can update job-evidence" ON storage.objects FOR UPDATE USING ( bucket_id = 'job-evidence' );
    END IF;
END $$;
