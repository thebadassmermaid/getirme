import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import * as Localization from "expo-localization";
import { resources } from "@getirme/i18n";

const lng = Localization.getLocales()[0]?.languageTag ?? "tr-TR";
i18n.use(initReactI18next).init({
  resources: Object.fromEntries(Object.entries(resources).map(([k, v]) => [k, { translation: v }])),
  lng: resources[lng] ? lng : "tr-TR",
  fallbackLng: "tr-TR",
  interpolation: { escapeValue: false },
});
export default i18n;
