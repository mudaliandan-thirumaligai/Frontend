import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.example.mt',
  appName: 'Mudaliandan Thirumaligai',
  webDir: 'dist/browser',
  plugins: {
    LocalNotifications: { smallIcon: 'ic_stat_notify', iconColor: '#0B4F6C' }
  }
};

export default config;
