import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Image,
  Alert,
  ActivityIndicator,
  Platform,
  PermissionsAndroid,
} from 'react-native';
import { launchCamera } from 'react-native-image-picker';
import Geolocation from '@react-native-community/geolocation';
import { theme } from '../../constants/theme';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getDBConnection, insertStudent } from '../../db/dbService';

// --- REUSABLE UI COMPONENTS ---

// 1. Custom Text Input (EXACTLY YOUR ORIGINAL CODE)
const CustomInput = ({
  label,
  value,
  onChangeText,
  icon,
  placeholder,
  keyboardType,
  style,
}) => (
  <View style={[styles.inputContainer, style]}>
    <Text style={styles.floatingLabel}>{label}</Text>
    <View style={styles.inputRow}>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={theme.colors.lightTeal}
        keyboardType={keyboardType}
      />
      {icon && (
        <Image source={icon} style={styles.inputIcon} resizeMode="contain" />
      )}
    </View>
  </View>
);

// 2. Custom Radio Button
const RadioButton = ({ label, selected, onPress }) => (
  <TouchableOpacity style={styles.radioContainer} onPress={onPress}>
    <Text style={styles.radioLabel}>{label}</Text>
    <View style={styles.radioOuter}>
      {selected && <View style={styles.radioInner} />}
    </View>
  </TouchableOpacity>
);

// --- MAIN SCREEN ---
export default function AddStudentScreen({ navigation, route }) {
  const GOOGLE_API_KEY = 'AIzaSyAyrIcJd5dLuTmpqz9fYWG29EyXudkpLhg';

  const [addressName, setAddressName] = useState('');
  const [isLoadingAddress, setIsLoadingAddress] = useState(true);
  const [mapLocation, setMapLocation] = useState(null);

  const [photoUri, setPhotoUri] = useState(null);
  const [gender, setGender] = useState('Male');

  const [formData, setFormData] = useState({
    name: '',
    class: '',
    section: '',
    school: '',
    dob: '',
    bloodGroup: '',
    fatherName: '',
    motherName: '',
    parentContact: '',
    address1: '',
    address2: '',
    city: '',
    state: '',
    zip: '',
    emergencyContact: '',
  });

  const updateForm = (key, value) => setFormData({ ...formData, [key]: value });

  // // --- MAP & LOCATION LOGIC ---
  // useEffect(() => {
  //   if (route.params?.selectedLocation) {
  //     const { latitude, longitude } = route.params.selectedLocation;
  //     setMapLocation({ latitude, longitude });
  //     fetchAddressName(latitude, longitude);
  //   } else if (!mapLocation) {
  //     requestLocationPermission();
  //   }
  // }, [route.params?.selectedLocation]);

  // --- MAP & LOCATION LOGIC ---
  useEffect(() => {
    if (!mapLocation) {
      requestLocationPermission();
    }
  }, []); // <-- Empty array, so it only runs once on mount

  const requestLocationPermission = async () => {
    if (Platform.OS === 'ios') {
      getCurrentLocation();
    } else {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        );
        if (granted === PermissionsAndroid.RESULTS.GRANTED) {
          getCurrentLocation();
        } else {
          setIsLoadingAddress(false);
        }
      } catch (err) {
        console.warn(err);
        setIsLoadingAddress(false);
      }
    }
  };

  const getCurrentLocation = () => {
    Geolocation.getCurrentPosition(
      position => {
        const { latitude, longitude } = position.coords;
        setMapLocation({ latitude, longitude });
        fetchAddressName(latitude, longitude);
      },
      error => {
        console.log('Geolocation Error:', error);
        setIsLoadingAddress(false); // We stop the loading state here!
      },
      // FIX: Change enableHighAccuracy to false and extend the timeout
      { enableHighAccuracy: false, timeout: 30000, maximumAge: 10000 },
    );
  };
  const fetchAddressName = async (lat, lng) => {
    setIsLoadingAddress(true);
    try {
      const response = await fetch(
        `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&key=${GOOGLE_API_KEY}`,
      );
      const data = await response.json();
      if (data.results && data.results.length > 0) {
        setAddressName(data.results[0].formatted_address);
      } else {
        setAddressName('Location not found');
      }
    } catch (error) {
      console.error('Error fetching address:', error);
      setAddressName('Could not load address');
    } finally {
      setIsLoadingAddress(false);
    }
  };

  const getStaticMapUrl = (lat, lng) => {
    return `https://maps.googleapis.com/maps/api/staticmap?center=${lat},${lng}&zoom=15&size=400x200&markers=color:blue%7C${lat},${lng}&key=${GOOGLE_API_KEY}`;
  };

  // --- CAMERA LOGIC ---
  const handleCapturePhoto = async () => {
    if (Platform.OS === 'android') {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.CAMERA,
        );
        if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
          Alert.alert(
            'Permission Denied',
            'You need to grant camera permission to take a photo.',
          );
          return;
        }
      } catch (err) {
        console.warn(err);
        return;
      }
    }

    const options = { mediaType: 'photo', cameraType: 'back', quality: 0.5 };
    try {
      const result = await launchCamera(options);
      if (!result.didCancel && result.assets && result.assets.length > 0) {
        setPhotoUri(result.assets[0].uri);
      }
    } catch (error) {
      console.error('Camera error:', error);
    }
  };

  const handleSubmit = async () => {
    // 1. Mandatory Fields Validation
    if (!photoUri) {
      Alert.alert('Missing Info', 'Please capture a photo of the student.');
      return;
    }
    if (!formData.name.trim()) {
      Alert.alert('Missing Info', "Please enter the student's name.");
      return;
    }
    if (!mapLocation) {
      Alert.alert(
        'Missing Info',
        'Please wait for the location to load or select one on the map.',
      );
      return;
    }

    // 2. Prepare the data object
    const newStudent = {
      ...formData,
      gender: gender,
      photoUri: photoUri,
      latitude: mapLocation.latitude,
      longitude: mapLocation.longitude,
      addressName: addressName || '', // Fallback to empty string if not loaded
    };

    console.log('Prepared Student Object for DB Insertion:', newStudent);

    // 3. Save to SQLite
    try {
      const db = await getDBConnection();
      await insertStudent(db, newStudent);

      Alert.alert('Success', 'Student added successfully!', [
        {
          text: 'OK',
          onPress: () => {
            // This clears the navigation history and routes to 'Home'
            navigation.reset({
              index: 0,
              routes: [{ name: 'Home' }], // NOTE: Replace 'Home' if your home route is named differently
            });
          },
        }, // Returns to Home Screen
      ]);
    } catch (error) {
      console.error('Insert Error:', error);
      Alert.alert('Error', 'Failed to save student data.');
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <Image
            source={require('../../assets/back_arrow.png')}
            style={styles.headerIcon}
          />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Add Data</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} bounces={false}>
        <View style={styles.photoSection}>
          <TouchableOpacity
            onPress={handleCapturePhoto}
            style={styles.photoCircle}
          >
            {photoUri ? (
              <Image source={{ uri: photoUri }} style={styles.capturedImage} />
            ) : (
              <Image
                source={require('../../assets/image_placeholder.png')}
                style={styles.placeholderIcon}
              />
            )}
            <View style={styles.cameraIconBadge}>
              <Image
                source={require('../../assets/camera_add_icon.png')}
                style={styles.cameraIcon}
              />
            </View>
          </TouchableOpacity>
        </View>

        <View style={styles.formSection}>
          <CustomInput
            label="Name"
            value={formData.name}
            onChangeText={t => updateForm('name', t)}
          />

          <View style={styles.row}>
            <CustomInput
              label="Class"
              style={styles.flexHalf}
              value={formData.class}
              onChangeText={t => updateForm('class', t)}
            />
            <View style={styles.spacer} />
            <CustomInput
              label="Section"
              style={styles.flexHalf}
              value={formData.section}
              onChangeText={t => updateForm('section', t)}
            />
          </View>

          <CustomInput
            label="School name"
            value={formData.school}
            onChangeText={t => updateForm('school', t)}
          />

          <View style={styles.genderRow}>
            <Text style={styles.genderLabel}>Gender :</Text>
            <RadioButton
              label="Male"
              selected={gender === 'Male'}
              onPress={() => setGender('Male')}
            />
            <View style={styles.spacer} />
            <RadioButton
              label="Female"
              selected={gender === 'Female'}
              onPress={() => setGender('Female')}
            />
          </View>

          <CustomInput
            label="DOB"
            placeholder="--/--/----"
            icon={require('../../assets/calendar_icon.png')}
            value={formData.dob}
            onChangeText={t => updateForm('dob', t)}
          />
          <CustomInput
            label="Blood Group"
            value={formData.bloodGroup}
            onChangeText={t => updateForm('bloodGroup', t)}
          />
          <CustomInput
            label="Father's name"
            value={formData.fatherName}
            onChangeText={t => updateForm('fatherName', t)}
          />
          <CustomInput
            label="Mother's name"
            value={formData.motherName}
            onChangeText={t => updateForm('motherName', t)}
          />
          <CustomInput
            label="Parent's contact no"
            keyboardType="phone-pad"
            value={formData.parentContact}
            onChangeText={t => updateForm('parentContact', t)}
          />
          <CustomInput
            label="Address 1"
            value={formData.address1}
            onChangeText={t => updateForm('address1', t)}
          />
          <CustomInput
            label="Address 2"
            value={formData.address2}
            onChangeText={t => updateForm('address2', t)}
          />
          <CustomInput
            label="City"
            value={formData.city}
            onChangeText={t => updateForm('city', t)}
          />
          <CustomInput
            label="State"
            value={formData.state}
            onChangeText={t => updateForm('state', t)}
          />
          <CustomInput
            label="Zip"
            keyboardType="number-pad"
            value={formData.zip}
            onChangeText={t => updateForm('zip', t)}
          />
          <CustomInput
            label="Emergency contact no."
            keyboardType="phone-pad"
            value={formData.emergencyContact}
            onChangeText={t => updateForm('emergencyContact', t)}
          />

          {/* SEPARATE UI: Map Preview Box */}

          <View style={styles.mapPreviewContainer}>
            <Text style={styles.mapPreviewTitle}>Student Location</Text>

            <View style={styles.mapBox}>
              {/* Expand Icon - Top Right */}
              <TouchableOpacity
                style={styles.expandIconContainer}
                //  onPress={() => navigation.navigate('MapLocation')}
                onPress={() =>
                  navigation.navigate('MapLocation', {
                    onLocationSelected: location => {
                      setMapLocation({
                        latitude: location.latitude,
                        longitude: location.longitude,
                      });
                      fetchAddressName(location.latitude, location.longitude);
                    },
                  })
                }
                activeOpacity={0.8}
              >
                <Image
                  source={require('../../assets/expand_icon.png')}
                  style={styles.expandIcon}
                />
              </TouchableOpacity>

              {/* Map Image or Loading State */}
              {mapLocation && !isLoadingAddress ? (
                <Image
                  source={{
                    uri: getStaticMapUrl(
                      mapLocation.latitude,
                      mapLocation.longitude,
                    ),
                  }}
                  resizeMode="cover"
                  style={styles.staticMapImage}
                  onError={e =>
                    console.log('Image Load Error: ', e.nativeEvent.error)
                  }
                />
              ) : (
                <View style={styles.emptyMapState}>
                  <ActivityIndicator
                    size="large"
                    color={theme.colors.primary}
                  />
                  <Text
                    style={{
                      color: theme.colors.lightTeal,
                      marginTop: 10,
                      fontSize: 12,
                    }}
                  >
                    Detecting location...
                  </Text>
                </View>
              )}

              {/* Your Original White Footer Bar */}
              <View style={styles.mapFooter}>
                <Text style={styles.mapLocationText} numberOfLines={2}>
                  {isLoadingAddress
                    ? 'Detecting location...'
                    : addressName || 'No location selected'}
                </Text>

                <TouchableOpacity
                  style={styles.selectLocationBtn}
                  // onPress={() => navigation.navigate('MapLocation')}
                  onPress={() =>
                    navigation.navigate('MapLocation', {
                      onLocationSelected: location => {
                        setMapLocation({
                          latitude: location.latitude,
                          longitude: location.longitude,
                        });
                        fetchAddressName(location.latitude, location.longitude);
                      },
                    })
                  }
                >
                  <Text style={styles.selectLocationBtnText}>
                    Select Location
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
          <TouchableOpacity style={styles.submitButton} onPress={handleSubmit}>
            <Text style={styles.submitButtonText}>SUBMIT</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  // --- YOUR EXACT ORIGINAL STYLES ---
  safeArea: { flex: 1, backgroundColor: theme.colors.primary },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: theme.colors.primary,
  },
  backButton: { marginRight: 16 },
  headerIcon: { width: 20, height: 20, tintColor: theme.colors.white },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: theme.colors.white },
  scrollContent: {
    backgroundColor: theme.colors.white,
    flexGrow: 1,
    paddingBottom: 40,
  },

  photoSection: { alignItems: 'center', marginTop: 30, marginBottom: 30 },
  photoCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#EBF3F4',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.lightTeal,
  },
  capturedImage: { width: 100, height: 100, borderRadius: 50 },
  placeholderIcon: {},
  cameraIconBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    borderRadius: 12,
    padding: 4,
  },
  cameraIcon: { width: 18, height: 18, tintColor: theme.colors.secondary },

  formSection: { paddingHorizontal: 24 },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  flexHalf: { flex: 1 },
  spacer: { width: 16 },

  inputContainer: { marginBottom: 20, position: 'relative' },
  floatingLabel: {
    position: 'absolute',
    top: -8,
    left: 10,
    backgroundColor: theme.colors.white,
    paddingHorizontal: 4,
    zIndex: 1,
    fontSize: 12,
    color: theme.colors.lightTeal,
  },
  mapPreviewTitle: {
    fontSize: 12,
    color: theme.colors.lightTeal,
    marginBottom: 6,
    left: 10,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.lightTeal,
    borderRadius: 4,
    paddingHorizontal: 12,
  },
  input: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 14,
    color: theme.colors.textDark,
  },
  inputIcon: { width: 20, height: 20, tintColor: theme.colors.lightTeal },

  genderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
    marginTop: 4,
  },
  genderLabel: { fontSize: 14, color: theme.colors.lightTeal, marginRight: 24 },
  radioContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
  },
  radioLabel: { fontSize: 14, color: theme.colors.primary, marginRight: 8 },
  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: theme.colors.primary,
  },

  submitButton: {
    backgroundColor: theme.colors.primary,
    borderRadius: 30,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 10,
  },
  submitButtonText: {
    color: theme.colors.white,
    fontSize: 16,
    fontWeight: 'bold',
  },

  // --- EXACT MAP UI STYLES ---
  mapPreviewContainer: {
    marginBottom: 20,
    position: 'relative',
    marginTop: 0,
  },
  mapBox: {
    height: 180, // Taller to fit the map image and the white footer
    backgroundColor: '#F0F4F8',
    borderRadius: 4, // Matches your input field radius exactly
    borderWidth: 1,
    borderColor: theme.colors.lightTeal,
    overflow: 'hidden',
    position: 'relative',
  },
  staticMapImage: {
    width: '100%',
    height: '100%',
    backgroundColor: '#e1e4e8',
  },
  expandIconContainer: {
    position: 'absolute',
    top: 12,
    right: 12,

    zIndex: 2,
  },
  expandIcon: { width: 26, height: 26 },
  mapFooter: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: theme.colors.white,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderTopWidth: 0,
    borderColor: theme.colors.lightTeal,
  },
  mapLocationText: {
    fontSize: 12,
    color: theme.colors.textDark,
    flex: 1,
    paddingRight: 8,
  },

  selectLocationBtn: {
    backgroundColor: theme.colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 4,
  },
  selectLocationBtnText: {
    color: theme.colors.white,
    fontSize: 12,
    fontWeight: 'bold',
  },
  emptyMapState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: 40, // Offsets the loader so it isn't hidden behind the white footer
  },
});
