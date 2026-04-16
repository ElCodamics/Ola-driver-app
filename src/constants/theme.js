import colors from './colors';
import { moderateScale } from '../utils/responsive';

export const typography = {
  regular: 'Montserrat_400Regular',
  medium: 'Montserrat_500Medium',
  semiBold: 'Montserrat_600SemiBold',
  bold: 'Montserrat_700Bold',
};

export const fontSizes = {
  small: moderateScale(12),
  medium: moderateScale(14),
  large: moderateScale(16),
  xlarge: moderateScale(18),
  xxlarge: moderateScale(24),
  header: moderateScale(28),
};

export const spacing = {
  xs: moderateScale(4),
  small: moderateScale(8),
  medium: moderateScale(16),
  large: moderateScale(24),
  xlarge: moderateScale(32),
};

export const layouts = {
  borderRadius: moderateScale(12),
  borderRadiusLarge: moderateScale(16),
  shadow: {
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: moderateScale(4) },
    shadowOpacity: 0.15,
    shadowRadius: moderateScale(6),
    elevation: 5,
  },
  shadowStrong: {
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: moderateScale(8) },
    shadowOpacity: 0.3,
    shadowRadius: moderateScale(12),
    elevation: 8,
  }
};

export default {
  colors,
  typography,
  fontSizes,
  spacing,
  layouts,
};
