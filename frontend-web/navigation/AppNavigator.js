import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text, View, StyleSheet } from 'react-native';

import { useAuth } from '../context/AuthContext';
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import HomeScreen from '../screens/HomeScreen';
import BloodRequestsScreen from '../screens/BloodRequestsScreen';
import CreateRequestScreen from '../screens/CreateRequestScreen';
import DonationsScreen from '../screens/DonationsScreen';
import LogDonationScreen from '../screens/LogDonationScreen';
import AdminDashboardScreen from '../screens/AdminDashboardScreen';
import InventoryScreen from '../screens/InventoryScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();
const RequestStack = createNativeStackNavigator();
const DonationStack = createNativeStackNavigator();
const AdminStack = createNativeStackNavigator();

const screenOptions = {
  headerStyle: { backgroundColor: '#C0392B' },
  headerTintColor: '#FFFFFF',
  headerTitleStyle: { fontWeight: '700' },
};

function TabIcon({ icon, label, focused }) {
  return (
    <View style={styles.tabIcon}>
      <Text style={[styles.tabEmoji, focused && styles.tabEmojiActive]}>{icon}</Text>
      <Text style={[styles.tabLabel, focused && styles.tabLabelActive]}>{label}</Text>
    </View>
  );
}

function RequestsStackNav() {
  return (
    <RequestStack.Navigator screenOptions={screenOptions}>
      <RequestStack.Screen name="RequestsList" component={BloodRequestsScreen} options={{ title: 'Blood Requests' }} />
      <RequestStack.Screen name="CreateRequest" component={CreateRequestScreen} options={{ title: 'New Request' }} />
    </RequestStack.Navigator>
  );
}

function DonationsStackNav() {
  return (
    <DonationStack.Navigator screenOptions={screenOptions}>
      <DonationStack.Screen name="DonationsList" component={DonationsScreen} options={{ title: 'Donations' }} />
      <DonationStack.Screen name="LogDonation" component={LogDonationScreen} options={{ title: 'Log Donation' }} />
    </DonationStack.Navigator>
  );
}

function AdminStackNav() {
  return (
    <AdminStack.Navigator screenOptions={screenOptions}>
      <AdminStack.Screen name="AdminHome" component={AdminDashboardScreen} options={{ title: 'Admin Panel' }} />
      <AdminStack.Screen name="Inventory" component={InventoryScreen} options={{ title: 'Manage Inventory' }} />
    </AdminStack.Navigator>
  );
}

function MainTabs() {
  const { user } = useAuth();

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopWidth: 1,
          borderTopColor: '#F0F0F0',
          paddingTop: 4,
          paddingBottom: 8,
          height: 65,
        },
        tabBarShowLabel: false,
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          ...screenOptions,
          headerShown: false,
          tabBarIcon: ({ focused }) => <TabIcon icon="🏠" label="Home" focused={focused} />,
        }}
      />
      <Tab.Screen
        name="Requests"
        component={RequestsStackNav}
        options={{
          tabBarIcon: ({ focused }) => <TabIcon icon="🆘" label="Requests" focused={focused} />,
        }}
      />
      <Tab.Screen
        name="Donations"
        component={DonationsStackNav}
        options={{
          tabBarIcon: ({ focused }) => <TabIcon icon="💉" label="Donate" focused={focused} />,
        }}
      />
      {user?.role === 'admin' && (
        <Tab.Screen
          name="Admin"
          component={AdminStackNav}
          options={{
            tabBarIcon: ({ focused }) => <TabIcon icon="🛡️" label="Admin" focused={focused} />,
          }}
        />
      )}
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingLogo}>🩸</Text>
        <Text style={styles.loadingText}>Blood Donation</Text>
      </View>
    );
  }

  return (
    <NavigationContainer>
      {user ? (
        <MainTabs />
      ) : (
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="Register" component={RegisterScreen} />
        </Stack.Navigator>
      )}
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#C0392B',
  },
  loadingLogo: {
    fontSize: 60,
    marginBottom: 16,
  },
  loadingText: {
    fontSize: 24,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  tabIcon: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabEmoji: {
    fontSize: 22,
    opacity: 0.5,
  },
  tabEmojiActive: {
    opacity: 1,
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: '#BDC3C7',
    marginTop: 2,
  },
  tabLabelActive: {
    color: '#C0392B',
  },
});
