export type GearPhoto = {
  url: string;
  storagePath: string;
};

export type GearCategory =
  | "abri"
  | "couchage"
  | "cuisine"
  | "vetement"
  | "sac"
  | "electronique"
  | "hygiene"
  | "alimentation"
  | "hydratation"
  | "divers";

export const GEAR_CATEGORIES: { value: GearCategory; label: string }[] = [
  { value: "abri", label: "Abri" },
  { value: "alimentation", label: "Alimentation" },
  { value: "couchage", label: "Couchage" },
  { value: "cuisine", label: "Cuisine" },
  { value: "divers", label: "Divers" },
  { value: "electronique", label: "Électronique" },
  { value: "hydratation", label: "Hydratation" },
  { value: "hygiene", label: "Hygiène" },
  { value: "sac", label: "Sac" },
  { value: "vetement", label: "Vêtement" },
];

export type GearItem = {
  id: string;
  name: string;
  category: GearCategory;
  weightGrams: number;
  brand: string;
  notes: string;
  photos: GearPhoto[];
  coverPhotoUrl: string | null;
  createdAt: number;
  kcal?: number;
  netWeightGrams?: number;
  capacityMl?: number;
};

export type GearItemInput = {
  name: string;
  category: GearCategory;
  weightGrams: number;
  brand: string;
  notes: string;
  kcal?: number;
  netWeightGrams?: number;
  capacityMl?: number;
};
