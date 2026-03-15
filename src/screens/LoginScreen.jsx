import React, { useState } from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  StyleSheet, 
  Image, 
  SafeAreaView, 
  ActivityIndicator, 
  Alert, 
  TextInput,
  KeyboardAvoidingView,
  Platform,
  ScrollView
} from 'react-native';
import { signInWithGoogle, signInWithEmail, signUpWithEmail } from '../services/authService';

const LoginScreen = ({ navigation, onLogin }) => {
  const [loading, setLoading] = useState(false);
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleGoogleLogin = async () => {
    setLoading(true);
    try {
      const user = await signInWithGoogle();
      if (user && onLogin) {
        onLogin(user);
      }
    } catch (error) {
      console.error('Falha no login Google', error);
      
      let message = 'Erro ao conectar com Google';
      if (error.code === 'auth/account-exists-with-different-credential') {
        message = 'Este e-mail já está sendo usado com outro método de login (E-mail e Senha). Por favor, entre usando seu e-mail e senha.';
      } else if (error.message) {
        message = error.message;
      }
      
      Alert.alert('Erro no Login', message);
    } finally {
      setLoading(false);
    }
  };

  const handleAuth = async () => {
    if (!email || !password) {
      Alert.alert('Campos vazios', 'Por favor, preencha e-mail e senha.');
      return;
    }

    setLoading(true);
    try {
      let user;
      if (isRegister) {
        user = await signUpWithEmail(email, password);
        Alert.alert('Sucesso', 'Conta criada com sucesso!');
      } else {
        user = await signInWithEmail(email, password);
      }
      
      if (user && onLogin) {
        onLogin(user);
      }
    } catch (error) {
      console.error('Falha na autenticação', error);
      let message = 'Ocorreu um erro inesperado.';
      if (error.code === 'auth/invalid-email') message = 'E-mail inválido.';
      if (error.code === 'auth/user-not-found') message = 'Usuário não encontrado.';
      if (error.code === 'auth/wrong-password') message = 'Senha incorreta.';
      if (error.code === 'auth/email-already-in-use') message = 'Este e-mail já está sendo usado.';
      
      Alert.alert(isRegister ? 'Erro no Cadastro' : 'Erro no Login', message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.header}>
            <Image 
              source={require('../../assets/icon.png')} 
              style={styles.logo} 
              resizeMode="contain" 
            />
            <Text style={styles.title}>Sharkao Consultoria</Text>
            <Text style={styles.subtitle}>
              {isRegister ? 'Crie sua conta para começar' : 'Bem-vinda de volta, guerreira'}
            </Text>
          </View>

          <View style={styles.form}>
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>E-mail</Text>
              <TextInput 
                style={styles.input}
                placeholder="exemplo@email.com"
                placeholderTextColor="#606070"
                keyboardType="email-address"
                autoCapitalize="none"
                value={email}
                onChangeText={setEmail}
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Senha</Text>
              <TextInput 
                style={styles.input}
                placeholder="Sua senha secreta"
                placeholderTextColor="#606070"
                secureTextEntry
                value={password}
                onChangeText={setPassword}
              />
            </View>

            <TouchableOpacity 
              style={styles.primaryButton} 
              onPress={handleAuth}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#0D0D1A" />
              ) : (
                <Text style={styles.primaryButtonText}>
                  {isRegister ? 'Criar Conta' : 'Entrar na Consultoria'}
                </Text>
              )}
            </TouchableOpacity>

            <View style={styles.dividerContainer}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>OU</Text>
              <View style={styles.dividerLine} />
            </View>

            <TouchableOpacity 
              style={styles.googleButton} 
              onPress={handleGoogleLogin}
              disabled={loading}
            >
              <Image 
                source={{ uri: 'https://cdn-icons-png.flaticon.com/512/2991/2991148.png' }} 
                style={styles.googleIcon} 
              />
              <Text style={styles.googleButtonText}>Entrar com Google</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.switchButton}
              onPress={() => setIsRegister(!isRegister)}
              disabled={loading}
            >
              <Text style={styles.switchText}>
                {isRegister ? 'Já tem uma conta? ' : 'Não tem conta? '}
                <Text style={styles.switchTextBold}>
                  {isRegister ? 'Faça login' : 'Cadastre-se'}
                </Text>
              </Text>
            </TouchableOpacity>

            <View style={styles.versionContainer}>
              <Text style={styles.versionText}>Versão 1.1.1</Text>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0D0D1A',
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 25,
    paddingBottom: 40,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    marginTop: 60,
    marginBottom: 40,
  },
  logo: {
    width: 100,
    height: 100,
    marginBottom: 20,
  },
  title: {
    fontSize: 26,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 1,
  },
  subtitle: {
    fontSize: 15,
    color: '#A0A0B0',
    marginTop: 8,
    textAlign: 'center',
  },
  form: {
    width: '100%',
  },
  inputContainer: {
    marginBottom: 20,
  },
  inputLabel: {
    color: '#00D2FF',
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 8,
    marginLeft: 5,
  },
  input: {
    backgroundColor: '#1A1A2E',
    borderRadius: 15,
    paddingVertical: 15,
    paddingHorizontal: 20,
    color: '#FFFFFF',
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#2A2A40',
  },
  primaryButton: {
    backgroundColor: '#00D2FF',
    paddingVertical: 18,
    borderRadius: 15,
    alignItems: 'center',
    marginTop: 10,
    shadowColor: '#00D2FF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 8,
  },
  primaryButtonText: {
    color: '#0D0D1A',
    fontSize: 18,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 30,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#2A2A40',
  },
  dividerText: {
    color: '#606070',
    paddingHorizontal: 15,
    fontSize: 12,
    fontWeight: 'bold',
  },
  googleButton: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    paddingVertical: 15,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 25,
  },
  googleIcon: {
    width: 20,
    height: 20,
    marginRight: 12,
  },
  googleButtonText: {
    color: '#0D0D1A',
    fontSize: 16,
    fontWeight: 'bold',
  },
  switchButton: {
    alignItems: 'center',
  },
  switchText: {
    color: '#A0A0B0',
    fontSize: 14,
  },
  switchTextBold: {
    color: '#00D2FF',
    fontWeight: 'bold',
    textDecorationLine: 'underline',
  },
  versionContainer: {
    marginTop: 40,
    alignItems: 'center',
  },
  versionText: {
    color: '#404050',
    fontSize: 12,
    fontWeight: 'bold',
  },
});

export default LoginScreen;
