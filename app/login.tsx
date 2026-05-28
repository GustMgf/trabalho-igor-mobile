import { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { router } from 'expo-router';

import { loginUser } from '../database/database';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    if (!email.trim() || !senha) {
      Alert.alert('Login', 'Preencha email e senha.');
      return;
    }

    setLoading(true);

    try {
      const user = await loginUser(email, senha);

      if (!user) {
        Alert.alert('Login invalido', 'Email ou senha incorretos.');
        return;
      }

      router.replace('/(tabs)/home' as never);
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.screenLabel}>Autenticação</Text>
        <Text style={styles.title}>Login</Text>
        <Text style={styles.subtitle}>
          Entre para acessar as abas Home, Livros e Perfil.
        </Text>

        <View style={styles.form}>
          <Text style={styles.label}>Email</Text>
          <TextInput
            autoCapitalize="none"
            keyboardType="email-address"
            placeholder="email@exemplo.com"
            placeholderTextColor="#8a938a"
            style={styles.input}
            value={email}
            onChangeText={setEmail}
          />

          <Text style={styles.label}>Senha</Text>
          <TextInput
            placeholder="Senha"
            placeholderTextColor="#8a938a"
            secureTextEntry
            style={styles.input}
            value={senha}
            onChangeText={setSenha}
          />

          <Pressable
            disabled={loading}
            style={[styles.primaryButton, loading && styles.disabled]}
            onPress={handleLogin}>
            <Text style={styles.primaryButtonText}>
              {loading ? 'Entrando...' : 'Entrar'}
            </Text>
          </Pressable>

          <Pressable style={styles.secondaryButton} onPress={() => router.push('/register' as never)}>
            <Text style={styles.secondaryButtonText}>Ir para Criar Conta</Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f7f2e8',
  },
  content: {
    padding: 20,
  },
  screenLabel: {
    color: '#7a6045',
    fontSize: 14,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  title: {
    color: '#263126',
    fontSize: 34,
    fontWeight: '900',
    marginTop: 6,
  },
  subtitle: {
    color: '#647064',
    fontSize: 16,
    lineHeight: 22,
    marginBottom: 22,
    marginTop: 6,
  },
  form: {
    gap: 8,
  },
  label: {
    color: '#263126',
    fontSize: 16,
    fontWeight: '900',
    marginTop: 10,
  },
  input: {
    backgroundColor: '#fffaf1',
    borderColor: '#eadfcf',
    borderRadius: 8,
    borderWidth: 1,
    color: '#263126',
    fontSize: 16,
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  primaryButton: {
    alignItems: 'center',
    backgroundColor: '#476247',
    borderRadius: 16,
    marginTop: 20,
    paddingVertical: 18,
  },
  primaryButtonText: {
    color: '#ffffff',
    fontSize: 19,
    fontWeight: '900',
  },
  secondaryButton: {
    alignItems: 'center',
    backgroundColor: '#fffaf1',
    borderColor: '#476247',
    borderRadius: 16,
    borderWidth: 2,
    paddingVertical: 16,
  },
  secondaryButtonText: {
    color: '#476247',
    fontSize: 17,
    fontWeight: '900',
  },
  disabled: {
    opacity: 0.7,
  },
});
