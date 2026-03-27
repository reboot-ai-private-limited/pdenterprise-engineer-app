// android/app/src/main/AndroidManifest.xml
/* 
<queries>
        <intent>
            <action android:name="android.intent.action.DIAL" />
            <data android:scheme="tel" />
        </intent>
    </queries>
*/

// src/hooks/useDialer.js
import * as Linking from 'expo-linking';
import { Platform, Alert } from 'react-native';

const useDialer = () => {
  const dialNumber = (phoneNumber: string) => {
    if (!phoneNumber) {
      console.warn('No phone number provided to dialNumber hook.');
      return;
    }

    // Add country code if not present, e.g., for India (+91)
    // You might want to make this prefix configurable or more robust
    const formattedNumber = phoneNumber.startsWith('+91')
      ? phoneNumber
      : `+91${phoneNumber}`;

    let url: string;
    if (Platform.OS === 'android') {
      url = `tel:${formattedNumber}`;
    } else {
      url = `telprompt:${formattedNumber}`; // Use telprompt for iOS for better UX
    }

    Linking.canOpenURL(url)
      .then(supported => {
        if (!supported) {
          Alert.alert(
            'Dialer Error',
            `Phone dialer not available or cannot handle: ${phoneNumber}. Please check if a dialer app is installed.`,
          );
          console.log(`Cannot open URI: ${url}`);
        } else {
          Linking.openURL(url).catch(err => {
            Alert.alert(
              'Dialer Error',
              'Failed to open phone dialer. Please try again.',
            );
            console.error('Failed to open dialer:', err);
          });
        }
      })
      .catch(err => {
        Alert.alert(
          'System Error',
          'An unexpected error occurred while trying to open the dialer.',
        );
        console.error('An error occurred checking URL:', err);
      });
  };

  return dialNumber; // The hook returns the function to call
};

export default useDialer;
