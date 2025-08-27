-- Check Supabase settings for local development
-- Run this in your Supabase SQL Editor

-- 1. Check if real-time is enabled globally
SELECT 
    'Real-time enabled' as setting,
    CASE 
        WHEN EXISTS (
            SELECT 1 FROM pg_publication 
            WHERE pubname = 'supabase_realtime'
        ) THEN 'YES'
        ELSE 'NO'
    END as value;

-- 2. Check publication settings
SELECT 
    pubname,
    puballtables,
    pubinsert,
    pubupdate,
    pubdelete,
    pubtruncate
FROM pg_publication 
WHERE pubname = 'supabase_realtime';

-- 3. Check if file_operations is in the publication
SELECT 
    'file_operations in real-time' as setting,
    CASE 
        WHEN EXISTS (
            SELECT 1 FROM pg_publication_tables 
            WHERE tablename = 'file_operations' 
            AND pubname = 'supabase_realtime'
        ) THEN 'YES'
        ELSE 'NO'
    END as value;

-- 4. Check RLS is enabled on the table
SELECT 
    'RLS enabled on file_operations' as setting,
    CASE 
        WHEN rowsecurity THEN 'YES'
        ELSE 'NO'
    END as value
FROM pg_tables 
WHERE tablename = 'file_operations';

-- 5. Check if there are any triggers that might interfere
SELECT 
    trigger_name,
    event_manipulation,
    action_statement
FROM information_schema.triggers 
WHERE event_object_table = 'file_operations';

-- 6. Check if the table has the necessary permissions
SELECT 
    grantee,
    privilege_type,
    is_grantable
FROM information_schema.role_table_grants 
WHERE table_name = 'file_operations'
AND grantee IN ('authenticated', 'anon');

-- 7. Test if we can access the table directly (should work)
SELECT 
    'Direct table access' as test,
    COUNT(*) as operation_count
FROM file_operations 
LIMIT 1;
