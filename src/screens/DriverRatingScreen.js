import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import theme from '../constants/theme';
import { moderateScale, verticalScale } from '../utils/responsive';
import { useAppContext } from '../context/AppContext';
import { MaterialIcons } from '@expo/vector-icons';
import Button from '../components/Button';
import api from '../services/api';

const DriverRatingScreen = ({ navigation }) => {
  const { currentRide, resetRide } = useAppContext();
  const [rating, setRating] = useState(0);
  const [feedback, setFeedback] = useState('');

  const getRatingText = () => {
    switch (rating) {
      case 1: return 'Poor';
      case 2: return 'Below Average';
      case 3: return 'Average';
      case 4: return 'Good';
      case 5: return 'Excellent';
      default: return 'Rate your Customer';
    }
  };

  const handleConfirm = async () => {
    if (rating === 0) return;
    
    try {
      const res = await api.post('/ride/submit_rating.php', {
        ride_id: currentRide.id,
        rating: rating,
        feedback: feedback,
        rating_skipped: false
      });
      
      if (res.data.success) {
        console.log('Submitted rating:', rating);
        resetRide();
        navigation.popToTop();
      } else {
        alert(res.data.message || 'Failed to submit rating');
      }
    } catch (e) {
      console.log('Error submitting rating:', e);
      alert('Network error while submitting rating');
    }
  };

  const handleRateLater = async () => {
    try {
      const res = await api.post('/ride/submit_rating.php', {
        ride_id: currentRide.id,
        rating_skipped: true
      });
      
      if (res.data.success) {
        console.log('Rating skipped');
        resetRide();
        navigation.popToTop();
      } else {
        alert(res.data.message || 'Failed to skip rating');
      }
    } catch (e) {
      console.log('Error skipping rating:', e);
      resetRide();
      navigation.popToTop();
    }
  };

  if (!currentRide) return null;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
            <View style={styles.successIcon}>
              <MaterialIcons name="star" size={moderateScale(40)} color={theme.colors.card} />
            </View>
            <Text style={styles.title}>Rate your Customer</Text>
            <Text style={styles.subtitle}>How was your trip with {currentRide?.user_name || 'Passenger'}?</Text>
        </View>

        <View style={styles.ratingSection}>
          <Text style={styles.ratingTitle}>{getRatingText()}</Text>
          <View style={styles.starsContainer}>
            {[1, 2, 3, 4, 5].map((star) => (
              <TouchableOpacity
                key={star}
                activeOpacity={0.7}
                onPress={() => setRating(star)}
              >
                <MaterialIcons 
                  name={star <= rating ? "star" : "star-outline"} 
                  size={moderateScale(46)} 
                  color={star <= rating ? theme.colors.secondary : theme.colors.textSecondary} 
                  style={styles.star} 
                />
              </TouchableOpacity>
            ))}
          </View>

          {rating > 0 && (
            <TextInput
              style={styles.feedbackInput}
              placeholder="Leave feedback (optional)"
              placeholderTextColor={theme.colors.textSecondary}
              value={feedback}
              onChangeText={setFeedback}
              multiline
              maxLength={150}
            />
          )}
        </View>
      </ScrollView>

      <View style={styles.bottomNav}>
        <Button
          title={rating === 0 ? "PLEASE RATE TO CONTINUE" : "SUBMIT RATING"}
          onPress={handleConfirm}
          disabled={rating === 0}
          style={[styles.confirmBtn, rating === 0 && styles.disabledBtn]}
        />
        
        <TouchableOpacity 
          style={styles.skipBtn} 
          onPress={handleRateLater}
          activeOpacity={0.7}
        >
          <Text style={styles.skipText}>Rate Later</Text>
        </TouchableOpacity>
      </View>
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
    marginVertical: verticalScale(40),
  },
  successIcon: {
    width: moderateScale(70),
    height: moderateScale(70),
    borderRadius: moderateScale(35),
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: theme.spacing.medium,
    ...theme.layouts.shadow,
  },
  title: {
    fontSize: theme.fontSizes.xxlarge,
    fontFamily: theme.typography.bold,
    color: theme.colors.primary,
    marginBottom: theme.spacing.small,
  },
  subtitle: {
    fontSize: theme.fontSizes.medium,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    paddingHorizontal: theme.spacing.large,
    fontFamily: theme.typography.regular,
  },
  ratingSection: {
    alignItems: 'center',
    marginBottom: verticalScale(40),
  },
  ratingTitle: {
    fontSize: theme.fontSizes.large,
    fontFamily: theme.typography.bold,
    color: theme.colors.text,
    marginBottom: theme.spacing.large,
  },
  starsContainer: {
    flexDirection: 'row',
  },
  star: {
    marginHorizontal: moderateScale(8),
  },
  feedbackInput: {
    marginTop: verticalScale(30),
    width: '100%',
    minHeight: verticalScale(120),
    backgroundColor: theme.colors.greyLayout,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.layouts.borderRadius,
    padding: theme.spacing.medium,
    fontSize: theme.fontSizes.medium,
    color: theme.colors.text,
    textAlignVertical: 'top',
    fontFamily: theme.typography.regular,
  },
  bottomNav: {
    padding: theme.spacing.large,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    backgroundColor: theme.colors.card,
  },
  confirmBtn: {
    backgroundColor: theme.colors.primary,
  },
  disabledBtn: {
    backgroundColor: theme.colors.border,
  },
  skipBtn: {
    marginTop: verticalScale(20),
    alignItems: 'center',
    paddingVertical: verticalScale(10),
  },
  skipText: {
    color: theme.colors.textSecondary,
    fontSize: theme.fontSizes.medium,
    fontFamily: theme.typography.semiBold,
    textDecorationLine: 'underline',
  },
});

export default DriverRatingScreen;

