import React, { useRef } from 'react';
import { View, TextInput, StyleSheet } from 'react-native';
import theme from '../constants/theme';
import { moderateScale } from '../utils/responsive';

const OTPInput = ({ length = 4, value, onChangeText }) => {
  const inputs = useRef([]);

  const handleChange = (text, index) => {
    const newText = text.replace(/[^0-9]/g, '');
    let otpArray = value.split('');
    
    if (newText.length > 1) {
      onChangeText(newText.slice(0, length));
      return;
    }

    otpArray[index] = newText;
    const newOtp = otpArray.join('');
    onChangeText(newOtp);

    if (newText !== '' && index < length - 1) {
      inputs.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = ({ nativeEvent }, index) => {
    if (nativeEvent.key === 'Backspace') {
      if (!value[index] && index > 0) {
        inputs.current[index - 1]?.focus();
        let otpArray = value.split('');
        otpArray[index - 1] = '';
        onChangeText(otpArray.join(''));
      }
    }
  };

  return (
    <View style={styles.container}>
      {Array(length).fill(0).map((_, index) => (
        <TextInput
          key={index}
          style={styles.input}
          keyboardType="number-pad"
          maxLength={1}
          value={value[index] || ''}
          onChangeText={(text) => handleChange(text, index)}
          onKeyPress={(e) => handleKeyPress(e, index)}
          ref={(ref) => (inputs.current[index] = ref)}
          selectTextOnFocus
        />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: moderateScale(16),
    width: '100%',
    marginVertical: moderateScale(10),
  },
  input: {
    width: moderateScale(55),
    height: moderateScale(55),
    borderWidth: 1.5,
    borderColor: theme.colors.border,
    borderRadius: theme.layouts.borderRadius,
    textAlign: 'center',
    fontSize: theme.fontSizes.xxlarge,
    fontFamily: theme.typography.bold,
    backgroundColor: theme.colors.greyLayout,
    color: theme.colors.text,
  },
});

export default OTPInput;
