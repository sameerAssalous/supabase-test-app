-- Enable real-time for file_operations table
-- Run this in your Supabase SQL Editor

-- 1. Enable real-time for the file_operations table
ALTER PUBLICATION supabase_realtime ADD TABLE file_operations;

-- 2. Verify the table is enabled for real-time
SELECT 
    schemaname,
    tablename,
    pubname
FROM pg_publication_tables 
WHERE tablename = 'file_operations';

-- 3. Check if the publication exists
SELECT * FROM pg_publication WHERE pubname = 'supabase_realtime';

-- 4. If the publication doesn't exist, create it
-- (This should already exist in Supabase, but just in case)
-- CREATE PUBLICATION supabase_realtime FOR ALL TABLES;

-- 5. Alternative: Enable real-time for all tables (if needed)
-- ALTER PUBLICATION supabase_realtime ADD TABLE public.file_operations;

-- 6. Check current real-time enabled tables
SELECT 
    schemaname,
    tablename,
    pubname
FROM pg_publication_tables 
WHERE pubname = 'supabase_realtime'
ORDER BY tablename;
