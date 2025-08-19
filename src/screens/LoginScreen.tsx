import { View, Text, KeyboardAvoidingView } from 'react-native';
import React from 'react';
import Logo from '../icons/Logo';
import LoginForm from '../components/auth/LoginForm';

const LoginScreen = () => {
  return (
    <KeyboardAvoidingView className="bg-white flex-1 justify-center">
      <View className="justify-center gap-6 items-center mx-4">
        <Logo />
        <Text className="text-4xl font-semibold  text-custom-black self-center text-center">
          Log into your account to continue
        </Text>
        <LoginForm />
      </View>
    </KeyboardAvoidingView>
  );
};

export default LoginScreen;
