import { FirebaseSettings } from '@shared/infrastructure/firebase';

export const environment: { firebase: FirebaseSettings } = {
  firebase: {
    options: {
      apiKey: 'AIzaSyA8fhr2MSbWT5nmJxIbAd4jZeDOeiZO434',
      authDomain: 'banquete-preview.firebaseapp.com',
      projectId: 'banquete-preview',
      storageBucket: 'banquete-preview.firebasestorage.app',
      messagingSenderId: '857027514254',
      appId: '1:857027514254:web:6574de56e0292fd5789edf',
    },
    useEmulators: false,
  },
};
