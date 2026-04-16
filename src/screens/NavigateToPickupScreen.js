import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Linking, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import theme from '../constants/theme';
import { moderateScale, verticalScale } from '../utils/responsive';
import { useAppContext } from '../context/AppContext';
import { MaterialIcons } from '@expo/vector-icons';
import Button from '../components/Button';
import Card from '../components/Card';
import RideCancelledModal from '../components/RideCancelledModal';
import * as Location from 'expo-location';
import DriverLeafletMap from '../components/DriverLeafletMap';

const NavigateToPickupScreen = ({ navigation }) => {
  const {
    currentRide,
    arriveAtPickup,
    cancelModalVisible,
    cancelledBy,
    handleCancelConfirm
  } = useAppContext();

  const [driverLocation, setDriverLocation] = useState(null);
  const [routeCoordinates, setRouteCoordinates] = useState(null);

  useEffect(() => {
    let sub;
    const startTracking = async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') return;

      sub = await Location.watchPositionAsync(
        { accuracy: Location.Accuracy.High, distanceInterval: 5, timeInterval: 5000 },
        (pos) => {
          setDriverLocation({
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
          });
        }
      );
    };
    startTracking();
    return () => { if (sub) sub.remove(); };
  }, []);

  const pickupMarker = currentRide?.pickup_lat
    ? { latitude: parseFloat(currentRide.pickup_lat), longitude: parseFloat(currentRide.pickup_lng) }
    : null;

  useEffect(() => {
    if (driverLocation && pickupMarker && !routeCoordinates) {
      const fetchRoute = async () => {
        try {
          const url = `https://router.project-osrm.org/route/v1/driving/${driverLocation.longitude},${driverLocation.latitude};${pickupMarker.longitude},${pickupMarker.latitude}?overview=full&geometries=geojson`;
          const res = await fetch(url);
          const data = await res.json();
          if (data.routes && data.routes.length > 0) {
            const coords = data.routes[0].geometry.coordinates.map(c => [c[1], c[0]]);
            setRouteCoordinates(coords);
          }
        } catch (e) {
          console.log('Routing error:', e);
        }
      };
      fetchRoute();
    }
  }, [driverLocation, pickupMarker, routeCoordinates]);

  const handleArrived = () => {
    arriveAtPickup();
    navigation.replace('StartRide');
  };

  const handleCancel = () => navigation.goBack();

  const handleCall = () => {
    if (currentRide?.user_phone) {
      Linking.openURL(`tel:${currentRide.user_phone}`).catch(() => {
        Alert.alert("Error", "Unable to open dialer.");
      });
    } else {
      Alert.alert("Error", "Phone number not available.");
    }
  };

  if (!currentRide) return null;

  return (
    <View style={styles.container}>
      {/* OSM Map (Leaflet) */}
      <View style={styles.mapContainer}>
        <DriverLeafletMap
          userLocation={driverLocation}
          markerLocation={pickupMarker}
          markerType="pickup"
          markerLabel={currentRide.pickup_address || 'Pickup'}
          routeCoordinates={routeCoordinates}
          mapStyle={{ flex: 1 }}
        />

        {/* Back/Cancel Button */}
        <SafeAreaView style={styles.topContainer}>
          <TouchableOpacity style={styles.cancelBtn} onPress={handleCancel}>
            <MaterialIcons name="close" size={moderateScale(24)} color={theme.colors.text} />
          </TouchableOpacity>
        </SafeAreaView>
      </View>

      {/* Bottom Sheet Details */}
      <View style={styles.bottomSheet}>
        <View style={styles.driverIndicator} />

        <View style={styles.tripStatsBar}>
          <View style={styles.statItem}>
            <MaterialIcons name="access-time" size={moderateScale(18)} color={theme.colors.success} />
            <Text style={styles.statLabel}>ETA</Text>
            <Text style={styles.statValue}>{currentRide.eta_minutes || currentRide.eta || '0'} MIN</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <MaterialIcons name="straighten" size={moderateScale(18)} color={theme.colors.textSecondary} />
            <Text style={styles.statLabel}>Distance</Text>
            <Text style={styles.statValue}>{currentRide.distance} Km</Text>
          </View>
        </View>

        <View style={styles.infoContainer}>
          <Card style={styles.locationCard}>
            <View style={styles.locationHeader}>
              <View style={[styles.dot, styles.pickupDot]} />
              <Text style={styles.infoHeading}>PICKUP LOCATION</Text>
            </View>
            <Text style={styles.locationText} numberOfLines={2}>
              {currentRide.pickup_address}
            </Text>
          </Card>

          <View style={styles.customerCard}>
            <View style={styles.customerInfo}>
              <View style={styles.avatar}>
                <MaterialIcons name="person" size={moderateScale(28)} color={theme.colors.card} />
              </View>
              <View style={styles.customerDetails}>
                <Text style={styles.customerLabel}>PASSENGER</Text>
                <Text style={styles.customerName}>{currentRide.user_name}</Text>
              </View>
            </View>
            
            <TouchableOpacity onPress={handleCall} style={styles.callActionButton}>
              <MaterialIcons name="call" size={moderateScale(24)} color={theme.colors.card} />
            </TouchableOpacity>
          </View>
        </View>

        <Button
          title="I Am ARRIVED"
          onPress={handleArrived}
          style={styles.actionBtn}
          textStyle={styles.actionBtnText}
        />
      </View>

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
  container: { flex: 1, backgroundColor: theme.colors.background },
  mapContainer: { flex: 1 },
  topContainer: {
    position: 'absolute',
    top: moderateScale(20),
    left: moderateScale(20),
  },
  cancelBtn: {
    width: moderateScale(44),
    height: moderateScale(44),
    backgroundColor: theme.colors.card,
    borderRadius: moderateScale(22),
    justifyContent: 'center',
    alignItems: 'center',
    ...theme.layouts.shadowStrong,
  },
  bottomSheet: {
    backgroundColor: theme.colors.card,
    borderTopLeftRadius: moderateScale(30),
    borderTopRightRadius: moderateScale(30),
    padding: theme.spacing.large,
    paddingBottom: moderateScale(30),
    ...theme.layouts.shadowStrong,
    elevation: 25,
  },
  driverIndicator: {
    width: moderateScale(40),
    height: moderateScale(4),
    backgroundColor: theme.colors.border,
    borderRadius: moderateScale(2),
    alignSelf: 'center',
    marginBottom: moderateScale(20),
  },
  tripStatsBar: {
    flexDirection: 'row',
    backgroundColor: theme.colors.greyLayout,
    borderRadius: theme.layouts.borderRadiusLarge,
    paddingVertical: moderateScale(15),
    marginBottom: moderateScale(20),
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statDivider: {
    width: 1,
    height: '60%',
    backgroundColor: theme.colors.border,
    alignSelf: 'center',
  },
  statLabel: {
    fontSize: moderateScale(10),
    fontFamily: theme.typography.semiBold,
    color: theme.colors.textSecondary,
    marginTop: moderateScale(4),
    textTransform: 'uppercase',
  },
  statValue: {
    fontSize: moderateScale(18),
    fontFamily: theme.typography.bold,
    color: theme.colors.text,
    marginTop: moderateScale(2),
  },
  infoContainer: {
    marginBottom: moderateScale(20),
  },
  locationCard: {
    backgroundColor: theme.colors.card,
    padding: theme.spacing.medium,
    borderRadius: theme.layouts.borderRadiusLarge,
    borderWidth: 1,
    borderColor: theme.colors.border,
    marginBottom: moderateScale(15),
    shadowOpacity: 0, 
    elevation: 0,
  },
  locationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: moderateScale(8),
  },
  infoHeading: {
    fontSize: moderateScale(11),
    fontFamily: theme.typography.bold,
    color: theme.colors.textSecondary,
    letterSpacing: 1,
  },
  dot: { width: moderateScale(8), height: moderateScale(8), borderRadius: moderateScale(4), marginRight: moderateScale(8) },
  pickupDot: { backgroundColor: theme.colors.success },
  locationText: { 
    fontSize: theme.fontSizes.medium, 
    color: theme.colors.text, 
    fontFamily: theme.typography.medium,
    lineHeight: moderateScale(20),
  },
  customerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: theme.colors.background,
    padding: moderateScale(15),
    borderRadius: theme.layouts.borderRadiusLarge,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  customerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatar: {
    width: moderateScale(50),
    height: moderateScale(50),
    borderRadius: moderateScale(25),
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: moderateScale(15),
  },
  customerDetails: {
    flex: 1,
  },
  customerLabel: {
    fontSize: moderateScale(10),
    fontFamily: theme.typography.bold,
    color: theme.colors.textSecondary,
    letterSpacing: 0.5,
  },
  customerName: { 
    fontSize: theme.fontSizes.large, 
    fontFamily: theme.typography.bold, 
    color: theme.colors.text,
    marginTop: moderateScale(2),
  },
  callActionButton: {
    width: moderateScale(48),
    height: moderateScale(48),
    borderRadius: moderateScale(24),
    backgroundColor: theme.colors.success,
    justifyContent: 'center',
    alignItems: 'center',
    ...theme.layouts.shadow,
  },
  actionBtn: { 
    backgroundColor: theme.colors.primary,
    height: moderateScale(56),
    borderRadius: theme.layouts.borderRadiusLarge,
  },
  actionBtnText: {
    fontSize: moderateScale(16),
    fontFamily: theme.typography.bold,
    letterSpacing: 1,
  },
});

export default NavigateToPickupScreen;
