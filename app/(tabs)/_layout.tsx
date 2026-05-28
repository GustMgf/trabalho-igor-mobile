import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { Platform } from 'react-native';

const androidHeaderStatusBarHeight = Platform.OS === 'android' ? 28 : undefined;

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerStatusBarHeight: androidHeaderStatusBarHeight,
        headerStyle: { backgroundColor: '#f7f2e8' },
        headerTintColor: '#2f3a2f',
        headerTitleStyle: { fontWeight: '900' },
        tabBarActiveTintColor: '#476247',
        tabBarInactiveTintColor: '#7b857b',
        tabBarLabelStyle: { fontSize: 12, fontWeight: '900' },
        tabBarStyle: {
          backgroundColor: '#fffaf1',
          borderTopColor: '#eadfcf',
          height: 64,
          paddingBottom: 8,
          paddingTop: 8,
        },
      }}>
      <Tabs.Screen
        name="home"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, size }) => (
            <Ionicons color={color} name="home" size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="books"
        options={{
          title: 'Livros',
          tabBarIcon: ({ color, size }) => (
            <Ionicons color={color} name="book" size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Perfil',
          tabBarIcon: ({ color, size }) => (
            <Ionicons color={color} name="person" size={size} />
          ),
        }}
      />
    </Tabs>
  );
}
