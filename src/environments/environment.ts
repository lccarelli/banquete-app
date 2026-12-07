import { FirebaseSettings } from '@shared/infrastructure/firebase';

export const environment: { firebase: FirebaseSettings } = {
  firebase: {
    options: {
      apiKey: '',
      authDomain: '',
      projectId: '',
      storageBucket: '',
      appId: '',
    },
    useEmulators: false,
  },
};
