import React, { useState, useEffect, useCallback } from 'react';
import { createClient } from '@supabase/supabase-js';

// ⚠️ REPLACE THESE WITH YOUR ACTUAL SUPABASE CREDENTIALS
const SUPABASE_URL = 'https://mvsflctmwypnjndrtyts.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im12c2ZsY3Rtd3lwbmpuZHJ0eXRzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTU0OTg1OTEsImV4cCI6MjA3MTA3NDU5MX0.ZPtoyJf-wKOUo5UyLtgr0LHMkYOTCNdERRS5YIplp7o';
// get access token from env

const HARDCODED_ACCESS_TOKEN = 'eyJhbGciOiJIUzI1NiIsImtpZCI6IlNHL3p0SDI0TmhYbHd1NGgiLCJ0eXAiOiJKV1QifQ.eyJpc3MiOiJodHRwczovL212c2ZsY3Rtd3lwbmpuZHJ0eXRzLnN1cGFiYXNlLmNvL2F1dGgvdjEiLCJzdWIiOiIzZTllYzUwZS00ZjM3LTQwMGQtOGJhMS1mODM3ZjFlOWU1M2IiLCJhdWQiOiJhdXRoZW50aWNhdGVkIiwiZXhwIjoxNzU2OTgxNTQyLCJpYXQiOjE3NTY5Nzc5NDIsImVtYWlsIjoidGVzdDE0QGdtYWlsLmNvbSIsInBob25lIjoiIiwiYXBwX21ldGFkYXRhIjp7InByb3ZpZGVyIjoiZW1haWwiLCJwcm92aWRlcnMiOlsiZW1haWwiXX0sInVzZXJfbWV0YWRhdGEiOnsiZW1haWxfdmVyaWZpZWQiOnRydWUsImxhcmF2ZWxfdXNlcl9pZCI6bnVsbCwibmFtZSI6InRlc3QxNEBnbWFpbC5jb20ifSwicm9sZSI6ImF1dGhlbnRpY2F0ZWQiLCJhYWwiOiJhYWwxIiwiYW1yIjpbeyJtZXRob2QiOiJwYXNzd29yZCIsInRpbWVzdGFtcCI6MTc1NjM1NDg3Nn1dLCJzZXNzaW9uX2lkIjoiYmNkZWQ4YzQtNDgwZS00YmZlLWJkMzItYzRjODNkYjM5ZjYyIiwiaXNfYW5vbnltb3VzIjpmYWxzZX0.V5abnhnhsvPfvQ0_lHg83ysUK_JG5GwiHZ80h1GYsdo';

// Initialize Supabase client
console.log('Initializing Supabase with URL:', SUPABASE_URL);
console.log('Anon key length:', SUPABASE_ANON_KEY.length);
console.log('Current origin:', window.location.origin);
console.log('Protocol:', window.location.protocol);

let supabase;
try {
  supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
    global: {
      headers: {
        Authorization: `Bearer ${HARDCODED_ACCESS_TOKEN}`
      }
    },
    realtime: {
      params: {
        eventsPerSecond: 10
      }
    }
  });
  console.log('Supabase client created successfully');
} catch (error) {
  console.error('Error creating Supabase client:', error);
  console.error('URL:', SUPABASE_URL);
  console.error('Anon key:', SUPABASE_ANON_KEY.substring(0, 20) + '...');
}

function App() {
  const [operations, setOperations] = useState([]);
  const [connectionStatus, setConnectionStatus] = useState('disconnected');
  const [logs, setLogs] = useState([]);
  const [user, setUser] = useState(null);

  // Add log entry
  const addLog = (message, type = 'info') => {
    const timestamp = new Date().toLocaleTimeString();
    setLogs(prev => [...prev, { message, type, timestamp }]);
  };

  // Load existing operations
  const loadOperations = useCallback(async () => {
    try {
      addLog('Loading existing operations...', 'info');
      
      if (!supabase) {
        addLog('Supabase client not available', 'error');
        return;
      }
      
      const { data, error } = await supabase
        .from('file_operations')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) {
        addLog(`Error loading operations: ${error.message}`, 'error');
        return;
      }

      setOperations(data || []);
      addLog(`Loaded ${data?.length || 0} operations`, 'success');
    } catch (error) {
      addLog(`Error loading operations: ${error.message}`, 'error');
    }
  }, []);

  // Single channel for file_operations real-time subscription
  const subscribeChannel = useCallback(() => {
    addLog('Setting up single file_operations channel...', 'info');
    
    if (!supabase) {
      addLog('Supabase client not available', 'error');
      return;
    }

    // Create a single channel with a unique name
    const channel = supabase.channel('file_operations_realtime');
    
    // Subscribe to all events on file_operations table
    channel
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'file_operations'
        },
        (payload) => {
          addLog(`🎉 INSERT detected: ${payload.new.operation_type}`, 'success');
          addLog(`New operation: ${JSON.stringify(payload.new)}`, 'info');
          setOperations(prev => [payload.new, ...prev]);
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'file_operations'
        },
        (payload) => {
          addLog(`🔄 UPDATE detected: ${payload.new.operation_type} - ${payload.new.status}`, 'success');
          setOperations(prev => 
            prev.map(op => 
              op.id === payload.new.id ? payload.new : op
            )
          );
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'DELETE',
          schema: 'public',
          table: 'file_operations'
        },
        (payload) => {
          addLog(`🗑️ DELETE detected: ${payload.old.operation_type}`, 'info');
          setOperations(prev => 
            prev.filter(op => op.id !== payload.old.id)
          );
        }
      )
      .subscribe((status) => {
        addLog(`Channel status: ${status}`, 'info');
        
        if (status === 'SUBSCRIBED') {
          addLog('✅ Successfully subscribed to file_operations real-time events!', 'success');
        } else if (status === 'CLOSED') {
          addLog('❌ Channel closed - attempting to reconnect...', 'warning');
          // Attempt to reconnect after a delay
          setTimeout(() => {
            addLog('🔄 Attempting to reconnect...', 'info');
            subscribeChannel();
          }, 2000);
        } else if (status === 'CHANNEL_ERROR') {
          addLog('❌ Channel error - attempting to reconnect...', 'error');
          // Attempt to reconnect after a delay
          setTimeout(() => {
            addLog('🔄 Attempting to reconnect...', 'info');
            subscribeChannel();
          }, 3000);
        } else {
          addLog(`⚠️ Channel status: ${status}`, 'warning');
        }
      });

    // Return cleanup function
    return () => {
      addLog('Cleaning up file_operations channel...', 'info');
      channel.unsubscribe();
    };
  }, []);

  // Initialize connection
  useEffect(() => {
    let channelCleanup = null;

    const initializeConnection = async () => {
      try {
        addLog('Initializing Supabase connection...', 'info');
        setConnectionStatus('connecting');

        if (!supabase) {
          addLog('Supabase client not initialized', 'error');
          setConnectionStatus('disconnected');
          return;
        }

        // Try to get user info with the token in headers
        addLog('Attempting authentication with token in headers...', 'info');
        
        const { data: { user: authUser }, error: userError } = await supabase.auth.getUser();
        
        if (userError) {
          addLog(`Authentication failed: ${userError.message}`, 'error');
          
          // Try a simple test query to see if the token works
          addLog('Testing token with a simple query...', 'info');
          const { error: testError } = await supabase
            .from('file_operations')
            .select('count')
            .limit(1);
          
          if (testError) {
            addLog(`Token test failed: ${testError.message}`, 'error');
            setConnectionStatus('disconnected');
            return;
          } else {
            addLog('Token test successful, proceeding without user info', 'success');
            // Continue without user info
            setConnectionStatus('connected');
            await loadOperations();
            channelCleanup = subscribeChannel();
            return;
          }
        }

        if (authUser) {
          setUser(authUser);
          addLog(`Authenticated as: ${authUser.email}`, 'success');
          setConnectionStatus('connected');
          
          // Load existing operations
          await loadOperations();
          
          // Subscribe to real-time updates
          channelCleanup = subscribeChannel();
        } else {
          addLog('No user found in session', 'error');
          setConnectionStatus('disconnected');
        }

      } catch (error) {
        addLog(`Connection error: ${error.message}`, 'error');
        setConnectionStatus('disconnected');
      }
    };

    initializeConnection();

    // Cleanup function for useEffect
    return () => {
      if (channelCleanup) {
        channelCleanup();
      }
    };
  }, [loadOperations, subscribeChannel]);
  // Test function to check if real-time works with a simple table
  const testRealtimeWithSimpleTable = async () => {
    addLog('Testing real-time with a simple test table...', 'info');
    
    if (!supabase) {
      addLog('Supabase client not available', 'error');
      return;
    }

    // Log environment info
    addLog(`Current origin: ${window.location.origin}`, 'info');
    addLog(`Protocol: ${window.location.protocol}`, 'info');
    addLog(`Hostname: ${window.location.hostname}`, 'info');

    try {
      // Try to create a simple test table if it doesn't exist
      const { error: createError } = await supabase
        .rpc('exec_sql', { sql: `
          CREATE TABLE IF NOT EXISTS test_realtime (
            id SERIAL PRIMARY KEY,
            message TEXT,
            created_at TIMESTAMP DEFAULT NOW()
          );
          ALTER PUBLICATION supabase_realtime ADD TABLE test_realtime;
        ` });

      if (createError) {
        addLog(`Could not create test table: ${createError.message}`, 'warning');
        addLog('Testing with existing file_operations table', 'info');
        return;
      }

      // Subscribe to the test table
      supabase
        .channel('test_realtime_table')
        .on(
          'postgres_changes',
          {
            event: 'INSERT',
            schema: 'public',
            table: 'test_realtime'
          },
          (payload) => {
            addLog(`Test table INSERT detected: ${payload.new.message}`, 'success');
          }
        )
        .subscribe((status) => {
          addLog(`Test table subscription status: ${status}`, 'info');
          
          if (status === 'SUBSCRIBED') {
            // Insert a test record
            supabase
              .from('test_realtime')
              .insert([{ message: 'Test real-time message' }])
              .then(({ data, error }) => {
                if (error) {
                  addLog(`Test insert failed: ${error.message}`, 'error');
                } else {
                  addLog('Test insert successful - watch for real-time event', 'success');
                }
              });
          } else if (status === 'CLOSED' || status === 'CHANNEL_ERROR') {
            addLog(`Local development issue detected: ${status}`, 'warning');
            addLog('This might be due to localhost/SSL restrictions', 'warning');
          }
        });

    } catch (error) {
      addLog(`Test real-time error: ${error.message}`, 'error');
    }
  };

  // Test function to manually insert an operation (for testing)
  const testInsertOperation = async () => {
    try {
      addLog('Testing manual operation insert...', 'info');
      
      if (!supabase) {
        addLog('Supabase client not available', 'error');
        return;
      }
      
      const testOperation = {
        user_id: user?.id || 'test-user-id',
        file_id: Math.floor(Math.random() * 1000),
        operation_type: ['mcq', 'flashcards', 'summaries'][Math.floor(Math.random() * 3)],
        status: 'IN_PROGRESS',
        progress: 0,
        message: 'Test operation created manually',
        metadata: {
          test: true,
          timestamp: new Date().toISOString()
        }
      };

      const { error } = await supabase
        .from('file_operations')
        .insert([testOperation])
        .select();

      if (error) {
        addLog(`Error inserting test operation: ${error.message}`, 'error');
        return;
      }

      addLog('Test operation inserted successfully', 'success');
    } catch (error) {
      addLog(`Error inserting test operation: ${error.message}`, 'error');
    }
  };

  // Test function to update an operation
  const testUpdateOperation = async () => {
    if (operations.length === 0) {
      addLog('No operations to update', 'warning');
      return;
    }

    try {
      if (!supabase) {
        addLog('Supabase client not available', 'error');
        return;
      }
      
      const operation = operations[0];
      addLog(`Testing update for operation: ${operation.id}`, 'info');
      
      const { error } = await supabase
        .from('file_operations')
        .update({
          status: 'COMPLETED',
          progress: 100,
          message: 'Test operation completed manually',
          updated_at: new Date().toISOString()
        })
        .eq('id', operation.id)
        .select();

      if (error) {
        addLog(`Error updating operation: ${error.message}`, 'error');
        return;
      }

      addLog('Operation updated successfully', 'success');
    } catch (error) {
      addLog(`Error updating operation: ${error.message}`, 'error');
    }
  };

  // Test function to manually trigger a subscription test
  const testSubscription = async () => {
    addLog('Testing INSERT subscription with manual insert...', 'info');
    
    if (!supabase) {
      addLog('Supabase client not available', 'error');
      return;
    }

    try {
      const testOperation = {
        user_id: user?.id || 'test-user-id',
        file_id: Math.floor(Math.random() * 1000),
        operation_type: 'insert_test',
        status: 'TESTING',
        progress: 50,
        message: 'Testing INSERT real-time subscription',
        metadata: {
          test: true,
          insert_test: true,
          timestamp: new Date().toISOString()
        }
      };

      const { data, error } = await supabase
        .from('file_operations')
        .insert([testOperation])
        .select();

      if (error) {
        addLog(`INSERT test failed: ${error.message}`, 'error');
        return;
      }

      addLog('✅ INSERT test operation inserted - watch for real-time event', 'success');
      addLog(`Inserted operation ID: ${data?.[0]?.id}`, 'info');
      addLog(`Operation type: ${data?.[0]?.operation_type}`, 'info');
    } catch (error) {
      addLog(`INSERT test error: ${error.message}`, 'error');
    }
  };

  // Test function to check RLS policies
  const testRLSPolicies = async () => {
    addLog('Testing RLS policies...', 'info');
    
    if (!supabase) {
      addLog('Supabase client not available', 'error');
      return;
    }

    try {
      // Log user ID for debugging
      addLog(`Current user ID: ${user?.id}`, 'info');
      addLog(`User ID type: ${typeof user?.id}`, 'info');

      // Test if we can read operations for the current user
      const { data: userOperations, error: userError } = await supabase
        .from('file_operations')
        .select('*')
        .eq('user_id', user?.id || 'test-user-id')
        .limit(5);

      if (userError) {
        addLog(`RLS test - user operations error: ${userError.message}`, 'error');
      } else {
        addLog(`RLS test - found ${userOperations?.length || 0} user operations`, 'success');
        if (userOperations && userOperations.length > 0) {
          addLog(`Sample user_id from DB: ${userOperations[0].user_id}`, 'info');
          addLog(`Sample user_id type: ${typeof userOperations[0].user_id}`, 'info');
        }
      }

      // Test if we can read all operations (should be blocked by RLS)
      const { data: allOperations, error: allError } = await supabase
        .from('file_operations')
        .select('*')
        .limit(5);

      if (allError) {
        addLog(`RLS test - all operations blocked: ${allError.message}`, 'success');
      } else {
        addLog(`RLS test - all operations accessible: ${allOperations?.length || 0} found`, 'warning');
      }

      // Test if we can insert an operation
      const testOperation = {
        user_id: user?.id || 'test-user-id',
        file_id: Math.floor(Math.random() * 1000),
        operation_type: 'rls_test',
        status: 'TESTING',
        progress: 0,
        message: 'Testing RLS policies',
        metadata: { test: true }
      };

      const { data: insertData, error: insertError } = await supabase
        .from('file_operations')
        .insert([testOperation])
        .select();

      if (insertError) {
        addLog(`RLS test - insert blocked: ${insertError.message}`, 'error');
      } else {
        addLog(`RLS test - insert successful: ${insertData?.[0]?.id}`, 'success');
      }

    } catch (error) {
      addLog(`RLS test error: ${error.message}`, 'error');
    }
  };

  // If supabase client failed to initialize, show error
  if (!supabase) {
    return (
      <div className="container">
        <div className="header">
          <h1>🚀 Supabase Real-time Test App</h1>
          <p>Testing file operations real-time updates</p>
        </div>
        <div className="status-card error">
          <h3>❌ Supabase Client Initialization Failed</h3>
          <p>Please check your browser console for detailed error information.</p>
          <p>Common issues:</p>
          <ul>
            <li>Invalid Supabase URL format</li>
            <li>Invalid anon key</li>
            <li>Network connectivity issues</li>
          </ul>
          <p><strong>URL:</strong> {SUPABASE_URL}</p>
          <p><strong>Anon Key:</strong> {SUPABASE_ANON_KEY.substring(0, 20)}...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="header">
        <h1>🚀 Supabase Real-time Test App</h1>
        <p>Testing file operations real-time updates</p>
      </div>

      {/* Connection Status */}
      <div className={`status-card ${connectionStatus === 'connected' ? '' : 'error'}`}>
        <h3>
          <span className={`connection-status ${connectionStatus}`}></span>
          Connection Status: {connectionStatus.toUpperCase()}
        </h3>
        {user && (
          <p>Connected as: {user.email}</p>
        )}
      </div>

      {/* Test Controls */}
      <div className="status-card info">
        <h3>Test Controls</h3>
        <button 
          onClick={testInsertOperation}
          style={{ marginRight: '10px', padding: '8px 16px', backgroundColor: '#3ecf8e', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
        >
          Insert Test Operation
        </button>
        <button 
          onClick={testUpdateOperation}
          style={{ marginRight: '10px', padding: '8px 16px', backgroundColor: '#4dabf7', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
        >
          Update First Operation
        </button>
        <button 
          onClick={testSubscription}
          style={{ marginRight: '10px', padding: '8px 16px', backgroundColor: '#ff6b6b', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
        >
          Test Subscription
        </button>
        <button 
          onClick={testRealtimeWithSimpleTable}
          style={{ marginRight: '10px', padding: '8px 16px', backgroundColor: '#9c27b0', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
        >
          Test Simple Table
        </button>
        <button 
          onClick={testRLSPolicies}
          style={{ padding: '8px 16px', backgroundColor: '#ff9800', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
        >
          Test RLS
        </button>
      </div>

      {/* Operations List */}
      <div className="status-card">
        <h3>File Operations ({operations.length})</h3>
        {operations.length === 0 ? (
          <p>No operations found. Try inserting a test operation or wait for real-time updates.</p>
        ) : (
          operations.map((operation) => (
            <div key={operation.id} className={`operation-item ${operation.status}`}>
              <div className="operation-header">
                <span className="operation-type">{operation.operation_type}</span>
                <span className={`operation-status ${operation.status}`}>
                  {operation.status}
                </span>
              </div>
              <div className="operation-details">
                <p><strong>File ID:</strong> {operation.file_id}</p>
                <p><strong>Progress:</strong> {operation.progress}%</p>
                <p><strong>Created:</strong> {new Date(operation.created_at).toLocaleString()}</p>
                {operation.updated_at && (
                  <p><strong>Updated:</strong> {new Date(operation.updated_at).toLocaleString()}</p>
                )}
              </div>
              {operation.message && (
                <div className="operation-message">
                  <strong>Message:</strong> {operation.message}
                </div>
              )}
              <div className="progress-bar">
                <div 
                  className="progress-fill" 
                  style={{ width: `${operation.progress}%` }}
                ></div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Logs */}
      <div className="log-container">
        <h3>Event Logs</h3>
        {logs.length === 0 ? (
          <p>No logs yet...</p>
        ) : (
          logs.map((log, index) => (
            <div key={index} className={`log-entry ${log.type}`}>
              [{log.timestamp}] {log.message}
            </div>
          ))
        )}
      </div>

      {/* Configuration Info */}
      <div className="status-card warning">
        <h3>⚠️ Configuration Required</h3>
        <p>Before running this app, update the following in <code>src/App.js</code>:</p>
        <ul>
          <li><code>SUPABASE_URL</code> - Your Supabase project URL</li>
          <li><code>SUPABASE_ANON_KEY</code> - Your Supabase anon key</li>
          <li><code>HARDCODED_ACCESS_TOKEN</code> - A valid access token for testing</li>
        </ul>
        <p><strong>Note:</strong> This is for testing purposes only. Never hardcode tokens in production!</p>
      </div>
    </div>
  );
}

export default App;
