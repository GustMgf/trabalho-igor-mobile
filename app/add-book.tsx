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
import { router, useFocusEffect } from 'expo-router';

import { User, addBook, getLoggedUser } from '../database/database';
import { saveBookImage } from '../utils/bookImages';

export default function AddBookScreen() {
  const [user, setUser] = useState<User | null>(null);
  const [titulo, setTitulo] = useState('');
  const [autor, setAutor] = useState('');
  const [genero, setGenero] = useState('');
  const [descricao, setDescricao] = useState('');
  const [estado, setEstado] = useState('');
  const [imagemUri, setImagemUri] = useState('');
  const [imagemNome, setImagemNome] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useFocusEffect(
    useCallback(() => {
      async function loadUser() {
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
      }

      loadUser();
    }, [])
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
    }
  }

  async function handleSave() {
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
      const imagem = imagemUri ? await saveBookImage(imagemUri, imagemNome) : '';
      await addBook({ titulo, autor, genero, descricao, estado, imagem }, user.id);
      router.replace('/(tabs)/books' as never);
    } catch {
      Alert.alert('Erro', 'Nao foi possivel salvar o livro.');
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
        <Text style={styles.title}>Cadastrar Livro</Text>

        <BookForm
          autor={autor}
          descricao={descricao}
          estado={estado}
          genero={genero}
          titulo={titulo}
          setAutor={setAutor}
          setDescricao={setDescricao}
          setEstado={setEstado}
          setGenero={setGenero}
          setTitulo={setTitulo}
          imagemUri={imagemUri}
          onPickImage={handlePickImage}
        />

        <Pressable
          disabled={saving}
          style={[styles.button, saving && styles.buttonDisabled]}
          onPress={handleSave}>
          <Text style={styles.buttonText}>
            {saving ? 'Salvando...' : 'Salvar Livro'}
          </Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

type BookFormProps = {
  titulo: string;
  autor: string;
  genero: string;
  descricao: string;
  estado: string;
  setTitulo: (value: string) => void;
  setAutor: (value: string) => void;
  setGenero: (value: string) => void;
  setDescricao: (value: string) => void;
  setEstado: (value: string) => void;
  imagemUri: string;
  onPickImage: () => void;
};

function BookForm(props: BookFormProps) {
  return (
    <View style={styles.form}>
      <Text style={styles.label}>Titulo</Text>
      <TextInput
        placeholder="Titulo"
        placeholderTextColor="#8a938a"
        style={styles.input}
        value={props.titulo}
        onChangeText={props.setTitulo}
      />

      <Text style={styles.label}>Autor</Text>
      <TextInput
        placeholder="Autor"
        placeholderTextColor="#8a938a"
        style={styles.input}
        value={props.autor}
        onChangeText={props.setAutor}
      />

      <Text style={styles.label}>Genero</Text>
      <TextInput
        placeholder="Genero"
        placeholderTextColor="#8a938a"
        style={styles.input}
        value={props.genero}
        onChangeText={props.setGenero}
      />

      <Text style={styles.label}>Descricao</Text>
      <TextInput
        multiline
        placeholder="Descricao"
        placeholderTextColor="#8a938a"
        style={[styles.input, styles.textArea]}
        textAlignVertical="top"
        value={props.descricao}
        onChangeText={props.setDescricao}
      />

      <Text style={styles.label}>Estado</Text>
      <TextInput
        placeholder="Estado do livro"
        placeholderTextColor="#8a938a"
        style={styles.input}
        value={props.estado}
        onChangeText={props.setEstado}
      />

      <Text style={styles.label}>Imagem</Text>
      {props.imagemUri ? (
        <Image source={{ uri: props.imagemUri }} style={styles.previewImage} />
      ) : (
        <View style={styles.imagePlaceholder}>
          <Text style={styles.imagePlaceholderText}>Nenhuma imagem selecionada</Text>
        </View>
      )}
      <Pressable style={styles.imageButton} onPress={props.onPickImage}>
        <Text style={styles.imageButtonText}>
          {props.imagemUri ? 'Trocar imagem' : 'Selecionar imagem'}
        </Text>
      </Pressable>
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
  },
  title: {
    color: '#263126',
    fontSize: 30,
    fontWeight: '900',
    marginBottom: 20,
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
