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

import { Book, User, getAllBooks, getLoggedUser } from '../../database/database';
import { getBookImageUri } from '../../utils/bookImages';

export default function BooksTab() {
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
      setBooks(await getAllBooks());
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Aba Livros</Text>
        </View>

        <Pressable style={styles.primaryButton} onPress={() => router.push('/add-book' as never)}>
          <Text style={styles.primaryButtonText}>Cadastrar Livro</Text>
        </Pressable>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator color="#476247" size="large" />
        </View>
      ) : (
        <FlatList
          data={books}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={books.length === 0 ? styles.emptyList : styles.list}
          ListEmptyComponent={
            <View style={styles.emptyCard}>
              <Text style={styles.emptyTitle}>Nenhum livro cadastrado</Text>
              <Text style={styles.emptyText}>Use o botao Cadastrar Livro para testar o CREATE.</Text>
            </View>
          }
          renderItem={({ item }) => {
            const isOwner = item.usuario_id === user?.id;
            const imageUri = getBookImageUri(item.imagem);

            return (
              <Pressable
                style={[styles.card, isOwner && styles.myCard]}
                onPress={() => router.push(`/book-details?id=${item.id}` as never)}>
                {imageUri ? <Image source={{ uri: imageUri }} style={styles.cardImage} /> : null}
                <Text style={styles.cardTitle}>{item.titulo}</Text>
                <Text style={styles.cardText}>Autor: {item.autor}</Text>
                <Text style={styles.cardText}>Genero: {item.genero || 'Nao informado'}</Text>
                <Text style={styles.cardOwner}>
                  Dono: {item.dono_nome || 'Nao informado'} {isOwner ? '(você)' : ''}
                </Text>
                <Text style={styles.openDetails}>Toque para ver detalhes</Text>
              </Pressable>
            );
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f7f2e8',
    padding: 20,
  },
  header: {
    gap: 16,
    marginBottom: 18,
  },
  title: {
    color: '#263126',
    fontSize: 30,
    fontWeight: '900',
  },
  primaryButton: {
    alignItems: 'center',
    backgroundColor: '#476247',
    borderRadius: 16,
    paddingVertical: 18,
  },
  primaryButtonText: {
    color: '#ffffff',
    fontSize: 19,
    fontWeight: '900',
  },
  center: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  list: {
    gap: 14,
    paddingBottom: 24,
  },
  emptyList: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  emptyCard: {
    alignItems: 'center',
    backgroundColor: '#fffaf1',
    borderColor: '#eadfcf',
    borderRadius: 8,
    borderWidth: 1,
    padding: 24,
  },
  emptyTitle: {
    color: '#263126',
    fontSize: 20,
    fontWeight: '900',
  },
  emptyText: {
    color: '#647064',
    fontSize: 15,
    marginTop: 8,
    textAlign: 'center',
  },
  card: {
    backgroundColor: '#fffaf1',
    borderColor: '#eadfcf',
    borderRadius: 8,
    borderWidth: 1,
    padding: 18,
  },
  cardImage: {
    backgroundColor: '#eadfcf',
    borderRadius: 8,
    height: 180,
    marginBottom: 12,
    width: '100%',
  },
  myCard: {
    borderColor: '#476247',
    borderWidth: 2,
  },
  cardTitle: {
    color: '#263126',
    fontSize: 21,
    fontWeight: '900',
  },
  cardText: {
    color: '#647064',
    fontSize: 15,
    marginTop: 5,
  },
  cardOwner: {
    color: '#7a6045',
    fontSize: 14,
    fontWeight: '900',
    marginTop: 10,
  },
  openDetails: {
    color: '#476247',
    fontSize: 14,
    fontWeight: '900',
    marginTop: 14,
    textAlign: 'center',
  },
});
