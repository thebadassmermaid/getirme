import { useEffect, useRef, useState } from "react";
import { Text, View, Pressable, Linking } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import type { IntentDTO, IntentStage } from "@getirme/domain";
import { INTENT_STAGES, formatMoney } from "@getirme/domain";
import { api } from "../../src/lib/client";
import { colors } from "../../src/lib/theme";
import { useTranslation } from "react-i18next";

const EMOJI: Record<IntentStage, string> = {
  SUBMITTED: "🧾", PREPARING: "👨‍🍳", COURIER_ASSIGNED: "🛵", EN_ROUTE: "🚦", COMPLETED: "🎉",
};

/** Teslimat aşamalarını oynatır, tamamlanınca reveal + reklam gösterir. */
export default function IntentScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { t } = useTranslation();
  const [intent, setIntent] = useState<IntentDTO | null>(null);
  const running = useRef(false);

  useEffect(() => {
    if (!id || running.current) return;
    running.current = true;
    (async () => {
      let cur = await api.advanceIntent(id); // SUBMITTED -> ...
      setIntent(cur);
      while (cur.status !== "COMPLETED") {
        await new Promise((r) => setTimeout(r, 950));
        cur = await api.advanceIntent(id);
        setIntent(cur);
      }
    })();
  }, [id]);

  if (!intent) return null;
  const done = intent.status === "COMPLETED";
  const stageIdx = INTENT_STAGES.indexOf(intent.status);

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, padding: 24, justifyContent: "center" }}>
      {!done ? (
        <View style={{ alignItems: "center" }}>
          <Text style={{ fontSize: 54, marginBottom: 10 }}>{EMOJI[intent.status]}</Text>
          <Text style={{ color: colors.text, fontSize: 20, fontWeight: "800", marginBottom: 16 }}>{t(`intent.${intent.status}`)}</Text>
          <View style={{ height: 8, backgroundColor: colors.card2, borderRadius: 99, width: "80%", overflow: "hidden" }}>
            <View style={{ height: 8, width: `${((stageIdx + 1) / INTENT_STAGES.length) * 100}%`, backgroundColor: colors.accent }} />
          </View>
        </View>
      ) : (
        <View style={{ alignItems: "center" }}>
          <Text style={{ fontSize: 46, marginBottom: 10 }}>🫶</Text>
          <Text style={{ color: colors.text, fontSize: 20, fontWeight: "800", textAlign: "center" }}>{t("reveal.title")}</Text>
          <Text style={{ color: colors.mut, textAlign: "center", marginTop: 8 }}>
            Kapına kimse gelmedi — bu bir Getirme siparişiydi. {formatMoney(intent.total)} cebinde kaldı.
          </Text>
          {intent.reveal && (
            <View style={{ backgroundColor: "#1c1810", borderColor: "#3a3320", borderWidth: 1, borderRadius: 14, padding: 14, marginTop: 16, width: "100%" }}>
              <Text style={{ color: colors.accent2, fontWeight: "700", fontSize: 12 }}>{t("reveal.wantIt")} 👇</Text>
              <Text style={{ color: "#fff", fontWeight: "800", fontSize: 16, marginTop: 6 }}>{intent.reveal.merchantName}</Text>
              {!!intent.reveal.addressLine && <Text style={{ color: "#cdd3de", marginTop: 4 }}>📍 {intent.reveal.addressLine}</Text>}
              {!!intent.reveal.phone && <Text style={{ color: "#cdd3de", marginTop: 2 }}>📞 {intent.reveal.phone}</Text>}
              <Pressable
                onPress={() => { api.trackReferral(intent.id); if (intent.reveal?.phone) Linking.openURL(`tel:${intent.reveal.phone.replace(/\s/g, "")}`); }}
                style={{ backgroundColor: colors.accent, borderRadius: 10, padding: 11, marginTop: 12 }}>
                <Text style={{ color: "#fff", fontWeight: "700", textAlign: "center" }}>Restoranı ara</Text>
              </Pressable>
            </View>
          )}
          <Pressable onPress={() => router.replace("/")} style={{ borderColor: colors.line, borderWidth: 1, backgroundColor: colors.card2, borderRadius: 13, padding: 13, marginTop: 14, width: "100%" }}>
            <Text style={{ color: colors.text, fontWeight: "700", textAlign: "center" }}>Yeni vitrinlere göz at</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}
