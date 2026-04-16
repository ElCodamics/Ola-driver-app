import React, { useState } from 'react';
import { View, Text, StyleSheet, KeyboardAvoidingView, Platform, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import theme from '../constants/theme';
import { moderateScale, verticalScale, scale } from '../utils/responsive';
import Input from '../components/Input';
import Button from '../components/Button';
import Card from '../components/Card';
import OTPInput from '../components/OTPInput';
import { useAuth } from '../context/AuthContext';

const LoginScreen = ({ navigation }) => {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const { sendOtp, verifyOtp } = useAuth();

  const handleSendOtp = async () => {
    if (phoneNumber.length >= 10) {
      setLoading(true);
      try {
        const data = await sendOtp(phoneNumber);
        if (data.success) {
          setOtpSent(true);
          // Removed auto-populate for production readiness
        } else {
          Alert.alert("Error", data.message);
        }
      } catch (err) {
        Alert.alert("Network Error", "Could not send OTP");
      } finally {
        setLoading(false);
      }
    }
  };

  const handleVerifyOtp = async () => {
    if (otp.length === 4) {
      setLoading(true);
      try {
        const data = await verifyOtp(phoneNumber, otp);
        // data contains { success, driver, token }
        if (data.driver && data.driver.name === null) {
          // If name is null, it's a new registration
          navigation.replace('DocumentUpload');
        } else {
          navigation.replace('MainTabs');
        }
      } catch (err) {
        // err is the error object thrown by ApiService/AuthContext
        const errorMessage = err.message || err.toString();
        Alert.alert("Invalid OTP", errorMessage);
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <View style={styles.header}>
          <Text style={styles.title}>Welcome back</Text>
          <Text style={styles.subtitle}>Enter your details to login to your Driver account</Text>
        </View>

        <Card style={styles.card}>
          {!otpSent ? (
            <View>
              <Input
                label="Phone Number"
                placeholder="Enter your 10-digit number"
                keyboardType="phone-pad"
                value={phoneNumber}
                onChangeText={setPhoneNumber}
                icon="phone"
                maxLength={10}
              />
              <Button
                title={loading ? "Sending..." : "Send OTP"}
                onPress={handleSendOtp}
                disabled={phoneNumber.length < 10 || loading}
                style={styles.button}
              />
            </View>
          ) : (
            <View>
              <Text style={styles.otpLabel}>Enter OTP sent to +91 {phoneNumber}</Text>
              <OTPInput
                length={4}
                value={otp}
                onChangeText={setOtp}
              />
              <Button
                title={loading ? "Verifying..." : "Verify OTP"}
                onPress={handleVerifyOtp}
                disabled={otp.length < 4 || loading}
                style={styles.button}
              />
              {/* <Button
                title="Change Phone Number"
                type="outline"
                onPress={() => setOtpSent(false)}
                style={styles.changeBtn}
              /> */}
            </View>
          )}
        </Card>
      </KeyboardAvoidingView>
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
    padding: theme.spacing.large,
    justifyContent: 'center',
  },
  header: {
    marginBottom: verticalScale(40),
  },
  title: {
    fontSize: theme.fontSizes.header,
    fontFamily: theme.typography.bold,
    color: theme.colors.primary,
    marginBottom: theme.spacing.small,
  },
  subtitle: {
    fontSize: theme.fontSizes.large,
    fontFamily: theme.typography.regular,
    color: theme.colors.textSecondary,
    lineHeight: verticalScale(24),
  },
  card: {
    padding: theme.spacing.large,
  },
  button: {
    marginTop: moderateScale(10),
  },
  otpLabel: {
    fontSize: theme.fontSizes.medium,
    fontFamily: theme.typography.regular,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.medium,
    textAlign: 'center',
  },
  changeBtn: {
    marginTop: moderateScale(15),
  }
});

export default LoginScreen;

