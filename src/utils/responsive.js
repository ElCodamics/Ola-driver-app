import { Dimensions } from 'react-native';

const { width, height } = Dimensions.get('window');

// Guideline sizes are based on standard ~5" screen mobile device
const guidelineBaseWidth = 350;
const guidelineBaseHeight = 680;

// Uses short dimension for scale (works in both portrait and landscape)
const shortDimension = width < height ? width : height;
const longDimension = width < height ? height : width;

export const scale = (size) => (shortDimension / guidelineBaseWidth) * size;
export const verticalScale = (size) => (longDimension / guidelineBaseHeight) * size;
export const moderateScale = (size, factor = 0.5) => size + (scale(size) - size) * factor;

export const windowWidth = width;
export const windowHeight = height;
