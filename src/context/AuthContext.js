import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import ApiService from '../services/ApiService';

// Create the authentication context
const AuthContext = createContext();

// Custom hook to use the auth context
export const useAuth = () => useContext(AuthContext);

// Provider component that wraps the app and provides auth context
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Check for stored user on mount
  useEffect(() => {
    const loadStoredUser = async () => {
      try {
        const storedUser = await AsyncStorage.getItem('user');
        const token = await AsyncStorage.getItem('token');
        
        if (storedUser && token) {
          setUser(JSON.parse(storedUser));
          ApiService.setToken(token);
        }
      } catch (e) {
        console.error('Failed to load stored user:', e);
      } finally {
        setLoading(false);
      }
    };

    loadStoredUser();
  }, []);

  // Login function
  const login = async (email, password) => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await ApiService.login(email, password);
      
      if (response.success) {
        // Store user data and token
        await AsyncStorage.setItem('user', JSON.stringify(response.user));
        await AsyncStorage.setItem('token', response.token);
        setUser(response.user);
        
        return response.user;
      } else {
        throw new Error(response.error || 'Login failed');
      }
    } catch (e) {
      setError(e.message || 'An error occurred during login');
      throw e;
    } finally {
      setLoading(false);
    }
  };

  // Signup function
  const signup = async (email, password, name) => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await ApiService.signup(email, password, name);
      
      if (response.success) {
        // Store user data and token
        await AsyncStorage.setItem('user', JSON.stringify(response.user));
        await AsyncStorage.setItem('token', response.token);
        setUser(response.user);
        
        return response.user;
      } else {
        throw new Error(response.error || 'Signup failed');
      }
    } catch (e) {
      setError(e.message || 'An error occurred during signup');
      throw e;
    } finally {
      setLoading(false);
    }
  };

  // Logout function
  const logout = async () => {
    try {
      setLoading(true);
      // Remove stored user data
      await AsyncStorage.removeItem('user');
      await AsyncStorage.removeItem('token');
      setUser(null);
      ApiService.setToken(null);
    } catch (e) {
      console.error('Error during logout:', e);
    } finally {
      setLoading(false);
    }
  };

  // Update user data
  const updateUser = async (updates) => {
    try {
      const updatedUser = { ...user, ...updates };
      await AsyncStorage.setItem('user', JSON.stringify(updatedUser));
      setUser(updatedUser);
      return { success: true };
    } catch (e) {
      console.error('Error updating user:', e);
      return { success: false, error: e.message };
    }
  };

  // Check if user is authenticated
  const isAuthenticated = () => {
    return !!user;
  };

  // Context value
  const value = {
    user,
    loading,
    error,
    login,
    signup,
    logout,
    updateUser,
    isAuthenticated,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
