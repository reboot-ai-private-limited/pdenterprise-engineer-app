import { View } from 'react-native';
import Loader from '../ui/Loader';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import LoginScreen from '../screens/LoginScreen';
import { useAuth } from '../hooks/useAuth';
import HomeScreens from '../screens/HomeScreens';
import CallViewScreen from '../screens/CallViewScreen';
import CallEditScreen from '../screens/CallEditScreen';
import CallAddScreen from '../screens/CallAddScreen';

const RootNavigation = () => {
  const { isAuthenticated, isLoading } = useAuth(); // Use the useAuth hook

  if (isLoading) {
    // Show a loading indicator while authentication status is being checked
    return (
      <View className="flex-1 items-center justify-center bg-white">
        <Loader size="large" />
      </View>
    );
  }

  const Stack = createNativeStackNavigator();

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {isAuthenticated ? (
        // If authenticated, show the main application tabs
        <Stack.Group>
          <Stack.Screen name="Home" component={HomeScreens} />
          <Stack.Screen
            name="CallView"
            component={CallViewScreen}
            options={{
              presentation: 'formSheet',
              sheetGrabberVisible: true,
              sheetAllowedDetents: [0.5, 1.0],
              sheetExpandsWhenScrolledToEdge: true,
              sheetCornerRadius: 20,
            }}
          />
          <Stack.Screen name="CallEdit" component={CallEditScreen} />
          <Stack.Screen name="CallAdd" component={CallAddScreen} />
        </Stack.Group>
      ) : (
        // If not authenticated, show the Login page
        <Stack.Screen name="Login" component={LoginScreen} />
      )}
    </Stack.Navigator>
  );
};

export default RootNavigation;
