import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { getDBConnection, createTables } from '../db/dbService';

// We will import your actual screens here later
import SignInScreen from '../screens/Auth/SignInScreen';
import SignUpScreen from '../screens/Auth/SignUpScreen';
import HomeScreen from '../screens/Main/HomeScreen';
import AddStudentScreen from '../screens/Main/AddStudentScreen';
import ViewStudentsScreen from '../screens/Main/ViewStudentsScreen';
import MapViewScreen from '../screens/Main/MapViewScreen';
import MapLocationScreen from '../screens/Main/MapLocationScreen';
import StudentDetailScreen from '../screens/Main/StudentDetailScreen';
import { useSelector } from 'react-redux';

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  // Listen directly to the Redux store
  const isAuthenticated = useSelector(state => state.auth.isAuthenticated);

  useEffect(() => {
    const initDB = async () => {
      try {
        const db = await getDBConnection();
        await createTables(db);
      } catch (error) {
        console.error('DB Initialization Error: ', error);
      }
    };
    initDB();
  }, []);

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!isAuthenticated ? (
          // --- AUTH STACK ---
          <Stack.Group>
            <Stack.Screen name="SignIn" component={SignInScreen} />
            <Stack.Screen name="SignUp" component={SignUpScreen} />
          </Stack.Group>
        ) : (
          // --- MAIN APP STACK ---
          <Stack.Group>
            <Stack.Screen name="Home" component={HomeScreen} />
            <Stack.Screen name="AddStudent" component={AddStudentScreen} />
            <Stack.Screen name="ViewStudents" component={ViewStudentsScreen} />
            <Stack.Screen name="MapView" component={MapViewScreen} />
            <Stack.Screen name="MapLocation" component={MapLocationScreen} />
            <Stack.Screen
              name="StudentDetailScreen"
              component={StudentDetailScreen}
            />
          </Stack.Group>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
