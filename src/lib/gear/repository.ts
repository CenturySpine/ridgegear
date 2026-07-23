import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  type Timestamp,
} from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import type { GearItem, GearItemInput, GearPhoto } from "@/types/gear";

function gearCollection(uid: string) {
  return collection(db, "users", uid, "gearItems");
}

function fromDoc(id: string, data: Record<string, unknown>): GearItem {
  const createdAt = data.createdAt as Timestamp | undefined;
  const category = (data.category as GearItem["category"]) ?? "divers";
  return {
    id,
    name: (data.name as string) ?? "",
    category,
    weightGrams: (data.weightGrams as number) ?? 0,
    brand: (data.brand as string) ?? "",
    notes: (data.notes as string) ?? "",
    photos: (data.photos as GearPhoto[]) ?? [],
    coverPhotoUrl: (data.coverPhotoUrl as string) ?? null,
    createdAt: createdAt ? createdAt.toMillis() : Date.now(),
    kcal: data.kcal as number | undefined,
    netWeightGrams: data.netWeightGrams as number | undefined,
    capacityMl:
      (data.capacityMl as number | undefined) ?? (category === "hydratation" ? 1000 : undefined),
  };
}

export async function listGearItems(uid: string): Promise<GearItem[]> {
  const q = query(gearCollection(uid), orderBy("createdAt", "desc"));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => fromDoc(d.id, d.data()));
}

export async function getGearItem(uid: string, itemId: string): Promise<GearItem | null> {
  const snapshot = await getDoc(doc(gearCollection(uid), itemId));
  if (!snapshot.exists()) return null;
  return fromDoc(snapshot.id, snapshot.data());
}

export async function createGearItem(uid: string, input: GearItemInput): Promise<string> {
  const ref = await addDoc(gearCollection(uid), {
    ...input,
    photos: [],
    coverPhotoUrl: null,
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updateGearItem(
  uid: string,
  itemId: string,
  input: Partial<GearItemInput>
): Promise<void> {
  await updateDoc(doc(gearCollection(uid), itemId), { ...input });
}

export async function updateGearItemPhotos(
  uid: string,
  itemId: string,
  photos: GearPhoto[],
  coverPhotoUrl: string | null
): Promise<void> {
  await updateDoc(doc(gearCollection(uid), itemId), { photos, coverPhotoUrl });
}

export async function deleteGearItem(uid: string, itemId: string): Promise<void> {
  await deleteDoc(doc(gearCollection(uid), itemId));
}
