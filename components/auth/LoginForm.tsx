import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import React, { useEffect, useState } from "react";

import { useAuth } from "../../hooks/useAuth";
import { LOG_IN_WITH_OTP, UPDATE_ENGINEER } from "../../actions/authActions";
import { messaging } from "@/hooks/messaging";
import { CALL_LOGIN_OTP, RESEND_LOGIN_OTP } from "../../actions/otpAction";
import Loader from "../../ui/Loader";
import { useRouter } from "expo-router";

const LoginForm = () => {
  const [step, setStep] = useState<"mobile" | "otp">("mobile");
  const [mobile, setMobile] = useState("");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);

  const nav = useRouter();

  const { login } = useAuth();

  // Timer state (600 seconds = 10 minutes)
  const [timer, setTimer] = useState(600);
  const [isTimerActive, setIsTimerActive] = useState(false);

  // Timer logic
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (isTimerActive && timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    } else if (timer === 0) {
      setIsTimerActive(false);
    }
    return () => clearInterval(interval);
  }, [isTimerActive, timer]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
  };

  const handleSendOTP = async () => {
    if (mobile.length < 10) {
      Alert.alert("Error", "Please enter a valid mobile number");
      return;
    }

    setLoading(true);
    const res = await CALL_LOGIN_OTP({ mobile });
    setLoading(false);

    if (res.success) {
      console.log(res.data);
      setStep("otp");
      setTimer(600); // Reset to 10 mins
      setIsTimerActive(true);
    } else {
      Alert.alert("Error", "Failed to send OTP. Please try again.");
    }
  };

  const handleVerifyOTP = async () => {
    if (otp.length < 4) {
      Alert.alert("Error", "Please enter a valid OTP");
      return;
    }

    setLoading(true);
    const response = await LOG_IN_WITH_OTP({ mobile, otp });
    setLoading(false);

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
  };

  const handleResend = async () => {
    setLoading(true);
    const res = await RESEND_LOGIN_OTP({ mobile });
    setLoading(false);

    if (res.success) {
      setTimer(600);
      setIsTimerActive(true);
      Alert.alert("Success", "OTP Resent successfully");
    }
  };

  return (
    <KeyboardAvoidingView
      className="items-stretch w-full"
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <View className="items-stretch justify-center gap-3 ">
        {/* Header */}

        {step === "mobile" ? (
          /* Step 1: Mobile Input */
          <View>
            <Text className="text-gray-500 mb-2">
              Enter your mobile number to receive an OTP
            </Text>
            <TextInput
              className="border border-gray-300 rounded-lg p-2 mb-4 text-lg"
              placeholder="Mobile Number"
              keyboardType="phone-pad"
              placeholderTextColor="#444444"
              value={mobile}
              onChangeText={setMobile}
              maxLength={15}
            />
            <TouchableOpacity
              onPress={handleSendOTP}
              disabled={loading}
              className={`py-2 px-3 rounded-lg ${loading ? "bg-blue-300" : "bg-blue-600"}`}
            >
              {loading ? (
                <Loader color="white" />
              ) : (
                <Text className="text-white text-center font-bold text-lg">
                  Send OTP
                </Text>
              )}
            </TouchableOpacity>
          </View>
        ) : (
          /* Step 2: OTP Input */
          <View>
            <Text className="text-gray-500 mb-2">
              Enter the OTP sent to <Text className="font-bold">{mobile}</Text>
            </Text>
            <TextInput
              className="border border-gray-300 rounded-lg p-4 mb-2 text-lg text-center tracking-[10px]"
              placeholder="000000"
              placeholderTextColor="#444444"
              keyboardType="number-pad"
              value={otp}
              onChangeText={setOtp}
              maxLength={6}
            />

            <View className="flex-row justify-between items-center mb-6">
              <Text className="text-gray-400">
                Expires in:{" "}
                <Text className="text-red-500 font-medium">
                  {formatTime(timer)}
                </Text>
              </Text>
              <TouchableOpacity
                onPress={handleResend}
                disabled={loading || timer > 540}
              >
                <Text
                  className={`${timer > 540 ? "text-gray-300" : "text-blue-600"} font-bold`}
                >
                  Resend OTP
                </Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              onPress={handleVerifyOTP}
              disabled={loading}
              className={`py-4 rounded-lg ${loading ? "bg-green-300" : "bg-green-600"}`}
            >
              {loading ? (
                <Loader color="white" />
              ) : (
                <Text className="text-white text-center font-bold text-lg">
                  Confirm Login
                </Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setStep("mobile")}
              className="mt-4"
            >
              <Text className="text-center text-gray-500">
                Change Mobile Number
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </KeyboardAvoidingView>
  );
};

export default LoginForm;
