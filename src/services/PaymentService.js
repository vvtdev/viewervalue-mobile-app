/**
 * ViewerValue Payment Service
 * Handles token withdrawals and commission payments
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

class PaymentService {
  constructor() {
    this.initialized = false;
    this.paymentConfig = {
      founderPayPalEmail: '', // Will be set during initialization
      commissionRate: 0.10, // 10% commission to founder
      tokenValue: 0.10, // $0.10 per token
      minimumWithdrawal: 10, // Minimum tokens for withdrawal
      paymentMethods: ['PayPal', 'Coinbase']
    };
  }

  /**
   * Initialize the payment service
   * @param {object} config - Optional configuration overrides
   */
  async initialize(config = {}) {
    try {
      // Load stored configuration
      const storedConfig = await AsyncStorage.getItem('payment_config');
      if (storedConfig) {
        this.paymentConfig = { ...this.paymentConfig, ...JSON.parse(storedConfig) };
      }
      
      // Apply any provided configuration overrides
      this.paymentConfig = { ...this.paymentConfig, ...config };
      
      // Ensure founder PayPal is set
      if (!this.paymentConfig.founderPayPalEmail) {
        // Default to a placeholder - this should be set properly in production
        this.paymentConfig.founderPayPalEmail = 'founder@viewervalue.net';
      }
      
      // Save configuration
      await AsyncStorage.setItem('payment_config', JSON.stringify(this.paymentConfig));
      
      this.initialized = true;
      console.log('Payment Service initialized');
      return true;
    } catch (error) {
      console.error('Error initializing payment service:', error);
      return false;
    }
  }

  /**
   * Set the founder's PayPal email
   * @param {string} email - Founder's PayPal email
   */
  async setFounderPayPal(email) {
    if (!email || !this.isValidEmail(email)) {
      throw new Error('Invalid email address');
    }
    
    this.paymentConfig.founderPayPalEmail = email;
    await AsyncStorage.setItem('payment_config', JSON.stringify(this.paymentConfig));
    console.log(`Founder PayPal email set to: ${email}`);
    return true;
  }

  /**
   * Process a commission payment to the founder
   * @param {number} tokenAmount - Amount of tokens that generated the commission
   * @returns {object} - Commission transaction details
   */
  async processCommission(tokenAmount) {
    if (!this.initialized) {
      await this.initialize();
    }
    
    const commissionAmount = tokenAmount * this.paymentConfig.commissionRate;
    const usdValue = commissionAmount * this.paymentConfig.tokenValue;
    
    // In a production app, this would make an actual API call to transfer funds
    // For now, we'll just log the transaction
    const transaction = {
      id: Date.now().toString(),
      type: 'commission',
      tokenAmount: commissionAmount,
      usdValue: usdValue,
      recipient: this.paymentConfig.founderPayPalEmail,
      timestamp: new Date().toISOString(),
      status: 'completed', // In production, this would be 'pending' until confirmed
      platform: 'PayPal'
    };
    
    // Store the commission transaction
    const storedTransactions = await AsyncStorage.getItem('commission_transactions');
    let transactions = storedTransactions ? JSON.parse(storedTransactions) : [];
    transactions.push(transaction);
    await AsyncStorage.setItem('commission_transactions', JSON.stringify(transactions));
    
    console.log(`Commission processed: ${commissionAmount} tokens ($${usdValue.toFixed(2)}) to ${this.paymentConfig.founderPayPalEmail}`);
    return transaction;
  }

  /**
   * Process a token withdrawal for a user
   * @param {number} tokenAmount - Amount of tokens to withdraw
   * @param {string} paymentMethod - Payment method (PayPal, Coinbase, etc.)
   * @param {string} destination - Destination address or email
   * @returns {object} - Withdrawal transaction details
   */
  async processWithdrawal(tokenAmount, paymentMethod, destination) {
    if (!this.initialized) {
      await this.initialize();
    }
    
    // Validate withdrawal
    if (tokenAmount < this.paymentConfig.minimumWithdrawal) {
      throw new Error(`Minimum withdrawal is ${this.paymentConfig.minimumWithdrawal} tokens`);
    }
    
    if (!this.paymentConfig.paymentMethods.includes(paymentMethod)) {
      throw new Error(`Unsupported payment method: ${paymentMethod}`);
    }
    
    if (paymentMethod === 'PayPal' && !this.isValidEmail(destination)) {
      throw new Error('Invalid PayPal email address');
    }
    
    const usdValue = tokenAmount * this.paymentConfig.tokenValue;
    
    // In a production app, this would make an actual API call to transfer funds
    // For now, we'll just log the transaction
    const transaction = {
      id: Date.now().toString(),
      type: 'withdrawal',
      tokenAmount: tokenAmount,
      usdValue: usdValue,
      paymentMethod: paymentMethod,
      destination: destination,
      timestamp: new Date().toISOString(),
      status: 'pending', // In production, this would be updated when confirmed
      fee: 0 // Could add network fees in production
    };
    
    // Store the withdrawal transaction
    const storedTransactions = await AsyncStorage.getItem('withdrawal_transactions');
    let transactions = storedTransactions ? JSON.parse(storedTransactions) : [];
    transactions.push(transaction);
    await AsyncStorage.setItem('withdrawal_transactions', JSON.stringify(transactions));
    
    console.log(`Withdrawal processed: ${tokenAmount} tokens ($${usdValue.toFixed(2)}) to ${destination} via ${paymentMethod}`);
    return transaction;
  }

  /**
   * Get all commission transactions
   * @returns {Array} - List of commission transactions
   */
  async getCommissionTransactions() {
    const storedTransactions = await AsyncStorage.getItem('commission_transactions');
    return storedTransactions ? JSON.parse(storedTransactions) : [];
  }

  /**
   * Get all withdrawal transactions
   * @returns {Array} - List of withdrawal transactions
   */
  async getWithdrawalTransactions() {
    const storedTransactions = await AsyncStorage.getItem('withdrawal_transactions');
    return storedTransactions ? JSON.parse(storedTransactions) : [];
  }

  /**
   * Get payment configuration
   * @returns {object} - Current payment configuration
   */
  getPaymentConfig() {
    return { ...this.paymentConfig };
  }

  /**
   * Validate email format
   * @param {string} email - Email to validate
   * @returns {boolean} - True if valid
   */
  isValidEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  }
}

// Export as singleton
export default new PaymentService();
