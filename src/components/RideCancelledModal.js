import React from 'react';
import { View, Text, StyleSheet, Modal } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import theme from '../constants/theme';
import { moderateScale, verticalScale } from '../utils/responsive';
import Button from './Button';

const RideCancelledModal = ({ visible, onConfirm, userName }) => {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
    >
      <View style={styles.overlay}>
        <View style={styles.modalContainer}>
          <View style={styles.iconContainer}>
            <View style={styles.iconCircle}>
              <MaterialIcons name="error-outline" size={moderateScale(50)} color={theme.colors.error} />
            </View>
          </View>

          <Text style={styles.title}>Ride Cancelled</Text>
          <Text style={styles.message}>
            {userName ? `${userName}` : 'The passenger'} has cancelled the ride request.
          </Text>

          <Button
            title="OK"
            onPress={onConfirm}
            style={styles.button}
          />
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    width: '85%',
    maxWidth: 400,
    backgroundColor: theme.colors.card,
    borderRadius: moderateScale(24),
    padding: theme.spacing.large,
    alignItems: 'center',
    ...theme.layouts.shadowStrong,
  },
  iconContainer: {
    marginBottom: moderateScale(20),
  },
  iconCircle: {
    width: moderateScale(90),
    height: moderateScale(90),
    borderRadius: moderateScale(45),
    backgroundColor: theme.colors.greyLayout,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  title: {
    fontSize: theme.fontSizes.xxlarge,
    fontFamily: theme.typography.bold,
    color: theme.colors.text,
    marginBottom: moderateScale(12),
  },
  message: {
    fontSize: theme.fontSizes.large,
    fontFamily: theme.typography.regular,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    lineHeight: moderateScale(24),
    marginBottom: moderateScale(30),
    paddingHorizontal: moderateScale(10),
  },
  button: {
    backgroundColor: theme.colors.error,
    borderRadius: theme.layouts.borderRadiusLarge,
    minHeight: verticalScale(56),
  }
});

export default RideCancelledModal;
