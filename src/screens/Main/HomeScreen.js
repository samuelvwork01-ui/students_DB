import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  StatusBar,
  ImageBackground,
  Alert,
} from 'react-native';
import { useDispatch } from 'react-redux';
import { logout } from '../../redux/authSlice';
import { theme } from '../../constants/theme';
import { SafeAreaView } from 'react-native-safe-area-context';

// Custom component to draw the 4-square menu icon
const MenuIcon = () => (
  <View style={styles.menuIconContainer}>
    <View style={styles.menuSquare} />
    <View style={styles.menuSquare} />
    <View style={styles.menuSquare} />
    <View style={styles.menuSquare} />
  </View>
);

export default function HomeScreen({ navigation }) {
  const dispatch = useDispatch(); // <-- Initialize dispatch

  // Create the logout handler with a confirmation dialog
  const handleLogout = () => {
    Alert.alert('Log Out', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log Out',
        style: 'destructive',
        onPress: () => dispatch(logout()), // This instantly flips isAuthenticated to false
      },
    ]);
  };
  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar
        backgroundColor={theme.colors.textDark}
        barStyle="light-content"
      />

      <View style={styles.container}>
        {/* Top Dark Teal Section with Custom Curve Asset */}
        <ImageBackground
          source={require('../../assets/home_header_bg.png')}
          style={styles.headerBackground}
          imageStyle={styles.headerBackgroundImage}
        >
          {/* Top Bar (Menu & Profile) */}
          <View style={styles.topBar}>
            <TouchableOpacity>
              <MenuIcon />
            </TouchableOpacity>

            <View style={styles.profileCircle} />
          </View>

          <TouchableOpacity
            onPress={handleLogout}
            style={{ alignItems: 'flex-end', marginBottom: 30 }}
          >
            <Text
              style={{
                color: theme.colors.white,
                fontSize: 10,
                backgroundColor: 'red',
                paddingHorizontal: 5,
                borderRadius: 12,
              }}
            >
              Log Out
            </Text>
          </TouchableOpacity>

          {/* Welcome Text */}
          <Text style={styles.welcomeText}>Welcome to</Text>
          <Text style={styles.titleText}>Student Database App</Text>
        </ImageBackground>

        {/* Overlapping Action Cards */}
        <View style={styles.cardsContainer}>
          {/* Add Student Card */}
          <TouchableOpacity
            style={styles.card}
            onPress={() => navigation.navigate('AddStudent')}
          >
            <Image
              source={require('../../assets/add_icon.png')}
              style={styles.cardIcon}
            />
            <Text style={styles.cardText}>Add{'\n'}Student</Text>
          </TouchableOpacity>

          {/* View Student Card */}
          <TouchableOpacity
            style={styles.card}
            onPress={() => navigation.navigate('ViewStudents')}
          >
            <Image
              source={require('../../assets/view_icon.png')}
              style={styles.cardIcon}
            />
            <Text style={styles.cardText}>View{'\n'}Student</Text>
          </TouchableOpacity>

          {/* Map View Card */}
          <TouchableOpacity
            style={styles.card}
            onPress={() => navigation.navigate('MapView')}
          >
            <Image
              source={require('../../assets/map_icon.png')}
              style={styles.cardIcon}
            />
            <Text style={styles.cardText}>Map{'\n'}View</Text>
          </TouchableOpacity>
        </View>

        {/* Bottom Faded Illustration */}
        <View style={styles.illustrationContainer}>
          <Image
            source={require('../../assets/home_illustration.png')}
            style={styles.illustration}
            resizeMode="contain"
          />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: theme.colors.secondary,
  },
  container: {
    flex: 1,
    backgroundColor: theme.colors.white,
  },
  headerBackground: {
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 110, // Gives enough space for the curve to show behind the cards
  },
  headerBackgroundImage: {
    // This ensures the image stretches to fill the width but keeps its curve at the bottom
    resizeMode: 'cover',
    height: 400,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
    marginTop: 10,
  },
  menuIconContainer: {
    width: 24,
    height: 24,
    marginTop: -10,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignContent: 'space-between',
  },
  menuSquare: {
    width: 10,
    height: 10,
    borderWidth: 1.5,
    borderColor: theme.colors.white,
    borderRadius: 2,
  },
  profileCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#D1E5E7',
  },
  welcomeText: {
    fontSize: 14,
    color: theme.colors.white,
    opacity: 0.8,
    marginBottom: 6,
  },
  titleText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: theme.colors.white,
  },
  cardsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    marginTop: -70, // Adjust this to match the exact visual overlap of your mockups
  },
  card: {
    backgroundColor: theme.colors.white,
    width: '31%',
    paddingVertical: 26,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: theme.colors.textDark,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  cardIcon: {
    width: 50,
    height: 50,
    marginBottom: 12,
  },
  cardText: {
    color: theme.colors.secondary,
    fontSize: 13,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  illustrationContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: 20,
  },
  illustration: {
    width: '90%',
    height: 250,
    opacity: 0.8,
  },
});
