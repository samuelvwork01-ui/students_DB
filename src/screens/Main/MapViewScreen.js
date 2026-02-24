import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Linking,
  Platform,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MapView, { Marker, Callout } from 'react-native-maps';
import { getDBConnection, getStudents } from '../../db/dbService';

// --- Extracted Colors matching your new UI ---
const COLORS = {
  primary: '#0D5B63',
  white: '#FFFFFF',
  markerBorder: '#7FB3B9',

  // New Tooltip Colors
  tooltipBg: '#CBE3E8', // Light blue/teal background
  tooltipText: '#063C45', // Dark text for the name
  tooltipImageBorder: '#6DA3AA', // Border around the image inside the tooltip
};

// const CustomMarker = ({ student, onPressCallout }) => {
//   const [isImageLoaded, setIsImageLoaded] = useState(false);

//   return (
//     <Marker
//       coordinate={{
//         latitude: student.latitude,
//         longitude: student.longitude,
//       }}
//       tracksViewChanges={!isImageLoaded} // Keeps tracking until image loads (Android fix)
//     >
//       {/* 1. Unselected Marker State (The Pin on the Map) */}
//       <View style={styles.markerPin}>
//         <View style={styles.imageRing}>
//           <Image
//             source={
//               student.photoUri
//                 ? { uri: student.photoUri }
//                 : require('../../assets/image_placeholder.png')
//             }
//             style={styles.markerImage}
//             onLoad={() => setIsImageLoaded(true)}
//             onError={() => setIsImageLoaded(true)}
//           />
//         </View>
//         <View style={styles.triangleDown} />
//       </View>

//       {/* 2. Selected State (The Custom Tooltip UI) */}
//       <Callout tooltip style={{ flex: 1 }} onPress={onPressCallout}>
//         <View style={styles.calloutWrapper}>
//           {/* The Main Bubble */}
//           <View style={styles.calloutContent}>
//             <View style={styles.calloutTextWrapper}>
//               <Text style={styles.calloutText} numberOfLines={1}>
//                 {student.name || 'Student'}
//               </Text>
//             </View>
//           </View>

//           {/* The Pointer Triangle at the bottom of the bubble */}
//           <View style={styles.calloutTriangle} />
//         </View>
//       </Callout>
//     </Marker>
//   );
// };

const CustomMarker = ({ student, onPressCallout }) => {
  // Rename for clarity
  const [trackChanges, setTrackChanges] = useState(true);

  const handleImageLoad = () => {
    // Delay turning off tracking by 500ms.
    // This gives the native map engine enough time to render the crisp image.
    setTimeout(() => {
      setTrackChanges(false);
    }, 500);
  };

  return (
    <Marker
      coordinate={{
        latitude: student.latitude,
        longitude: student.longitude,
      }}
      tracksViewChanges={trackChanges}
    >
      <View style={styles.markerPin}>
        <View style={styles.imageRing}>
          <Image
            source={
              student.photoUri
                ? { uri: student.photoUri }
                : require('../../assets/image_placeholder.png')
            }
            style={styles.markerImage}
            onLoad={handleImageLoad} // Use the new delayed function
            onError={() => setTrackChanges(false)} // Turn off if it fails to load
          />
        </View>
        <View style={styles.triangleDown} />
      </View>

      <Callout tooltip style={{ flex: 1 }} onPress={onPressCallout}>
        {/* ... (Your Callout Code Remains Exactly the Same) ... */}
        <View style={styles.calloutWrapper}>
          <View style={styles.calloutContent}>
            <View style={styles.calloutTextWrapper}>
              <Text style={styles.calloutText} numberOfLines={1}>
                {student.name || 'Student'}
              </Text>
            </View>
          </View>
          <View style={styles.calloutTriangle} />
        </View>
      </Callout>
    </Marker>
  );
};
export default function MapViewScreen({ navigation }) {
  const [students, setStudents] = useState([]);
  const [initialRegion, setInitialRegion] = useState(null);

  useEffect(() => {
    loadStudents();
  }, []);

  const loadStudents = async () => {
    try {
      const db = await getDBConnection();
      const studentsList = await getStudents(db);
      setStudents(studentsList);

      if (studentsList.length > 0) {
        setInitialRegion({
          latitude: studentsList[0].latitude,
          longitude: studentsList[0].longitude,
          latitudeDelta: 0.05,
          longitudeDelta: 0.05,
        });
      } else {
        setInitialRegion({
          latitude: 13.0827,
          longitude: 80.2707,
          latitudeDelta: 0.1,
          longitudeDelta: 0.1,
        });
      }
    } catch (error) {
      console.error('Error loading students for map:', error);
    }
  };

  const openInNativeMaps = (lat, lng, name) => {
    const scheme = Platform.select({
      ios: 'maps://0,0?q=',
      android: 'geo:0,0?q=',
    });
    const latLng = `${lat},${lng}`;
    const label = name || 'Student Location';

    const url = Platform.select({
      ios: `${scheme}${label}@${latLng}`,
      android: `${scheme}${latLng}(${label})`,
    });

    Linking.canOpenURL(url).then(supported => {
      if (supported) {
        Linking.openURL(url);
      } else {
        Alert.alert('Error', 'Unable to open maps application.');
      }
    });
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
            style={{ width: 24, height: 24, tintColor: COLORS.white }}
          />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Map View</Text>
      </View>

      <View style={styles.mapContainer}>
        {initialRegion && (
          <MapView
            style={styles.map}
            initialRegion={initialRegion}
            showsUserLocation={false}
          >
            {students.map(student => {
              if (!student.latitude || !student.longitude) return null;

              return (
                <CustomMarker
                  key={student.id.toString()}
                  student={student}
                  onPressCallout={() =>
                    openInNativeMaps(
                      student.latitude,
                      student.longitude,
                      student.name,
                    )
                  }
                />
              );
            })}
          </MapView>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.primary },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: COLORS.primary,
  },
  backButton: { padding: 8 },
  backArrow: { color: COLORS.white, fontSize: 24, fontWeight: '300' },
  headerTitle: { fontSize: 20, fontWeight: '600', color: COLORS.white },
  headerSpacer: { width: 40 },
  mapContainer: { flex: 1 },
  map: { width: '100%', height: '100%' },

  // --- Map Marker Pin Styling (Unselected) ---
  markerPin: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  imageRing: {
    width: 44,
    height: 44,
    borderRadius: 22,
    //  backgroundColor: COLORS.white,
    borderWidth: 2,
    borderColor: COLORS.markerBorder,
    alignItems: 'center',
    justifyContent: 'center',
    // overflow: 'hidden',
  },
  markerImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  triangleDown: {
    width: 0,
    height: 0,
    backgroundColor: 'transparent',
    borderStyle: 'solid',
    borderLeftWidth: 8,
    borderRightWidth: 8,
    borderBottomWidth: 12,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: COLORS.markerBorder,
    transform: [{ rotate: '180deg' }],
    marginTop: -2,
  },

  // --- Selected Tooltip (Callout) Styling ---
  calloutWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 150, // Giving it a fixed width helps text center nicely
  },
  calloutContent: {
    flexDirection: 'row',
    backgroundColor: COLORS.tooltipBg,
    borderRadius: 8,
    padding: 6,
    alignItems: 'center',
    width: '100%',
  },
  calloutImageRing: {
    width: 54,
    height: 54,
    borderRadius: 27,
    // backgroundColor: COLORS.white,
    borderWidth: 2,
    borderColor: COLORS.tooltipImageBorder,
    justifyContent: 'center',
    alignItems: 'center',
  },
  calloutImage: {
    // zIndex: 2, // Ensure the image is above the ring border
  },
  calloutTextWrapper: {
    flex: 1,
    paddingHorizontal: 10,
    justifyContent: 'center',
  },
  calloutText: {
    fontSize: 20, // Increased font size to match your design
    fontWeight: '400',
    color: COLORS.tooltipText,
  },
  calloutTriangle: {
    width: 0,
    height: 0,
    backgroundColor: 'transparent',
    borderStyle: 'solid',
    borderLeftWidth: 12,
    borderRightWidth: 12,
    borderTopWidth: 16, // Using Top Width points the triangle down naturally
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: COLORS.tooltipBg, // Match the bubble background
    marginTop: -1, // Pulls it up slightly to remove any invisible gaps
  },
});
