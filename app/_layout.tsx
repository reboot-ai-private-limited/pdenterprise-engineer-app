import "../globals.css";
import { Slot } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { messaging } from "@/hooks/messaging";
import "react-native-reanimated";

import { Alert, BackHandler, PermissionsAndroid, Platform } from "react-native";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import AuthProvider from "@/context/AuthContext";

SplashScreen.setOptions({
  duration: 1000,
  fade: true,
});

try {
  messaging?.().setBackgroundMessageHandler(async (remoteMessage) => {
    console.log("Message handled in the background!", remoteMessage);
    // You can perform background tasks here, e.g., data fetching, showing local notifications
    // For displaying a notification, you typically construct a local notification here
    // However, FCM will often display the notification automatically if it has 'notification' payload.
    // messaging().displayNotification({
    //   title: remoteMessage.notification?.title || "New Notification",
    //   body: remoteMessage.notification?.body || "New message in background.",
    //   android: {
    //     channelId: "default_channel", // Use your created channel ID
    //   },
    // });
  });
} catch (e) {
  console.log("Failed to set background message handler:", e);
}

async function requestUserPermissionAndToken() {
  if (!messaging) return;
  try {
    const authStatus = await messaging().requestPermission();
    const enabled =
      authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
      authStatus === messaging.AuthorizationStatus.PROVISIONAL;

    if (Platform.OS === "android" && Platform.Version >= 33) {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
        {
          title: "Notification Permission",
          message:
            "This app needs access to your notification to show your notification.",
          buttonNeutral: "Ask Me Later",
          buttonNegative: "Cancel",
          buttonPositive: "OK",
        },
      );
      if (granted === PermissionsAndroid.RESULTS.GRANTED) {
        console.log("Notification permission granted for Android 13+");
      } else {
        console.log("Notification permission denied for Android 13+.");
        Alert.alert(
          "Permission Denied",
          "Notification permission is required to receive notifications.",
        );
      }
    } else if (Platform.OS === "android" && Platform.Version < 33) {
      // For Android 12 and below, the permission is granted by default
      console.log("Android 12 or below. Notification permission is default.");
    }

    if (enabled) {
      // console.log('Authorization status:', authStatus)
      const fcmToken = await messaging().getToken();
      console.log("FCM Token:", fcmToken);
      // TODO: Send this token to your backend here
    } else {
      console.log("Notification permission denied.");
      Alert.alert(
        "Notification Permission Required",
        "Please enable notifications in your app settings to receive important updates.",
      );
    }
  } catch (error) {
    console.log("FCM initialization error, proceeding without notifications:", error);
  }
}

function setupNotificationListeners() {
  if (!messaging) return () => {};
  try {
    // Listen for messages when the app is in the foreground (open and active)
    const unsubscribeForeground = messaging().onMessage(async (remoteMessage) => {
      console.log("FCM Message received in foreground:", remoteMessage);
      // Display an Alert for foreground messages
      Alert.alert(
        remoteMessage.notification?.title || "New Message",
        remoteMessage.notification?.body || "You have a new notification.",
      );
    });

    // Listen for when a user taps a notification and the app is in the background/quit state
    messaging().onNotificationOpenedApp((remoteMessage) => {
      console.log(
        "Notification caused app to open from background/quit state:",
        remoteMessage.notification,
      );
      // This is where you'd typically navigate the user to a specific screen
      // based on data in remoteMessage.data (e.g., product ID, order ID)
      // Example: navigation.navigate('OrderDetails', { orderId: remoteMessage.data.orderId });
    });

    // Listen for when the app is launched directly by tapping a notification (cold start)
    messaging()
      .getInitialNotification()
      .then((remoteMessage) => {
        if (remoteMessage) {
          console.log(
            "Notification caused app to open from quit state:",
            remoteMessage.notification,
          );
          // Handle initial deep link navigation for cold start
        }
      });

    // Return the unsubscribe function for foreground listener cleanup
    return () => {
      unsubscribeForeground();
    };
  } catch (error) {
    console.log("Failed to setup notification listeners:", error);
    return () => {};
  }
}



export default function RootLayout() {
  useEffect(() => {
    let unsubscribeMessagingListeners: (() => void) | undefined;

    const initialize = async () => {
      await SplashScreen.hideAsync();
      
      // Small delay to ensure Activity is fully attached before native prompts
      setTimeout(() => {
        requestUserPermissionAndToken();
      }, 500);
      
      unsubscribeMessagingListeners = setupNotificationListeners();
    };

    initialize();

    const onBackPress = () => {
      Alert.alert(
        "Exit App",
        "Do you want to exit?",
        [
          {
            text: "Cancel",
            onPress: () => {
              // Do nothing
            },
            style: "cancel",
          },
          { text: "YES", onPress: () => BackHandler.exitApp() },
        ],
        { cancelable: false },
      );

      return true;
    };

    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      onBackPress,
    );

    return () => {
      backHandler.remove();
      if (unsubscribeMessagingListeners) {
        unsubscribeMessagingListeners();
      }
    };
  }, []);

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <SafeAreaView className="flex-1 justify-center bg-white">
        <AuthProvider>
          <Slot />
        </AuthProvider>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
