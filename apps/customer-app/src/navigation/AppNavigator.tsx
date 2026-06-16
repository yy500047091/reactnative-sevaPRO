import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSelector } from 'react-redux';
import { RootState } from '../store';
import { RootStackParamList, TabParamList } from './types';

// Screens
import LoginScreen from '../screens/auth/LoginScreen';
import OTPScreen from '../screens/auth/OTPScreen';
import HomeScreen from '../screens/home/HomeScreen';
import BookingFlowScreen from '../screens/booking/BookingFlowScreen';
import LiveTrackingScreen from '../screens/tracking/LiveTrackingScreen';

const Stack = createStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<TabParamList>();

function HomeTabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#4F46E5',
        tabBarInactiveTintColor: '#94A3B8',
        tabBarStyle: {
          height: 60,
          paddingBottom: 8,
          paddingTop: 8,
          backgroundColor: '#FFFFFF',
          borderTopWidth: 1,
          borderTopColor: '#E2E8F0',
        },
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarLabel: 'Home',
          // Simple emoji icon simulation since we avoid downloading custom font files in head-less CLI mode
          tabBarIcon: ({ color }) => <span style={{ color }}>🏠</span> as any,
        }}
      />
      <Tab.Screen
        name="Bookings"
        component={HomeScreen} // Reused for simplicity, inside which list bookings can render
        options={{
          tabBarLabel: 'Bookings',
          tabBarIcon: ({ color }) => <span style={{ color }}>📅</span> as any,
        }}
      />
      <Tab.Screen
        name="Profile"
        component={HomeScreen} // Reused for simplicity
        options={{
          tabBarLabel: 'Profile',
          tabBarIcon: ({ color }) => <span style={{ color }}>👤</span> as any,
        }}
      />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  const isAuthenticated = useSelector((state: RootState) => state.auth.isAuthenticated);

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!isAuthenticated ? (
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="OTP" component={OTPScreen} />
          </>
        ) : (
          <>
            <Stack.Screen name="MainTabs" component={HomeTabNavigator} />
            <Stack.Screen name="BookingFlow" component={BookingFlowScreen} />
            <Stack.Screen name="LiveTracking" component={LiveTrackingScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
