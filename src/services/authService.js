import { GoogleSignin } from '@react-native-google-signin/google-signin';
import auth from '@react-native-firebase/auth';

// Configure o Google Sign-In
GoogleSignin.configure({
  webClientId: '597320320116-ttdvtm258qdssbt42krinu9v14bdtilv.apps.googleusercontent.com', 
  offlineAccess: true,
});

// LOGIN COM GOOGLE (Integrado ao Firebase)
export const signInWithGoogle = async () => {
  try {
    // 1. Iniciar o processo de login
    await GoogleSignin.hasPlayServices();
    const userInfo = await GoogleSignin.signIn();
    
    // Na versão v13+, o idToken pode estar em userInfo.data.idToken ou 
    // ser necessário buscar explicitamente via getTokens()
    let idToken = userInfo.data ? userInfo.data.idToken : userInfo.idToken;

    if (!idToken) {
      const tokens = await GoogleSignin.getTokens();
      idToken = tokens.idToken;
    }

    if (!idToken) throw new Error('Falha ao obter ID Token do Google');
    
    // 2. Criar uma credencial do Firebase com o token
    const googleCredential = auth.GoogleAuthProvider.credential(idToken);
    
    // 3. Logar no Firebase com a credencial
    const userCredential = await auth().signInWithCredential(googleCredential);
    return userCredential.user;
  } catch (error) {
    console.error('Erro no Login Google:', error);
    throw error;
  }
};

// LOGIN COM E-MAIL E SENHA
export const signInWithEmail = async (email, password) => {
  try {
    const userCredential = await auth().signInWithEmailAndPassword(email, password);
    return userCredential.user;
  } catch (error) {
    console.error('Erro no Login Email:', error);
    throw error;
  }
};

// CADASTRO COM E-MAIL E SENHA
export const signUpWithEmail = async (email, password) => {
  try {
    const userCredential = await auth().createUserWithEmailAndPassword(email, password);
    return userCredential.user;
  } catch (error) {
    console.error('Erro no Cadastro Email:', error);
    throw error;
  }
};

// LOGOUT (Limpa ambos)
export const signOut = async () => {
  try {
    await GoogleSignin.signOut();
    await auth().signOut();
  } catch (error) {
    console.error('Erro ao deslogar:', error);
  }
};

// MONITORAR ESTADO DO USUÁRIO
export const onAuthStateChanged = (callback) => {
  return auth().onAuthStateChanged(callback);
};

// APENAS PARA COMPATIBILIDADE TEMPORÁRIA
export const getCurrentUser = async () => {
  return auth().currentUser;
};
