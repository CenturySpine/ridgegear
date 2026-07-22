export type Project = {
  id: string;
  name: string;
  date: string; // ISO date (yyyy-mm-dd)
  location: string;
  backpackItemId: string | null;
  backpackNameSnapshot: string | null;
  planerzTripId: string | null;
  createdAt: number;
};

export type ProjectInput = {
  name: string;
  date: string;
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
  coverPhotoUrlSnapshot: string | null;
};
