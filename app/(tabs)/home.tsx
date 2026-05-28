import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { router, useFocusEffect } from 'expo-router';

import { Book, User, getLoggedUser, getRecentBooks } from '../../database/database';
import { getBookImageUri } from '../../utils/bookImages';

export default function HomeTab() {
  const [user, setUser] = useState<User | null>(null);
  const [books, setBooks] = useState<Book[]>([]);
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
      setBooks(await getRecentBooks(4));
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color="#476247" size="large" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.hero}>
        <Text style={styles.screenLabel}>Aba Home</Text>
        <Text style={styles.title}>Bem-vindo, {user?.nome}!</Text>
        <Text style={styles.subtitle}>
          Aqui você acompanha os livros recentes e acessa rapidamente o cadastro.
        </Text>

        <Pressable style={styles.primaryButton} onPress={() => router.push('/add-book' as never)}>
          <Text style={styles.primaryButtonText}>Cadastrar Livro</Text>
        </Pressable>
      </View>

      <Text style={styles.sectionTitle}>Livros recentes</Text>

      <FlatList
        data={books}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={books.length === 0 ? styles.emptyList : styles.list}
        ListEmptyComponent={
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>Nenhum livro recente</Text>
            <Text style={styles.emptyText}>Cadastre um livro para visualizar nesta area.</Text>
          </View>
        }
        renderItem={({ item }) => {
          const imageUri = getBookImageUri(item.imagem);

          return (
            <Pressable
              style={styles.card}
              onPress={() => router.push(`/book-details?id=${item.id}` as never)}>
              {imageUri ? <Image source={{ uri: imageUri }} style={styles.cardImage} /> : null}
              <Text style={styles.cardTitle}>{item.titulo}</Text>
              <Text style={styles.cardText}>Autor: {item.autor}</Text>
              <Text style={styles.cardOwner}>Dono: {item.dono_nome || 'Nao informado'}</Text>
            </Pressable>
          );
        }}
      />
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
  hero: {
    backgroundColor: '#fffaf1',
    borderColor: '#eadfcf',
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 20,
    padding: 18,
  },
  screenLabel: {
    color: '#7a6045',
    fontSize: 14,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  title: {
    color: '#263126',
    fontSize: 28,
    fontWeight: '900',
    marginTop: 6,
  },
  subtitle: {
    color: '#647064',
    fontSize: 16,
    lineHeight: 22,
    marginTop: 6,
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
  sectionTitle: {
    color: '#263126',
    fontSize: 22,
    fontWeight: '900',
    marginBottom: 12,
  },
  list: {
    gap: 12,
    paddingBottom: 24,
  },
  emptyList: {
    flexGrow: 1,
  },
  emptyCard: {
    alignItems: 'center',
    backgroundColor: '#fffaf1',
    borderColor: '#eadfcf',
    borderRadius: 8,
    borderWidth: 1,
    padding: 22,
  },
  emptyTitle: {
    color: '#263126',
    fontSize: 18,
    fontWeight: '900',
  },
  emptyText: {
    color: '#647064',
    fontSize: 15,
    marginTop: 6,
    textAlign: 'center',
  },
  card: {
    backgroundColor: '#fffaf1',
    borderColor: '#eadfcf',
    borderRadius: 8,
    borderWidth: 1,
    padding: 16,
  },
  cardImage: {
    backgroundColor: '#eadfcf',
    borderRadius: 8,
    height: 160,
    marginBottom: 12,
    width: '100%',
  },
  cardTitle: {
    color: '#263126',
    fontSize: 19,
    fontWeight: '900',
  },
  cardText: {
    color: '#647064',
    fontSize: 15,
    marginTop: 5,
  },
  cardOwner: {
    color: '#476247',
    fontSize: 14,
    fontWeight: '900',
    marginTop: 10,
  },
});
