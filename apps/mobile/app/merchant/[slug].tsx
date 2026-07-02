import { useEffect, useState } from "react";
import { ScrollView, Text, View, Pressable, Alert, ActivityIndicator } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import type { MerchantDetailDTO } from "@getirme/domain";
import { formatMoney } from "@getirme/domain";
import { api } from "../../src/lib/client";
import { ApiError } from "@getirme/api-client";
import { colors } from "../../src/lib/theme";

export default function Merchant() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const router = useRouter();
  const [m, setM] = useState<MerchantDetailDTO | null>(null);
  useEffect(() => { if (slug) api.merchant(slug).then(setM); }, [slug]);
  if (!m) return <ActivityIndicator style={{ marginTop: 40 }} color={colors.accent} />;

  async function add(itemId: string) {
    try { await api.addToBasket(itemId); }
    catch (e) {
      if (e instanceof ApiError && e.isMerchantConflict) {
        Alert.alert("Sepetini değiştirelim mi?", "Bir siparişte yalnızca tek restorandan seçim yapabilirsin.", [
          { text: "Vazgeç", style: "cancel" },
          { text: "Boşalt ve ekle", onPress: async () => { await api.clearBasket(); await api.addToBasket(itemId); } },
        ]);
      } else Alert.alert("Hata", String(e));
    }
  }

  return (
    <ScrollView style={{ backgroundColor: colors.bg }} contentContainerStyle={{ padding: 16 }}>
      <Text style={{ color: colors.text, fontSize: 24, fontWeight: "800" }}>{m.name}</Text>
      <Text style={{ color: colors.mut, marginTop: 2 }}>★ {m.rating} · {m.ratingCount}+ · {m.categoryLabel}</Text>

      {/* iletişim / reklam kartı */}
      <View style={{ backgroundColor: colors.card, borderColor: colors.line, borderWidth: 1, borderRadius: 14, padding: 12, marginTop: 12 }}>
        <Text style={{ color: colors.accent2, fontSize: 10, fontWeight: "700" }}>RESTORAN BİLGİSİ</Text>
        {!!m.addressLine && <Text style={{ color: "#cdd3de", marginTop: 6 }}>📍 {m.addressLine}</Text>}
        {!!m.phone && <Text style={{ color: "#cdd3de", marginTop: 2 }}>📞 {m.phone}</Text>}
        {!!m.hoursText && <Text style={{ color: "#cdd3de", marginTop: 2 }}>🕐 {m.hoursText}</Text>}
      </View>

      {m.menu.map((cat) => (
        <View key={cat.id}>
          <Text style={{ color: colors.mut, fontWeight: "700", textTransform: "uppercase", marginTop: 18, marginBottom: 6 }}>{cat.name}</Text>
          {cat.items.map((it) => (
            <View key={it.id} style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: colors.line }}>
              <View style={{ flex: 1, paddingRight: 8 }}>
                <Text style={{ color: colors.text, fontWeight: "600" }}>{it.placeholderEmoji} {it.name}</Text>
                {!!it.description && <Text style={{ color: colors.mut, fontSize: 12 }}>{it.description}</Text>}
                <Text style={{ color: colors.text, fontWeight: "700", marginTop: 4 }}>{formatMoney(it.price)}</Text>
              </View>
              <Pressable onPress={() => add(it.id)} style={{ backgroundColor: colors.accent, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 8 }}>
                <Text style={{ color: "#fff", fontWeight: "700" }}>Ekle</Text>
              </Pressable>
            </View>
          ))}
        </View>
      ))}

      <Pressable onPress={() => router.push("/basket")} style={{ backgroundColor: colors.accent, borderRadius: 14, padding: 15, marginTop: 20 }}>
        <Text style={{ color: "#fff", fontWeight: "800", textAlign: "center" }}>Sepete git</Text>
      </Pressable>
    </ScrollView>
  );
}
