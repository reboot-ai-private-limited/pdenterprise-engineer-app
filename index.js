/**
 * @format
 */

import { AppRegistry } from 'react-native';
import App from './App';
import { name as appName } from './app.json';
import messaging from '@react-native-firebase/messaging';

messaging().setBackgroundMessageHandler(async remoteMessage => {
  console.log('Message handled in the background!', remoteMessage);
  // You can perform background tasks here, e.g., data fetching, showing local notifications
  // For displaying a notification, you typically construct a local notification here
  // However, FCM will often display the notification automatically if it has 'notification' payload.
  messaging().displayNotification({
    title: remoteMessage.notification?.title || 'New Notification',
    body: remoteMessage.notification?.body || 'New message in background.',
    android: {
      channelId: 'default_channel', // Use your created channel ID
    },
  });
});

AppRegistry.registerComponent(appName, () => App);
