import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { MaterialIcons } from '@expo/vector-icons';
import theme from '../constants/theme';
import { verticalScale, moderateScale } from '../utils/responsive';

// Screens
import DashboardScreen from '../screens/DashboardScreen';
import EarningsScreen from '../screens/EarningsScreen';
import ProfileScreen from '../screens/ProfileScreen';

const Tab = createBottomTabNavigator();

const TabNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ color, size }) => {
          let iconName;
          if (route.name === 'HomeTab') {
            iconName = 'map';
          } else if (route.name === 'EarningsTab') {
            iconName = 'account-balance-wallet';
          } else if (route.name === 'ProfileTab') {
            iconName = 'person';
          }
          return <MaterialIcons name={iconName} size={moderateScale(size)} color={color} />;
        },
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.textSecondary,
        tabBarStyle: {
          paddingBottom: verticalScale(8),
          paddingTop: verticalScale(8),
          height: verticalScale(70),
          backgroundColor: theme.colors.card,
        },
        tabBarLabelStyle: {
          fontSize: moderateScale(11),
          fontFamily: theme.typography.medium,
          marginBottom: verticalScale(4),
        }
      })}
    >
      <Tab.Screen 
        name="HomeTab" 
        component={DashboardScreen} 
        options={{ tabBarLabel: 'Home' }} 
      />
      <Tab.Screen 
        name="EarningsTab" 
        component={EarningsScreen} 
        options={{ tabBarLabel: 'Earnings' }} 
      />
      <Tab.Screen 
        name="ProfileTab" 
        component={ProfileScreen} 
        options={{ tabBarLabel: 'Profile' }} 
      />
    </Tab.Navigator>
  );
};

export default TabNavigator;
