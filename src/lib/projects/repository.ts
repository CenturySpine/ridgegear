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
  writeBatch,
  type Timestamp,
} from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import type { GearItem } from "@/types/gear";
import type { Project, ProjectInput, ProjectItem } from "@/types/project";

function projectsCollection(uid: string) {
  return collection(db, "users", uid, "projects");
}

function projectItemsCollection(uid: string, projectId: string) {
  return collection(db, "users", uid, "projects", projectId, "items");
}

function projectFromDoc(id: string, data: Record<string, unknown>): Project {
  const createdAt = data.createdAt as Timestamp | undefined;
  return {
    id,
    name: (data.name as string) ?? "",
    date: (data.date as string) ?? "",
    endDate: (data.endDate as string) ?? "",
    location: (data.location as string) ?? "",
    backpackItemId: (data.backpackItemId as string) ?? null,
    backpackNameSnapshot: (data.backpackNameSnapshot as string) ?? null,
    planerzTripId: (data.planerzTripId as string) ?? null,
    createdAt: createdAt ? createdAt.toMillis() : Date.now(),
  };
}

function projectItemFromDoc(id: string, data: Record<string, unknown>): ProjectItem {
  return {
    id,
    gearItemId: (data.gearItemId as string) ?? "",
    quantity: (data.quantity as number) ?? 1,
    nameSnapshot: (data.nameSnapshot as string) ?? "",
    weightGramsSnapshot: (data.weightGramsSnapshot as number) ?? 0,
    days: Array.isArray(data.days)
      ? (data.days as string[])
      : data.day
        ? [data.day as string]
        : [],
    coverPhotoUrlSnapshot: (data.coverPhotoUrlSnapshot as string) ?? null,
    outOfBag: (data.outOfBag as boolean) ?? false,
    checked: (data.checked as boolean) ?? false,
    capacityMlSnapshot: data.capacityMlSnapshot as number | undefined,
    filledMl: data.filledMl as number | undefined,
  };
}

export async function listProjects(uid: string): Promise<Project[]> {
  const q = query(projectsCollection(uid), orderBy("createdAt", "desc"));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => projectFromDoc(d.id, d.data()));
}

export async function getProject(uid: string, projectId: string): Promise<Project | null> {
  const snapshot = await getDoc(doc(projectsCollection(uid), projectId));
  if (!snapshot.exists()) return null;
  return projectFromDoc(snapshot.id, snapshot.data());
}

export async function createProject(uid: string, input: ProjectInput): Promise<string> {
  const ref = await addDoc(projectsCollection(uid), {
    ...input,
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updateProject(
  uid: string,
  projectId: string,
  input: Partial<ProjectInput>
): Promise<void> {
  await updateDoc(doc(projectsCollection(uid), projectId), { ...input });
}

export async function deleteProject(uid: string, projectId: string): Promise<void> {
  const items = await getDocs(projectItemsCollection(uid, projectId));
  const batch = writeBatch(db);
  items.docs.forEach((d) => batch.delete(d.ref));
  batch.delete(doc(projectsCollection(uid), projectId));
  await batch.commit();
}

export async function listProjectItems(uid: string, projectId: string): Promise<ProjectItem[]> {
  const snapshot = await getDocs(projectItemsCollection(uid, projectId));
  return snapshot.docs.map((d) => projectItemFromDoc(d.id, d.data()));
}

export async function addProjectItem(
  uid: string,
  projectId: string,
  gearItem: GearItem,
  quantity = 1
): Promise<void> {
  await addDoc(projectItemsCollection(uid, projectId), {
    gearItemId: gearItem.id,
    quantity,
    nameSnapshot: gearItem.name,
    weightGramsSnapshot: gearItem.weightGrams,
    days: [],
    coverPhotoUrlSnapshot: gearItem.coverPhotoUrl,
    outOfBag: false,
    checked: false,
    ...(gearItem.category === "hydratation" && gearItem.capacityMl
      ? { capacityMlSnapshot: gearItem.capacityMl, filledMl: gearItem.capacityMl * quantity }
      : {}),
  });
}

export async function setProjectItemFilledMl(
  uid: string,
  projectId: string,
  itemId: string,
  filledMl: number,
  capacityMlSnapshot?: number
): Promise<void> {
  await updateDoc(doc(projectItemsCollection(uid, projectId), itemId), {
    filledMl,
    ...(capacityMlSnapshot !== undefined ? { capacityMlSnapshot } : {}),
  });
}

export async function setProjectItemQuantity(
  uid: string,
  projectId: string,
  itemId: string,
  quantity: number
): Promise<void> {
  await updateDoc(doc(projectItemsCollection(uid, projectId), itemId), { quantity });
}

export async function setProjectItemOutOfBag(
  uid: string,
  projectId: string,
  itemId: string,
  outOfBag: boolean
): Promise<void> {
  await updateDoc(doc(projectItemsCollection(uid, projectId), itemId), { outOfBag });
}

export async function setProjectItemChecked(
  uid: string,
  projectId: string,
  itemId: string,
  checked: boolean
): Promise<void> {
  await updateDoc(doc(projectItemsCollection(uid, projectId), itemId), { checked });
}

export async function setProjectItemDays(
  uid: string,
  projectId: string,
  itemId: string,
  days: string[]
): Promise<void> {
  await updateDoc(doc(projectItemsCollection(uid, projectId), itemId), { days });
}

export async function removeProjectItem(
  uid: string,
  projectId: string,
  itemId: string
): Promise<void> {
  await deleteDoc(doc(projectItemsCollection(uid, projectId), itemId));
}
