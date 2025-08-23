#!/usr/bin/env node

/**
 * Authentication Flow Testing Script
 * Tests both development and production authentication scenarios
 */

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase environment variables');
  console.error('Please check NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function testAuthConfiguration() {
  console.log('🧪 Testing Supabase Authentication Configuration\n');

  // Test 1: Supabase Connection
  console.log('1️⃣ Testing Supabase connection...');
  try {
    const { data, error } = await supabase.auth.getSession();
    if (error) throw error;
    console.log('✅ Supabase connection successful');
  } catch (error) {
    console.log('❌ Supabase connection failed:', error.message);
    return;
  }

  // Test 2: Environment Detection
  console.log('\n2️⃣ Checking environment configuration...');
  const isDev = process.env.NODE_ENV !== 'production';
  const baseUrl = isDev ? 
    process.env.NEXT_PUBLIC_URL || 'http://localhost:3000' :
    process.env.NEXT_PUBLIC_PRODUCTION_URL || 'https://promptstudio.khal1dx.com';
  
  console.log(`Environment: ${isDev ? 'Development' : 'Production'}`);
  console.log(`Base URL: ${baseUrl}`);
  console.log(`Callback URL: ${baseUrl}/auth/callback`);

  // Test 3: OAuth Configuration (simulated)
  console.log('\n3️⃣ Testing OAuth redirect URLs...');
  const redirectUrls = [
    'http://localhost:3000/auth/callback',
    'https://promptstudio.khal1dx.com/auth/callback'
  ];

  redirectUrls.forEach((url, index) => {
    console.log(`${index + 1}. ${url}`);
    try {
      new URL(url);
      console.log('   ✅ Valid URL format');
    } catch {
      console.log('   ❌ Invalid URL format');
    }
  });

  // Test 4: Path Validation
  console.log('\n4️⃣ Testing redirect path validation...');
  const testPaths = [
    '/studio',
    '/dashboard', 
    '/profile',
    '/settings',
    '/auth/login', // Should be invalid
    '//evil.com', // Should be invalid
    '/studio/conversation/123'
  ];

  const isValidRedirectPath = (path) => {
    if (!path.startsWith('/') || path.startsWith('//')) return false;
    if (path.startsWith('/auth/')) return false;
    const allowedPaths = ['/dashboard', '/studio', '/pricing', '/profile', '/settings'];
    return allowedPaths.some(allowedPath => 
      path === allowedPath || path.startsWith(allowedPath + '/')
    );
  };

  testPaths.forEach(path => {
    const isValid = isValidRedirectPath(path);
    console.log(`${isValid ? '✅' : '❌'} ${path}`);
  });

  console.log('\n🎉 Authentication configuration test complete!');
  console.log('\n📋 Next Steps:');
  console.log('1. Ensure Google Cloud Console has all redirect URLs configured');
  console.log('2. Verify Supabase provider settings include correct Client ID/Secret');
  console.log('3. Test actual OAuth flow in browser');
  console.log('4. Check redirect behavior from protected routes');
}

async function testRedirectFlow() {
  console.log('\n🔄 Testing Redirect Flow Logic...');
  
  const testScenarios = [
    { from: '/dashboard', expected: '/dashboard', description: 'Direct dashboard access' },
    { from: '/studio/conversation/abc', expected: '/studio/conversation/abc', description: 'Deep link to conversation' },
    { from: '/auth/login', expected: '/studio', description: 'Direct login (should fallback)' },
    { from: '/', expected: '/studio', description: 'Root access (should fallback)' }
  ];

  testScenarios.forEach(({ from, expected, description }) => {
    console.log(`\n📍 Scenario: ${description}`);
    console.log(`   From: ${from}`);
    console.log(`   Expected redirect: ${expected}`);
    
    // Simulate the redirect logic
    const mockIsValidRedirectPath = (path) => {
      if (!path.startsWith('/') || path.startsWith('//')) return false;
      if (path.startsWith('/auth/')) return false;
      const allowedPaths = ['/dashboard', '/studio', '/pricing', '/profile', '/settings'];
      return allowedPaths.some(allowedPath => 
        path === allowedPath || path.startsWith(allowedPath + '/')
      );
    };

    let actualRedirect = '/studio'; // Default
    if (mockIsValidRedirectPath(from)) {
      actualRedirect = from;
    }

    const success = actualRedirect === expected;
    console.log(`   Actual redirect: ${actualRedirect} ${success ? '✅' : '❌'}`);
  });
}

// Run tests
async function runTests() {
  try {
    await testAuthConfiguration();
    await testRedirectFlow();
  } catch (error) {
    console.error('\n❌ Test failed:', error.message);
    process.exit(1);
  }
}

if (require.main === module) {
  runTests();
}

module.exports = { testAuthConfiguration, testRedirectFlow };