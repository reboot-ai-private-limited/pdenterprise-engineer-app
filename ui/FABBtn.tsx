import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useRouter } from "expo-router";
import { Text, TouchableOpacity } from "react-native";
import Animated, {
  Extrapolation,
  interpolate,
  SharedValue,
  useAnimatedStyle,
} from "react-native-reanimated";

const AnimatedTouchableOpacity =
  Animated.createAnimatedComponent(TouchableOpacity);

const AnimatedText = Animated.createAnimatedComponent(Text);

export default function FABBtn({
  scrollOffset,
}: {
  scrollOffset: SharedValue<number>;
}) {
  // Animate the FAB's width
  const fabAnimatedStyle = useAnimatedStyle(() => {
    const fabWidth = interpolate(
      scrollOffset.value,
      [0, 50],
      [150, 60],
      Extrapolation.CLAMP,
    );
    return {
      width: fabWidth,
    };
  });

  // Animate the text's opacity
  const fabTextAnimatedStyle = useAnimatedStyle(() => {
    const fabTextOpacity = interpolate(
      scrollOffset.value,
      [0, 20],
      [1, 0],
      Extrapolation.CLAMP,
    );
    const fabTextWidth = interpolate(
      scrollOffset.value,
      [0, 20],
      [112, 0], // A large number for initial width to 0
      Extrapolation.CLAMP,
    );
    return {
      opacity: fabTextOpacity,
      width: fabTextWidth,
    };
  });

  const nav = useRouter();

  return (
    <AnimatedTouchableOpacity
      style={fabAnimatedStyle}
      className="absolute bottom-6 right-6 h-16 rounded-lg bg-custom-black flex flex-row items-center justify-center p-4 shadow-lg"
      onPress={() => nav.push("/home/call-add")}
    >
      <Text className="text-white text-3xl font-bold pr-2 text-center">+</Text>
      <AnimatedText
        style={fabTextAnimatedStyle}
        className="text-white text-lg font-semibold text-center"
      >
        Create new Call
      </AnimatedText>
    </AnimatedTouchableOpacity>
  );
}
