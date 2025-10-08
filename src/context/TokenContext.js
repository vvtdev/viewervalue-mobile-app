import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import ApiService from '../services/ApiService';
import { useAuth } from './AuthContext';

// Create the token context
const TokenContext = createContext();

// Custom hook to use the token context
export const useToken = () => useContext(TokenContext);

// Provider component that wraps the app and provides token context
export const TokenProvider = ({ children }) => {
  const { user } = useAuth();
  const [balance, setBalance] = useState(0);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [syncing, setSyncing] = useState(false);

  // Constants
  const TOKEN_VALUE = 0.10; // $0.10 per token
  const COMMISSION_RATE = 0.15; // 15% commission to founder
  const VVT_PER_MINUTE = 1; // 1 VVT token per minute

  // Load balance from server when user logs in
  useEffect(() => {
    if (user?.id) {
      fetchBalanceFromServer();
    } else {
      setLoading(false);
    }
  }, [user]);

  // Fetch balance from server
  const fetchBalanceFromServer = async () => {
    try {
      setLoading(true);
      const response = await ApiService.getTokenBalance(user.id);
      
      if (response.success) {
        setBalance(response.balance);
        // Also cache locally
        await AsyncStorage.setItem('vvt_balance', response.balance.toString());
      }
    } catch (e) {
      console.error('Failed to fetch balance from server:', e);
      // Fall back to local storage
      const storedBalance = await AsyncStorage.getItem('vvt_balance');
      if (storedBalance) {
        setBalance(parseFloat(storedBalance));
      }
    } finally {
      setLoading(false);
    }
  };

  // Add tokens based on attention time
  const addTokensForAttention = async (seconds, platform) => {
    if (!user?.id) {
      throw new Error('User not logged in');
    }
    
    try {
      setSyncing(true);
      
      // Send attention data to server
      const response = await ApiService.trackAttention(user.id, platform, seconds);
      
      if (response.success) {
        // Update local balance with server response
        setBalance(response.newBalance);
        await AsyncStorage.setItem('vvt_balance', response.newBalance.toString());
        
        // Create transaction record
        const transaction = {
          id: Date.now().toString(),
          type: 'earn',
          amount: response.vvtEarned,
          platform,
          timestamp: new Date().toISOString(),
          seconds: seconds
        };
        
        setTransactions(prevTransactions => [transaction, ...prevTransactions]);
        
        return {
          vvtEarned: response.vvtEarned,
          newBalance: response.newBalance,
          transaction
        };
      }
    } catch (e) {
      setError(e.message || 'An error occurred while adding tokens');
      
      // Fallback: Store locally and sync later
      const tokensEarned = (seconds / 60) * VVT_PER_MINUTE;
      setBalance(prevBalance => prevBalance + tokensEarned);
      
      console.error('Failed to sync with server, stored locally:', e);
      throw e;
    } finally {
      setSyncing(false);
    }
  };

  // Withdraw tokens
  const withdrawTokens = async (amount, destination) => {
    if (!user?.id) {
      throw new Error('User not logged in');
    }
    
    try {
      setLoading(true);
      
      if (amount <= 0) {
        throw new Error('Withdrawal amount must be greater than zero');
      }
      
      if (amount > balance) {
        throw new Error('Insufficient balance for withdrawal');
      }
      
      // Request withdrawal from server
      const response = await ApiService.requestWithdrawal(user.id, amount);
      
      if (response.success) {
        // Update local balance
        setBalance(response.newBalance);
        await AsyncStorage.setItem('vvt_balance', response.newBalance.toString());
        
        // Create transaction record
        const transaction = {
          id: Date.now().toString(),
          type: 'withdraw',
          amount: -amount,
          destination,
          timestamp: new Date().toISOString(),
          valueUSD: amount * TOKEN_VALUE,
          note: response.note
        };
        
        setTransactions(prevTransactions => [transaction, ...prevTransactions]);
        
        return transaction;
      }
    } catch (e) {
      setError(e.message || 'An error occurred during withdrawal');
      throw e;
    } finally {
      setLoading(false);
    }
  };

  // Get token value in USD
  const getTokenValueUSD = (tokenAmount) => {
    return tokenAmount * TOKEN_VALUE;
  };

  // Get transaction history
  const getTransactionHistory = () => {
    return transactions;
  };

  // Refresh balance from server
  const refreshBalance = async () => {
    if (user?.id) {
      await fetchBalanceFromServer();
    }
  };

  // Context value
  const value = {
    balance,
    transactions,
    loading,
    error,
    syncing,
    TOKEN_VALUE,
    COMMISSION_RATE,
    VVT_PER_MINUTE,
    addTokensForAttention,
    withdrawTokens,
    getTokenValueUSD,
    getTransactionHistory,
    refreshBalance
  };

  return <TokenContext.Provider value={value}>{children}</TokenContext.Provider>;
};
