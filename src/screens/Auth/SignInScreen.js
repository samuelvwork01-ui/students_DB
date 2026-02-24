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
import { getDBConnection, loginUser } from '../../db/dbService';
import { useDispatch } from 'react-redux';
import { loginSuccess } from '../../redux/authSlice';

export default function SignInScreen({ navigation }) {
  const [userName, setUserName] = useState('');
  const [password, setPassword] = useState('');
  const dispatch = useDispatch(); // <-- 3. Initialize dispatch

  const handleLogin = async () => {
    if (!userName || !password) {
      Alert.alert('Error', 'Please enter both username and password');
      return;
    }

    try {
      const db = await getDBConnection();
      const user = await loginUser(db, userName, password);

      if (user) {
        // 4. Dispatch the action! This will instantly update Redux
        // and AppNavigator will automatically swap to the Home screen.
        dispatch(loginSuccess(user));
      } else {
        Alert.alert('Error', 'Invalid username or password');
      }
    } catch (error) {
      Alert.alert('Error', 'Something went wrong during Login');
      console.error(error);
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
            source={require('../../assets/header_bg.png')}
            style={styles.headerImage}
            resizeMode="contain"
          />
        </View>

        {/* Form Card */}
        <View style={styles.cardContainer}>
          <Text style={styles.title}>SIGN IN</Text>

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
            placeholder="Password"
            placeholderTextColor={theme.colors.lightTeal}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />

          <TouchableOpacity>
            <Text style={styles.forgotPassword}>Forget Password ?</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.button} onPress={handleLogin}>
            <Text style={styles.buttonText}>LOG IN</Text>
          </TouchableOpacity>
        </View>

        {/* Footer Link */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>Don't have an account? </Text>
          <TouchableOpacity onPress={() => navigation.navigate('SignUp')}>
            <Text style={styles.footerLink}>SignUp</Text>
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
    paddingBottom: theme.spacing.xl,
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
    marginHorizontal: theme.spacing.l,
    borderRadius: 10,
    padding: theme.spacing.xl,
    marginTop: -60,
    ...theme.shadows.card,
  },
  title: {
    fontSize: theme.typography.sizes.xl,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.primary,
    marginBottom: theme.spacing.xl,
  },
  input: {
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.lightTeal,
    paddingVertical: 10,
    marginBottom: theme.spacing.l,
    fontSize: theme.typography.sizes.medium,
    color: theme.colors.primary,
  },
  forgotPassword: {
    alignSelf: 'flex-end',
    color: theme.colors.lightTeal,
    textDecorationLine: 'underline',
    marginBottom: theme.spacing.xl,
  },
  button: {
    backgroundColor: theme.colors.primary,
    borderRadius: 30,
    paddingVertical: 15,
    alignItems: 'center',
  },
  buttonText: {
    color: theme.colors.white,
    fontSize: theme.typography.sizes.medium,
    fontWeight: theme.typography.weights.bold,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: theme.spacing.xl,
  },
  footerText: {
    color: theme.colors.lightTeal,
    fontSize: theme.typography.sizes.small,
  },
  footerLink: {
    color: theme.colors.primary,
    fontSize: theme.typography.sizes.small,
    fontWeight: theme.typography.weights.bold,
  },
});
