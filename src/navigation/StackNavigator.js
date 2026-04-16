import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

// Screens
import SplashScreen from '../screens/SplashScreen';
import LoginScreen from '../screens/LoginScreen';
import DocumentUploadScreen from '../screens/DocumentUploadScreen';
import NavigateToPickupScreen from '../screens/NavigateToPickupScreen';
import StartRideScreen from '../screens/StartRideScreen';
import OngoingRideScreen from '../screens/OngoingRideScreen';
import RideSummaryScreen from '../screens/RideSummaryScreen';
import DriverRatingScreen from '../screens/DriverRatingScreen';

// Tab Navigator
import TabNavigator from './TabNavigator';

const Stack = createNativeStackNavigator();

const StackNavigator = () => {
  return (
    <Stack.Navigator
      initialRouteName="Splash"
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right'
      }}
    >
      <Stack.Screen name="Splash" component={SplashScreen} />
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="DocumentUpload" component={DocumentUploadScreen} />
      <Stack.Screen name="MainTabs" component={TabNavigator} />
      
      {/* Ride Flow Screens */}
      <Stack.Screen name="NavigateToPickup" component={NavigateToPickupScreen} />
      <Stack.Screen name="StartRide" component={StartRideScreen} />
      <Stack.Screen name="RideOngoingScreen" component={OngoingRideScreen} />
      <Stack.Screen name="RideCompletedScreen" component={RideSummaryScreen} />
      <Stack.Screen name="DriverRating" component={DriverRatingScreen} />
    </Stack.Navigator>
  );
};

export default StackNavigator;
