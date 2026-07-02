import { useEffect, useState } from "react";
import { Stack } from "expo-router";
import "../src/lib/i18n";
import { getUserId } from "../src/lib/user";
import { setUserId } from "../src/lib/client";
import { colors } from "../src/lib/theme";

export default function RootLayout() {
  const [ready, setReady] = useState(false);
  useEffect(() => { getUserId().then((id) => { setUserId(id); setReady(true); }); }, []);
  if (!ready) return null;
  return (
    <Stack screenOptions={{ headerStyle: { backgroundColor: colors.bg }, headerTintColor: colors.text, contentStyle: { backgroundColor: colors.bg } }}>
      <Stack.Screen name="index" options={{ title: "Getirme" }} />
      <Stack.Screen name="merchant/[slug]" options={{ title: "" }} />
      <Stack.Screen name="basket" options={{ title: "Sepet", presentation: "modal" }} />
      <Stack.Screen name="intent/[id]" options={{ headerShown: false, presentation: "modal" }} />
    </Stack>
  );
}
