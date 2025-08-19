import { View, Text, TextInput, TouchableOpacity, Alert } from 'react-native';
import React from 'react';
import Eye from '../../icons/Eye';
import EyeSlash from '../../icons/EyeSlash';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useAuth } from '../../hooks/useAuth';
import { LOG_IN, UPDATE_ENGINEER } from '../../actions/authActions';
import messaging from '@react-native-firebase/messaging';
import Loader from '../../ui/Loader';

const LoginForm = () => {
  const [mobile, setMobile] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [showPassword, setShowPassword] = React.useState(false);
  const [loading, setLoading] = React.useState(false);

  const nav = useNavigation<NativeStackNavigationProp<any>>();

  const { login } = useAuth();

  const handleLogin = async () => {
    try {
      if (!mobile || !password) {
        return Alert.alert('Error', 'Please enter mobile number and password.');
      }
      setLoading(true);
      const { success, data } = await LOG_IN({ mobile, password });

      if (!success) {
        return Alert.alert('Error', 'Failed to login. Please try again.');
      }
      const fcmToken = await messaging().getToken();
      await Promise.all([
        login({ user: data.user, token: data.token }),
        UPDATE_ENGINEER(data.user._id, fcmToken),
      ]);
      nav.navigate('Home');
    } catch (error) {
      console.log(error);
      return Alert.alert('Error', 'Failed to login. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className="items-stretch justify-center gap-3 w-full">
      <View className="gap-1">
        <Text className="text-custom-black font-medium text-lg">
          Mobile No.
        </Text>
        <TextInput
          className="border border-custom-black bg-white/10 rounded-md p-2 text-base text-custom-black"
          placeholder="Mobile No"
          inputMode="tel"
          placeholderTextColor="#444444"
          keyboardType="phone-pad"
          maxLength={10}
          value={mobile}
          onChangeText={(text: string) => setMobile(text)}
        />
      </View>
      <View className="gap-1">
        <Text className="text-custom-black font-medium text-lg">Password</Text>
        <View className="border border-custom-black bg-white/10 rounded-md px-2 flex-row items-center">
          <TextInput
            className=" text-base flex-1 text-custom-black"
            placeholder="Password"
            placeholderTextColor="#444444"
            inputMode="text"
            keyboardType="default"
            secureTextEntry={!showPassword}
            value={password}
            onChangeText={(text: string) => setPassword(text)}
          />
          <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
            {showPassword ? (
              <Eye width={24} height={24} />
            ) : (
              <EyeSlash width={24} height={24} />
            )}
          </TouchableOpacity>
        </View>
      </View>
      <TouchableOpacity
        className="bg-custom-black  rounded-md py-2 px-3 flex-row items-center justify-center gap-1"
        onPress={handleLogin}
      >
        {loading && <Loader size="small" color="white" />}
        <Text className="text-white font-medium font-be-vietnam-pro-500">
          Submit
        </Text>
      </TouchableOpacity>
    </View>
  );
};

export default LoginForm;
