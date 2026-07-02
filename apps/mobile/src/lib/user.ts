import AsyncStorage from "@react-native-async-storage/async-storage";

/** Anonim kullanıcı kimliği — ilk açılışta üretilip saklanır (x-user-id). */
let cached: string | undefined;
export async function getUserId(): Promise<string> {
  if (cached) return cached;
  let id = await AsyncStorage.getItem("getirme.uid");
  if (!id) {
    id = "u_" + Math.random().toString(36).slice(2) + Date.now().toString(36);
    await AsyncStorage.setItem("getirme.uid", id);
  }
  cached = id;
  return id;
}
