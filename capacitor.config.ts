import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.aegis.secure',
  appName: 'Aegis Secure',
  webDir: 'dist',
  server: {
    androidScheme: 'https'
  }
};

export default config;
