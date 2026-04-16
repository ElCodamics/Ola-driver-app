import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator } from 'react-native';
import theme from '../constants/theme';
import { verticalScale, moderateScale } from '../utils/responsive';

const Button = ({
  title,
  onPress,
  type = 'primary', // primary, secondary, outline, danger
  style,
  textStyle,
  disabled = false,
  loading = false,
  fullWidth = true
}) => {
  const getBackgroundStyle = () => {
    switch (type) {
      case 'secondary': return styles.secondary;
      case 'outline': return styles.outline;
      case 'danger': return styles.danger;
      default: return styles.primary;
    }
  };

  const getTextStyle = () => {
    switch (type) {
      case 'secondary': return styles.textSecondary;
      case 'outline': return styles.textOutline;
      case 'danger': return styles.textDanger;
      default: return styles.textPrimary;
    }
  };

  return (
    <TouchableOpacity
      style={[
        styles.button,
        getBackgroundStyle(),
        fullWidth && styles.fullWidth,
        (disabled || loading) && styles.disabled,
        style
      ]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
    >
      {loading ? (
        <ActivityIndicator color={type === 'outline' ? theme.colors.primary : theme.colors.card} />
      ) : (
        <Text style={[styles.text, getTextStyle(), textStyle]}>
          {title}
        </Text>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    minHeight: verticalScale(50),
    borderRadius: theme.layouts.borderRadius,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.large,
    paddingVertical: moderateScale(14),
    flexDirection: 'row',
  },
  fullWidth: {
    width: '100%',
  },
  primary: {
    backgroundColor: theme.colors.primary,
  },
  secondary: {
    backgroundColor: theme.colors.secondary,
  },
  outline: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  danger: {
    backgroundColor: theme.colors.error,
    ...theme.layouts.shadow,
  },
  disabled: {
    opacity: 0.6,
  },
  text: {
    fontSize: theme.fontSizes.large,
    fontFamily: theme.typography.semiBold,
    letterSpacing: 0.3,
  },
  textPrimary: {
    color: theme.colors.card,
  },
  textSecondary: {
    color: theme.colors.primary,
  },
  textOutline: {
    color: theme.colors.text,
  },
  textDanger: {
    color: theme.colors.card,
    fontFamily: theme.typography.bold,
  }
});

export default Button;
