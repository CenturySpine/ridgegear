import type { GearCategory } from "@/types/gear";

export const CATEGORY_COLOR: Record<GearCategory, string> = {
  abri: "#dde3d3",
  couchage: "#f2e8d5",
  cuisine: "#f2e8d5",
  vetement: "#e3ecee",
  sac: "#b7c2ab",
  electronique: "#e3e0d4",
  hygiene: "#e6ede2",
  alimentation: "#ecd4b8",
  hydratation: "#ded8cd",
  divers: "#e3e0d4",
};

export const CATEGORY_ICON: Record<GearCategory, string> = {
  abri: "tent",
  couchage: "moon-stars",
  cuisine: "cooking-pot",
  vetement: "t-shirt",
  sac: "backpack",
  electronique: "battery-charging",
  hygiene: "sparkle",
  alimentation: "hamburger",
  hydratation: "drop",
  divers: "dots-three",
};
