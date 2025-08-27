-- Fix RLS policies for real-time compatibility
-- Run this in your Supabase SQL Editor

-- 1. Drop existing policies
DROP POLICY IF EXISTS "Users can only access their own file operations" ON file_operations;
DROP POLICY IF EXISTS "Users can only insert their own file operations" ON file_operations;
DROP POLICY IF EXISTS "Users can only update their own file operations" ON file_operations;

-- 2. Create new policies with explicit type casting for real-time compatibility
CREATE POLICY "Users can only access their own file operations" ON file_operations
    FOR ALL
    TO public
    USING (
        user_id::text = auth.uid()::text
    )
    WITH CHECK (
        user_id::text = auth.uid()::text
    );

-- 3. Alternative: Create separate policies for better control
-- CREATE POLICY "Users can select their own file operations" ON file_operations
--     FOR SELECT
--     TO public
--     USING (
--         user_id::text = auth.uid()::text
--     );

-- CREATE POLICY "Users can insert their own file operations" ON file_operations
--     FOR INSERT
--     TO public
--     WITH CHECK (
--         user_id::text = auth.uid()::text
--     );

-- CREATE POLICY "Users can update their own file operations" ON file_operations
--     FOR UPDATE
--     TO public
--     USING (
--         user_id::text = auth.uid()::text
--     )
--     WITH CHECK (
--         user_id::text = auth.uid()::text
--     );

-- 4. Verify the new policies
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

-- 5. Test the policies work correctly
-- This should return true if the current user can access their own operations
SELECT 
    'Policy test' as test,
    EXISTS (
        SELECT 1 FROM file_operations 
        WHERE user_id::text = auth.uid()::text 
        LIMIT 1
    ) as can_access_own_operations;
