import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';

import { User, getBookById, getLoggedUser, updateBook } from '../database/database';
import { getBookImageUri, saveBookImage } from '../utils/bookImages';

export default function EditBookScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const bookId = Number(id);

  const [user, setUser] = useState<User | null>(null);
  const [titulo, setTitulo] = useState('');
  const [autor, setAutor] = useState('');
  const [genero, setGenero] = useState('');
  const [descricao, setDescricao] = useState('');
  const [estado, setEstado] = useState('');
  const [imagem, setImagem] = useState('');
  const [imagemUri, setImagemUri] = useState('');
  const [imagemNome, setImagemNome] = useState('');
  const [imagemAlterada, setImagemAlterada] = useState(false);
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

      const book = await getBookById(bookId);

      if (!book || book.usuario_id !== loggedUser.id) {
        Alert.alert('Acesso negado', 'Você so pode editar livros cadastrados por você.');
        router.replace('/(tabs)/books' as never);
        return;
      }

      setUser(loggedUser);
      setTitulo(book.titulo);
      setAutor(book.autor);
      setGenero(book.genero ?? '');
      setDescricao(book.descricao ?? '');
      setEstado(book.estado ?? '');
      setImagem(book.imagem ?? '');
      setImagemUri(getBookImageUri(book.imagem) ?? '');
      setImagemNome('');
      setImagemAlterada(false);
    } finally {
      setLoading(false);
    }
  }, [bookId]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  async function handlePickImage() {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      Alert.alert('Permissao necessaria', 'Permita acesso as imagens para escolher uma capa.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      allowsEditing: true,
      aspect: [3, 4],
      mediaTypes: ['images'],
      quality: 0.8,
    });

    if (!result.canceled) {
      const image = result.assets[0];
      setImagemUri(image.uri);
      setImagemNome(image.fileName ?? '');
      setImagemAlterada(true);
    }
  }

  async function handleUpdate() {
    if (!user) {
      router.replace('/login' as never);
      return;
    }

    if (!titulo.trim() || !autor.trim()) {
      Alert.alert('Campos obrigatorios', 'Preencha titulo e autor.');
      return;
    }

    setSaving(true);

    try {
      const imagemSalva = imagemAlterada ? await saveBookImage(imagemUri, imagemNome) : imagem;
      await updateBook(
        bookId,
        { titulo, autor, genero, descricao, estado, imagem: imagemSalva },
        user.id
      );
      router.replace('/(tabs)/books' as never);
    } catch {
      Alert.alert('Erro', 'Nao foi possivel atualizar o livro.');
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
        <Text style={styles.screenLabel}>Tela de Edicao - UPDATE</Text>
        <Text style={styles.title}>Editar Livro</Text>
        <Text style={styles.subtitle}>
          Apenas o dono do livro pode alterar estes dados.
        </Text>

        <View style={styles.form}>
          <Text style={styles.label}>Titulo</Text>
          <TextInput
            placeholder="Titulo"
            placeholderTextColor="#8a938a"
            style={styles.input}
            value={titulo}
            onChangeText={setTitulo}
          />

          <Text style={styles.label}>Autor</Text>
          <TextInput
            placeholder="Autor"
            placeholderTextColor="#8a938a"
            style={styles.input}
            value={autor}
            onChangeText={setAutor}
          />

          <Text style={styles.label}>Genero</Text>
          <TextInput
            placeholder="Genero"
            placeholderTextColor="#8a938a"
            style={styles.input}
            value={genero}
            onChangeText={setGenero}
          />

          <Text style={styles.label}>Descricao</Text>
          <TextInput
            multiline
            placeholder="Descricao"
            placeholderTextColor="#8a938a"
            style={[styles.input, styles.textArea]}
            textAlignVertical="top"
            value={descricao}
            onChangeText={setDescricao}
          />

          <Text style={styles.label}>Estado</Text>
          <TextInput
            placeholder="Estado do livro"
            placeholderTextColor="#8a938a"
            style={styles.input}
            value={estado}
            onChangeText={setEstado}
          />

          <Text style={styles.label}>Imagem</Text>
          {imagemUri ? (
            <Image source={{ uri: imagemUri }} style={styles.previewImage} />
          ) : (
            <View style={styles.imagePlaceholder}>
              <Text style={styles.imagePlaceholderText}>Nenhuma imagem selecionada</Text>
            </View>
          )}
          <Pressable style={styles.imageButton} onPress={handlePickImage}>
            <Text style={styles.imageButtonText}>
              {imagemUri ? 'Trocar imagem' : 'Selecionar imagem'}
            </Text>
          </Pressable>

          <Pressable
            disabled={saving}
            style={[styles.button, saving && styles.buttonDisabled]}
            onPress={handleUpdate}>
            <Text style={styles.buttonText}>
              {saving ? 'Atualizando...' : 'Atualizar Livro'}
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
    marginTop: 6,
  },
  subtitle: {
    color: '#647064',
    fontSize: 16,
    lineHeight: 22,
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
  textArea: {
    minHeight: 120,
  },
  previewImage: {
    backgroundColor: '#eadfcf',
    borderRadius: 8,
    height: 220,
    width: '100%',
  },
  imagePlaceholder: {
    alignItems: 'center',
    backgroundColor: '#fffaf1',
    borderColor: '#eadfcf',
    borderRadius: 8,
    borderWidth: 1,
    height: 150,
    justifyContent: 'center',
    padding: 16,
  },
  imagePlaceholderText: {
    color: '#647064',
    fontSize: 15,
    fontWeight: '700',
    textAlign: 'center',
  },
  imageButton: {
    alignItems: 'center',
    backgroundColor: '#fffaf1',
    borderColor: '#476247',
    borderRadius: 8,
    borderWidth: 1,
    paddingVertical: 14,
  },
  imageButtonText: {
    color: '#476247',
    fontSize: 16,
    fontWeight: '900',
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
