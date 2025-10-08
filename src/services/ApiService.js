/**
 * ViewerValue API Service
 * Handles all backend API communications
 */

import axios from 'axios';

// API Configuration
const API_BASE_URL = __DEV__ 
  ? 'http://localhost:3000/api'  // Development
  : 'https://api.viewervalue.net/api'; // Production

class ApiService {
  constructor() {
    this.baseURL = API_BASE_URL;
    this.token = null;
  }

  /**
   * Set authentication token
   */
  setToken(token) {
    this.token = token;
  }

  /**
   * Get headers with authentication
   */
  getHeaders() {
    const headers = {
      'Content-Type': 'application/json'
    };
    
    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }
    
    return headers;
  }

  /**
   * AUTHENTICATION
   */

  async signup(email, password, username) {
    try {
      const response = await axios.post(`${this.baseURL}/auth/signup`, {
        email,
        password,
        username
      });
      
      if (response.data.success) {
        this.setToken(response.data.token);
      }
      
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async login(email, password) {
    try {
      const response = await axios.post(`${this.baseURL}/auth/login`, {
        email,
        password
      });
      
      if (response.data.success) {
        this.setToken(response.data.token);
      }
      
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * ATTENTION TRACKING
   */

  async trackAttention(userId, platform, seconds) {
    try {
      const response = await axios.post(`${this.baseURL}/attention/track`, {
        userId,
        platform,
        seconds,
        timestamp: new Date().toISOString()
      }, {
        headers: this.getHeaders()
      });
      
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async getAttentionHistory(userId) {
    try {
      const response = await axios.get(`${this.baseURL}/attention/history/${userId}`, {
        headers: this.getHeaders()
      });
      
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * TOKEN MANAGEMENT
   */

  async getTokenBalance(userId) {
    try {
      const response = await axios.get(`${this.baseURL}/tokens/balance/${userId}`, {
        headers: this.getHeaders()
      });
      
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async updateWalletAddress(userId, walletAddress) {
    try {
      const response = await axios.post(`${this.baseURL}/tokens/wallet`, {
        userId,
        walletAddress
      }, {
        headers: this.getHeaders()
      });
      
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async requestWithdrawal(userId, amount) {
    try {
      const response = await axios.post(`${this.baseURL}/tokens/withdraw`, {
        userId,
        amount
      }, {
        headers: this.getHeaders()
      });
      
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * STATISTICS
   */

  async getPlatformStats() {
    try {
      const response = await axios.get(`${this.baseURL}/stats/platform`, {
        headers: this.getHeaders()
      });
      
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Error handling
   */
  handleError(error) {
    if (error.response) {
      // Server responded with error
      return new Error(error.response.data.error || 'Server error');
    } else if (error.request) {
      // No response received
      return new Error('Network error - please check your connection');
    } else {
      // Request setup error
      return new Error(error.message || 'Unknown error');
    }
  }
}

// Export as singleton
export default new ApiService();
