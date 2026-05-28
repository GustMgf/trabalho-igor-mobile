import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { router, useFocusEffect } from 'expo-router';

import { User, getLoggedUser, logoutUser } from '../../database/database';

export default function ProfileTab() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);

    try {
      const loggedUser = await getLoggedUser();

      if (!loggedUser) {
        router.replace('/login' as never);
        return;
      }

      setUser(loggedUser);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  async function handleLogout() {
    Alert.alert('Logout', 'Deseja sair da conta atual?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Sair',
        style: 'destructive',
        onPress: async () => {
          await logoutUser();
          router.replace('/' as never);
        },
      },
    ]);
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color="#476247" size="large" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.screenLabel}>Aba Perfil</Text>
      <Text style={styles.title}>Usuario logado</Text>

      <View style={styles.card}>
        <Info label="Nome" value={user?.nome || ''} />
        <Info label="Email" value={user?.email || ''} />
        <Info label="Cidade" value={user?.cidade || 'Nao informada'} />
      </View>

      <Pressable style={styles.primaryButton} onPress={() => router.push('/edit-profile' as never)}>
        <Text style={styles.primaryButtonText}>Editar Perfil</Text>
      </Pressable>

      <Pressable style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.logoutButtonText}>Logout</Text>
      </Pressable>
    </View>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.info}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f7f2e8',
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
    marginBottom: 18,
    marginTop: 6,
  },
  card: {
    backgroundColor: '#fffaf1',
    borderColor: '#eadfcf',
    borderRadius: 8,
    borderWidth: 1,
    padding: 18,
  },
  info: {
    borderBottomColor: '#eadfcf',
    borderBottomWidth: 1,
    paddingVertical: 12,
  },
  label: {
    color: '#7a6045',
    fontSize: 13,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  value: {
    color: '#263126',
    fontSize: 17,
    fontWeight: '700',
    marginTop: 5,
  },
  primaryButton: {
    alignItems: 'center',
    backgroundColor: '#476247',
    borderRadius: 16,
    marginTop: 18,
    paddingVertical: 18,
  },
  primaryButtonText: {
    color: '#ffffff',
    fontSize: 19,
    fontWeight: '900',
  },
  logoutButton: {
    alignItems: 'center',
    backgroundColor: '#fff1ee',
    borderColor: '#d96c5f',
    borderRadius: 16,
    borderWidth: 1,
    marginTop: 12,
    paddingVertical: 18,
  },
  logoutButtonText: {
    color: '#b24135',
    fontSize: 19,
    fontWeight: '900',
  },
});
