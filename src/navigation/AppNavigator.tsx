import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { View, Text } from 'react-native';

const Stack = createStackNavigator();

// Temporary placeholder screen
const PlaceholderScreen = () => (
  <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0f172a' }}>
    <Text style={{ color: '#f1f5f9', fontSize: 18 }}>Disease Detection App</Text>
    <Text style={{ color: '#94a3b8', fontSize: 14, marginTop: 8 }}>✅ Project setup complete!</Text>
    <Text style={{ color: '#10b981', fontSize: 12, marginTop: 4 }}>Development server running successfully</Text>
  </View>
);

const AppNavigator = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        cardStyle: { backgroundColor: '#0f172a' },
      }}
    >
      <Stack.Screen name="Home" component={PlaceholderScreen} />
    </Stack.Navigator>
  );
};

export default AppNavigator;