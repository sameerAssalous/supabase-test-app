# 🚀 Supabase Real-time Test App

A simple React application to test Supabase real-time functionality for file operations.

## Features

- ✅ Real-time subscription to `file_operations` table changes
- ✅ Live updates for INSERT, UPDATE, and DELETE events
- ✅ Manual test controls for inserting/updating operations
- ✅ Connection status monitoring
- ✅ Event logging
- ✅ Progress tracking visualization
- ✅ Hardcoded access token for testing

## Setup Instructions

### 1. Install Dependencies

```bash
cd supabase-test-app
npm install
```

### 2. Configure Supabase Credentials

Edit `src/App.js` and replace the placeholder values:

```javascript
const SUPABASE_URL = 'https://your-project.supabase.co';
const SUPABASE_ANON_KEY = 'your-anon-key-here';
const HARDCODED_ACCESS_TOKEN = 'your-access-token-here';
```

### 3. Get Your Supabase Credentials

1. Go to your Supabase project dashboard
2. Navigate to Settings → API
3. Copy the Project URL and anon key
4. For the access token, you can:
   - Use the token from your Laravel backend's `generateClientToken` method
   - Or create a test user in Supabase and get their token

### 4. Run the Application

```bash
npm start
```

The app will open at `http://localhost:3000`

## How to Test

### 1. Connection Test
- The app will automatically try to connect to Supabase
- Check the connection status indicator
- Verify authentication in the logs

### 2. Real-time Updates
- Click "Insert Test Operation" to create a new operation
- Watch for real-time updates in the operations list
- Check the event logs for subscription events

### 3. Manual Updates
- Click "Update First Operation" to modify an existing operation
- Observe the real-time update in the UI

### 4. Backend Integration
- Run your Laravel backend with the Supabase integration
- Process files through your FileService
- Watch for real-time updates from the backend jobs

## Expected Behavior

### Connection Status
- 🟢 **Connected**: Successfully authenticated and subscribed
- 🟡 **Connecting**: Attempting to establish connection
- 🔴 **Disconnected**: Connection failed or authentication error

### Real-time Events
- **INSERT**: New operations appear instantly
- **UPDATE**: Operation status/progress updates in real-time
- **DELETE**: Operations removed from the list

### Operation States
- 🔵 **IN_PROGRESS**: Blue border, processing
- 🟢 **COMPLETED**: Green border, finished
- 🔴 **FAILED**: Red border, error state

## Troubleshooting

### Connection Issues
1. Verify Supabase URL and anon key
2. Check if the access token is valid
3. Ensure RLS policies allow access to `file_operations` table

### No Real-time Updates
1. Check browser console for errors
2. Verify Supabase real-time is enabled
3. Ensure the user has proper permissions

### Authentication Errors
1. Verify the access token format
2. Check if the token is expired
3. Ensure the user exists in Supabase

## Database Schema

The app expects a `file_operations` table with this structure:

```sql
CREATE TABLE file_operations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  file_id INTEGER NOT NULL,
  operation_type TEXT NOT NULL CHECK (operation_type IN ('mcq', 'flashcards', 'summaries')),
  status TEXT NOT NULL CHECK (status IN ('PENDING', 'IN_PROGRESS', 'COMPLETED', 'FAILED')),
  progress INTEGER DEFAULT 0 CHECK (progress >= 0 AND progress <= 100),
  message TEXT,
  metadata JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

## Security Notes

⚠️ **Important**: This app uses hardcoded credentials for testing only. In production:

- Never hardcode access tokens
- Use environment variables
- Implement proper authentication flow
- Use short-lived tokens
- Implement token refresh logic

## Integration with Laravel Backend

This app is designed to work with your Laravel backend that:

1. Uses `UpdateFileOperationStatusJob` to update Supabase
2. Implements `SupabaseRealtimeService` for database operations
3. Generates access tokens via `generateClientToken` method

The real-time updates will show when your backend processes files and updates operation statuses.
