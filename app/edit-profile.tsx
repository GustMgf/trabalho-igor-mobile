import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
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
import { router, useFocusEffect } from 'expo-router';

import { User, getLoggedUser, updateUser } from '../database/database';

export default function EditProfileScreen() {
  const [user, setUser] = useState<User | null>(null);
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [cidade, setCidade] = useState('');
  const [senha, setSenha] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);

    try {
      const loggedUser = await getLoggedUser();

      if (!loggedUser) {
        router.replace('/login' as never);
        return;
      }

      setUser(loggedUser);
      setNome(loggedUser.nome);
      setEmail(loggedUser.email);
      setCidade(loggedUser.cidade ?? '');
      setSenha(loggedUser.senha);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  async function handleSave() {
    if (!user) {
      router.replace('/login' as never);
      return;
    }

    if (!nome.trim() || !email.trim() || !senha || !cidade.trim()) {
      Alert.alert('Editar Perfil', 'Preencha nome, email, cidade e senha.');
      return;
    }

    setSaving(true);

    try {
      await updateUser(user.id, { nome, email, cidade, senha });
      router.replace('/(tabs)/profile' as never);
    } catch {
      Alert.alert('Erro', 'Nao foi possivel atualizar. Verifique se o email ja existe.');
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color="#476247" size="large" />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.screenLabel}>Editar Perfil</Text>
        <Text style={styles.title}>Dados do Usuario</Text>

        <View style={styles.form}>
          <Text style={styles.label}>Nome</Text>
          <TextInput
            placeholder="Nome"
            placeholderTextColor="#8a938a"
            style={styles.input}
            value={nome}
            onChangeText={setNome}
          />

          <Text style={styles.label}>Email</Text>
          <TextInput
            autoCapitalize="none"
            keyboardType="email-address"
            placeholder="Email"
            placeholderTextColor="#8a938a"
            style={styles.input}
            value={email}
            onChangeText={setEmail}
          />

          <Text style={styles.label}>Cidade</Text>
          <TextInput
            placeholder="Cidade"
            placeholderTextColor="#8a938a"
            style={styles.input}
            value={cidade}
            onChangeText={setCidade}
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
            disabled={saving}
            style={[styles.button, saving && styles.buttonDisabled]}
            onPress={handleSave}>
            <Text style={styles.buttonText}>
              {saving ? 'Salvando...' : 'Salvar Alterações'}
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
  center: {
    alignItems: 'center',
    backgroundColor: '#f7f2e8',
    flex: 1,
    justifyContent: 'center',
  },
  screenLabel: {
    color: '#7a6045',
    fontSize: 14,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  title: {
    color: '#263126',
    fontSize: 30,
    fontWeight: '900',
    marginBottom: 20,
    marginTop: 6,
  },
  form: {
    gap: 8,
  },
  label: {
    color: '#263126',
    fontSize: 16,
    fontWeight: '900',
    marginTop: 8,
  },
  input: {
    backgroundColor: '#fffaf1',
    borderColor: '#eadfcf',
    borderRadius: 8,
    borderWidth: 1,
    color: '#263126',
    fontSize: 16,
    paddingHorizontal: 14,
    paddingVertical: 13,
  },
  button: {
    alignItems: 'center',
    backgroundColor: '#476247',
    borderRadius: 16,
    marginTop: 18,
    paddingVertical: 18,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 19,
    fontWeight: '900',
  },
});
