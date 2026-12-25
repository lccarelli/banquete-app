import { EnvironmentSettings } from './environment-settings';

export const environment: EnvironmentSettings = {
  firebase: {
    options: {
      apiKey: 'demo-api-key',
      authDomain: 'demo-banquete.firebaseapp.com',
      projectId: 'demo-banquete',
      storageBucket: 'demo-banquete.appspot.com',
    },
    useEmulators: true,
    useFunctions: true,
  },
};
