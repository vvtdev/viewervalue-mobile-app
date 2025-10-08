/**
 * ViewerValue App
 * Main application entry point
 */

import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'react-native';
import AppNavigator from './src/navigation/AppNavigator';

// Import any global providers here (e.g., authentication, theme, etc.)
import { AuthProvider } from './src/context/AuthContext';
import { TokenProvider } from './src/context/TokenContext';

function App(): React.JSX.Element {
  return (
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      <AuthProvider>
        <TokenProvider>
          <AppNavigator />
        </TokenProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}

export default App;
