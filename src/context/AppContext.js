import React, { createContext, useState, useContext, useEffect, useRef } from 'react';
import api from '../services/api';
import socket from '../services/socket';
import * as Location from 'expo-location';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from './AuthContext';

// RIDE STATES:
// IDLE -> REQUESTED -> ACCEPTED (Navigating) -> ARRIVED -> ONGOING (Started) -> COMPLETED

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const { driver } = useAuth();
  const [isOnline, setIsOnline] = useState(false);
  const [rideState, setRideState] = useState('IDLE'); // IDLE, REQUESTED, ACCEPTED, ARRIVED, ONGOING, COMPLETED
  const [currentRide, setCurrentRide] = useState(null);
  const [paymentStatus, setPaymentStatus] = useState('pending'); // 'pending' or 'paid'
  const [onlineSeconds, setOnlineSeconds] = useState(0);
  const locationWatcher = useRef(null);
  const onlineInterval = useRef(null);

  // Global Cancellation Modal State
  const [cancelModalVisible, setCancelModalVisible] = useState(false);
  const [cancelledBy, setCancelledBy] = useState('');

  // Join the ride room when currentRide is set
  useEffect(() => {
    if (currentRide && currentRide.id) {
      console.log(`[SOCKET] Joining ride room for ride: ${currentRide.id}`);
      socket.emit("join_ride_room", { ride_id: currentRide.id });
    }
  }, [currentRide]);

  // 🔥 Global Socket Management
  useEffect(() => {
    if (driver && driver.id) {
      console.log(`[SOCKET] Registering driver: ${driver.id}`);
      
      if (!socket.connected) {
        socket.connect();
      }

      // Identify driver to server
      socket.emit("register_driver", { driver_id: driver.id });

      // Listen for rideCancelled (User requested naming)
      socket.on("rideCancelled", (data) => {
        console.log("[SOCKET] Received rideCancelled event on Driver App:", data);
        
        // Prevent duplicate popup using current modal state
        if (!cancelModalVisible) {
          setCancelledBy(data.user_name || 'Passenger');
          setCancelModalVisible(true);
        }
      });

      // Keep ride_cancelled for batch-offer clearance (Ride assigned to another)
      socket.on("ride_cancelled", (data) => {
        if (rideState === 'REQUESTED' && currentRide && data.ride_id == currentRide.id) {
          console.log("[SOCKET] Offer cleared: Assigned to another driver.");
          resetRide();
        }
      });

      // 🔥 Global Payment Update Listener
      socket.on("payment_update", (data) => {
        console.log("[SOCKET] Received payment update:", data);
        if (data.status === 'paid') {
          setPaymentStatus('paid');
        }
      });

      socket.on("paymentConfirmed", (data) => {
        console.log("[SOCKET] Received paymentConfirmed event:", data);
        if (data.status === 'paid') {
          setPaymentStatus('paid');
        }
      });

      return () => {
        socket.off("ride_cancelled");
        socket.off("payment_update");
      };
    }
  }, [driver, rideState, currentRide]);

  const toggleOnlineStatus = async () => {
    const newStatus = !isOnline;
    try {
      const res = await api.post('/driver/toggle_status.php', { status: newStatus ? 'online' : 'offline' });
      if (res.data.success) {
        setIsOnline(newStatus);
      } else {
        alert(res.data.message);
      }
    } catch(e) {
      console.log("Error updating status server", e);
    }
  };

  // 🔥 Live Location Tracking
  useEffect(() => {
    const startTracking = async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          console.log('[LOCATION] Permission denied');
          return;
        }

        if (locationWatcher.current) return;

        locationWatcher.current = await Location.watchPositionAsync(
          {
            accuracy: Location.Accuracy.High,
            distanceInterval: 5, // Update every 5 meters
            timeInterval: 5000,   // Or every 5 seconds
          },
          async (location) => {
            const { latitude, longitude } = location.coords;
            console.log(`[LOCATION] Updating: ${latitude}, ${longitude}`);
            try {
              await api.post('/driver/update_location.php', { lat: latitude, lng: longitude });
            } catch (err) {
              console.log('[LOCATION] Update failed', err);
            }
          }
        );
      } catch (err) {
        console.log('[LOCATION] Watch error', err);
      }
    };

    const stopTracking = () => {
      if (locationWatcher.current) {
        locationWatcher.current.remove();
        locationWatcher.current = null;
        console.log('[LOCATION] Stopped tracking');
      }
    };

    if (isOnline) {
      startTracking();
    } else {
      stopTracking();
    }

    return () => stopTracking();
  }, [isOnline]);

  // 🔥 Persistent Online Time Tracking from Backend
  useEffect(() => {
    const loadTime = async () => {
      try {
        if (driver && driver.total_online_time !== undefined) {
          const dbSeconds = parseInt(driver.total_online_time, 10);
          
          // Only update local state if it's the first fetch or backend has significantly newer data
          // This prevents overwriting unsynced local increments (every 1m) with older backend data (every 5m sync)
          if (onlineSeconds === 0 || dbSeconds > onlineSeconds) {
            setOnlineSeconds(dbSeconds);
            await AsyncStorage.setItem('onlineSeconds', dbSeconds.toString());
          }
        } else if (onlineSeconds === 0) {
          const savedTime = await AsyncStorage.getItem('onlineSeconds');
          if (savedTime) {
            setOnlineSeconds(parseInt(savedTime, 10));
          }
        }
      } catch (e) {
        console.log('Error loading online time', e);
      }
    };

    loadTime();
  }, [driver?.id, driver?.total_online_time]); // React to both ID and stat changes

  // Interval timer for tracking active online duration & Periodically sync with backend
  useEffect(() => {
    let syncInterval;
    if (isOnline) {
      onlineInterval.current = setInterval(() => {
        setOnlineSeconds(prev => {
          const next = prev + 60;
          AsyncStorage.setItem('onlineSeconds', next.toString());
          return next;
        });
      }, 60000); // UI update every minute

      // Persistence sync to backend every 5 minutes while online
      syncInterval = setInterval(async () => {
         try {
           const currentSeconds = await AsyncStorage.getItem('onlineSeconds');
           if (currentSeconds) {
             await api.post('/driver/update_online_time.php', { online_seconds: parseInt(currentSeconds, 10) });
           }
         } catch(e) {}
      }, 300000); 

    } else {
      if (onlineInterval.current) clearInterval(onlineInterval.current);
      if (syncInterval) clearInterval(syncInterval);
      
      // Sync one last time when going offline
      const finalSync = async () => {
        try {
          const currentSeconds = await AsyncStorage.getItem('onlineSeconds');
          if (currentSeconds) {
            await api.post('/driver/update_online_time.php', { online_seconds: parseInt(currentSeconds, 10) });
          }
        } catch(e) {}
      };
      finalSync();
    }

    return () => {
      if (onlineInterval.current) clearInterval(onlineInterval.current);
      if (syncInterval) clearInterval(syncInterval);
    };
  }, [isOnline]);

  // Sync online time specifically when driver ID changes (redundant but safe)
  useEffect(() => {
    if (driver && driver.total_online_time !== undefined) {
      setOnlineSeconds(parseInt(driver.total_online_time, 10));
    }
  }, [driver?.id]);

  // Helper to format online time (e.g., "2h 30m")
  const formattedOnlineTime = (() => {
    if (onlineSeconds === 0) return '0m';
    const h = Math.floor(onlineSeconds / 3600);
    const m = Math.floor((onlineSeconds % 3600) / 60);
    
    if (h > 0) return `${h}h ${m}m`;
    return `${m}m`;
  })();

  // Ride Request Polling
  useEffect(() => {
    let reqInterval;
    if (isOnline && rideState === 'IDLE') {
      reqInterval = setInterval(async () => {
        try {
          const res = await api.get('/ride/get_requests.php');
          if (res.data.success && res.data.requests.length > 0) {
            const firstRequest = res.data.requests[0];
            // Strict filtering: Only show if status is 'requested' and NO driver is assigned
            if (firstRequest.status === 'requested' && (firstRequest.driver_id === null || firstRequest.driver_id === undefined)) {
              setCurrentRide(firstRequest);
              setRideState('REQUESTED');
            }
          }
        } catch(e) {}
      }, 5000);
    }
    return () => clearInterval(reqInterval);
  }, [isOnline, rideState]);

  const simulateIncomingRequest = (mockData) => {
    if (isOnline && rideState === 'IDLE') {
      setCurrentRide(mockData);
      setRideState('REQUESTED');
    }
  };

  const acceptRide = async () => {
    if (!currentRide || !driver) return;
    try {
      const res = await api.post('/ride/accept.php', { 
        ride_id: currentRide.id,
        driver_id: driver.id
      });
      if(res.data.success) {
        setRideState('ACCEPTED');
        // ✅ Notify node server directly via socket for assignment sync
        socket.emit("accept_ride", { ride_id: currentRide.id, driver_id: driver.id });
      } else {
        alert(res.data.message);
        setRideState('IDLE');
        setCurrentRide(null);
      }
    } catch(e) { 
      console.error("Accept Ride Error:", e);
      alert('Network error or invalid endpoint'); 
    }
  };

  const rejectRide = () => {
    setRideState('IDLE');
    setCurrentRide(null);
  };

  const arriveAtPickup = async () => {
    try {
      await api.post('/ride/update_status.php', { ride_id: currentRide.id, status: 'arrived' });
      setRideState('ARRIVED');
    } catch(e){}
  };

  const startRide = async (otp) => {
    try {
      const response = await api.post('/ride/update_status.php', { ride_id: currentRide.id, status: 'ongoing', otp });
      console.log("Start Ride API Response:", response);
      if (response.data.success) {
        setRideState('ONGOING');
        return true;
      }
      alert(response.data.message || 'Invalid OTP');
      return false;
    } catch(e){
      alert('Error starting ride');
      return false;
    }
  };

  const completeRide = async () => {
    if (!currentRide) return;
    try {
      const res = await api.post('/ride/update_status.php', { ride_id: currentRide.id, status: 'completed' });
      if (res.data.success) {
        // ✅ Notify socket directly as fallback for immediacy
        socket.emit("ride_completed_client", { ride_id: currentRide.id, driver_id: driver?.id });
        setRideState('COMPLETED');
      }
    } catch(e) {
      console.error("Complete Ride Error:", e);
    }
  };

  const resetRide = () => {
    setRideState('IDLE');
    setCurrentRide(null);
    setPaymentStatus('pending');
  };

  const handleCancelConfirm = (navigation) => {
    setCancelModalVisible(false);
    resetRide();
    
    if (navigation) {
      navigation.reset({
        index: 0,
        routes: [{ name: "MainTabs" }]
      });
    }
  };

  return (
    <AppContext.Provider
      value={{
        isOnline,
        toggleOnlineStatus,
        rideState,
        currentRide,
        simulateIncomingRequest,
        acceptRide,
        rejectRide,
        arriveAtPickup,
        startRide,
        completeRide,
        resetRide,
        paymentStatus,
        setPaymentStatus,
        cancelModalVisible,
        setCancelModalVisible,
        cancelledBy,
        handleCancelConfirm,
        formattedOnlineTime
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => useContext(AppContext);

