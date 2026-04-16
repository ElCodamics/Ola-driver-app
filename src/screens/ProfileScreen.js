import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Modal, TextInput, KeyboardAvoidingView, Platform, ActivityIndicator, Image } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import theme from '../constants/theme';
import { moderateScale, verticalScale } from '../utils/responsive';
import Card from '../components/Card';
import Button from '../components/Button';
import { MaterialIcons } from '@expo/vector-icons';
import { useAppContext } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { useFocusEffect } from '@react-navigation/native';
import api from '../services/api';

const ProfileScreen = ({ navigation }) => {
  const { toggleOnlineStatus, isOnline, formattedOnlineTime } = useAppContext();
  const { driver, logout, updateDriver, refreshProfile } = useAuth();
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);
  const [isLogoutModalVisible, setIsLogoutModalVisible] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editForm, setEditForm] = useState({
    name: driver?.name || '',
    vehicle_type: driver?.vehicle_type || '',
    vehicle_number: driver?.vehicle_number || ''
  });
  useFocusEffect(
    React.useCallback(() => {
      refreshProfile();
    }, [driver?.id])
  );

  useEffect(() => {
    if (driver) {
      setEditForm({
        name: driver.name || '',
        vehicle_type: driver.vehicle_type || '',
        vehicle_number: driver.vehicle_number || ''
      });
    }
  }, [driver]);

  if (!driver) {
    return (
      <View style={{flex: 1, justifyContent: 'center', alignItems: 'center'}}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text style={{marginTop: 10, color: theme.colors.textSecondary}}>Loading Profile...</Text>
      </View>
    );
  }

  const handleLogout = () => {
    setIsLogoutModalVisible(true);
  };

  const confirmLogout = async () => {
    setIsLogoutModalVisible(false);
    if (isOnline) toggleOnlineStatus();
    await logout();
    navigation.replace('Login');
  };

  const handleSaveProfile = async () => {
    setSaving(true);
    try {
      const res = await api.post('/driver/update_profile.php', editForm);
      if (res.data.success) {
        updateDriver(editForm);
        setIsEditModalVisible(false);
      } else {
        Alert.alert("Error", res.data.message || "Failed to update profile");
      }
    } catch(e) {
      Alert.alert("Error", "Network error updating profile");
    } finally {
      setSaving(false);
    }
  };

  const handleImageUpload = async () => {
    try {
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permissionResult.granted) {
        Alert.alert("Permission required", "You need to allow camera roll permissions to upload a profile photo.");
        return;
      }
      
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],     // Only Images
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.5,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        uploadProfileImage(result.assets[0]);
      }
    } catch (e) {
      console.log('Error selecting image:', e);
    }
  };

  const uploadProfileImage = async (asset) => {
    try {
      setSaving(true);
      const formData = new FormData();
      formData.append('doc_type', 'profile_photo');
      formData.append('document', {
        uri: asset.uri,
        name: `profile_${Date.now()}.jpg`,
        type: 'image/jpeg',
      });

      const res = await api.post('/driver/upload_document.php', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (res.data.success) {
        await refreshProfile(); 
        Alert.alert("Success", "Profile photo updated successfully!");
      } else {
        Alert.alert("Error", res.data.message || "Failed to upload image");
      }
    } catch (e) {
      Alert.alert("Error", "Network error while uploading image");
      console.log(e);
    } finally {
      setSaving(false);
    }
  };

  const ProfileItem = ({ icon, title, subtitle, onPress }) => (
    <TouchableOpacity style={styles.profileItem} onPress={onPress} disabled={!onPress}>
      <View style={styles.iconContainer}>
        <MaterialIcons name={icon} size={moderateScale(24)} color={theme.colors.textSecondary} />
      </View>
      <View style={styles.itemTextContainer}>
        <Text style={styles.itemTitle}>{title}</Text>
        {subtitle !== undefined && <Text style={styles.itemSubtitle}>{subtitle}</Text>}
      </View>
      {onPress && <MaterialIcons name="keyboard-arrow-right" size={moderateScale(24)} color={theme.colors.border} />}
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Profile</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.topProfileSection}>
          <TouchableOpacity onPress={handleImageUpload} style={styles.avatarContainer} disabled={saving}>
            {driver?.profile_photo ? (
              <Image 
                source={{ uri: `${api.defaults.baseURL.replace('/api', '')}/${driver.profile_photo}` }} 
                style={styles.avatarImage} 
              />
            ) : (
              <MaterialIcons name="person" size={moderateScale(60)} color={theme.colors.card} />
            )}
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setIsEditModalVisible(true)} style={{flexDirection: 'row', alignItems: 'center'}}>
            <Text style={styles.name}>{driver?.name || 'Complete your profile'}</Text>
            <MaterialIcons name="edit" size={moderateScale(18)} color={theme.colors.primary} style={{marginLeft: 8, marginBottom: 8}} />
          </TouchableOpacity>
          <View style={styles.ratingBadge}>
            <Text style={styles.ratingText}>{Number(driver?.rating || 0).toFixed(1)}</Text>
            <MaterialIcons name="star" size={moderateScale(16)} color={theme.colors.card} />
          </View>
        </View>

        <Card style={styles.infoCard}>
          <View style={styles.infoRow}>
            <View style={styles.infoItem}>
              <Text style={styles.infoValue}>{driver?.total_trips || 0} Trips</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.infoItem}>
              <Text style={styles.infoValue}>{formattedOnlineTime}</Text>
              <Text style={styles.infoLabel}>Online</Text>
            </View>
          </View>
        </Card>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Vehicle Details</Text>
          <Card style={styles.settingsCard}>
            <ProfileItem 
              icon="directions-car" 
              title={driver?.vehicle_type || 'Vehicle Type'} 
              subtitle={driver?.vehicle_number || 'Vehicle Number'} 
              onPress={() => setIsEditModalVisible(true)}
            />
            <View style={styles.itemDivider} />
            <ProfileItem icon="description" title="Manage Documents" onPress={() => navigation.navigate('DocumentUpload')} />
          </Card>
        </View>

        {/* <View style={styles.section}>
          <Text style={styles.sectionTitle}>Settings</Text>
          <Card style={styles.settingsCard}>
            <ProfileItem icon="language" title="Language" subtitle="English" />
            <View style={styles.itemDivider} />
            <ProfileItem icon="account-balance-wallet" title="Bank Details" />
            <View style={styles.itemDivider} />
            <ProfileItem icon="help-outline" title="Help & Support" />
          </Card>
        </View> */}

        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <MaterialIcons name="logout" size={moderateScale(20)} color={theme.colors.error} />
          <Text style={styles.logoutText}>Log Out</Text>
        </TouchableOpacity>
        
        {/* <Text style={styles.versionText}>App Version 1.0.0</Text> */}
      </ScrollView>

      {/* Edit Profile Modal */}
      <Modal visible={isEditModalVisible} animationType="slide" transparent={true}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Edit Profile</Text>
              <TouchableOpacity onPress={() => setIsEditModalVisible(false)} style={styles.closeBtn}>
                <MaterialIcons name="close" size={moderateScale(24)} color={theme.colors.text} />
              </TouchableOpacity>
            </View>

            <ScrollView style={{width: '100%', marginTop: verticalScale(20)}}>
              <Text style={styles.inputLabel}>Full Name</Text>
              <TextInput
                style={styles.input}
                value={editForm.name}
                onChangeText={(text) => setEditForm({...editForm, name: text})}
                placeholder="Enter your name"
              />

              <Text style={styles.inputLabel}>Vehicle Type (e.g. Mini, Sedan)</Text>
              <TextInput
                style={styles.input}
                value={editForm.vehicle_type}
                onChangeText={(text) => setEditForm({...editForm, vehicle_type: text})}
                placeholder="enter vehicle type"
              />

              <Text style={styles.inputLabel}>Vehicle Number (Plate)</Text>
              <TextInput
                style={styles.input}
                value={editForm.vehicle_number}
                onChangeText={(text) => setEditForm({...editForm, vehicle_number: text})}
                placeholder="Ex:MH01 AB 1234"
                autoCapitalize="characters"
              />
            </ScrollView>

            <Button 
              title={saving ? "Saving..." : "Save Profile"} 
              onPress={handleSaveProfile} 
              disabled={saving}
              style={{marginTop: verticalScale(20), width: '100%'}} 
            />
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Logout Confirmation Modal */}
      <Modal visible={isLogoutModalVisible} animationType="fade" transparent={true} onRequestClose={() => setIsLogoutModalVisible(false)}>
        <View style={styles.logoutModalOverlay}>
          <View style={styles.logoutModalContent}>
            <View style={styles.logoutIconCont}>
              <MaterialIcons name="logout" size={moderateScale(40)} color={theme.colors.error} />
            </View>
            <Text style={styles.logoutModalTitle}>Logout</Text>
            <Text style={styles.logoutModalMessage}>Are you sure you want to log out?</Text>
            
            <View style={styles.modalActionRow}>
              <TouchableOpacity 
                style={[styles.modalActionBtn, styles.cancelBtnModal]} 
                onPress={() => setIsLogoutModalVisible(false)}
              >
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.modalActionBtn, styles.logoutBtnModal]} 
                onPress={confirmLogout}
              >
                <Text style={styles.logoutBtnText}>Logout</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
  topProfileSection: {
    alignItems: 'center',
    marginBottom: moderateScale(20),
  },
  avatarContainer: {
    width: moderateScale(100),
    height: moderateScale(100),
    borderRadius: moderateScale(50),
    backgroundColor: theme.colors.border,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: moderateScale(16),
    borderWidth: 3,
    borderColor: theme.colors.card,
    ...theme.layouts.shadowStrong,
  },
  avatarImage: {
    width: '100%',
    height: '100%',
    borderRadius: moderateScale(50),
  },
  name: {
    fontSize: theme.fontSizes.header,
    fontFamily: theme.typography.bold,
    color: theme.colors.text,
    marginBottom: moderateScale(8),
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.primary,
    paddingHorizontal: moderateScale(12),
    paddingVertical: moderateScale(6),
    borderRadius: moderateScale(20),
  },
  ratingText: {
    color: theme.colors.card,
    fontSize: theme.fontSizes.large,
    fontFamily: theme.typography.bold,
    marginRight: moderateScale(4),
  },
  infoCard: {
    padding: theme.spacing.large,
    marginBottom: moderateScale(24),
  },
  infoRow: {
    flexDirection: 'row',
  },
  infoItem: {
    flex: 1,
    alignItems: 'center',
  },
  infoValue: {
    fontSize: theme.fontSizes.xxlarge,
    fontFamily: theme.typography.bold,
    color: theme.colors.text,
    marginBottom: moderateScale(4),
  },
  infoLabel: {
    fontSize: theme.fontSizes.medium,
    fontFamily: theme.typography.regular,
    color: theme.colors.textSecondary,
  },
  divider: {
    width: 1,
    backgroundColor: theme.colors.border,
    marginHorizontal: moderateScale(10),
  },
  section: {
    marginBottom: moderateScale(24),
  },
  sectionTitle: {
    fontSize: theme.fontSizes.xlarge,
    fontFamily: theme.typography.bold,
    color: theme.colors.text,
    marginBottom: moderateScale(12),
  },
  settingsCard: {
    padding: 0,
  },
  profileItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: theme.spacing.medium,
  },
  iconContainer: {
    width: moderateScale(40),
    height: moderateScale(40),
    borderRadius: moderateScale(20),
    backgroundColor: theme.colors.greyLayout,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: moderateScale(16),
  },
  itemTextContainer: {
    flex: 1,
  },
  itemTitle: {
    fontSize: theme.fontSizes.large,
    fontFamily: theme.typography.medium,
    color: theme.colors.text,
  },
  itemSubtitle: {
    fontSize: theme.fontSizes.small,
    fontFamily: theme.typography.regular,
    color: theme.colors.textSecondary,
    marginTop: moderateScale(2),
  },
  itemDivider: {
    height: 1,
    backgroundColor: theme.colors.border,
    marginLeft: moderateScale(70),
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: verticalScale(16),
    backgroundColor: theme.colors.greyLayout,
    borderRadius: theme.layouts.borderRadius,
    borderWidth: 1,
    borderColor: theme.colors.error,
    marginBottom: verticalScale(20),
  },
  logoutText: {
    color: theme.colors.error,
    fontSize: theme.fontSizes.large,
    fontFamily: theme.typography.bold,
    marginLeft: moderateScale(8),
  },
  versionText: {
    textAlign: 'center',
    color: theme.colors.border,
    fontSize: theme.fontSizes.small,
    fontFamily: theme.typography.medium,
    marginBottom: moderateScale(20),
  },
  editAvatarIcon: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: theme.colors.primary,
    width: moderateScale(28),
    height: moderateScale(28),
    borderRadius: moderateScale(14),
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: theme.colors.card,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: theme.colors.card,
    borderTopLeftRadius: moderateScale(24),
    borderTopRightRadius: moderateScale(24),
    padding: theme.spacing.large,
    minHeight: '60%',
    alignItems: 'center',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: theme.fontSizes.xxlarge,
    fontFamily: theme.typography.bold,
    color: theme.colors.text,
  },
  closeBtn: {
    padding: moderateScale(8),
    backgroundColor: theme.colors.background,
    borderRadius: moderateScale(20),
  },
  inputLabel: {
    alignSelf: 'flex-start',
    fontSize: theme.fontSizes.medium,
    fontFamily: theme.typography.semiBold,
    color: theme.colors.textSecondary,
    marginBottom: verticalScale(8),
    marginTop: verticalScale(16),
  },
  input: {
    width: '100%',
    backgroundColor: theme.colors.background,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.layouts.borderRadius,
    padding: theme.spacing.medium,
    fontSize: theme.fontSizes.large,
    fontFamily: theme.typography.regular,
    color: theme.colors.text,
  },
  // Logout Modal Styles
  logoutModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing.large,
  },
  logoutModalContent: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.layouts.borderRadiusLarge,
    padding: moderateScale(30),
    width: '90%',
    maxWidth: 400,
    alignItems: 'center',
    ...theme.layouts.shadowStrong,
  },
  logoutIconCont: {
    width: moderateScale(80),
    height: moderateScale(80),
    borderRadius: moderateScale(40),
    backgroundColor: '#FFF5F5',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: moderateScale(20),
  },
  logoutModalTitle: {
    fontSize: theme.fontSizes.xxlarge,
    fontFamily: theme.typography.bold,
    color: theme.colors.text,
    marginBottom: moderateScale(10),
  },
  logoutModalMessage: {
    fontSize: theme.fontSizes.medium,
    color: theme.colors.textSecondary,
    fontFamily: theme.typography.medium,
    textAlign: 'center',
    marginBottom: moderateScale(30),
  },
  modalActionRow: {
    flexDirection: 'row',
    width: '100%',
    justifyContent: 'space-between',
  },
  modalActionBtn: {
    flex: 0.48,
    height: moderateScale(52),
    borderRadius: moderateScale(14),
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelBtnModal: {
    backgroundColor: theme.colors.greyLayout,
  },
  logoutBtnModal: {
    backgroundColor: theme.colors.error,
  },
  cancelBtnText: {
    color: theme.colors.textSecondary,
    fontFamily: theme.typography.bold,
    fontSize: moderateScale(16),
  },
  logoutBtnText: {
    color: '#FFF',
    fontFamily: theme.typography.bold,
    fontSize: moderateScale(16),
  },
});

export default ProfileScreen;
