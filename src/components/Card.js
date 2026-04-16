import React from 'react';
import { View, StyleSheet, TouchableWithoutFeedback } from 'react-native';
import theme from '../constants/theme';

const Card = ({ children, style, onPress }) => {
  const inner = (
    <View style={[styles.card, style]}>
      {children}
    </View>
  );

  if (onPress) {
    return (
      <TouchableWithoutFeedback onPress={onPress}>
        <View>
          {inner}
        </View>
      </TouchableWithoutFeedback>
    );
  }

  return inner;
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.layouts.borderRadius,
    padding: theme.spacing.medium,
    marginVertical: theme.spacing.small,
    ...theme.layouts.shadow,
  }
});

export default Card;
