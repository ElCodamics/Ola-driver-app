import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import theme from '../constants/theme';
import { moderateScale, verticalScale, scale } from '../utils/responsive';
import Card from '../components/Card';
import Button from '../components/Button';
import { MaterialIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as SecureStore from 'expo-secure-store';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const UploadItem = ({ title, status, onPress, imageUri }) => (
  <TouchableOpacity onPress={onPress} activeOpacity={0.8}>
    <Card style={styles.card}>
      <View style={styles.itemRow}>
        <View style={styles.iconBox}>
          {imageUri ? (
            <Image source={{ uri: imageUri }} style={styles.previewImage} />
          ) : (
            <MaterialIcons name="description" size={moderateScale(24)} color={theme.colors.primary} />
          )}
        </View>
        <View style={styles.textContainer}>
          <Text style={styles.itemTitle}>{title}</Text>
          <Text style={styles.itemStatus}>
            {status === 'uploaded' ? 'Uploaded' : 'Pending upload'}
          </Text>
        </View>
        <MaterialIcons 
          name={status === 'uploaded' ? "check-circle" : "file-upload"} 
          size={moderateScale(24)} 
          color={status === 'uploaded' ? theme.colors.success : theme.colors.textSecondary} 
        />
      </View>
    </Card>
  </TouchableOpacity>
);

const DocumentUploadScreen = ({ navigation }) => {
  const { updateDriver } = useAuth();
  const [documents, setDocuments] = useState({
    license: { uri: null, status: 'pending' },
    rc: { uri: null, status: 'pending' },
    insurance: { uri: null, status: 'pending' },
    profile_photo: { uri: null, status: 'pending' }
  });

  useEffect(() => {
    fetchExistingDocs();
  }, []);

  const fetchExistingDocs = async () => {
    try {
      const res = await api.get('/driver/get_documents.php');
      if (res.data.success && res.data.documents) {
        let loadedDocs = {
          license: { uri: null, status: 'pending' },
          rc: { uri: null, status: 'pending' },
          insurance: { uri: null, status: 'pending' },
          profile_photo: { uri: null, status: 'pending' }
        };
        const backendBase = api.defaults.baseURL.replace('/api', '');
        
        res.data.documents.forEach(doc => {
          loadedDocs[doc.doc_type] = {
            uri: `${backendBase}/${doc.doc_url}`,
            status: doc.status
          };
        });
        
        setDocuments(loadedDocs);
      }
    } catch(e) {
      console.log('Error fetching existing documents', e);
    }
  };

  const handleSubmit = async () => {
    try {
      const token = await SecureStore.getItemAsync('driverToken');
      await api.post('/driver/submit_documents.php', { token });
    } catch(e) {
      console.log('Error submitting documents', e);
    }
    // Navigate to Main Tabs
    navigation.replace('MainTabs');
  };

  const handleUpload = async (type) => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert(
          'Permission Required',
          'Please grant camera roll permissions to upload documents.',
          [{ text: 'OK' }]
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const fileUri = result.assets[0].uri;
        setDocuments(prev => ({
          ...prev,
          [type]: {
            uri: fileUri,
            status: 'uploaded'
          }
        }));

        const formData = new FormData();
        formData.append('doc_type', type);
        formData.append('document', {
          uri: fileUri,
          name: `upload_${type}.jpg`,
          type: 'image/jpeg'
        });

        const token = await SecureStore.getItemAsync('driverToken');
        formData.append('token', token);

        try {
          const res = await api.post('/driver/upload_document.php', formData, {
            headers: {
              'Content-Type': 'multipart/form-data',
              'Authorization': `Bearer ${token}`
            }
          });
          if (!res.data.success) {
            Alert.alert('Upload Failed', res.data.message);
          } else {
            // Update global state if it's the profile photo
            if (type === 'profile_photo') {
              updateDriver({ profile_photo: res.data.url });
            }
          }
        } catch(e) {
          Alert.alert('Error', 'Failed to upload document to server');
        }
      }
    } catch (error) {
      console.log('Error picking image:', error);
      Alert.alert('Error', 'Failed to pick image from library');
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>Upload Documents</Text>
          <Text style={styles.subtitle}>
            Please upload the following documents to activate your account.
          </Text>
        </View>

        <View style={styles.list}>
          <UploadItem 
            title="Driving License" 
            status={documents.license?.status}
            onPress={() => handleUpload('license')}
            imageUri={documents.license?.uri}
          />
          <UploadItem 
            title="Vehicle RC" 
            status={documents.rc?.status}
            onPress={() => handleUpload('rc')}
            imageUri={documents.rc?.uri}
          />
          <UploadItem 
            title="Vehicle Insurance" 
            status={documents.insurance?.status} 
            onPress={() => handleUpload('insurance')}
            imageUri={documents.insurance?.uri}
          />
          <UploadItem 
            title="Profile Photo" 
            status={documents.profile_photo?.status}
            onPress={() => handleUpload('profile_photo')}
            imageUri={documents.profile_photo?.uri}
          />
        </View>

        <Button 
          title="Submit Documents" 
          onPress={handleSubmit}
          style={styles.submitBtn}
        />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  container: {
    padding: theme.spacing.large,
    flexGrow: 1,
  },
  header: {
    marginBottom: verticalScale(30),
    marginTop: verticalScale(20),
  },
  title: {
    fontSize: theme.fontSizes.header,
    fontFamily: theme.typography.bold,
    color: theme.colors.primary,
    marginBottom: theme.spacing.xs,
  },
  subtitle: {
    fontSize: theme.fontSizes.medium,
    fontFamily: theme.typography.regular,
    color: theme.colors.textSecondary,
    lineHeight: moderateScale(22),
  },
  list: {
    flex: 1,
  },
  card: {
    marginBottom: theme.spacing.medium,
    padding: theme.spacing.medium,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBox: {
    width: moderateScale(50),
    height: moderateScale(50),
    borderRadius: moderateScale(25),
    backgroundColor: theme.colors.greyLayout,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: theme.spacing.medium,
    overflow: 'hidden',
  },
  previewImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  textContainer: {
    flex: 1,
  },
  itemTitle: {
    fontSize: theme.fontSizes.medium,
    fontFamily: theme.typography.semiBold,
    color: theme.colors.text,
    marginBottom: moderateScale(4),
  },
  itemStatus: {
    fontSize: theme.fontSizes.small,
    color: theme.colors.textSecondary,
    fontFamily: theme.typography.medium,
  },
  submitBtn: {
    marginTop: verticalScale(20),
    marginBottom: verticalScale(40),
  }
});

export default DocumentUploadScreen;

