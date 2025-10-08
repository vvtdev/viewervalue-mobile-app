import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'; 
// Import icons library if available, e.g., react-native-vector-icons
// import Icon from 'react-native-vector-icons/Ionicons';

// Import Screens
import LoginScreen from '../screens/LoginScreen';
import SignupScreen from '../screens/SignupScreen';
import DashboardScreen from '../screens/DashboardScreen';
import ProfileScreen from '../screens/ProfileScreen';
import ReferralScreen from '../screens/ReferralScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// Main App Tab Navigator
function MainAppTabs() {
  return (
    <Tab.Navigator 
      screenOptions={({ route }) => ({
        headerShown: false, // Hide header for tab screens
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;
          // Replace with actual icons from a library
          if (route.name === 'Dashboard') {
            iconName = focused ? '📊' : '📊'; // Placeholder icon
          } else if (route.name === 'Referrals') {
            iconName = focused ? '👥' : '👥'; // Placeholder icon
          } else if (route.name === 'Profile') {
            iconName = focused ? '👤' : '👤'; // Placeholder icon
          }
          // Return icon component from library here
          // return <Icon name={iconName} size={size} color={color} />;
          return <Text style={{ color: color, fontSize: size }}>{iconName}</Text>; // Using text as placeholder
        },
        tabBarActiveTintColor: '#3F51B5', // Primary blue
        tabBarInactiveTintColor: 'gray',
      })}
    >
      <Tab.Screen name="Dashboard" component={DashboardScreen} />
      <Tab.Screen name="Referrals" component={ReferralScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

const AppNavigator = () => {
  // TODO: Replace with actual auth state logic
  const isAuthenticated = false; // Example: Assume user is not logged in initially
  const initialRouteName = isAuthenticated ? 'MainApp' : 'Login';

  return (
    <NavigationContainer>
      <Stack.Navigator 
        initialRouteName={initialRouteName}
        screenOptions={{ headerShown: false }} 
      >
        {isAuthenticated ? (
          <Stack.Screen name="MainApp" component={MainAppTabs} />
        ) : (
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Signup" component={SignupScreen} />
            {/* Add MainAppTabs here so login/signup can navigate to it */}
            {/* This structure assumes login/signup replaces the stack */}
            {/* Alternatively, keep MainApp outside the conditional */}
             <Stack.Screen name="MainApp" component={MainAppTabs} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;

