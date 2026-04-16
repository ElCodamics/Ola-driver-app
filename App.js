import React, { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import * as Font from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import {
  Montserrat_400Regular,
  Montserrat_500Medium,
  Montserrat_600SemiBold,
  Montserrat_700Bold,
} from '@expo-google-fonts/montserrat';

import StackNavigator from './src/navigation/StackNavigator';
import { AppProvider } from './src/context/AppContext';
import { AuthProvider } from './src/context/AuthContext';
import { EarningsProvider } from './src/context/EarningsContext';
import { navigationRef } from './src/navigation/navigationRef';

SplashScreen.preventAutoHideAsync();

export default function App() {
  const [fontsLoaded, setFontsLoaded] = useState(false);

  useEffect(() => {
    async function loadFonts() {
      try {
        await Font.loadAsync({
          Montserrat_400Regular,
          Montserrat_500Medium,
          Montserrat_600SemiBold,
          Montserrat_700Bold,
        });
      } catch (e) {
        console.warn(e);
      } finally {
        setFontsLoaded(true);
        await SplashScreen.hideAsync();
      }
    }
    loadFonts();
  }, []);

  if (!fontsLoaded) {
    return null; // Return null to keep splash screen visible while loading
  }

  return (
    <SafeAreaProvider>
      <EarningsProvider>
        <AuthProvider>
          <AppProvider>
            <NavigationContainer ref={navigationRef}>
              <StatusBar style="dark" />
              <StackNavigator />
            </NavigationContainer>
          </AppProvider>
        </AuthProvider>
      </EarningsProvider>
    </SafeAreaProvider>
  );
}

