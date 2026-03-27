import * as Location from 'expo-location';
import { Alert } from 'react-native';

export const useCurrentLocation = (): Promise<any> => {
  return new Promise(async (resolve, reject) => {
    try {
      let { status } = await Location.requestForegroundPermissionsAsync();

      if (status !== 'granted') {
        Alert.alert(
          'Permission Denied',
          'Location permission is required to track your position.',
        );
        reject(new Error('Location permission not granted'));
        return;
      }

      console.log('Location permission granted. Fetching current location...');

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      console.log(
        'Current location:',
        location.coords.latitude,
        location.coords.longitude,
      );
      resolve(location);
    } catch (err: any) {
      console.warn('Location process error:', err);
      reject(err);
    }
  });
};

