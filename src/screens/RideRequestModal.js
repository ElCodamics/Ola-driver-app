import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity } from 'react-native';
import theme from '../constants/theme';
import { useAppContext } from '../context/AppContext';
import { MaterialIcons } from '@expo/vector-icons';
import Button from '../components/Button';
import Card from '../components/Card';
import * as Progress from 'react-native-progress';
import { moderateScale, verticalScale, scale } from '../utils/responsive';

const TIMER_SECONDS = 15;

const RideRequestModal = ({ navigation }) => {
  const { rideState, currentRide, acceptRide, rejectRide } = useAppContext();
  console.log(currentRide);
  const [timeLeft, setTimeLeft] = useState(TIMER_SECONDS);

  useEffect(() => {
    let interval = null;
    if (rideState === 'REQUESTED' && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && rideState === 'REQUESTED') {
      handleReject(); // Auto reject when time is up
    }

    return () => clearInterval(interval);
  }, [rideState, timeLeft]);

  // Reset timer when a new request comes in
  useEffect(() => {
    if (rideState === 'REQUESTED') {
      setTimeLeft(TIMER_SECONDS);
    }
  }, [rideState]);

  const handleAccept = () => {
    acceptRide();
    // Navigate to Pickup Screen
    navigation.navigate('NavigateToPickup');
  };

  const handleReject = () => {
    rejectRide();
  };

  if (rideState !== 'REQUESTED' || !currentRide) return null;

  return (
    <View style={styles.overlay}>
      <View style={styles.modalContainer}>
        {/* Progress bar at the top representing time left */}
        <Progress.Bar 
          progress={timeLeft / TIMER_SECONDS} 
          width={null} 
          height={6} 
          color={theme.colors.primary} 
          unfilledColor={theme.colors.border}
          borderWidth={0}
          borderRadius={0}
        />
        
        <View style={styles.content}>
          <Text style={styles.headerTitle}>New Ride Request</Text>
          <Text style={styles.timerText}>{timeLeft} seconds left</Text>

          <View style={styles.rideInfoContainer}>
            {/* Pickup */}
            <View style={styles.locationRow}>
              <View style={[styles.dot, styles.pickupDot]} />
              <View style={styles.locationTextContainer}>
                <Text style={styles.locationTitle}>Pickup</Text>
                <Text style={styles.locationDesc} numberOfLines={2}>{currentRide.pickup_address}</Text>
              </View>
            </View>

            {/* Connecting Line */}
            <View style={styles.line} />

            {/* Drop */}
            <View style={styles.locationRow}>
              <View style={[styles.dot, styles.dropDot]} />
              <View style={styles.locationTextContainer}>
                <Text style={styles.locationTitle}>Drop</Text>
                <Text style={styles.locationDesc} numberOfLines={2}>{currentRide.drop_address}</Text>
              </View>
            </View>
          </View>

          <Card style={styles.detailsCard}>
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>Estimated Fare</Text>
              <Text style={styles.detailValue}>{currentRide.fare}</Text>
            </View>
            <View style={styles.detailDivider} />
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>Distance</Text>
              <Text style={styles.detailValue}>{currentRide.distance}</Text>
            </View>
          </Card>

          <View style={styles.buttonRow}>
            <Button
              title="Reject"
              type="danger"
              onPress={handleReject}
              style={[styles.actionBtn, styles.rejectBtn]}
              fullWidth={false}
            />
            <Button
              title="Accept"
              onPress={handleAccept}
              style={[styles.actionBtn, styles.acceptBtn]}
              fullWidth={false}
            />
          </View>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing.large,
    zIndex: 1000,
  },
  modalContainer: {
    width: '100%',
    maxWidth: scale(450),
    backgroundColor: theme.colors.card,
    borderRadius: theme.layouts.borderRadiusLarge,
    overflow: 'hidden',
    ...theme.layouts.shadowStrong,
  },
  content: {
    padding: theme.spacing.large,
  },
  headerTitle: {
    fontSize: theme.fontSizes.xxlarge,
    fontFamily: theme.typography.bold,
    color: theme.colors.primary,
    textAlign: 'center',
    marginBottom: theme.spacing.xs,
  },
  timerText: {
    fontSize: theme.fontSizes.medium,
    color: theme.colors.error,
    textAlign: 'center',
    fontFamily: theme.typography.semiBold,
    marginBottom: theme.spacing.large,
  },
  rideInfoContainer: {
    marginBottom: theme.spacing.large,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  dot: {
    width: moderateScale(10),
    height: moderateScale(10),
    borderRadius: moderateScale(5),
    marginTop: moderateScale(6),
    marginRight: theme.spacing.medium,
  },
  pickupDot: {
    backgroundColor: theme.colors.success,
  },
  dropDot: {
    backgroundColor: theme.colors.error,
  },
  line: {
    width: 2,
    height: verticalScale(35),
    backgroundColor: theme.colors.border,
    marginLeft: moderateScale(4),
    marginVertical: moderateScale(4),
  },
  locationTextContainer: {
    flex: 1,
  },
  locationTitle: {
    fontSize: theme.fontSizes.small,
    color: theme.colors.textSecondary,
    fontFamily: theme.typography.medium,
    marginBottom: theme.spacing.xs,
  },
  locationDesc: {
    fontSize: theme.fontSizes.large,
    color: theme.colors.text,
    fontFamily: theme.typography.semiBold,
  },
  detailsCard: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: moderateScale(16),
    marginBottom: theme.spacing.xlarge,
    backgroundColor: theme.colors.greyLayout,
    elevation: 0,
    shadowOpacity: 0,
    borderRadius: theme.layouts.borderRadius,
  },
  detailItem: {
    alignItems: 'center',
    flex: 1,
  },
  detailLabel: {
    fontSize: theme.fontSizes.small,
    color: theme.colors.textSecondary,
    marginBottom: moderateScale(4),
    fontFamily: theme.typography.medium,
  },
  detailValue: {
    fontSize: theme.fontSizes.xxlarge,
    fontFamily: theme.typography.bold,
    color: theme.colors.text,
  },
  detailDivider: {
    width: 1,
    height: '100%',
    backgroundColor: theme.colors.border,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionBtn: {
    flex: 1,
    height: verticalScale(54),
  },
  rejectBtn: {
    marginRight: theme.spacing.small,
    backgroundColor: theme.colors.error,
  },
  acceptBtn: {
    marginLeft: theme.spacing.small,
    backgroundColor: theme.colors.online,
  }
});

export default RideRequestModal;
