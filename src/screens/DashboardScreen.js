import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import theme from '../constants/theme';
import { useAppContext } from '../context/AppContext';
import { MaterialIcons } from '@expo/vector-icons';
import Button from '../components/Button';
import RideRequestModal from './RideRequestModal';
import RideCancelledModal from '../components/RideCancelledModal';
import { mockRideRequest } from '../constants/mockData';
import socket from '../services/socket';
import { Alert } from 'react-native';
import { useAuth } from '../context/AuthContext';
import * as Location from 'expo-location';
import DriverLeafletMap from '../components/DriverLeafletMap';
import { moderateScale, scale, verticalScale } from '../utils/responsive';

const DashboardScreen = ({ navigation }) => {
  const {
    isOnline,
    toggleOnlineStatus,
    rideState,
    simulateIncomingRequest,
    resetRide,
    cancelModalVisible,
    cancelledBy,
    handleCancelConfirm
  } = useAppContext();
  const { driver } = useAuth();
  const [driverLocation, setDriverLocation] = useState(null);

  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') return;
      try {
        let loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
        setDriverLocation({ latitude: loc.coords.latitude, longitude: loc.coords.longitude });
      } catch (err) {
        console.log('Location error:', err);
      }
    })();
  }, []);

  const handleSimulateRequest = () => {
    simulateIncomingRequest(mockRideRequest);
  };

  return (
    <View style={styles.container}>
      {/* OSM Map via WebView (Leaflet) */}
      <DriverLeafletMap
        userLocation={driverLocation}
        mapStyle={styles.map}
        zoom={15}
      />

      {/* Top Floating Status Indicator */}
      <SafeAreaView style={styles.topSafeArea} pointerEvents="box-none">
        <View style={styles.topStatusContainer}>
          <View style={[styles.statusDot, { backgroundColor: isOnline ? theme.colors.online : theme.colors.offline }]} />
          <Text style={styles.topStatusText}>{isOnline ? 'ONLINE' : 'OFFLINE'}</Text>
        </View>
      </SafeAreaView>

      {/* Simulate Request Button (Dev Only) */}
      {isOnline && rideState === 'IDLE' && (
        <View style={styles.simulateBtnContainer} pointerEvents="box-none">
          <Button
            title="Simulate Ride Request"
            onPress={handleSimulateRequest}
            style={{ backgroundColor: theme.colors.primary }}
          />
        </View>
      )}

      {/* Online / Offline Toggle Button at Bottom */}
      <View style={styles.bottomContainer} pointerEvents="box-none">
        <TouchableOpacity
          style={[styles.toggleBtn, { backgroundColor: isOnline ? theme.colors.error : theme.colors.online }]}
          onPress={toggleOnlineStatus}
        >
          <Text style={styles.toggleText}>
            {isOnline ? 'GO OFFLINE' : 'GO ONLINE'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Ride Request Modal */}
      <RideRequestModal navigation={navigation} />

      {/* Ride Cancelled Modal */}
      <RideCancelledModal
        visible={cancelModalVisible}
        userName={cancelledBy}
        onConfirm={() => handleCancelConfirm(navigation)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  map: {
    ...StyleSheet.absoluteFillObject,
  },
  topSafeArea: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  topStatusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.card,
    paddingHorizontal: theme.spacing.medium,
    paddingVertical: theme.spacing.xs,
    borderRadius: moderateScale(25),
    marginTop: verticalScale(50),
    ...theme.layouts.shadow,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  statusDot: {
    width: moderateScale(10),
    height: moderateScale(10),
    borderRadius: moderateScale(5),
    marginRight: theme.spacing.small,
  },
  topStatusText: {
    fontFamily: theme.typography.semiBold,
    fontSize: theme.fontSizes.medium,
    color: theme.colors.text,
  },
  bottomContainer: {
    position: 'absolute',
    bottom: verticalScale(30),
    left: 0,
    right: 0,
    alignItems: 'center',
    paddingHorizontal: theme.spacing.large,
  },
  toggleBtn: {
    width: '85%',
    maxWidth: scale(320),
    height: verticalScale(64),
    borderRadius: moderateScale(32),
    justifyContent: 'center',
    alignItems: 'center',
    ...theme.layouts.shadowStrong,
  },
  toggleText: {
    color: theme.colors.card,
    fontSize: theme.fontSizes.xlarge,
    fontFamily: theme.typography.bold,
    letterSpacing: 1.5,
  },
  simulateBtnContainer: {
    position: 'absolute',
    top: verticalScale(120),
    right: theme.spacing.large,
    left: theme.spacing.large,
  },
});

export default DashboardScreen;
