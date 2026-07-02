import { useEffect, useState } from "react";
import { FlatList, Pressable, Text, View, ActivityIndicator } from "react-native";
import { Link } from "expo-router";
import type { MerchantSummaryDTO } from "@getirme/domain";
import { api } from "../src/lib/client";
import { colors } from "../src/lib/theme";

export default function Discover() {
  const [items, setItems] = useState<MerchantSummaryDTO[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => { api.discover().then((r) => setItems(r.items)).finally(() => setLoading(false)); }, []);

  if (loading) return <ActivityIndicator style={{ marginTop: 40 }} color={colors.accent} />;
  return (
    <FlatList
      style={{ backgroundColor: colors.bg }}
      contentContainerStyle={{ padding: 16 }}
      data={items}
      keyExtractor={(m) => m.id}
      ListHeaderComponent={<Text style={{ color: colors.text, fontSize: 18, fontWeight: "800", marginBottom: 12 }}>Yakınındaki vitrinler</Text>}
      renderItem={({ item }) => (
        <Link href={`/merchant/${item.slug}`} asChild>
          <Pressable style={{ backgroundColor: colors.card, borderRadius: 16, padding: 14, marginBottom: 12, borderWidth: 1, borderColor: colors.line }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <Text style={{ color: colors.text, fontSize: 16, fontWeight: "700" }}>{item.name}</Text>
              {item.isSponsored && <Text style={{ fontSize: 10, fontWeight: "800", color: "#13110a", backgroundColor: colors.accent2, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6 }}>SPONSORLU ✦</Text>}
            </View>
            <Text style={{ color: colors.mut, fontSize: 12, marginTop: 4 }}>★ {item.rating} · {item.tagline}</Text>
            <Text style={{ color: colors.mut, fontSize: 11, marginTop: 4 }}>🛵 Teslimat yok</Text>
          </Pressable>
        </Link>
      )}
    />
  );
}
