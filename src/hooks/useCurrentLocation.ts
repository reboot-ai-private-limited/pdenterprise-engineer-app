import { Alert, Platform } from 'react-native';
import Geolocation from 'react-native-geolocation-service';
export const useCurrentLocation = (): Promise<any> => {
  return new Promise(async (resolve, reject) => {
    try {
      if (Platform.OS === 'ios') {
        const granted = await Geolocation.requestAuthorization('whenInUse');

        if (granted !== 'granted') {
          Alert.alert(
            'Permission Denied',
            'Location permission is required to track your position.',
          );
          reject(new Error('Location permission not granted'));
          return;
        }
      }
      // This single line handles permission for both Android and iOS
      console.log('Location permission granted. Fetching current location...');

      Geolocation.getCurrentPosition(
        position => {
          console.log(
            'Current location:',
            position.coords.latitude,
            position.coords.longitude,
          );
          resolve(position);
        },
        err => {
          console.error('Error getting current location:', err);
          reject(new Error(`Could not get current location: ${err.message}`));
        },
        { enableHighAccuracy: true, timeout: 60000, maximumAge: 10000 },
      );
    } catch (err: any) {
      console.warn('Location process error:', err);
      reject(err);
    }
  });
};
