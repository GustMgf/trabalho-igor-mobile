import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';

export default function WelcomeScreen() {
  return (
    <View style={styles.container}>
      <View style={styles.hero}>
        <Text style={styles.badge}>Sistema academico mobile</Text>
        <Text style={styles.title}>BookSwap</Text>
        <Text style={styles.description}>
          Cadastre, liste, edite e troque livros com outros usuarios.
        </Text>
      </View>

      <View style={styles.actions}>
        <Pressable style={styles.primaryButton} onPress={() => router.push('/login' as never)}>
          <Text style={styles.primaryButtonText}>Entrar</Text>
        </Pressable>

        <Pressable style={styles.secondaryButton} onPress={() => router.push('/register' as never)}>
          <Text style={styles.secondaryButtonText}>Criar Conta</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f7f2e8',
    justifyContent: 'space-between',
    padding: 24,
  },
  hero: {
    backgroundColor: '#fffaf1',
    borderColor: '#eadfcf',
    borderRadius: 8,
    borderWidth: 1,
    marginTop: 70,
    padding: 24,
  },
  badge: {
    color: '#7a6045',
    fontSize: 14,
    fontWeight: '900',
    marginBottom: 12,
    textTransform: 'uppercase',
  },
  title: {
    color: '#263126',
    fontSize: 42,
    fontWeight: '900',
  },
  description: {
    color: '#526052',
    fontSize: 18,
    lineHeight: 27,
    marginTop: 14,
  },
  actions: {
    gap: 14,
    marginBottom: 30,
  },
  primaryButton: {
    alignItems: 'center',
    backgroundColor: '#476247',
    borderRadius: 16,
    paddingVertical: 18,
  },
  primaryButtonText: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: '900',
  },
  secondaryButton: {
    alignItems: 'center',
    backgroundColor: '#fffaf1',
    borderColor: '#476247',
    borderRadius: 16,
    borderWidth: 2,
    paddingVertical: 18,
  },
  secondaryButtonText: {
    color: '#476247',
    fontSize: 20,
    fontWeight: '900',
  },
});
