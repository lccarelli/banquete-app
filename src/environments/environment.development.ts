import { FirebaseSettings } from '@shared/infrastructure/firebase';

export const environment: { firebase: FirebaseSettings } = {
  firebase: {
    options: {
      apiKey: 'demo-api-key',
      authDomain: 'demo-banquete.firebaseapp.com',
      projectId: 'demo-banquete',
      storageBucket: 'demo-banquete.appspot.com',
    },
    useEmulators: true,
  },
};
