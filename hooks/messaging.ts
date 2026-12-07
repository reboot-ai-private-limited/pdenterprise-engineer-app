import { isRunningInExpoGo } from "expo";
import type Messaging from "@react-native-firebase/messaging";

// Firebase is native code that Expo Go does not contain, so push notifications are off there (null).
export const messaging: typeof Messaging | null = isRunningInExpoGo()
  ? null
  : require("@react-native-firebase/messaging").default;
