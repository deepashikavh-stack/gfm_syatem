-- Enable Realtime for key tables
BEGIN;
  -- Remove existing if any to avoid duplicates (though usually fine)
  DROP PUBLICATION IF EXISTS supabase_realtime;
  
  -- Create publication for all necessary tables
  CREATE PUBLICATION supabase_realtime FOR TABLE 
    public.jobs, 
    public.job_photos, 
    public.feedback, 
    public.notifications;
COMMIT;
