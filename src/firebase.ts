import { initializeApp, getApp, getApps } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import firebaseConfig from './firebaseconfig';

// Verifica se as credenciais reais do Firebase foram inseridas pelo usuário
export const isFirebaseConfigured = (): boolean => {
  return (
    !!firebaseConfig &&
    typeof firebaseConfig.apiKey === 'string' &&
    firebaseConfig.apiKey !== 'SUA_API_KEY_AQUI' &&
    firebaseConfig.apiKey.trim() !== '' &&
    firebaseConfig.projectId !== 'seu-projeto-id'
  );
};

let app;
let auth: ReturnType<typeof getAuth>;
let googleProvider: GoogleAuthProvider;

try {
  if (getApps().length === 0) {
    app = initializeApp(firebaseConfig);
  } else {
    app = getApp();
  }
  auth = getAuth(app);
  auth.useDeviceLanguage(); // Define o idioma para coincidir com o navegador (ex: Português)
  googleProvider = new GoogleAuthProvider();
} catch (error) {
  console.error("Aviso: Falha ao inicializar o Firebase. Verifique sua chave no arquivo /src/firebaseconfig.js", error);
}

export { app, auth, googleProvider };
