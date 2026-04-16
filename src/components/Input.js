import React, { useState } from 'react';
import { View, TextInput, Text, StyleSheet } from 'react-native';
import theme from '../constants/theme';
import { moderateScale, verticalScale } from '../utils/responsive';
import { MaterialIcons } from '@expo/vector-icons';

const Input = ({
  label,
  value,
  onChangeText,
  placeholder,
  secureTextEntry,
  keyboardType = 'default',
  icon,
  error,
  ...rest
}) => {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <View style={styles.container}>
      {label && <Text style={styles.label}>{label}</Text>}
      <View
        style={[
          styles.inputContainer,
          isFocused && styles.focusedActive,
          error && styles.errorActive,
        ]}
      >
        {icon && (
          <MaterialIcons style={styles.icon} name={icon} size={moderateScale(20)} color={isFocused ? theme.colors.primary : theme.colors.textSecondary} />
        )}
        <TextInput
          style={styles.input}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={theme.colors.textSecondary}
          secureTextEntry={secureTextEntry}
          keyboardType={keyboardType}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          {...rest}
        />
      </View>
      {error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: theme.spacing.medium,
    width: '100%',
  },
  label: {
    fontSize: theme.fontSizes.medium,
    color: theme.colors.text,
    fontFamily: theme.typography.medium,
    marginBottom: theme.spacing.small,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: moderateScale(8),
    backgroundColor: theme.colors.greyLayout,
    minHeight: verticalScale(50),
    paddingHorizontal: theme.spacing.small,
  },
  focusedActive: {
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.card,
  },
  errorActive: {
    borderColor: theme.colors.error,
  },
  icon: {
    marginRight: moderateScale(10),
  },
  input: {
    flex: 1,
    fontSize: theme.fontSizes.large,
    fontFamily: theme.typography.regular,
    color: theme.colors.text,
  },
  errorText: {
    color: theme.colors.error,
    fontSize: theme.fontSizes.small,
    fontFamily: theme.typography.medium,
    marginTop: moderateScale(4),
  },
});

export default Input;
