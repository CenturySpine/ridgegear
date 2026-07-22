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
  | "divers";

export const GEAR_CATEGORIES: { value: GearCategory; label: string }[] = [
  { value: "abri", label: "Abri" },
  { value: "couchage", label: "Couchage" },
  { value: "cuisine", label: "Cuisine" },
  { value: "vetement", label: "Vêtement" },
  { value: "sac", label: "Sac" },
  { value: "electronique", label: "Électronique" },
  { value: "hygiene", label: "Hygiène" },
  { value: "divers", label: "Divers" },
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
};

export type GearItemInput = {
  name: string;
  category: GearCategory;
  weightGrams: number;
  brand: string;
  notes: string;
};
