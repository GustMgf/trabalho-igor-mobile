import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';

export default function RootLayout() {
  return (
    <>
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: '#f7f2e8' },
          headerTintColor: '#2f3a2f',
          headerTitleStyle: { fontWeight: '700' },
          contentStyle: { backgroundColor: '#f7f2e8' },
        }}>
        <Stack.Screen name="index" options={{ title: 'BookSwap' }} />
        <Stack.Screen name="login" options={{ title: 'Login' }} />
        <Stack.Screen name="register" options={{ title: 'Criar Conta' }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="add-book" options={{ title: 'Cadastrar Livro' }} />
        <Stack.Screen name="book-details" options={{ title: 'Detalhes do Livro' }} />
        <Stack.Screen name="edit-book" options={{ title: 'Editar Livro' }} />
        <Stack.Screen name="edit-profile" options={{ title: 'Editar Perfil' }} />
      </Stack>
      <StatusBar backgroundColor="#f7f2e8" style="dark" translucent={false} />
    </>
  );
}
