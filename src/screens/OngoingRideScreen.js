import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import theme from '../constants/theme';
import { moderateScale, verticalScale } from '../utils/responsive';
import { useAppContext } from '../context/AppContext';
import Button from '../components/Button';
import Card from '../components/Card';
import * as Location from 'expo-location';
import DriverLeafletMap from '../components/DriverLeafletMap';

const OngoingRideScreen = ({ navigation }) => {
  const { currentRide, completeRide, rideState } = useAppContext();
  const [distance, setDistance] = useState(null);
  const [time, setTime] = useState(null);
  const [driverLocation, setDriverLocation] = useState(null);
  const [routeCoordinates, setRouteCoordinates] = useState(null);

  useEffect(() => {
    let locationSubscription;

    const startTracking = async () => {
      if (!currentRide || !currentRide.drop_lat || rideState !== 'ONGOING') return;

      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') return;

      locationSubscription = await Location.watchPositionAsync(
        { accuracy: Location.Accuracy.High, distanceInterval: 5, timeInterval: 5000 },
        async (position) => {
          const driverLoc = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          };

          setDriverLocation({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          });

          const dropLoc = {
            lat: parseFloat(currentRide.drop_lat),
            lng: parseFloat(currentRide.drop_lng),
          };

          const result = await getLiveRoute(driverLoc, dropLoc);
          if (result) {
            setDistance(result.distance);
            setTime(result.duration);
            if (result.coords) {
              setRouteCoordinates(result.coords);
            }
          }
        }
      );
    };

    startTracking();
    return () => { if (locationSubscription) locationSubscription.remove(); };
  }, [currentRide, rideState]);

  const getLiveRoute = async (driverLoc, dropLoc) => {
    try {
      const url = `https://router.project-osrm.org/route/v1/driving/${driverLoc.lng},${driverLoc.lat};${dropLoc.lng},${dropLoc.lat}?overview=full&geometries=geojson`;
      const res = await fetch(url);
      const data = await res.json();
      if (data.routes && data.routes.length > 0) {
        let routeCoords = null;
        if (data.routes[0].geometry && data.routes[0].geometry.coordinates) {
          routeCoords = data.routes[0].geometry.coordinates.map((c) => [c[1], c[0]]);
        }
        return {
          distance: (data.routes[0].distance / 1000).toFixed(2),
          duration: (data.routes[0].duration / 60).toFixed(1),
          coords: routeCoords
        };
      }
      return null;
    } catch (e) {
      console.log('OSRM error:', e);
      return null;
    }
  };

  const handleEndRide = async () => {
    await completeRide();
    navigation.replace('RideCompletedScreen');
  };

  if (!currentRide) return null;

  const dropMarker = currentRide.drop_lat
    ? { latitude: parseFloat(currentRide.drop_lat), longitude: parseFloat(currentRide.drop_lng) }
    : null;

  return (
    <View style={styles.container}>
      {/* OSM Map */}
      <View style={styles.mapContainer}>
        <DriverLeafletMap
          userLocation={driverLocation}
          markerLocation={dropMarker}
          markerType="drop"
          markerLabel={currentRide.drop_address || 'Drop Location'}
          routeCoordinates={routeCoordinates}
          mapStyle={{ flex: 1 }}
        />
      </View>

      {/* Bottom Sheet Details */}
      <View style={styles.bottomSheet}>
        <View style={styles.driverIndicator} />

        <View style={styles.headerRow}>
          <View>
            <Text style={styles.timeText}>
              {time !== null ? `${time} mins` : '-- mins'}
              <Text style={styles.distText}>
                {distance !== null ? ` • ${distance} km` : ' • -- km'}
              </Text>
            </Text>
            <Text style={styles.routeStatus}>
              {time !== null ? 'Navigating to drop location' : 'Calculating route...'}
            </Text>
          </View>
        </View>

        <Card style={styles.detailsCard}>
          <View style={styles.locationRow}>
            <View style={[styles.dot, styles.dropDot]} />
            <Text style={styles.locationText} numberOfLines={2}>
              {currentRide.drop_address}
            </Text>
          </View>
        </Card>

        <Button
          title="END RIDE"
          onPress={handleEndRide}
          type="danger"
          style={styles.actionBtn}
          disabled={rideState !== 'ONGOING'}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  mapContainer: { flex: 1 },
  bottomSheet: {
    backgroundColor: theme.colors.card,
    borderTopLeftRadius: moderateScale(24),
    borderTopRightRadius: moderateScale(24),
    padding: theme.spacing.large,
    paddingBottom: moderateScale(30),
    ...theme.layouts.shadow,
    elevation: 20,
  },
  driverIndicator: {
    width: moderateScale(40),
    height: moderateScale(5),
    backgroundColor: theme.colors.border,
    borderRadius: moderateScale(3),
    alignSelf: 'center',
    marginBottom: moderateScale(20),
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: verticalScale(20),
  },
  timeText: { fontSize: theme.fontSizes.xxlarge, fontFamily: theme.typography.bold, color: theme.colors.success },
  distText: { fontSize: theme.fontSizes.xlarge, color: theme.colors.textSecondary, fontFamily: theme.typography.regular },
  routeStatus: { fontSize: theme.fontSizes.medium, fontFamily: theme.typography.regular, color: theme.colors.textSecondary, marginTop: moderateScale(4) },
  detailsCard: {
    backgroundColor: theme.colors.greyLayout,
    padding: theme.spacing.medium,
    marginBottom: verticalScale(20),
    shadowOpacity: 0,
    elevation: 0,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.layouts.borderRadius,
  },
  locationRow: { flexDirection: 'row', alignItems: 'center' },
  dot: { width: moderateScale(10), height: moderateScale(10), borderRadius: moderateScale(5), marginRight: theme.spacing.medium },
  dropDot: { backgroundColor: theme.colors.error },
  locationText: { flex: 1, fontSize: theme.fontSizes.large, color: theme.colors.text, fontFamily: theme.typography.medium },
  actionBtn: { backgroundColor: theme.colors.error },
});

export default OngoingRideScreen;
