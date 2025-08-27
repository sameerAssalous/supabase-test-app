-- Fix RLS policies to properly restrict access
-- Run this in your Supabase SQL Editor

-- 1. Drop existing policies
DROP POLICY IF EXISTS "Users can insert their own file operations" ON file_operations;
DROP POLICY IF EXISTS "Users can select their own file operations" ON file_operations;
DROP POLICY IF EXISTS "Users can update their own file operations" ON file_operations;

-- 2. Create proper RLS policies that actually restrict access
CREATE POLICY "Users can select their own file operations" ON file_operations
    FOR SELECT
    TO public
    USING (
        user_id::text = auth.uid()::text
    );

CREATE POLICY "Users can insert their own file operations" ON file_operations
    FOR INSERT
    TO public
    WITH CHECK (
        user_id::text = auth.uid()::text
    );

CREATE POLICY "Users can update their own file operations" ON file_operations
    FOR UPDATE
    TO public
    USING (
        user_id::text = auth.uid()::text
    )
    WITH CHECK (
        user_id::text = auth.uid()::text
    );

-- 3. Verify the policies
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
WHERE tablename = 'file_operations'
ORDER BY policyname;

-- 4. Test the policies (this should return 0 when run in SQL editor without auth context)
SELECT 
    'Test without auth context' as test,
    COUNT(*) as total_operations,
    COUNT(*) FILTER (WHERE user_id::text = 'b2d41307-88e6-4b94-95a6-111a2b357ded') as user_operations
FROM file_operations;
