import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import theme from '../constants/theme';
import { moderateScale, verticalScale, scale } from '../utils/responsive';
import { useAppContext } from '../context/AppContext';
import { MaterialIcons } from '@expo/vector-icons';
import Card from '../components/Card';
import api from '../services/api';
import socket from '../services/socket';

const RideSummaryScreen = ({ navigation }) => {
  const { currentRide, paymentStatus, setPaymentStatus } = useAppContext();
  const [rideStatus, setRideStatus] = useState('completed');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 1. Initial Load
    const fetchRideDetails = async () => {
      try {
        const response = await api.get('/ride/get_current.php');
        const data = response.data;
        
        console.log("Driver Data Initial Load:", data);
        
        if (data.success && data.ride) {
          const currentStatus = data.ride.status;
          setRideStatus(currentStatus);
          
          if (data.ride.payment_status === 'paid') {
            setPaymentStatus('paid');
            setTimeout(() => {
              navigation.replace('DriverRating');
            }, 2000);
          } else {
            setPaymentStatus('pending');
          }
        }
      } catch (error) {
        console.error("Error fetching initial payment status:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchRideDetails();
  }, [navigation, setPaymentStatus]);

  // Effect to handle navigation when payment is paid (Global state change)
  useEffect(() => {
    if (paymentStatus === 'paid') {
      const timer = setTimeout(() => {
        navigation.replace('DriverRating');
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [paymentStatus, navigation]);

  if (!currentRide) return null;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View style={[styles.statusIcon, paymentStatus === 'paid' ? styles.successIcon : styles.pendingIcon]}>
            {paymentStatus === 'paid' ? (
              <MaterialIcons name="check" size={moderateScale(40)} color={theme.colors.card} />
            ) : (
              <ActivityIndicator size="large" color={theme.colors.card} />
            )}
          </View>
          <Text style={styles.title}>
            {paymentStatus === "paid" ? "Cash Collected ✅" : "Cash Pending ⏳"}
          </Text>
          <Text style={styles.fareAmount}>
            ₹{currentRide.fare || currentRide.estimatedEarnings || '0.00'}
          </Text>
          <View style={styles.paymentMethod}>
            <MaterialIcons name="payments" size={moderateScale(16)} color={theme.colors.textSecondary} />
            <Text style={styles.paymentText}>
              {paymentStatus === 'paid' ? 'Payment Received' : 'Waiting for Passenger...'}
            </Text>
          </View>
        </View>

        <Card style={styles.detailsCard}>
          <View style={styles.detailRow}>
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>Distance</Text>
              <Text style={styles.detailValue}>{currentRide.distance} km</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>Ride ID</Text>
              <Text style={styles.detailValue}>#{currentRide.id}</Text>
            </View>
          </View>
        </Card>

        <Card style={styles.locationCard}>
          <View style={styles.locationContainer}>
            <View style={styles.locationRow}>
              <View style={[styles.dot, styles.pickupDot]} />
              <Text style={styles.locationText} numberOfLines={2}>{currentRide.pickup_address}</Text>
            </View>
            <View style={styles.line} />
            <View style={styles.locationRow}>
              <View style={[styles.dot, styles.dropDot]} />
              <Text style={styles.locationText} numberOfLines={2}>{currentRide.drop_address}</Text>
            </View>
          </View>
        </Card>

        {!loading && paymentStatus === 'pending' && (
          <View style={styles.waitingNotice}>
            <MaterialIcons name="info-outline" size={moderateScale(20)} color={theme.colors.textSecondary} />
            <Text style={styles.noticeText}>Please wait while the passenger completes the payment on their screen.</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  scrollContent: {
    padding: theme.spacing.large,
    flexGrow: 1,
  },
  header: {
    alignItems: 'center',
    marginVertical: verticalScale(30),
  },
  statusIcon: {
    width: moderateScale(70),
    height: moderateScale(70),
    borderRadius: moderateScale(35),
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: theme.spacing.medium,
    elevation: 4,
    ...theme.layouts.shadow,
  },
  successIcon: {
    backgroundColor: theme.colors.success,
  },
  pendingIcon: {
    backgroundColor: theme.colors.primary,
  },
  title: {
    fontSize: theme.fontSizes.xxlarge,
    fontFamily: theme.typography.bold,
    color: theme.colors.primary,
    marginBottom: theme.spacing.xs,
  },
  fareAmount: {
    fontSize: moderateScale(48),
    fontFamily: theme.typography.bold,
    color: theme.colors.text,
    marginBottom: theme.spacing.small,
  },
  paymentMethod: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.greyLayout,
    paddingHorizontal: theme.spacing.medium,
    paddingVertical: moderateScale(8),
    borderRadius: moderateScale(20),
  },
  paymentText: {
    fontSize: theme.fontSizes.small,
    color: theme.colors.textSecondary,
    marginLeft: moderateScale(6),
    fontFamily: theme.typography.medium,
  },
  detailsCard: {
    padding: 0,
    marginBottom: theme.spacing.medium,
    overflow: 'hidden',
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  detailItem: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: verticalScale(16),
  },
  detailLabel: {
    fontSize: theme.fontSizes.small,
    color: theme.colors.textSecondary,
    marginBottom: moderateScale(4),
    fontFamily: theme.typography.regular,
  },
  detailValue: {
    fontSize: theme.fontSizes.large,
    fontFamily: theme.typography.bold,
    color: theme.colors.text,
  },
  divider: {
    width: 1,
    height: '60%',
    backgroundColor: theme.colors.border,
  },
  locationCard: {
    marginBottom: theme.spacing.large,
    padding: theme.spacing.large,
  },
  locationContainer: {},
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dot: {
    width: moderateScale(10),
    height: moderateScale(10),
    borderRadius: moderateScale(5),
    marginRight: moderateScale(12),
  },
  pickupDot: {
    backgroundColor: theme.colors.success,
  },
  dropDot: {
    backgroundColor: theme.colors.error,
  },
  line: {
    width: moderateScale(2),
    height: verticalScale(24),
    backgroundColor: theme.colors.border,
    marginLeft: moderateScale(4),
    marginVertical: moderateScale(2),
  },
  locationText: {
    flex: 1,
    fontSize: theme.fontSizes.medium,
    color: theme.colors.text,
    fontFamily: theme.typography.medium,
  },
  waitingNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.greyLayout,
    padding: theme.spacing.medium,
    borderRadius: theme.layouts.borderRadius,
    marginTop: theme.spacing.small,
  },
  noticeText: {
    flex: 1,
    fontSize: theme.fontSizes.small,
    color: theme.colors.textSecondary,
    marginLeft: moderateScale(10),
    lineHeight: moderateScale(18),
    fontFamily: theme.typography.regular,
  }
});

export default RideSummaryScreen;

