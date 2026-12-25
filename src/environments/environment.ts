import { EnvironmentSettings } from './environment-settings';

export const environment: EnvironmentSettings = {
  firebase: {
    options: {
      apiKey: 'AIzaSyBSVy-3__nkYqVxUoze-Ksm4FSAnsJ3y2I',
      authDomain: 'banquete-app.firebaseapp.com',
      projectId: 'banquete-app',
      storageBucket: 'banquete-app.firebasestorage.app',
      messagingSenderId: '625080497829',
      appId: '1:625080497829:web:8f3333b483aeca33c27f4c',
    },
    useEmulators: false,
    useFunctions: false,
  },
  cloudinary: { cloudName: 'nksurxz0', uploadPreset: 'banquete_fotos' },
};
