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

import { createUser } from '../database/database';

export default function RegisterScreen() {
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [cidade, setCidade] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleCreateAccount() {
    if (!nome.trim() || !email.trim() || !senha || !cidade.trim()) {
      Alert.alert('Criar Conta', 'Preencha nome, email, senha e cidade.');
      return;
    }

    setLoading(true);

    try {
      await createUser({ nome, email, senha, cidade });
      router.replace('/(tabs)/home' as never);
    } catch {
      Alert.alert('Erro', 'Nao foi possivel criar a conta. Verifique se o email ja existe.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.screenLabel}>Cadastro de usuario</Text>
        <Text style={styles.title}>Criar Conta</Text>

        <View style={styles.form}>
          <Text style={styles.label}>Nome</Text>
          <TextInput
            placeholder="Nome completo"
            placeholderTextColor="#8a938a"
            style={styles.input}
            value={nome}
            onChangeText={setNome}
          />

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

          <Text style={styles.label}>Cidade</Text>
          <TextInput
            placeholder="Cidade"
            placeholderTextColor="#8a938a"
            style={styles.input}
            value={cidade}
            onChangeText={setCidade}
          />

          <Pressable
            disabled={loading}
            style={[styles.primaryButton, loading && styles.disabled]}
            onPress={handleCreateAccount}>
            <Text style={styles.primaryButtonText}>
              {loading ? 'Criando...' : 'Criar Conta'}
            </Text>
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
  disabled: {
    opacity: 0.7,
  },
});
