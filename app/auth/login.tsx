import { View, Text, TouchableOpacity } from "react-native";
import React from "react";
import Logo from "@/icons/Logo";
import LoginForm from "@/components/auth/LoginForm";
import LoginWithOTP from "@/components/auth/LoginWithOTP";

const LoginScreen = () => {
  const [openOTPModal, setOpenOTPModal] = React.useState(false);
  return (
    <View className="bg-white flex-1 justify-center">
      <View className="justify-center gap-6 items-center mx-4">
        <Logo />
        <Text className="text-4xl font-semibold  text-custom-black self-center text-center">
          Log into your account to continue
        </Text>
        <LoginForm />
        <TouchableOpacity
          onPress={() => setOpenOTPModal(true)}
          className="my-4"
        >
          <Text className="text-blue-500 font-semibold">
            Login with Password
          </Text>
        </TouchableOpacity>
      </View>
      <LoginWithOTP
        isOpen={openOTPModal}
        onClose={() => setOpenOTPModal(false)}
      />
    </View>
  );
};

export default LoginScreen;
