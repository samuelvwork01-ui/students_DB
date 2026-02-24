import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Platform,
  PermissionsAndroid,
  Image,
  ImageBackground,
} from 'react-native';
import MapView, { PROVIDER_GOOGLE } from 'react-native-maps';
import Geolocation from '@react-native-community/geolocation';
import { theme } from '../../constants/theme';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';

export default function MapLocationScreen({ navigation, route }) {
  const mapRef = useRef(null);
  // Initial fallback location (Chennai)
  const [region, setRegion] = useState({
    latitude: 13.0827,
    longitude: 80.2707,
    latitudeDelta: 0.01, // Zoomed in a bit closer for precision
    longitudeDelta: 0.01,
  });

  // State to hold the final coordinate the user is aiming at
  const [selectedCoordinate, setSelectedCoordinate] = useState({
    latitude: 13.0827,
    longitude: 80.2707,
  });

  useEffect(() => {
    requestLocationPermission();
  }, []);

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
        }
      } catch (err) {
        console.warn(err);
      }
    }
  };

  const getCurrentLocation = () => {
    Geolocation.getCurrentPosition(
      position => {
        const { latitude, longitude } = position.coords;

        // 1. Tell the map to smoothly fly to the new coordinates
        if (mapRef.current) {
          mapRef.current.animateToRegion(
            {
              latitude: latitude,
              longitude: longitude,
              latitudeDelta: 0.01, // Keep the zoom level consistent
              longitudeDelta: 0.01,
            },
            1000,
          ); // 1000ms (1 second) animation duration
        }

        // 2. Update our aiming coordinates
        setSelectedCoordinate({ latitude, longitude });
      },
      error => console.log('Geolocation Error:', error),
      { enableHighAccuracy: false, timeout: 30000, maximumAge: 10000 },
    );
  };

  // 1. THIS IS THE MAGIC: Updates coordinates when map stops moving
  const handleRegionChangeComplete = newRegion => {
    console.log('new regions', newRegion);
    setSelectedCoordinate({
      latitude: newRegion.latitude,
      longitude: newRegion.longitude,
    });
  };

  const handleAddLocation = () => {
    console.log('selectedCoordinate in MapLocationScreen', selectedCoordinate);

    // 1. Check if the callback function was passed from the previous screen
    if (route.params?.onLocationSelected) {
      // 2. Fire the callback to pass the data back to AddStudentScreen's state
      route.params.onLocationSelected(selectedCoordinate);
    }

    // 3. Safely go back to the exact same screen instance
    navigation.goBack();
  };

  // const handleAddLocation = () => {
  //   console.log('selectedCoordinate in MapLocationScreen', selectedCoordinate);

  //   // Using navigate with `merge: true` tells React Navigation to go back
  //   // to the existing AddStudent screen and just update the route params,
  //   // keeping all your state (photos, text inputs) perfectly intact.
  //   navigation.navigate({
  //     name: 'AddStudent',
  //     params: { selectedLocation: selectedCoordinate },
  //     merge: true,
  //   });
  // };

  // const handleAddLocation = () => {
  //   console.log('selectedCoordinate in MapLocationScreen', selectedCoordinate);

  //   // Resets the stack: Keeps 'Home' at the bottom, puts 'AddStudent' on top,
  //   // and completely destroys the 'MapLocation' history.
  //   navigation.reset({
  //     index: 1, // Sets the active screen to the second item in the array (AddStudent)
  //     routes: [
  //       { name: 'Home' }, // NOTE: Ensure this exactly matches your Home route name
  //       {
  //         name: 'AddStudent',
  //         params: { selectedLocation: selectedCoordinate },
  //       },
  //     ],
  //   });
  // };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 30 }}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.iconButton}
          >
            <Image
              source={require('../../assets/back_arrow.png')}
              style={styles.headerIcon}
            />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Select Location</Text>
        </View>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.iconButton}
        >
          <Image
            source={require('../../assets/close_icon.png')}
            style={styles.headerIcon}
          />
        </TouchableOpacity>
      </View>

      <View style={styles.container}>
        <MapView
          ref={mapRef}
          provider={PROVIDER_GOOGLE}
          style={styles.map}
          initialRegion={region}
          showsUserLocation={true}
          showsMyLocationButton={false}
          onRegionChangeComplete={handleRegionChangeComplete} // 3. Attach the listener here
        />

        {/* 4. FIXED CENTER MARKER: Floats over the map */}
        <View style={styles.centerMarkerContainer} pointerEvents="none">
          <ImageBackground
            source={require('../../assets/bubble_outer.png')} // Update this path to your actual image!
            style={styles.customMarkerImage}
            resizeMode="contain"
          >
            <Image
              style={styles.customMarkerDot}
              source={require('../../assets/bubble_inner.png')}
            />
          </ImageBackground>
        </View>

        {/* Floating Search Bar */}
        <View style={styles.searchContainer}>
          <TouchableOpacity style={styles.menuIcon}>
            <Image
              source={require('../../assets/burger_btn.png')}
              style={{ width: 24, height: 22 }}
            />
          </TouchableOpacity>
          <TextInput
            style={styles.searchInput}
            placeholder="Try gas stations, ATMs"
            placeholderTextColor="#888"
          />
          <TouchableOpacity style={styles.micIcon}>
            <Image
              source={require('../../assets/mic_icon.png')}
              style={{ width: 24, height: 22 }}
            />
          </TouchableOpacity>
        </View>

        {/* Floating Action Buttons */}

        <View style={styles.fabContainer}>
          <TouchableOpacity
            style={styles.fabWhite}
            onPress={getCurrentLocation}
          >
            <Image
              source={require('../../assets/location_icon.png')}
              resizeMode="contain"
            />
          </TouchableOpacity>
          <TouchableOpacity style={styles.fabBlue}>
            <Image
              source={require('../../assets/direction_btn.png')}
              resizeMode="contain"
            />
          </TouchableOpacity>
        </View>

        <View style={styles.bottomButtonContainer}>
          <TouchableOpacity
            style={styles.addButton}
            onPress={handleAddLocation}
          >
            <Text style={styles.addButtonText}>ADD</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: theme.colors.secondary },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: theme.colors.secondary,
  },
  iconButton: {},
  headerIcon: { fontSize: 24, color: theme.colors.white },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: theme.colors.white },
  container: { flex: 1, position: 'relative' },
  map: { ...StyleSheet.absoluteFillObject },

  // FIXED CENTER MARKER STYLES
  centerMarkerContainer: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    marginLeft: -100, // Exactly HALF the width (200 / 2)
    marginTop: -100, // Exactly HALF the height (200 / 2)
    zIndex: 1,
  },
  customMarkerImage: {
    width: 200,
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
    // opacity: 0.8, // You can tweak the opacity here if needed
  },
  customMarkerHalo: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(66, 133, 244, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  customMarkerDot: {
    width: 25,
    height: 25,
  },

  searchContainer: {
    position: 'absolute',
    top: 20,
    left: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.white,
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 50,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  menuIcon: { paddingRight: 12 },
  searchInput: { flex: 1, fontSize: 16, color: theme.colors.textDark },
  micIcon: { paddingLeft: 12 },

  fabContainer: {
    position: 'absolute',
    right: 26,
    bottom: 250,
    alignItems: 'center',
    gap: 10,
  },
  fabWhite: {
    width: 50,
    height: 50,
  },
  fabBlue: {
    width: 50,
    height: 50,
    right: 5,
  },
  fabIconTeal: { fontSize: 24, color: '#4285F4' },
  fabIconWhite: { fontSize: 24, color: theme.colors.white },

  bottomButtonContainer: {
    position: 'absolute',
    bottom: 75,
    left: 24,
    right: 24,
  },
  addButton: {
    backgroundColor: theme.colors.primary,
    borderRadius: 30,
    paddingVertical: 15,
    alignItems: 'center',
    elevation: 4,
  },
  addButtonText: {
    color: theme.colors.white,
    fontSize: 16,
    fontWeight: 'bold',
  },
});
