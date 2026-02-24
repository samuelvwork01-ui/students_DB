import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
} from 'react-native';
import { theme } from '../../constants/theme';
import { getDBConnection, registerUser } from '../../db/dbService';

export default function SignUpScreen({ navigation }) {
  const [userName, setUserName] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const handleSignUp = async () => {
    if (!userName || !phone || !password || !confirmPassword) {
      Alert.alert('Error', 'Please fill all fields');
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert('Error', 'Passwords do not match');
      return;
    }

    try {
      const db = await getDBConnection();
      await registerUser(db, userName, phone, password);

      Alert.alert('Success', 'Account created successfully!', [
        { text: 'OK', onPress: () => navigation.navigate('SignIn') },
      ]);
    } catch (error) {
      // If the userName is not UNIQUE, SQLite will throw an error
      if (error.message.includes('UNIQUE constraint failed')) {
        Alert.alert('Error', 'Username already exists');
      } else {
        Alert.alert('Error', 'Something went wrong during Sign Up');
        console.error(error);
      }
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'padding'}
    >
      <ScrollView contentContainerStyle={styles.scrollContent} bounces={false}>
        {/* Top Illustration Area */}
        <View style={styles.imageContainer}>
          <Image
            source={require('../../assets/signup_bg.png')}
            style={styles.headerImage}
            resizeMode="contain"
          />
        </View>

        {/* Form Card */}
        <View style={styles.cardContainer}>
          <Text style={styles.title}>SIGN UP</Text>

          <TextInput
            style={styles.input}
            placeholder="User Name"
            placeholderTextColor={theme.colors.lightTeal}
            value={userName}
            onChangeText={setUserName}
            autoCapitalize="none"
          />

          <TextInput
            style={styles.input}
            placeholder="Phone no"
            placeholderTextColor={theme.colors.lightTeal}
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
            maxLength={10}
          />

          <TextInput
            style={styles.input}
            placeholder="Password"
            placeholderTextColor={theme.colors.lightTeal}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />

          <TextInput
            style={styles.input}
            placeholder="Confirm Password"
            placeholderTextColor={theme.colors.lightTeal}
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry
          />

          <TouchableOpacity style={styles.button} onPress={handleSignUp}>
            <Text style={styles.buttonText}>SIGN UP</Text>
          </TouchableOpacity>
        </View>

        {/* Footer Link */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>Already have an account? </Text>
          <TouchableOpacity onPress={() => navigation.navigate('SignIn')}>
            <Text style={styles.footerLink}>SignIn</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.white,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 30,
  },
  imageContainer: {
    width: '100%',
    height: 400,
    backgroundColor: theme.colors.white,
  },
  headerImage: {
    width: '100%',
    height: '100%',
  },
  cardContainer: {
    backgroundColor: theme.colors.cardBackground,
    marginHorizontal: 24,
    borderRadius: 10,
    padding: 30,
    marginTop: -100, // Overlaps the image
    shadowColor: theme.colors.textDark,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3, // For Android shadow
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    color: theme.colors.primary,
    marginBottom: 16,
  },
  input: {
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.lightTeal,
    paddingVertical: 10,
    marginBottom: 16,
    fontSize: 16,
    color: theme.colors.primary,
  },
  button: {
    backgroundColor: theme.colors.primary,
    borderRadius: 30,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 16,
  },
  buttonText: {
    color: theme.colors.white,
    fontSize: 16,
    fontWeight: 'bold',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 30,
  },
  footerText: {
    color: theme.colors.lightTeal,
    fontSize: 14,
  },
  footerLink: {
    color: theme.colors.primary,
    fontSize: 14,
    fontWeight: 'bold',
  },
});
