import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Image,
  ActivityIndicator,
  RefreshControl
} from 'react-native';
import { useToken } from '../context/TokenContext';
import { useAuth } from '../context/AuthContext';
import AttentionTracker from '../services/AttentionTracker';

const DashboardScreen = ({ navigation }) => {
  const { user } = useAuth();
  const { 
    balance, 
    transactions, 
    loading, 
    TOKEN_VALUE, 
    getTokenValueUSD 
  } = useToken();
  
  const [refreshing, setRefreshing] = useState(false);
  const [attentionData, setAttentionData] = useState({});
  const [activeTracking, setActiveTracking] = useState(null);
  
  // Initialize attention tracker
  useEffect(() => {
    const initTracker = async () => {
      await AttentionTracker.initialize();
      const data = AttentionTracker.getAllAttentionData();
      setAttentionData(data);
      
      // Check if there's an active tracking session
      const currentSession = AttentionTracker.getCurrentSession();
      if (currentSession) {
        setActiveTracking(currentSession.platform);
      }
    };
    
    initTracker();
  }, []);
  
  // Handle refresh
  const onRefresh = async () => {
    setRefreshing(true);
    const data = AttentionTracker.getAllAttentionData();
    setAttentionData(data);
    setRefreshing(false);
  };
  
  // Toggle tracking for a platform
  const toggleTracking = async (platform) => {
    try {
      if (activeTracking === platform) {
        // Stop tracking
        const session = await AttentionTracker.stopTracking();
        setActiveTracking(null);
        
        // TODO: In a real app, this would call an API to record the attention
        console.log(`Stopped tracking ${platform}. Duration: ${session.duration} seconds`);
      } else {
        // Stop any active tracking first
        if (activeTracking) {
          await AttentionTracker.stopTracking();
        }
        
        // Start tracking the new platform
        AttentionTracker.startTracking(platform);
        setActiveTracking(platform);
        
        console.log(`Started tracking ${platform}`);
      }
    } catch (error) {
      console.error('Error toggling tracking:', error);
    }
  };
  
  // Calculate total attention time
  const getTotalAttentionTime = () => {
    return AttentionTracker.getTotalAttentionSeconds();
  };
  
  // Format seconds to readable time
  const formatTime = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    return `${hours}h ${minutes}m ${secs}s`;
  };
  
  // Render platform tracking buttons
  const renderPlatformButtons = () => {
    const platforms = ['Facebook', 'TikTok', 'Instagram', 'YouTube', 'Fanbase'];
    
    return platforms.map((platform) => {
      const isActive = activeTracking === platform;
      const platformData = attentionData[platform] || { totalSeconds: 0 };
      
      return (
        <TouchableOpacity
          key={platform}
          style={[styles.platformButton, isActive && styles.activePlatform]}
          onPress={() => toggleTracking(platform)}
        >
          <Text style={styles.platformName}>{platform}</Text>
          <Text style={styles.platformTime}>
            {formatTime(platformData.totalSeconds || 0)}
          </Text>
          <Text style={styles.trackingStatus}>
            {isActive ? 'Tracking...' : 'Start Tracking'}
          </Text>
        </TouchableOpacity>
      );
    });
  };
  
  // Render recent transactions
  const renderRecentTransactions = () => {
    if (!transactions || transactions.length === 0) {
      return (
        <View style={styles.emptyTransactions}>
          <Text style={styles.emptyText}>No transactions yet</Text>
        </View>
      );
    }
    
    return transactions.slice(0, 5).map((tx) => (
      <View key={tx.id} style={styles.transaction}>
        <View style={styles.txInfo}>
          <Text style={styles.txType}>{tx.type}</Text>
          <Text style={styles.txDate}>
            {new Date(tx.timestamp).toLocaleDateString()}
          </Text>
        </View>
        <Text style={[
          styles.txAmount,
          tx.amount > 0 ? styles.positive : styles.negative
        ]}>
          {tx.amount > 0 ? '+' : ''}{tx.amount.toFixed(2)} VVT
        </Text>
      </View>
    ));
  };
  
  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#3F51B5" />
        <Text style={styles.loadingText}>Loading your dashboard...</Text>
      </View>
    );
  }
  
  return (
    <ScrollView 
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <View style={styles.header}>
        <Text style={styles.greeting}>Hello, {user?.name || 'Viewer'}</Text>
        <Text style={styles.subtitle}>Your ViewerValue Dashboard</Text>
      </View>
      
      <View style={styles.balanceCard}>
        <View style={styles.balanceInfo}>
          <Text style={styles.balanceLabel}>Your VVT Balance</Text>
          <Text style={styles.balanceValue}>{balance.toFixed(2)} VVT</Text>
          <Text style={styles.balanceUSD}>
            ${getTokenValueUSD(balance).toFixed(2)} USD
          </Text>
        </View>
        <View style={styles.balanceActions}>
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => navigation.navigate('Withdraw')}
          >
            <Text style={styles.actionText}>Withdraw</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => navigation.navigate('Referrals')}
          >
            <Text style={styles.actionText}>Refer</Text>
          </TouchableOpacity>
        </View>
      </View>
      
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Attention Tracking</Text>
        <Text style={styles.sectionSubtitle}>
          Total time: {formatTime(getTotalAttentionTime())}
        </Text>
        <View style={styles.platformsContainer}>
          {renderPlatformButtons()}
        </View>
      </View>
      
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recent Transactions</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Transactions')}>
            <Text style={styles.viewAll}>View All</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.transactionsContainer}>
          {renderRecentTransactions()}
        </View>
      </View>
      
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Token Information</Text>
        <View style={styles.tokenInfo}>
          <View style={styles.tokenDetail}>
            <Text style={styles.tokenLabel}>Current Value</Text>
            <Text style={styles.tokenValue}>${TOKEN_VALUE.toFixed(2)} USD</Text>
          </View>
          <View style={styles.tokenDetail}>
            <Text style={styles.tokenLabel}>Earning Rate</Text>
            <Text style={styles.tokenValue}>1 VVT per minute</Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F7FA',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#333',
  },
  header: {
    padding: 20,
    backgroundColor: '#3F51B5',
  },
  greeting: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  subtitle: {
    fontSize: 16,
    color: '#E0E0E0',
    marginTop: 5,
  },
  balanceCard: {
    margin: 15,
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  balanceInfo: {
    alignItems: 'center',
    marginBottom: 15,
  },
  balanceLabel: {
    fontSize: 16,
    color: '#666',
  },
  balanceValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#333',
    marginVertical: 5,
  },
  balanceUSD: {
    fontSize: 18,
    color: '#666',
  },
  balanceActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  actionButton: {
    backgroundColor: '#3F51B5',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 5,
    minWidth: 100,
    alignItems: 'center',
  },
  actionText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  section: {
    margin: 15,
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    padding: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  sectionSubtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 5,
    marginBottom: 10,
  },
  viewAll: {
    color: '#3F51B5',
    fontWeight: '500',
  },
  platformsContainer: {
    marginTop: 10,
  },
  platformButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    backgroundColor: '#F5F7FA',
    borderRadius: 5,
    marginBottom: 10,
  },
  activePlatform: {
    backgroundColor: '#E8EAF6',
    borderColor: '#3F51B5',
    borderWidth: 1,
  },
  platformName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    flex: 1,
  },
  platformTime: {
    fontSize: 14,
    color: '#666',
    flex: 1,
    textAlign: 'center',
  },
  trackingStatus: {
    fontSize: 14,
    color: '#3F51B5',
    fontWeight: '500',
    flex: 1,
    textAlign: 'right',
  },
  transactionsContainer: {
    marginTop: 10,
  },
  transaction: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  txInfo: {
    flex: 1,
  },
  txType: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    textTransform: 'capitalize',
  },
  txDate: {
    fontSize: 14,
    color: '#666',
  },
  txAmount: {
    fontSize: 16,
    fontWeight: '500',
  },
  positive: {
    color: '#4CAF50',
  },
  negative: {
    color: '#F44336',
  },
  emptyTransactions: {
    padding: 20,
    alignItems: 'center',
  },
  emptyText: {
    color: '#666',
    fontSize: 16,
  },
  tokenInfo: {
    marginTop: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  tokenDetail: {
    flex: 1,
    padding: 10,
    backgroundColor: '#F5F7FA',
    borderRadius: 5,
    marginHorizontal: 5,
    alignItems: 'center',
  },
  tokenLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  tokenValue: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
  },
});

export default DashboardScreen;
