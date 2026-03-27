import { useAuth } from "@/hooks/useAuth";
import Loader from "@/ui/Loader";
import { Redirect } from "expo-router";
import { View } from "react-native";

export default function Index() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <View className="flex-1 justify-center items-center">
        <Loader size="large" />
      </View>
    );
  }

  if (isAuthenticated) {
    return <Redirect href="/home" />;
  } else {
    return <Redirect href="/auth/login" />;
  }
}
