import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import theme from '../constants/theme';
import { moderateScale, verticalScale } from '../utils/responsive';
import { useAuth } from '../context/AuthContext';

const SplashScreen = ({ navigation }) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const { isLoading, driver } = useAuth();

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 1500,
      useNativeDriver: true,
    }).start();

    // Navigate when loading finishes
    if (!isLoading) {
      const timer = setTimeout(() => {
        if (driver) {
          navigation.replace('MainTabs');
        } else {
          navigation.replace('Login');
        }
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [fadeAnim, isLoading, driver, navigation]);

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.logoContainer, { opacity: fadeAnim }]}>
        <View style={styles.circle}>
          <Text style={styles.logoText}>O</Text>
        </View>
        <Text style={styles.brandText}>OLA DRIVER</Text>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.secondary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoContainer: {
    alignItems: 'center',
  },
  circle: {
    width: moderateScale(100),
    height: moderateScale(100),
    backgroundColor: theme.colors.primary,
    borderRadius: moderateScale(50),
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: theme.spacing.large,
    ...theme.layouts.shadowStrong,
  },
  logoText: {
    color: theme.colors.secondary,
    fontSize: moderateScale(50),
    fontFamily: theme.typography.bold,
  },
  brandText: {
    color: theme.colors.primary,
    fontSize: theme.fontSizes.xxlarge,
    fontFamily: theme.typography.bold,
    letterSpacing: 2,
  }
});

export default SplashScreen;

