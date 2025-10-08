/**
 * ViewerValue Attention Tracker Service
 * Tracks user attention on social media platforms
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

class AttentionTracker {
  constructor() {
    this.currentSession = null;
    this.platforms = ['Facebook', 'TikTok', 'Fanbase', 'Instagram', 'YouTube'];
    this.initialized = false;
    this.attentionData = {};
  }

  /**
   * Initialize the attention tracker
   */
  async initialize() {
    try {
      // Load stored attention data
      const storedData = await AsyncStorage.getItem('attention_data');
      if (storedData) {
        this.attentionData = JSON.parse(storedData);
      } else {
        // Initialize empty data structure for each platform
        this.platforms.forEach(platform => {
          this.attentionData[platform] = {
            totalSeconds: 0,
            sessions: []
          };
        });
        await this.saveAttentionData();
      }
      
      this.initialized = true;
      console.log('Attention Tracker initialized');
      return true;
    } catch (error) {
      console.error('Error initializing attention tracker:', error);
      return false;
    }
  }

  /**
   * Save attention data to storage
   */
  async saveAttentionData() {
    try {
      await AsyncStorage.setItem('attention_data', JSON.stringify(this.attentionData));
      return true;
    } catch (error) {
      console.error('Error saving attention data:', error);
      return false;
    }
  }

  /**
   * Start tracking attention for a specific platform
   * @param {string} platform - Social media platform name
   * @returns {object} - Session information
   */
  startTracking(platform) {
    if (!this.initialized) {
      throw new Error('Attention tracker not initialized');
    }
    
    if (!this.platforms.includes(platform)) {
      throw new Error(`Unsupported platform: ${platform}`);
    }
    
    // End any existing session
    if (this.currentSession) {
      this.stopTracking();
    }
    
    // Create new session
    this.currentSession = {
      platform,
      startTime: Date.now(),
      endTime: null,
      duration: 0,
      id: Date.now().toString()
    };
    
    console.log(`Started tracking attention on ${platform}`);
    return { ...this.currentSession };
  }

  /**
   * Stop tracking the current session
   * @returns {object} - Completed session information
   */
  async stopTracking() {
    if (!this.currentSession) {
      return null;
    }
    
    // Calculate duration
    this.currentSession.endTime = Date.now();
    this.currentSession.duration = Math.floor((this.currentSession.endTime - this.currentSession.startTime) / 1000);
    
    const platform = this.currentSession.platform;
    const seconds = this.currentSession.duration;
    
    // Update platform data
    this.attentionData[platform].totalSeconds += seconds;
    this.attentionData[platform].sessions.push({
      ...this.currentSession,
      timestamp: new Date().toISOString()
    });
    
    // Save data
    await this.saveAttentionData();
    
    const completedSession = { ...this.currentSession };
    this.currentSession = null;
    
    console.log(`Stopped tracking attention on ${platform}. Duration: ${seconds} seconds`);
    return completedSession;
  }

  /**
   * Get attention data for all platforms
   * @returns {object} - Attention data for all platforms
   */
  getAllAttentionData() {
    return { ...this.attentionData };
  }

  /**
   * Get attention data for a specific platform
   * @param {string} platform - Social media platform name
   * @returns {object} - Platform-specific attention data
   */
  getPlatformAttentionData(platform) {
    if (!this.platforms.includes(platform)) {
      throw new Error(`Unsupported platform: ${platform}`);
    }
    
    return { ...this.attentionData[platform] };
  }

  /**
   * Get total attention seconds across all platforms
   * @returns {number} - Total seconds
   */
  getTotalAttentionSeconds() {
    let total = 0;
    this.platforms.forEach(platform => {
      total += this.attentionData[platform].totalSeconds;
    });
    return total;
  }

  /**
   * Check if currently tracking
   * @returns {boolean} - True if tracking is active
   */
  isTracking() {
    return this.currentSession !== null;
  }

  /**
   * Get current session info if tracking
   * @returns {object|null} - Current session or null if not tracking
   */
  getCurrentSession() {
    return this.currentSession ? { ...this.currentSession } : null;
  }

  /**
   * Simulate attention for testing (only in development)
   * @param {string} platform - Platform to simulate
   * @param {number} seconds - Seconds to simulate
   */
  async simulateAttention(platform, seconds) {
    if (!__DEV__) {
      console.warn('Attention simulation only available in development mode');
      return null;
    }
    
    if (!this.platforms.includes(platform)) {
      throw new Error(`Unsupported platform: ${platform}`);
    }
    
    const session = {
      platform,
      startTime: Date.now() - (seconds * 1000),
      endTime: Date.now(),
      duration: seconds,
      id: Date.now().toString(),
      simulated: true
    };
    
    // Update platform data
    this.attentionData[platform].totalSeconds += seconds;
    this.attentionData[platform].sessions.push({
      ...session,
      timestamp: new Date().toISOString()
    });
    
    // Save data
    await this.saveAttentionData();
    
    console.log(`Simulated ${seconds} seconds of attention on ${platform}`);
    return session;
  }
}

// Export as singleton
export default new AttentionTracker();
