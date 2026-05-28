import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';

import { Book, User, deleteBook, getBookById, getLoggedUser } from '../database/database';
import { getBookImageUri } from '../utils/bookImages';

export default function BookDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const bookId = Number(id);
  const [book, setBook] = useState<Book | null>(null);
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
      setBook((await getBookById(bookId)) ?? null);
    } finally {
      setLoading(false);
    }
  }, [bookId]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  async function handleDelete() {
    if (!user) {
      return;
    }

    Alert.alert('Excluir Livro', 'Deseja excluir este livro do SQLite?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir Livro',
        style: 'destructive',
        onPress: async () => {
          await deleteBook(bookId, user.id);
          router.replace('/(tabs)/books' as never);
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

  if (!book) {
    return (
      <View style={styles.center}>
        <Text style={styles.notFound}>Livro nao encontrado.</Text>
      </View>
    );
  }

  const isOwner = book.usuario_id === user?.id;
  const imageUri = getBookImageUri(book.imagem);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.screenLabel}>Tela de Detalhes - READ</Text>
      <Text style={styles.pageTitle}>Detalhes do Livro</Text>

      <View style={styles.card}>
        {imageUri ? <Image source={{ uri: imageUri }} style={styles.coverImage} /> : null}
        <Text style={styles.title}>{book.titulo}</Text>
        <Text style={styles.author}>Autor: {book.autor}</Text>

        <Info label="Titulo" value={book.titulo} />
        <Info label="Autor" value={book.autor} />
        <Info label="Genero" value={book.genero || 'Nao informado'} />
        <Info label="Descricao" value={book.descricao || 'Sem descricao'} />
        <Info label="Estado" value={book.estado || 'Nao informado'} />
        <Info label="Imagem salva no banco" value={book.imagem || 'Sem imagem'} />
        <Info
          label="Dono do livro"
          value={`${book.dono_nome || 'Nao informado'}${isOwner ? ' (você)' : ''}`}
        />
      </View>

      {isOwner ? (
        <View style={styles.actions}>
          <Pressable
            style={styles.editButton}
            onPress={() => router.push(`/edit-book?id=${book.id}` as never)}>
            <Text style={styles.editButtonText}>Editar Livro</Text>
            <Text style={styles.buttonHint}>UPDATE - permitido porque o livro e seu</Text>
          </Pressable>

          <Pressable style={styles.deleteButton} onPress={handleDelete}>
            <Text style={styles.deleteButtonText}>Excluir Livro</Text>
            <Text style={styles.deleteButtonHint}>DELETE - permitido porque o livro e seu</Text>
          </Pressable>
        </View>
      ) : (
        <View style={styles.ownerNotice}>
          <Text style={styles.ownerNoticeText}>
            Este livro pertence a outro usuario. Edicao e exclusao ficam bloqueadas.
          </Text>
        </View>
      )}
    </ScrollView>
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
  },
  content: {
    padding: 20,
  },
  center: {
    alignItems: 'center',
    backgroundColor: '#f7f2e8',
    flex: 1,
    justifyContent: 'center',
    padding: 20,
  },
  notFound: {
    color: '#647064',
    fontSize: 17,
  },
  screenLabel: {
    color: '#7a6045',
    fontSize: 14,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  pageTitle: {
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
  coverImage: {
    backgroundColor: '#eadfcf',
    borderRadius: 8,
    height: 280,
    marginBottom: 16,
    width: '100%',
  },
  title: {
    color: '#263126',
    fontSize: 28,
    fontWeight: '900',
  },
  author: {
    color: '#647064',
    fontSize: 17,
    marginBottom: 18,
    marginTop: 6,
  },
  info: {
    borderTopColor: '#eadfcf',
    borderTopWidth: 1,
    paddingVertical: 14,
  },
  label: {
    color: '#7a6045',
    fontSize: 13,
    fontWeight: '900',
    marginBottom: 5,
    textTransform: 'uppercase',
  },
  value: {
    color: '#263126',
    fontSize: 16,
    lineHeight: 23,
  },
  actions: {
    gap: 12,
    marginTop: 18,
  },
  editButton: {
    alignItems: 'center',
    backgroundColor: '#476247',
    borderRadius: 16,
    paddingVertical: 18,
  },
  editButtonText: {
    color: '#ffffff',
    fontSize: 19,
    fontWeight: '900',
  },
  buttonHint: {
    color: '#e7f0e7',
    fontSize: 13,
    fontWeight: '700',
    marginTop: 4,
  },
  deleteButton: {
    alignItems: 'center',
    backgroundColor: '#fff1ee',
    borderColor: '#d96c5f',
    borderRadius: 16,
    borderWidth: 1,
    paddingVertical: 18,
  },
  deleteButtonText: {
    color: '#b24135',
    fontSize: 19,
    fontWeight: '900',
  },
  deleteButtonHint: {
    color: '#b24135',
    fontSize: 13,
    fontWeight: '700',
    marginTop: 4,
  },
  ownerNotice: {
    backgroundColor: '#fffaf1',
    borderColor: '#eadfcf',
    borderRadius: 8,
    borderWidth: 1,
    marginTop: 18,
    padding: 18,
  },
  ownerNoticeText: {
    color: '#7a6045',
    fontSize: 16,
    fontWeight: '800',
    lineHeight: 23,
    textAlign: 'center',
  },
});
