import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { LOG_IN, UPDATE_ENGINEER } from "../../actions/authActions";
import { useAuth } from "../../hooks/useAuth";
import { messaging } from "@/hooks/messaging";
import Eye from "../../icons/Eye";
import EyeSlash from "../../icons/EyeSlash";
import Loader from "../../ui/Loader";
import { useRouter } from "expo-router";

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function LoginWithOTP({ isOpen, onClose }: LoginModalProps) {
  const [mobile, setMobile] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [loading, setLoading] = React.useState(false);

  const nav = useRouter();

  const { login } = useAuth();

  const handleLogin = async () => {
    try {
      if (!mobile || !password) {
        return Alert.alert("Error", "Please enter mobile number and password.");
      }
      setLoading(true);
      const response = await LOG_IN({ mobile, password });

      if (!response.success) {
        return Alert.alert("Login Failed", response.message || "Failed to login. Please try again.");
      }
      
      let fcmToken = "";
      try {
        if (messaging) fcmToken = await messaging().getToken();
      } catch (e) {
        console.log("FCM Token error, proceeding without token", e);
      }

      await Promise.all([
        login({ user: response.data.user, token: response.data.token }),
        messaging && UPDATE_ENGINEER(response.data.user._id, fcmToken),
      ]);
      nav.push("/home");
      onClose();
    } catch (error) {
      console.log(error);
      return Alert.alert("Error", "Failed to login. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal visible={isOpen} animationType="slide" transparent={true}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1 justify-center items-center bg-black/50"
      >
        <View className="bg-white w-[90%] p-6 rounded-2xl shadow-lg gap-3">
          <View className="flex-row justify-between items-center mb-6">
            <Text className="text-xl font-bold text-gray-800">
              Login with Number and Password
            </Text>
            <TouchableOpacity onPress={onClose}>
              <Text className="text-gray-400 text-lg">✕</Text>
            </TouchableOpacity>
          </View>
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
            <Text className="text-custom-black font-medium text-lg">
              Password
            </Text>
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
            <Text className="text-white font-medium text-lg">Submit</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
