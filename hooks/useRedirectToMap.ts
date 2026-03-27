import { Linking, Platform } from 'react-native';

export const useRedirectToMap = () => {
  function openMaps({
    latitude,
    longitude,
  }: {
    latitude: number;
    longitude: number;
  }) {
    let url;
    if (Platform.OS === 'ios') {
      // Opens Apple Maps with pin at coordinates
      url = `http://maps.apple.com/?ll=${latitude},${longitude}&q=${latitude},${longitude}`;
    } else {
      // Opens Google Maps on Android
      url = `geo:${latitude},${longitude}?q=${latitude},${longitude}`;
    }
    console.log(url);
    Linking.openURL(url);
  }

  return openMaps;
};
