import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, Text } from 'react-native';
import { HomeScreen } from '../screens/HomeScreen';
import { AddProductScreen } from '../screens/AddProductScreen';
import { CompareScreen } from '../screens/CompareScreen';
import { Theme } from '../constants/theme';

export type RootStackParamList = {
  MainTabs: undefined;
  AddProduct: undefined;
};

export type MainTabParamList = {
  Home: undefined;
  Compare: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

function TabBarIcon({ name, focused }: { name: string; focused: boolean }) {
  return (
    <View style={{
      backgroundColor: focused ? Theme.colors.accent : Theme.colors.white,
      borderWidth: 3,
      borderColor: Theme.colors.black,
      padding: 8,
      borderRadius: 8,
      width: 50,
      alignItems: 'center',
    }}>
      <Text style={{ fontSize: 20 }}>{name}</Text>
    </View>
  );
}

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: Theme.colors.background,
          borderTopWidth: 4,
          borderTopColor: Theme.colors.black,
          height: 80,
          paddingBottom: 10,
        },
        tabBarLabelStyle: {
          fontFamily: Theme.fonts.bold,
          fontSize: 12,
          marginTop: 5,
        },
        tabBarActiveTintColor: Theme.colors.black,
        tabBarInactiveTintColor: Theme.colors.black,
      }}
    >
      <Tab.Screen 
        name="Home" 
        component={HomeScreen}
        options={{
          tabBarIcon: ({ focused }) => <TabBarIcon name="🛒" focused={focused} />,
        }}
      />
      <Tab.Screen 
        name="Compare" 
        component={CompareScreen}
        options={{
          tabBarIcon: ({ focused }) => <TabBarIcon name="⚖️" focused={focused} />,
        }}
      />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: Theme.colors.background },
      }}
    >
      <Stack.Screen name="MainTabs" component={MainTabs} />
      <Stack.Screen 
        name="AddProduct" 
        component={AddProductScreen}
        options={{
          presentation: 'modal',
          animation: 'slide_from_bottom',
        }}
      />
    </Stack.Navigator>
  );
}