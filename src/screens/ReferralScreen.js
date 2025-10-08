import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Share,
  Alert,
  Clipboard,
  ActivityIndicator
} from 'react-native';
import { useAuth } from '../context/AuthContext';

const ReferralScreen = ({ navigation }) => {
  const { user } = useAuth();
  const [referralCode, setReferralCode] = useState('');
  const [referrals, setReferrals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [earnings, setEarnings] = useState(0);
  
  // Generate or load referral code
  useEffect(() => {
    const generateReferralCode = async () => {
      try {
        setLoading(true);
        
        // In a real app, this would come from the backend
        // For now, generate a code based on user ID
        if (user) {
          const code = `VV${user.id.substring(0, 6).toUpperCase()}`;
          setReferralCode(code);
          
          // Mock referral data
          const mockReferrals = [
            {
              id: '1',
              name: 'John Doe',
              date: '2025-05-01T10:30:00Z',
              status: 'active',
              earnings: 25.5
            },
            {
              id: '2',
              name: 'Jane Smith',
              date: '2025-05-10T14:15:00Z',
              status: 'active',
              earnings: 12.75
            }
          ];
          
          setReferrals(mockReferrals);
          
          // Calculate total earnings
          const total = mockReferrals.reduce((sum, ref) => sum + ref.earnings, 0);
          setEarnings(total);
        }
      } catch (error) {
        console.error('Error generating referral code:', error);
      } finally {
        setLoading(false);
      }
    };
    
    generateReferralCode();
  }, [user]);
  
  // Share referral code
  const shareReferralCode = async () => {
    try {
      const result = await Share.share({
        message: `Join ViewerValue and earn tokens for your social media attention! Use my referral code: ${referralCode}\nDownload the app: https://viewervalue.net/app`
      });
    } catch (error) {
      Alert.alert('Error', 'Failed to share referral code');
    }
  };
  
  // Copy referral code to clipboard
  const copyToClipboard = () => {
    Clipboard.setString(referralCode);
    Alert.alert('Copied', 'Referral code copied to clipboard');
  };
  
  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#3F51B5" />
        <Text style={styles.loadingText}>Loading your referral information...</Text>
      </View>
    );
  }
  
  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Refer Friends & Earn</Text>
        <Text style={styles.subtitle}>
          Earn 10% of the tokens your referrals generate
        </Text>
      </View>
      
      <View style={styles.referralCard}>
        <Text style={styles.cardTitle}>Your Referral Code</Text>
        <View style={styles.codeContainer}>
          <Text style={styles.referralCode}>{referralCode}</Text>
          <TouchableOpacity 
            style={styles.copyButton}
            onPress={copyToClipboard}
          >
            <Text style={styles.copyText}>Copy</Text>
          </TouchableOpacity>
        </View>
        <TouchableOpacity 
          style={styles.shareButton}
          onPress={shareReferralCode}
        >
          <Text style={styles.shareText}>Share Your Code</Text>
        </TouchableOpacity>
      </View>
      
      <View style={styles.statsCard}>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{referrals.length}</Text>
          <Text style={styles.statLabel}>Total Referrals</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{earnings.toFixed(2)}</Text>
          <Text style={styles.statLabel}>VVT Earned</Text>
        </View>
      </View>
      
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>How It Works</Text>
        <View style={styles.stepContainer}>
          <View style={styles.stepNumber}>
            <Text style={styles.stepNumberText}>1</Text>
          </View>
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Share Your Code</Text>
            <Text style={styles.stepDescription}>
              Share your unique referral code with friends and family
            </Text>
          </View>
        </View>
        <View style={styles.stepContainer}>
          <View style={styles.stepNumber}>
            <Text style={styles.stepNumberText}>2</Text>
          </View>
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>They Join ViewerValue</Text>
            <Text style={styles.stepDescription}>
              Your friends download the app and enter your referral code
            </Text>
          </View>
        </View>
        <View style={styles.stepContainer}>
          <View style={styles.stepNumber}>
            <Text style={styles.stepNumberText}>3</Text>
          </View>
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Earn Together</Text>
            <Text style={styles.stepDescription}>
              You earn 10% of the tokens they generate through attention tracking
            </Text>
          </View>
        </View>
      </View>
      
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Your Referrals</Text>
        </View>
        {referrals.length > 0 ? (
          referrals.map((referral) => (
            <View key={referral.id} style={styles.referralItem}>
              <View style={styles.referralInfo}>
                <Text style={styles.referralName}>{referral.name}</Text>
                <Text style={styles.referralDate}>
                  Joined {new Date(referral.date).toLocaleDateString()}
                </Text>
              </View>
              <View style={styles.referralStats}>
                <Text style={styles.referralStatus}>{referral.status}</Text>
                <Text style={styles.referralEarnings}>
                  +{referral.earnings.toFixed(2)} VVT
                </Text>
              </View>
            </View>
          ))
        ) : (
          <View style={styles.emptyReferrals}>
            <Text style={styles.emptyText}>
              You haven't referred anyone yet. Share your code to start earning!
            </Text>
          </View>
        )}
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
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  subtitle: {
    fontSize: 16,
    color: '#E0E0E0',
    marginTop: 5,
    textAlign: 'center',
  },
  referralCard: {
    margin: 15,
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    alignItems: 'center',
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  codeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F7FA',
    borderRadius: 5,
    padding: 10,
    width: '100%',
    marginBottom: 15,
  },
  referralCode: {
    flex: 1,
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
  },
  copyButton: {
    backgroundColor: '#3F51B5',
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 5,
  },
  copyText: {
    color: '#FFFFFF',
    fontWeight: '500',
  },
  shareButton: {
    backgroundColor: '#3F51B5',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 5,
    width: '100%',
    alignItems: 'center',
  },
  shareText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  statsCard: {
    margin: 15,
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    flexDirection: 'row',
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statDivider: {
    width: 1,
    backgroundColor: '#E0E0E0',
    marginHorizontal: 15,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#3F51B5',
  },
  statLabel: {
    fontSize: 14,
    color: '#666',
    marginTop: 5,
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
    marginBottom: 10,
  },
  stepContainer: {
    flexDirection: 'row',
    marginBottom: 15,
    alignItems: 'flex-start',
  },
  stepNumber: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#3F51B5',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
    marginTop: 2,
  },
  stepNumberText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  stepContent: {
    flex: 1,
  },
  stepTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    marginBottom: 5,
  },
  stepDescription: {
    fontSize: 14,
    color: '#666',
  },
  referralItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  referralInfo: {
    flex: 1,
  },
  referralName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
  },
  referralDate: {
    fontSize: 14,
    color: '#666',
  },
  referralStats: {
    alignItems: 'flex-end',
  },
  referralStatus: {
    fontSize: 14,
    color: '#4CAF50',
    textTransform: 'capitalize',
  },
  referralEarnings: {
    fontSize: 16,
    fontWeight: '500',
    color: '#3F51B5',
  },
  emptyReferrals: {
    padding: 20,
    alignItems: 'center',
  },
  emptyText: {
    color: '#666',
    fontSize: 16,
    textAlign: 'center',
  },
});

export default ReferralScreen;
