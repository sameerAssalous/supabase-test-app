-- Check real-time status for file_operations table
-- Run this in your Supabase SQL Editor

-- 1. Check if file_operations is in the real-time publication
SELECT 
    schemaname,
    tablename,
    pubname
FROM pg_publication_tables 
WHERE tablename = 'file_operations';

-- 2. Check all tables in the real-time publication
SELECT 
    schemaname,
    tablename,
    pubname
FROM pg_publication_tables 
WHERE pubname = 'supabase_realtime'
ORDER BY tablename;

-- 3. Check if the publication exists and its settings
SELECT 
    pubname,
    puballtables,
    pubinsert,
    pubupdate,
    pubdelete,
    pubtruncate
FROM pg_publication 
WHERE pubname = 'supabase_realtime';

-- 4. Check if the table has the necessary triggers for real-time
SELECT 
    trigger_name,
    event_manipulation,
    event_object_table,
    action_statement
FROM information_schema.triggers 
WHERE event_object_table = 'file_operations';

-- 5. Check if the table has the necessary columns for real-time
SELECT 
    column_name,
    data_type,
    is_nullable
FROM information_schema.columns 
WHERE table_name = 'file_operations'
ORDER BY ordinal_position;

-- 6. Test if we can insert a test record (for debugging)
-- INSERT INTO file_operations (user_id, file_id, operation_type, status, progress, message, metadata)
-- VALUES ('test-user-id', 999, 'test', 'TESTING', 0, 'Real-time test', '{"test": true}');
