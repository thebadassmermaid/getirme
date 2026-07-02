import { useEffect, useState } from "react";
import { ScrollView, Text, View, Pressable, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import type { BasketDTO } from "@getirme/domain";
import { formatMoney } from "@getirme/domain";
import { api } from "../src/lib/client";
import { colors } from "../src/lib/theme";

export default function Basket() {
  const router = useRouter();
  const [b, setB] = useState<BasketDTO | null>(null);
  const load = () => api.getBasket().then(setB);
  useEffect(() => { load(); }, []);
  if (!b) return <ActivityIndicator style={{ marginTop: 40 }} color={colors.accent} />;

  async function checkout() {
    const intent = await api.submitIntent();
    router.replace(`/intent/${intent.id}`);
  }

  return (
    <ScrollView style={{ backgroundColor: colors.bg }} contentContainerStyle={{ padding: 16 }}>
      {b.items.length === 0 ? (
        <Text style={{ color: colors.mut, textAlign: "center", marginTop: 40 }}>Sepetin boş.</Text>
      ) : (
        <>
          {b.items.map((li) => (
            <View key={li.id} style={{ flexDirection: "row", justifyContent: "space-between", paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: colors.line }}>
              <Text style={{ color: colors.text }}>{li.name}</Text>
              <View style={{ flexDirection: "row", gap: 12, alignItems: "center" }}>
                <Pressable onPress={async () => { await api.setQty(li.itemId, li.qty - 1); load(); }}><Text style={{ color: colors.text, fontSize: 18 }}>−</Text></Pressable>
                <Text style={{ color: colors.text, fontWeight: "700" }}>{li.qty}</Text>
                <Pressable onPress={async () => { await api.setQty(li.itemId, li.qty + 1); load(); }}><Text style={{ color: colors.text, fontSize: 18 }}>＋</Text></Pressable>
              </View>
            </View>
          ))}
          <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 16 }}>
            <Text style={{ color: colors.text, fontWeight: "800", fontSize: 17 }}>Toplam</Text>
            <Text style={{ color: colors.text, fontWeight: "800", fontSize: 17 }}>{b.total ? formatMoney(b.total) : "—"}</Text>
          </View>
          <Text style={{ color: colors.mut, fontSize: 12, textAlign: "center", marginTop: 4 }}>Bu tutar tahsil edilmez — cüzdanına dokunulmaz</Text>
          <Pressable onPress={checkout} style={{ backgroundColor: colors.accent, borderRadius: 14, padding: 15, marginTop: 12 }}>
            <Text style={{ color: "#fff", fontWeight: "800", textAlign: "center" }}>Siparişi tamamla</Text>
          </Pressable>
        </>
      )}
    </ScrollView>
  );
}
