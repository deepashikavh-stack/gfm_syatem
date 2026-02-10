-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Profiles Table (Extends auth.users)
CREATE TABLE public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    employee_id TEXT UNIQUE,
    full_name TEXT,
    email TEXT,
    role TEXT CHECK (role IN ('ADMIN', 'MANAGER', 'REQUESTER', 'TECHNICIAN')),
    department TEXT,
    designation TEXT,
    contact_number TEXT,
    profile_image TEXT,
    notification_preferences JSONB DEFAULT '{"inApp": true, "email": true}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Assets Table
CREATE TABLE public.assets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    asset_code TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    location TEXT NOT NULL,
    condition TEXT CHECK (condition IN ('Active', 'Under Repair', 'Out of Service')) DEFAULT 'Active',
    last_service_date DATE,
    next_service_due DATE,
    assigned_technician_id UUID REFERENCES public.profiles(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Jobs Table
CREATE TABLE public.jobs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    wo_number TEXT UNIQUE NOT NULL,
    requester_id UUID REFERENCES public.profiles(id) NOT NULL,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    location TEXT NOT NULL,
    category TEXT,
    priority TEXT CHECK (priority IN ('Low', 'Medium', 'High', 'Critical')) DEFAULT 'Low',
    status TEXT CHECK (status IN ('New', 'Acknowledged', 'In Progress', 'Assigned', 'Completed', 'Closed')) DEFAULT 'New',
    submitted_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    is_acknowledged BOOLEAN DEFAULT FALSE,
    assigned_technician_id UUID REFERENCES public.profiles(id),
    attended_at TIMESTAMP WITH TIME ZONE,
    completed_at TIMESTAMP WITH TIME ZONE,
    expected_completion_dates DATE[],
    work_remarks TEXT,
    additional_comments TEXT,
    asset_id UUID REFERENCES public.assets(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. Job Photos Table
CREATE TABLE public.job_photos (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    job_id UUID REFERENCES public.jobs(id) ON DELETE CASCADE NOT NULL,
    photo_url TEXT NOT NULL,
    uploaded_by UUID REFERENCES public.profiles(id),
    uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 5. Feedback Table
CREATE TABLE public.feedback (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    job_id UUID REFERENCES public.jobs(id) ON DELETE CASCADE UNIQUE NOT NULL,
    overall_satisfaction INTEGER CHECK (overall_satisfaction >= 1 AND overall_satisfaction <= 5),
    quality_of_work INTEGER CHECK (quality_of_work >= 1 AND quality_of_work <= 5),
    timeliness INTEGER CHECK (timeliness >= 1 AND timeliness <= 5),
    comments TEXT,
    would_recommend TEXT CHECK (would_recommend IN ('yes', 'no')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable Row Level Security
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.job_photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.feedback ENABLE ROW LEVEL SECURITY;

-- Policies for Profiles
CREATE POLICY "Public profiles are viewable by everyone" 
ON public.profiles FOR SELECT USING (true);

CREATE POLICY "Users can insert their own profile" 
ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile" 
ON public.profiles FOR UPDATE USING (auth.uid() = id);

-- Policies for Assets
CREATE POLICY "Assets are viewable by everyone" 
ON public.assets FOR SELECT USING (true);

CREATE POLICY "Admins and Managers can insert assets" 
ON public.assets FOR INSERT 
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND role IN ('ADMIN', 'MANAGER')
  )
);

CREATE POLICY "Admins and Managers can update assets" 
ON public.assets FOR UPDATE 
USING (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND role IN ('ADMIN', 'MANAGER')
  )
);

-- Policies for Jobs
CREATE POLICY "Users can view their own jobs or assigned jobs" 
ON public.jobs FOR SELECT 
USING (
  auth.uid() = requester_id OR 
  auth.uid() = assigned_technician_id OR
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND role IN ('ADMIN', 'MANAGER')
  )
);

CREATE POLICY "Requesters can create jobs" 
ON public.jobs FOR INSERT 
WITH CHECK (auth.uid() = requester_id);

CREATE POLICY "Technicians can update assigned jobs" 
ON public.jobs FOR UPDATE 
USING (auth.uid() = assigned_technician_id);

CREATE POLICY "Admins and Managers can update all jobs" 
ON public.jobs FOR UPDATE 
USING (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND role IN ('ADMIN', 'MANAGER')
  )
);

-- Policies for Job Photos
CREATE POLICY "Job photos are viewable by participants" 
ON public.job_photos FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM public.jobs 
    WHERE id = job_id AND (
      requester_id = auth.uid() OR 
      assigned_technician_id = auth.uid() OR
      EXISTS (
        SELECT 1 FROM public.profiles 
        WHERE id = auth.uid() AND role IN ('ADMIN', 'MANAGER')
      )
    )
  )
);

CREATE POLICY "Participants can upload photos" 
ON public.job_photos FOR INSERT 
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.jobs 
    WHERE id = job_id AND (
      requester_id = auth.uid() OR 
      assigned_technician_id = auth.uid()
    )
  )
);

-- Policies for Feedback
CREATE POLICY "Feedback viewable by everyone" 
ON public.feedback FOR SELECT USING (true);

CREATE POLICY "Requesters can create feedback" 
ON public.feedback FOR INSERT 
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.jobs 
    WHERE id = job_id AND requester_id = auth.uid()
  )
);

-- Helper functions for updated_at
CREATE OR REPLACE FUNCTION handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers for updated_at
CREATE TRIGGER profiles_updated_at
BEFORE UPDATE ON public.profiles
FOR EACH ROW EXECUTE FUNCTION handle_updated_at();

CREATE TRIGGER assets_updated_at
BEFORE UPDATE ON public.assets
FOR EACH ROW EXECUTE FUNCTION handle_updated_at();

CREATE TRIGGER jobs_updated_at
BEFORE UPDATE ON public.jobs
FOR EACH ROW EXECUTE FUNCTION handle_updated_at();

-- Trigger for auto-profile creation (Optional/Advanced)
-- This assumes raw_user_meta_data contains necessary info on sign up.
CREATE OR REPLACE FUNCTION public.handle_new_user() 
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (
    NEW.id, 
    NEW.email, 
    COALESCE(NEW.raw_user_meta_data->>'full_name', 'New User'),
    COALESCE(NEW.raw_user_meta_data->>'role', 'REQUESTER')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
