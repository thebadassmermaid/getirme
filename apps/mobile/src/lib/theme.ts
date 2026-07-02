/** Prototiple aynı marka tokenları. themeKey -> gradient eşlemesi. */
export const colors = {
  bg: "#0f1115", card: "#181b22", card2: "#1f232c", line: "#272c36",
  text: "#f3f4f6", mut: "#9aa3b2", accent: "#ff5a36", accent2: "#ffb020", green: "#23c55e",
};
export const themeGradients: Record<string, [string, string]> = {
  kebap: ["#3a1f14", "#5a2a16"], burger: ["#2a1d10", "#4a2f15"], pizza: ["#321616", "#5a1f1f"],
  dogu: ["#0f2620", "#1a3f34"], vegan: ["#14241a", "#1f3a28"], default: ["#22262f", "#2c3140"],
};
export const grad = (k: string) => themeGradients[k] ?? themeGradients.default;
