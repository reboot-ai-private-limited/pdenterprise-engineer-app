import { View, TouchableOpacity, Alert, Text } from "react-native";
import React from "react";
import Logo from "../../icons/Logo";
import Bell from "../../icons/Bell";
import Logout from "../../icons/Logout";
import { useAuth } from "../../hooks/useAuth";
import { NavigationProp, useNavigation } from "@react-navigation/native";
import { UPDATE_ENGINEER } from "../../actions/authActions";
import CenteredModal from "../../ui/CenteredModal";
import NotificationModal from "./NotificationModal";
import { useRouter } from "expo-router";

const TopHeader = () => {
  const [openNotificationModal, setOpenNotificationModal] =
    React.useState(false);

  const { logout, user } = useAuth();

  const nav = useRouter();

  const regex = /^[A-Z\s]+(?=\s-\s|\s\d|$)/;

  async function handelLogout() {
    try {
      await UPDATE_ENGINEER(user._id, " ");
      await logout();
      nav.replace("/auth/login");
    } catch (error) {
      console.error("Logout error:", error);
      Alert.alert(
        "Logout Error",
        error instanceof Error ? error.message : "Unknown error occurred",
      );
    }
  }

  return (
    <>
      <View className="flex-row items-center justify-between mx-5 my-4">
        <View className="gap-2">
          <Logo />
          <Text className="text-custom-black text-lg font-semibold">
            {user?.engineername && user.engineername.match(regex)
              ? user.engineername.match(regex)![0].trim()
              : user?.engineername || "Engineer"}
          </Text>
        </View>
        <View className="flex-row items-center gap-2">
          <TouchableOpacity
            className="bg-custom-black p-1.5 rounded-full flex-row items-center justify-center"
            onPress={() => setOpenNotificationModal(true)}
          >
            <Bell />
          </TouchableOpacity>
          <TouchableOpacity
            className="bg-custom-black p-1.5 rounded-full flex-row items-center justify-center"
            onPress={handelLogout}
          >
            <Logout />
          </TouchableOpacity>
        </View>
      </View>
      <CenteredModal
        open={openNotificationModal}
        onClose={() => setOpenNotificationModal(false)}
      >
        <NotificationModal />
      </CenteredModal>
    </>
  );
};

export default TopHeader;
