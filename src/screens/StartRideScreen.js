import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import theme from '../constants/theme';
import { moderateScale, verticalScale } from '../utils/responsive';
import { useAppContext } from '../context/AppContext';
import { MaterialIcons } from '@expo/vector-icons';
import Button from '../components/Button';
import Input from '../components/Input';
import Card from '../components/Card';
import OTPInput from '../components/OTPInput';
import DriveRideScreen from './NavigateToPickupScreen';
import RideCancelledModal from '../components/RideCancelledModal';
import socket from '../services/socket';

const StartRideScreen = ({ navigation }) => {
  const { 
    currentRide, 
    startRide,
    cancelModalVisible,
    cancelledBy,
    handleCancelConfirm
  } = useAppContext();
  const [otp, setOtp] = useState('');

  const handleStartRide = async () => {
    if (otp.length === 4) {
      const rideId = currentRide?.id;
      console.log("START RIDE HIT", rideId);
      const success = await startRide(otp);
      if (success) {
        if (!socket.connected) {
          socket.connect();
        }
        socket.emit("ride_started", {
          ride_id: currentRide.id
        });
        navigation.replace('RideOngoingScreen');
      }
    }
  };

  const handleCancel = () => {
    navigation.goBack();
  };

  if (!currentRide) return null;

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        <ScrollView 
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <TouchableOpacity style={styles.cancelBtn} onPress={handleCancel}>
            <MaterialIcons name="arrow-back" size={moderateScale(24)} color={theme.colors.text} />
          </TouchableOpacity>

          <View style={styles.header}>
            <Text style={styles.title}>Start Ride</Text>
            <Text style={styles.subtitle}>Enter the 4-digit OTP provided by the customer to start the ride.</Text>
          </View>

          <Card style={styles.card}>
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

            <View style={styles.divider} />

            <View style={styles.otpSection}>
              <Text style={styles.otpLabel}>Customer OTP</Text>
              <OTPInput
                length={4}
                value={otp}
                onChangeText={setOtp}
              />
            </View>
          </Card>
        </ScrollView>

        <View style={styles.bottomNav}>
          <Button
            title="START RIDE"
            onPress={handleStartRide}
            disabled={otp.length < 4}
            style={styles.startBtn}
          />
        </View>
      </KeyboardAvoidingView>

      {/* Premium Ride Cancelled Modal (Global Context) */}
      <RideCancelledModal
        visible={cancelModalVisible}
        userName={cancelledBy}
        onConfirm={() => handleCancelConfirm(navigation)}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    padding: theme.spacing.large,
    flexGrow: 1,
  },
  cancelBtn: {
    position: 'absolute',
    top: moderateScale(20),
    left: moderateScale(20),
    zIndex: 10,
    padding: moderateScale(10),
    backgroundColor: theme.colors.card,
    borderRadius: moderateScale(20),
    ...theme.layouts.shadow,
  },
  header: {
    marginBottom: verticalScale(30),
    marginTop: verticalScale(60),
    paddingHorizontal: theme.spacing.small,
  },
  title: {
    fontSize: theme.fontSizes.header,
    fontFamily: theme.typography.bold,
    color: theme.colors.primary,
    marginBottom: theme.spacing.xs,
  },
  subtitle: {
    fontSize: theme.fontSizes.large,
    fontFamily: theme.typography.regular,
    color: theme.colors.textSecondary,
    lineHeight: moderateScale(22),
  },
  card: {
    padding: theme.spacing.large,
    borderRadius: theme.layouts.borderRadiusLarge,
  },
  locationContainer: {
    marginBottom: verticalScale(20),
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dot: {
    width: moderateScale(10),
    height: moderateScale(10),
    borderRadius: moderateScale(5),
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
    height: verticalScale(20),
    backgroundColor: theme.colors.border,
    marginLeft: moderateScale(4),
    marginVertical: moderateScale(2),
  },
  locationText: {
    flex: 1,
    fontSize: theme.fontSizes.large,
    color: theme.colors.text,
    fontFamily: theme.typography.medium,
  },
  divider: {
    height: 1,
    backgroundColor: theme.colors.border,
    marginVertical: verticalScale(20),
  },
  otpSection: {
    alignItems: 'center',
  },
  otpLabel: {
    fontSize: theme.fontSizes.medium,
    color: theme.colors.textSecondary,
    marginBottom: verticalScale(10),
    fontFamily: theme.typography.semiBold,
  },
  bottomNav: {
    padding: theme.spacing.large,
    paddingBottom: moderateScale(30),
    backgroundColor: theme.colors.background,
  },
  startBtn: {
    backgroundColor: theme.colors.success,
    height: verticalScale(56),
  }
});

export default StartRideScreen;
