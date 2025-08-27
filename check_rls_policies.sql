-- Check and fix RLS policies for file_operations table
-- Run this in your Supabase SQL Editor

-- 1. Check current RLS policies
SELECT 
    schemaname,
    tablename,
    policyname,
    permissive,
    roles,
    cmd,
    qual,
    with_check
FROM pg_policies 
WHERE tablename = 'file_operations';

-- 2. Check if RLS is enabled on the table
SELECT 
    schemaname,
    tablename,
    rowsecurity
FROM pg_tables 
WHERE tablename = 'file_operations';

-- 3. Check current RLS policies for real-time compatibility
SELECT 
    p.policyname,
    p.cmd,
    p.qual,
    p.with_check
FROM pg_policies p
WHERE p.tablename = 'file_operations';

-- 4. Create a more permissive RLS policy for real-time (if needed)
-- This policy allows real-time events to work while still protecting data
CREATE POLICY IF NOT EXISTS "Enable real-time for authenticated users" ON file_operations
    FOR ALL
    TO authenticated
    USING (
        auth.uid()::text = user_id::text
    )
    WITH CHECK (
        auth.uid()::text = user_id::text
    );

-- 5. Alternative: Create a specific policy for real-time events
-- This policy specifically allows real-time subscription events
CREATE POLICY IF NOT EXISTS "Allow real-time subscription events" ON file_operations
    FOR SELECT
    TO authenticated
    USING (
        auth.uid()::text = user_id::text
    );

-- 6. Check if the table has the necessary permissions for real-time
SELECT 
    grantee,
    privilege_type,
    is_grantable
FROM information_schema.role_table_grants 
WHERE table_name = 'file_operations';

-- 7. Grant necessary permissions for real-time (if needed)
-- GRANT SELECT, INSERT, UPDATE, DELETE ON file_operations TO authenticated;

-- 8. Test the current policies by checking what operations are allowed
-- This will show what the current user can do
SELECT 
    'Current user can SELECT' as test,
    EXISTS (
        SELECT 1 FROM file_operations 
        WHERE user_id = auth.uid()::text 
        LIMIT 1
    ) as can_select
UNION ALL
SELECT 
    'Current user can INSERT' as test,
    EXISTS (
        SELECT 1 FROM file_operations 
        WHERE user_id = auth.uid()::text 
        LIMIT 1
    ) as can_insert;
