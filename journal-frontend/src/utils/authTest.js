// Authentication Test Utility
// This file can be used to test the authentication flow

import authService from '../services/authService';

export const testAuthentication = async () => {
  console.log('🧪 Testing Authentication Flow...');
  
  try {
    // Test 1: Register a new user
    console.log('1. Testing user registration...');
    const registerData = {
      name: 'Test User',
      email: 'test@example.com',
      password: 'password123',
      password_confirmation: 'password123',
      role: 'author',
      affiliation: 'Test University'
    };
    
    const registerResult = await authService.register(registerData);
    console.log('Registration result:', registerResult);
    
    if (registerResult.success) {
      console.log('✅ Registration successful');
      
      // Test 2: Login with the registered user
      console.log('2. Testing user login...');
      const loginResult = await authService.login('test@example.com', 'password123');
      console.log('Login result:', loginResult);
      
      if (loginResult.success) {
        console.log('✅ Login successful');
        
        // Test 3: Get current user
        console.log('3. Testing get current user...');
        const userResult = await authService.getCurrentUser();
        console.log('Current user result:', userResult);
        
        if (userResult.success) {
          console.log('✅ Get current user successful');
          
          // Test 4: Logout
          console.log('4. Testing logout...');
          const logoutResult = await authService.logout();
          console.log('Logout result:', logoutResult);
          
          if (logoutResult.success) {
            console.log('✅ Logout successful');
            console.log('🎉 All authentication tests passed!');
          } else {
            console.log('❌ Logout failed');
          }
        } else {
          console.log('❌ Get current user failed');
        }
      } else {
        console.log('❌ Login failed');
      }
    } else {
      console.log('❌ Registration failed');
    }
  } catch (error) {
    console.error('❌ Authentication test failed:', error);
  }
};

// Demo account test
export const testDemoAccounts = async () => {
  console.log('🧪 Testing Demo Accounts...');
  
  const demoAccounts = [
    { email: 'author1@example.com', password: 'password123', role: 'author' },
    { email: 'reviewer1@example.com', password: 'password123', role: 'reviewer' },
    { email: 'editor1@journal.uibadan.edu.ng', password: 'password123', role: 'editor' },
    { email: 'admin@journal.uibadan.edu.ng', password: 'password123', role: 'admin' }
  ];
  
  for (const account of demoAccounts) {
    try {
      console.log(`Testing ${account.role} account...`);
      const result = await authService.login(account.email, account.password);
      
      if (result.success) {
        console.log(`✅ ${account.role} login successful`);
        await authService.logout();
      } else {
        console.log(`❌ ${account.role} login failed:`, result.error);
      }
    } catch (error) {
      console.error(`❌ ${account.role} test failed:`, error);
    }
  }
};

// Usage:
// import { testAuthentication, testDemoAccounts } from './utils/authTest';
// testAuthentication(); // Test with new user
// testDemoAccounts(); // Test with demo accounts
