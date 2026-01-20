/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */
import './globals.css';
import AuthProvider from './src/context/AuthContext';
import { NavigationContainer } from '@react-navigation/native';
import RootNavigation from './src/routes/RootNavigation';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import {
  Alert,
  BackHandler,
  PermissionsAndroid,
  Platform,
  StatusBar,
} from 'react-native';
import messaging from '@react-native-firebase/messaging';
import { useEffect } from 'react';
import SplashScreen from 'react-native-splash-screen';

function App() {
  async function requestUserPermissionAndToken() {
    const authStatus = await messaging().requestPermission();
    const enabled =
      authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
      authStatus === messaging.AuthorizationStatus.PROVISIONAL;

    if (Platform.OS === 'android' && Platform.Version >= 33) {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
        {
          title: 'Notification Permission',
          message:
            'This app needs access to your notification to show your notification.',
          buttonNeutral: 'Ask Me Later',
          buttonNegative: 'Cancel',
          buttonPositive: 'OK',
        },
      );
      if (granted === PermissionsAndroid.RESULTS.GRANTED) {
        console.log('Notification permission granted for Android 13+');
      } else {
        console.log('Notification permission denied for Android 13+.');
        Alert.alert(
          'Permission Denied',
          'Notification permission is required to receive notifications.',
        );
      }
    } else if (Platform.OS === 'android' && Platform.Version < 33) {
      // For Android 12 and below, the permission is granted by default
      console.log('Android 12 or below. Notification permission is default.');
    }

    if (enabled) {
      // console.log('Authorization status:', authStatus)
      const fcmToken = await messaging().getToken();
      console.log('FCM Token:', fcmToken);
      // TODO: Send this token to your backend here
    } else {
      console.log('Notification permission denied.');
      Alert.alert(
        'Notification Permission Required',
        'Please enable notifications in your app settings to receive important updates.',
      );
    }
  }

  function setupNotificationListeners() {
    // Listen for messages when the app is in the foreground (open and active)
    const unsubscribeForeground = messaging().onMessage(async remoteMessage => {
      console.log('FCM Message received in foreground:', remoteMessage);
      // Display an Alert for foreground messages
      Alert.alert(
        remoteMessage.notification?.title || 'New Message',
        remoteMessage.notification?.body || 'You have a new notification.',
      );
    });

    // Listen for when a user taps a notification and the app is in the background/quit state
    messaging().onNotificationOpenedApp(remoteMessage => {
      console.log(
        'Notification caused app to open from background/quit state:',
        remoteMessage.notification,
      );
      // This is where you'd typically navigate the user to a specific screen
      // based on data in remoteMessage.data (e.g., product ID, order ID)
      // Example: navigation.navigate('OrderDetails', { orderId: remoteMessage.data.orderId });
    });

    // Listen for when the app is launched directly by tapping a notification (cold start)
    messaging()
      .getInitialNotification()
      .then(remoteMessage => {
        if (remoteMessage) {
          console.log(
            'Notification caused app to open from quit state:',
            remoteMessage.notification,
          );
          // Handle initial deep link navigation for cold start
        }
      });

    // Return the unsubscribe function for foreground listener cleanup
    return () => {
      unsubscribeForeground();
    };
  }

  const requestLocationPermission = async (): Promise<boolean> => {
    if (Platform.OS === 'android') {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
          {
            title: 'Location Permission',
            message:
              'This app needs access to your location to show your position on the map.',
            buttonNeutral: 'Ask Me Later',
            buttonNegative: 'Cancel',
            buttonPositive: 'OK',
          },
        );
        if (granted === PermissionsAndroid.RESULTS.GRANTED) {
          console.log('Location permission granted');
          return true;
        } else {
          console.log('Location permission denied');
          Alert.alert(
            'Permission Denied',
            'Location permission is required to track your position.',
          );
          return false;
        }
      } catch (err: any) {
        console.warn('Permission request error:', err);
        return false;
      }
    }
    // iOS handles permissions differently; the prompt usually appears on first access.
    // Ensure Info.plist is configured.
    return true;
  };

  useEffect(() => {
    SplashScreen.hide();
    requestUserPermissionAndToken();

    requestLocationPermission();

    setupNotificationListeners();

    const unsubscribeMessagingListeners = setupNotificationListeners();

    const onBackPress = () => {
      Alert.alert(
        'Exit App',
        'Do you want to exit?',
        [
          {
            text: 'Cancel',
            onPress: () => {
              // Do nothing
            },
            style: 'cancel',
          },
          { text: 'YES', onPress: () => BackHandler.exitApp() },
        ],
        { cancelable: false },
      );

      return true;
    };

    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      onBackPress,
    );

    return () => {
      backHandler.remove();
      unsubscribeMessagingListeners();
    };
  }, []);

  return (
    <SafeAreaProvider>
      <StatusBar backgroundColor="white" barStyle="dark-content" />
      <SafeAreaView className="flex-1 justify-center bg-white">
        <AuthProvider>
          <NavigationContainer>
            <RootNavigation />
          </NavigationContainer>
        </AuthProvider>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

export default App;
