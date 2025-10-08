import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform
} from 'react-native';
import { useToken } from '../context/TokenContext';
import PaymentService from '../services/PaymentService';

const WithdrawalScreen = ({ navigation }) => {
  const { balance, withdrawTokens, TOKEN_VALUE } = useToken();
  
  const [amount, setAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('PayPal');
  const [destination, setDestination] = useState('');
  const [loading, setLoading] = useState(false);
  
  // Calculate USD value
  const usdValue = parseFloat(amount || 0) * TOKEN_VALUE;
  
  // Payment method options
  const paymentMethods = ['PayPal', 'Coinbase'];
  
  // Handle withdrawal
  const handleWithdrawal = async () => {
    try {
      // Validate inputs
      if (!amount || parseFloat(amount) <= 0) {
        Alert.alert('Invalid Amount', 'Please enter a valid amount to withdraw');
        return;
      }
      
      const tokenAmount = parseFloat(amount);
      
      if (tokenAmount > balance) {
        Alert.alert('Insufficient Balance', 'You do not have enough tokens for this withdrawal');
        return;
      }
      
      const minWithdrawal = PaymentService.getPaymentConfig().minimumWithdrawal;
      if (tokenAmount < minWithdrawal) {
        Alert.alert('Minimum Withdrawal', `The minimum withdrawal amount is ${minWithdrawal} VVT`);
        return;
      }
      
      if (!destination) {
        Alert.alert('Missing Information', `Please enter your ${paymentMethod} ${paymentMethod === 'PayPal' ? 'email' : 'address'}`);
        return;
      }
      
      // Confirm withdrawal
      Alert.alert(
        'Confirm Withdrawal',
        `Are you sure you want to withdraw ${tokenAmount} VVT ($${usdValue.toFixed(2)}) to your ${paymentMethod} account?`,
        [
          {
            text: 'Cancel',
            style: 'cancel'
          },
          {
            text: 'Confirm',
            onPress: async () => {
              setLoading(true);
              
              try {
                // Process withdrawal
                await PaymentService.initialize();
                const transaction = await PaymentService.processWithdrawal(
                  tokenAmount,
                  paymentMethod,
                  destination
                );
                
                // Update token balance
                await withdrawTokens(tokenAmount, destination);
                
                // Show success message
                Alert.alert(
                  'Withdrawal Initiated',
                  `Your withdrawal of ${tokenAmount} VVT ($${usdValue.toFixed(2)}) has been initiated. It may take 1-3 business days to process.`,
                  [
                    {
                      text: 'OK',
                      onPress: () => navigation.navigate('Dashboard')
                    }
                  ]
                );
              } catch (error) {
                Alert.alert('Withdrawal Failed', error.message || 'An error occurred during withdrawal');
              } finally {
                setLoading(false);
              }
            }
          }
        ]
      );
    } catch (error) {
      Alert.alert('Error', error.message || 'An error occurred');
    }
  };
  
  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={100}
    >
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View style={styles.balanceContainer}>
          <Text style={styles.balanceLabel}>Available Balance</Text>
          <Text style={styles.balanceValue}>{balance.toFixed(2)} VVT</Text>
          <Text style={styles.balanceUSD}>${(balance * TOKEN_VALUE).toFixed(2)} USD</Text>
        </View>
        
        <View style={styles.formContainer}>
          <Text style={styles.sectionTitle}>Withdraw Tokens</Text>
          
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Amount (VVT)</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter amount to withdraw"
              keyboardType="numeric"
              value={amount}
              onChangeText={setAmount}
            />
            <Text style={styles.usdValue}>
              ≈ ${usdValue.toFixed(2)} USD
            </Text>
          </View>
          
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Payment Method</Text>
            <View style={styles.methodsContainer}>
              {paymentMethods.map((method) => (
                <TouchableOpacity
                  key={method}
                  style={[
                    styles.methodButton,
                    paymentMethod === method && styles.selectedMethod
                  ]}
                  onPress={() => setPaymentMethod(method)}
                >
                  <Text
                    style={[
                      styles.methodText,
                      paymentMethod === method && styles.selectedMethodText
                    ]}
                  >
                    {method}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
          
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>
              {paymentMethod === 'PayPal' ? 'PayPal Email' : 'Coinbase Address'}
            </Text>
            <TextInput
              style={styles.input}
              placeholder={paymentMethod === 'PayPal' ? 'Enter your PayPal email' : 'Enter your Coinbase address'}
              keyboardType={paymentMethod === 'PayPal' ? 'email-address' : 'default'}
              autoCapitalize="none"
              value={destination}
              onChangeText={setDestination}
            />
          </View>
          
          <TouchableOpacity
            style={[
              styles.withdrawButton,
              (loading || !amount || parseFloat(amount) <= 0 || parseFloat(amount) > balance || !destination) && styles.disabledButton
            ]}
            onPress={handleWithdrawal}
            disabled={loading || !amount || parseFloat(amount) <= 0 || parseFloat(amount) > balance || !destination}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" size="small" />
            ) : (
              <Text style={styles.withdrawButtonText}>Withdraw Tokens</Text>
            )}
          </TouchableOpacity>
          
          <Text style={styles.disclaimer}>
            Withdrawals typically process within 1-3 business days. A minimum withdrawal of {PaymentService.getPaymentConfig().minimumWithdrawal} VVT is required.
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  scrollContainer: {
    padding: 20,
  },
  balanceContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    padding: 20,
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  balanceLabel: {
    fontSize: 16,
    color: '#666',
  },
  balanceValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginVertical: 5,
  },
  balanceUSD: {
    fontSize: 16,
    color: '#666',
  },
  formContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 16,
    color: '#333',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#F5F7FA',
    borderRadius: 5,
    padding: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  usdValue: {
    fontSize: 14,
    color: '#666',
    marginTop: 5,
    textAlign: 'right',
  },
  methodsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  methodButton: {
    flex: 1,
    backgroundColor: '#F5F7FA',
    borderRadius: 5,
    padding: 12,
    alignItems: 'center',
    marginHorizontal: 5,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  selectedMethod: {
    backgroundColor: '#3F51B5',
    borderColor: '#3F51B5',
  },
  methodText: {
    fontSize: 16,
    color: '#333',
  },
  selectedMethodText: {
    color: '#FFFFFF',
    fontWeight: '500',
  },
  withdrawButton: {
    backgroundColor: '#3F51B5',
    borderRadius: 5,
    padding: 15,
    alignItems: 'center',
    marginTop: 10,
  },
  disabledButton: {
    backgroundColor: '#B0BEC5',
  },
  withdrawButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  disclaimer: {
    fontSize: 12,
    color: '#666',
    marginTop: 15,
    textAlign: 'center',
  },
});

export default WithdrawalScreen;
