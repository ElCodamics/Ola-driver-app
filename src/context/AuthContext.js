import React, { createContext, useState, useEffect, useContext } from 'react';
import * as SecureStore from 'expo-secure-store';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../services/api';
import { useEarnings } from './EarningsContext';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [driver, setDriver] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const { clearEarnings, fetchEarnings } = useEarnings();

  // Check if user is logged in on app startup
  useEffect(() => {
    checkToken();
  }, []);

  const refreshProfile = async () => {
    try {
      const response = await api.get('/driver/get_profile.php');
      if (response.data && response.data.success) {
        setDriver(response.data.driver);
        return response.data.driver;
      }
    } catch (error) {
      console.error('refresh error:', error);
    }
    return null;
  };

  const checkToken = async () => {
    try {
      const driverId = await AsyncStorage.getItem('driver_id');
      const token = await SecureStore.getItemAsync('driverToken');
      
      if (driverId) {
        // Fetch full driver data using stored ID
        const response = await api.get(`/driver/get_driver.php?id=${driverId}`);
        if (response.data && response.data.success) {
          setDriver(response.data.driver);
        } else {
          await logout();
        }
      } else if (token) {
        // Fallback or secondary check using token if ID is missing but token exists
        const response = await api.get('/driver/get_profile.php');
        if (response.data && response.data.success) {
          setDriver(response.data.driver);
          await AsyncStorage.setItem('driver_id', response.data.driver.id.toString());
        } else {
          await logout();
        }
      } else {
        setDriver(null);
      }
    } catch (error) {
      console.error('Error fetching driver profile:', error);
      setDriver(null);
    } finally {
      setIsLoading(false);
    }
  };

  const sendOtp = async (phone) => {
    const response = await api.post('/auth/send_otp.php', { phone });
    return response.data;
  };

  const verifyOtp = async (phone, otp) => {
    const response = await api.post('/auth/verify_otp.php', { phone, otp });
    if (response.data && response.data.success) {
      const { driver, token } = response.data;
      await SecureStore.setItemAsync('driverToken', token);
      await AsyncStorage.setItem('driver_id', driver.id.toString());
      setDriver(driver);
      
      // Trigger data refresh for other contexts
      fetchEarnings(); 
      
      return response.data;
    }
    throw new Error(response.data?.message || 'Verification failed');
  };

  const updateDriverProfile = async (data) => {
    try {
      const response = await api.post('/driver/update_profile.php', data);
      if (response.data && response.data.success) {
        setDriver({ ...driver, ...data });
        return true;
      }
    } catch (err) {
      console.error(err);
    }
    return false;
  };

  const logout = async () => {
    try {
      if(driver) {
        // optionally tell server we are offline before logging out
        await api.post('/driver/toggle_status.php', { status: 'offline' });
      }
    } catch (e) {}
    
    await SecureStore.deleteItemAsync('driverToken');
    await AsyncStorage.removeItem('driver_id');
    await AsyncStorage.removeItem('onlineSeconds');
    await AsyncStorage.removeItem('lastOnlineDate');
    setDriver(null);
    clearEarnings();
  };

  const updateDriver = (newData) => {
    setDriver((prev) => ({ ...prev, ...newData }));
  };

  return (
    <AuthContext.Provider value={{ driver, isLoading, sendOtp, verifyOtp, updateDriverProfile, logout, updateDriver, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
