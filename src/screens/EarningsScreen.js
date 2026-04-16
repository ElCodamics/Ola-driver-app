import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import theme from '../constants/theme';
import { moderateScale, verticalScale } from '../utils/responsive';
import Card from '../components/Card';
import { MaterialIcons } from '@expo/vector-icons';
import { useEarnings } from '../context/EarningsContext';
import { useAppContext } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { useFocusEffect } from '@react-navigation/native';
import api from '../services/api';

const EarningsScreen = () => {
  const { dashboard, history, weeklyEarnings, loading, error, fetchEarnings } = useEarnings();
  const { formattedOnlineTime } = useAppContext();
  const { driver, refreshProfile } = useAuth();

  useFocusEffect(
    React.useCallback(() => {
      fetchEarnings();
      refreshProfile();
    }, [])
  );

  // Calculate dynamic scaling for chart bars
  const maxWeeklyAmount = Math.max(...weeklyEarnings.map(d => d.amount), 1); // Avoid division by zero

  if (loading && !dashboard.today_earnings && weeklyEarnings.length === 0) return <View style={[styles.container, {justifyContent:'center'}]}><ActivityIndicator size="large" color={theme.colors.primary}/></View>;

  if (error && !dashboard.today_earnings) {
    return (
      <View style={[styles.container, {justifyContent: 'center', alignItems: 'center', padding: theme.spacing.large}]}>
        <MaterialIcons name="error-outline" size={moderateScale(48)} color={theme.colors.error} />
        <Text style={{marginTop: 10, textAlign: 'center', fontFamily: theme.typography.medium, color: theme.colors.textSecondary}}>{error}</Text>
        <TouchableOpacity 
          onPress={fetchEarnings}
          style={{marginTop: 20, backgroundColor: theme.colors.primary, paddingHorizontal: 20, paddingVertical: 10, borderRadius: 8}}
        >
          <Text style={{color: theme.colors.card, fontFamily: theme.typography.bold}}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Earnings</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.summaryContainer}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>Today's Earnings</Text>
            <Text style={styles.summaryValue}>₹{dashboard.today_earnings}</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>Today's Rides</Text>
            <Text style={styles.summaryValue}>{dashboard.today_rides}</Text>
          </View>
        </View>

        <View style={styles.statsRow}>
          <Card style={styles.statCard}>
            <MaterialIcons name="directions-car" size={moderateScale(24)} color={theme.colors.primary} />
            <Text style={styles.statValue}>{dashboard.today_rides}</Text>
            <Text style={styles.statLabel}>Today's Trips</Text>
          </Card>
          {/* <Card style={styles.statCard}>
            <MaterialIcons name="history" size={moderateScale(24)} color={theme.colors.secondary} />
            <Text style={styles.statValue}>{driver?.total_trips || 0}</Text>
            <Text style={styles.statLabel}>Total Trips</Text>
          </Card> */}
          <Card style={styles.statCard}>
            <MaterialIcons name="schedule" size={moderateScale(24)} color={theme.colors.success} />
            <Text style={styles.statValue}>{formattedOnlineTime}</Text>
            <Text style={styles.statLabel}>Online </Text>
          </Card>
        </View>

        <Card style={styles.chartPlaceholder}>
          <Text style={styles.chartTitle}>Weekly Overview</Text>
          <View style={styles.barsContainer}>
            {weeklyEarnings.length === 0 ? (
               <View style={{flex: 1, justifyContent: 'center', alignItems: 'center', height: '100%'}}>
                  <ActivityIndicator color={theme.colors.primary} />
               </View>
            ) : (
              weeklyEarnings.map((dayData, index) => {
                const barHeight = (dayData.amount / maxWeeklyAmount) * 100;
                return (
                  <View key={index} style={styles.barColumn}>
                    <View style={[styles.bar, { height: `${Math.max(barHeight, 2)}%` }]} />
                    <Text style={styles.dayText}>{dayData.day.charAt(0)}</Text>
                  </View>
                );
              })
            )}
          </View>
        </Card>

        <Text style={styles.sectionTitle}>Recent Trips</Text>
        {history.length === 0 ? <Text style={{marginLeft: 5, color: theme.colors.textSecondary, fontFamily: theme.typography.medium}}>No trips yet</Text> : null}
        {history.map((trip) => (
          <Card key={trip.id} style={styles.tripCard}>
            <View style={styles.tripRow}>
              <View style={styles.tripIcon}>
                <MaterialIcons name="local-taxi" size={moderateScale(20)} color={theme.colors.primary} />
              </View>
              <View style={styles.tripDetails}>
                <Text style={styles.tripLocation} numberOfLines={1}>{trip.pickup_address} to {trip.drop_address}</Text>
                <Text style={styles.tripDate}>{new Date(trip.completed_at).toLocaleString()}</Text>
              </View>
              <Text style={styles.tripPrice}>₹{trip.fare}</Text>
            </View>
          </Card>
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    backgroundColor: theme.colors.card,
    paddingTop: verticalScale(50),
    paddingBottom: moderateScale(20),
    paddingHorizontal: theme.spacing.large,
    ...theme.layouts.shadow,
  },
  headerTitle: {
    fontSize: theme.fontSizes.xxlarge,
    fontFamily: theme.typography.bold,
    color: theme.colors.primary,
  },
  scrollContent: {
    padding: theme.spacing.large,
    paddingBottom: moderateScale(40),
  },
  summaryContainer: {
    flexDirection: 'row',
    backgroundColor: theme.colors.primary,
    borderRadius: theme.layouts.borderRadiusLarge,
    padding: theme.spacing.large,
    marginBottom: verticalScale(20),
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: verticalScale(4) },
    shadowOpacity: 0.3,
    shadowRadius: moderateScale(8),
    elevation: 6,
  },
  summaryItem: {
    flex: 1,
  },
  summaryLabel: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: theme.fontSizes.medium,
    fontFamily: theme.typography.medium,
    marginBottom: moderateScale(8),
  },
  summaryValue: {
    color: theme.colors.card,
    fontSize: theme.fontSizes.header,
    fontFamily: theme.typography.bold,
  },
  summaryDivider: {
    width: 1,
    height: '100%',
    backgroundColor: 'rgba(255,255,255,0.2)',
    marginHorizontal: moderateScale(15),
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: verticalScale(20),
  },
  statCard: {
    flex: 1,
    marginHorizontal: moderateScale(5),
    alignItems: 'center',
    paddingVertical: moderateScale(20),
  },
  statValue: {
    fontSize: theme.fontSizes.xxlarge,
    fontFamily: theme.typography.bold,
    color: theme.colors.text,
    marginTop: moderateScale(10),
    marginBottom: moderateScale(4),
  },
  statLabel: {
    fontSize: theme.fontSizes.medium,
    color: theme.colors.textSecondary,
    fontFamily: theme.typography.regular,
  },
  chartPlaceholder: {
    padding: theme.spacing.large,
    marginBottom: verticalScale(24),
  },
  chartTitle: {
    fontSize: theme.fontSizes.xlarge,
    fontFamily: theme.typography.bold,
    color: theme.colors.text,
    marginBottom: verticalScale(20),
  },
  barsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: verticalScale(150),
    paddingBottom: verticalScale(20),
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  barColumn: {
    alignItems: 'center',
    width: moderateScale(30),
    height: '100%',
    justifyContent: 'flex-end',
  },
  bar: {
    width: moderateScale(16),
    backgroundColor: theme.colors.secondary,
    borderRadius: moderateScale(8),
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
  },
  dayText: {
    position: 'absolute',
    bottom: -verticalScale(20),
    fontSize: theme.fontSizes.small,
    color: theme.colors.textSecondary,
    fontFamily: theme.typography.medium,
  },
  sectionTitle: {
    fontSize: theme.fontSizes.xlarge,
    fontFamily: theme.typography.bold,
    color: theme.colors.text,
    marginBottom: theme.spacing.medium,
  },
  tripCard: {
    padding: theme.spacing.medium,
    marginBottom: moderateScale(12),
  },
  tripRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  tripIcon: {
    width: moderateScale(40),
    height: moderateScale(40),
    borderRadius: moderateScale(20),
    backgroundColor: theme.colors.greyLayout,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: moderateScale(12),
  },
  tripDetails: {
    flex: 1,
  },
  tripLocation: {
    fontSize: theme.fontSizes.large,
    fontFamily: theme.typography.medium,
    color: theme.colors.text,
    marginBottom: moderateScale(4),
  },
  tripDate: {
    fontSize: theme.fontSizes.small,
    fontFamily: theme.typography.regular,
    color: theme.colors.textSecondary,
  },
  tripPrice: {
    fontSize: theme.fontSizes.xlarge,
    fontFamily: theme.typography.bold,
    color: theme.colors.text,
  }
});

export default EarningsScreen;
