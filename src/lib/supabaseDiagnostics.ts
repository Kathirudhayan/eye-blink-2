import { supabase } from '@/integrations/supabase/client';

export async function runSupabaseDiagnostics() {
  console.log('🔍 Starting Supabase Diagnostics...');
  
  const results: any = {
    config: {
      url: import.meta.env.VITE_SUPABASE_URL,
      hasKey: !!import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
      projectId: import.meta.env.VITE_SUPABASE_PROJECT_ID,
    },
    tests: [],
  };

  // Test 1: Check if credentials exist
  if (!import.meta.env.VITE_SUPABASE_URL) {
    results.tests.push({
      name: 'Environment Variables',
      status: 'FAIL',
      message: 'Missing VITE_SUPABASE_URL',
    });
  } else if (!import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY) {
    results.tests.push({
      name: 'Environment Variables',
      status: 'FAIL',
      message: 'Missing VITE_SUPABASE_PUBLISHABLE_KEY',
    });
  } else {
    results.tests.push({
      name: 'Environment Variables',
      status: 'PASS',
      message: 'All credentials configured',
    });
  }

  // Test 2: Try to get session
  try {
    const { data, error } = await supabase.auth.getSession();
    if (error) {
      results.tests.push({
        name: 'Get Session',
        status: 'FAIL',
        message: error.message,
      });
    } else {
      results.tests.push({
        name: 'Get Session',
        status: 'PASS',
        message: data.session ? 'Session exists' : 'No session (expected if not logged in)',
      });
    }
  } catch (err: any) {
    results.tests.push({
      name: 'Get Session',
      status: 'ERROR',
      message: err?.message || 'Unknown error',
    });
  }

  // Test 3: Try to sign in with test credentials
  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: 'test@example.com',
      password: 'testpassword123',
    });
    
    // We expect this to fail with "Invalid login credentials"
    // but we're testing if Supabase is responding
    if (error?.message === 'Invalid login credentials') {
      results.tests.push({
        name: 'API Connectivity',
        status: 'PASS',
        message: 'Supabase API is responding correctly',
      });
    } else if (error) {
      results.tests.push({
        name: 'API Connectivity',
        status: 'FAIL',
        message: `Unexpected error: ${error.message}`,
      });
    } else {
      results.tests.push({
        name: 'API Connectivity',
        status: 'FAIL',
        message: 'Login succeeded unexpectedly',
      });
    }
  } catch (err: any) {
    results.tests.push({
      name: 'API Connectivity',
      status: 'ERROR',
      message: err?.message || 'Network error',
    });
  }

  // Log results
  console.log('📊 Supabase Diagnostics Results:');
  console.log(JSON.stringify(results, null, 2));
  
  return results;
}

export function logDiagnostics(results: any) {
  const allPass = results.tests.every((t: any) => t.status === 'PASS');
  
  if (allPass) {
    console.log('✅ All diagnostics passed!');
  } else {
    console.error('❌ Some diagnostics failed:');
    results.tests
      .filter((t: any) => t.status !== 'PASS')
      .forEach((t: any) => {
        console.error(`   - ${t.name}: ${t.message}`);
      });
  }
}
