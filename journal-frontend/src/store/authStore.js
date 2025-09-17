import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import authService from '../services/authService';

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isLoading: false,
      error: null,

      // Initialize auth on app start
      initializeAuth: async () => {
        const token = authService.getToken();
        if (token) {
          try {
            // Verify token with backend
            const result = await authService.getCurrentUser();
            if (result.success) {
              set({ 
                user: result.data.user, 
                token, 
                isLoading: false 
              });
            } else {
              // Token is invalid, clear auth
              authService.clearAuth();
              set({ token: null, user: null, isLoading: false });
            }
          } catch (error) {
            // Token is invalid, clear auth
            authService.clearAuth();
            set({ token: null, user: null, isLoading: false });
          }
        } else {
          set({ isLoading: false });
        }
      },

      // Login action
      login: async (email, password) => {
        set({ isLoading: true, error: null });
        
        try {
          const result = await authService.login(email, password);
          
          if (result.success) {
            const { user, token } = result.data;
            
            // Set token in auth service and localStorage
            authService.setToken(token);
            localStorage.setItem('user', JSON.stringify(user));
            
            set({ 
              user, 
              token, 
              isLoading: false, 
              error: null 
            });
            
            return { success: true };
          } else {
            set({ 
              isLoading: false, 
              error: result.error,
              user: null,
              token: null
            });
            return { success: false, error: result.error };
          }
        } catch (error) {
          set({ 
            isLoading: false, 
            error: 'Login failed. Please try again.',
            user: null,
            token: null
          });
          return { success: false, error: 'Login failed. Please try again.' };
        }
      },

      // Register action
      register: async (userData) => {
        set({ isLoading: true, error: null });
        
        try {
          const result = await authService.register(userData);
          
          if (result.success) {
            const { user, token } = result.data;
            
            // Set token in auth service and localStorage
            authService.setToken(token);
            localStorage.setItem('user', JSON.stringify(user));
            
            set({ 
              user, 
              token, 
              isLoading: false, 
              error: null 
            });
            
            return { success: true };
          } else {
            set({ 
              isLoading: false, 
              error: result.error,
              user: null,
              token: null
            });
            return { success: false, error: result.error };
          }
        } catch (error) {
          set({ 
            isLoading: false, 
            error: 'Registration failed. Please try again.',
            user: null,
            token: null
          });
          return { success: false, error: 'Registration failed. Please try again.' };
        }
      },

      // Logout action
      logout: async () => {
        try {
          // Call logout API
          await authService.logout();
        } catch (error) {
          // Even if logout fails on server, we should clear local auth
          console.error('Logout error:', error);
        } finally {
          // Clear local storage and auth service
          authService.clearAuth();
          
          set({ 
            user: null, 
            token: null, 
            isLoading: false, 
            error: null 
          });
        }
      },

      // Update profile
      updateProfile: async (profileData) => {
        set({ isLoading: true, error: null });
        
        try {
          const result = await authService.updateProfile(profileData);
          
          if (result.success) {
            const updatedUser = result.data.user;
            
            // Update localStorage
            localStorage.setItem('user', JSON.stringify(updatedUser));
            
            set({ 
              user: updatedUser,
              isLoading: false 
            });
            
            return { success: true };
          } else {
            set({ 
              isLoading: false, 
              error: result.error 
            });
            return { success: false, error: result.error };
          }
        } catch (error) {
          set({ 
            isLoading: false, 
            error: 'Profile update failed. Please try again.' 
          });
          return { success: false, error: 'Profile update failed. Please try again.' };
        }
      },

      // Change password
      changePassword: async (currentPassword, newPassword) => {
        set({ isLoading: true, error: null });
        
        try {
          const result = await authService.changePassword(currentPassword, newPassword);
          
          if (result.success) {
            set({ isLoading: false });
            return { success: true };
          } else {
            set({ 
              isLoading: false, 
              error: result.error 
            });
            return { success: false, error: result.error };
          }
        } catch (error) {
          set({ 
            isLoading: false, 
            error: 'Password change failed. Please try again.' 
          });
          return { success: false, error: 'Password change failed. Please try again.' };
        }
      },

      // Forgot password
      forgotPassword: async (email) => {
        set({ isLoading: true, error: null });
        
        try {
          const result = await authService.forgotPassword(email);
          
          if (result.success) {
            set({ isLoading: false });
            return { success: true, message: result.data.message };
          } else {
            set({ 
              isLoading: false, 
              error: result.error 
            });
            return { success: false, error: result.error };
          }
        } catch (error) {
          set({ 
            isLoading: false, 
            error: 'Failed to send reset email. Please try again.' 
          });
          return { success: false, error: 'Failed to send reset email. Please try again.' };
        }
      },

      // Reset password
      resetPassword: async (email, token, password) => {
        set({ isLoading: true, error: null });
        
        try {
          const result = await authService.resetPassword(email, token, password);
          
          if (result.success) {
            set({ isLoading: false });
            return { success: true, message: result.data.message };
          } else {
            set({ 
              isLoading: false, 
              error: result.error 
            });
            return { success: false, error: result.error };
          }
        } catch (error) {
          set({ 
            isLoading: false, 
            error: 'Password reset failed. Please try again.' 
          });
          return { success: false, error: 'Password reset failed. Please try again.' };
        }
      },

      // Clear error
      clearError: () => set({ error: null }),

      // Check if user has specific role
      hasRole: (role) => {
        const { user } = get();
        return user?.role === role;
      },

      // Check if user is authenticated
      isAuthenticated: () => {
        const { user, token } = get();
        return !!(user && token);
      },

      // Get user role
      getUserRole: () => {
        const { user } = get();
        return user?.role || null;
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({ 
        user: state.user, 
        token: state.token 
      }),
    }
  )
);
