import React from "react";
import { Stack } from "expo-router";

export default function Homelayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="call-add" />
      <Stack.Screen name="call-edit" />
      <Stack.Screen
        name="modal"
        options={{
          presentation: "formSheet",
          sheetGrabberVisible: true,
          sheetAllowedDetents: [0.5, 1.0],
          sheetExpandsWhenScrolledToEdge: true,
          sheetCornerRadius: 20,
        }}
      />
    </Stack>
  );
}
