import Constants from "expo-constants";
import { GetirmeClient } from "@getirme/api-client";
import { DEFAULTS } from "@getirme/config";

let uid: string | undefined;
export function setUserId(id: string) { uid = id; }

const baseUrl =
  process.env.EXPO_PUBLIC_API_URL ??
  (Constants.expoConfig?.extra as any)?.apiUrl ??
  "http://localhost:4000";

/** Paylaşılan tipli istemci; country/locale/x-user-id başlıklarını ekler. */
export const api = new GetirmeClient({
  baseUrl,
  country: process.env.EXPO_PUBLIC_DEFAULT_COUNTRY ?? DEFAULTS.country,
  locale: process.env.EXPO_PUBLIC_DEFAULT_LOCALE ?? DEFAULTS.locale,
  getUserId: () => uid,
});
