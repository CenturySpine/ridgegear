export type Project = {
  id: string;
  name: string;
  date: string; // ISO date (yyyy-mm-dd) — date de DÉBUT
  endDate: string; // ISO date (yyyy-mm-dd) — date de FIN
  location: string;
  backpackItemId: string | null;
  backpackNameSnapshot: string | null;
  planerzTripId: string | null;
  createdAt: number;
};

export type ProjectInput = {
  name: string;
  date: string;
  endDate: string;
  location: string;
  backpackItemId: string | null;
  backpackNameSnapshot: string | null;
  planerzTripId: string | null;
};

export type ProjectItem = {
  id: string;
  gearItemId: string;
  checked: boolean;
  quantity: number;
  nameSnapshot: string;
  weightGramsSnapshot: number;
  netWeightGramsSnapshot: number | null;
  days: string[]; // ISO dates, one entry per unit consumed that day, length <= quantity
  coverPhotoUrlSnapshot: string | null;
};
