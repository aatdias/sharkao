import 'react-native-gesture-handler';
import React, { useState, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { StatusBar, ActivityIndicator, View } from 'react-native';
import { onAuthStateChanged } from './src/services/authService';

console.log('App.js: onAuthStateChanged carregado:', !!onAuthStateChanged);

import HomeScreen from './src/screens/HomeScreen';
import WorkoutScreen from './src/screens/WorkoutScreen';
import InstructionsScreen from './src/screens/InstructionsScreen';
import ProgressScreen from './src/screens/ProgressScreen';

import DietScreen from './src/screens/DietScreen';
import LoginScreen from './src/screens/LoginScreen';
import PlansScreen from './src/screens/PlansScreen';

const Stack = createStackNavigator();

export default function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const subscriber = onAuthStateChanged((currentUser) => {
      setUser(currentUser);
      if (isLoading) setIsLoading(false);
    });
    return subscriber; // descadastra ao desmontar
  }, []);

  if (isLoading) {
    return (
      <View style={{ flex: 1, backgroundColor: '#0D0D1A', justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#00D2FF" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <StatusBar barStyle="light-content" backgroundColor="#0D0D1A" />
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          cardStyle: { backgroundColor: '#0D0D1A' },
          cardStyleInterpolator: ({ current }) => ({
            cardStyle: {
              opacity: current.progress,
            },
          }),
        }}
      >
        {!user ? (
          <Stack.Screen name="Login">
            {(props) => <LoginScreen {...props} onLogin={(u) => setUser(u)} />}
          </Stack.Screen>
        ) : (
          <>
            <Stack.Screen name="Home">
              {(props) => <HomeScreen {...props} user={user} onLogout={() => setUser(null)} />}
            </Stack.Screen>
            <Stack.Screen name="Workout" component={WorkoutScreen} />
            <Stack.Screen name="Instructions" component={InstructionsScreen} />
            <Stack.Screen name="Progress" component={ProgressScreen} />
            <Stack.Screen name="Diet" component={DietScreen} />
            <Stack.Screen name="Plans" component={PlansScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
