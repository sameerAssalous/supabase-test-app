-- Test RLS policies with specific user ID
-- Replace 'YOUR_USER_ID_HERE' with the actual user ID from the React app

-- 1. Test with a specific user ID (replace with actual user ID from app)
SELECT 
    'Testing with specific user ID' as test,
    'b2d41307-88e6-4b94-95a6-111a2b357ded' as test_user_id,
    COUNT(*) as operations_count
FROM file_operations 
WHERE user_id::text = 'b2d41307-88e6-4b94-95a6-111a2b357ded';

-- 2. Test if we can see operations for this user
SELECT 
    id,
    user_id,
    operation_type,
    status,
    created_at
FROM file_operations 
WHERE user_id::text = 'b2d41307-88e6-4b94-95a6-111a2b357ded'
ORDER BY created_at DESC
LIMIT 5;

-- 3. Test if we can insert for this user (simulate the RLS policy)
-- This will help us understand if the policy would work with the correct user ID
SELECT 
    'Policy simulation' as test,
    EXISTS (
        SELECT 1 FROM file_operations 
        WHERE user_id::text = 'b2d41307-88e6-4b94-95a6-111a2b357ded'
        LIMIT 1
    ) as can_access_operations;

-- 4. Check if the user exists in auth.users
SELECT 
    'User in auth.users' as test,
    id,
    email,
    created_at
FROM auth.users 
WHERE id::text = 'b2d41307-88e6-4b94-95a6-111a2b357ded';
