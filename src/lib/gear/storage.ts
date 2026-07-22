import {
  deleteObject,
  getDownloadURL,
  ref,
  uploadBytes,
} from "firebase/storage";
import { storage } from "@/lib/firebase/client";
import type { GearPhoto } from "@/types/gear";

export async function uploadGearPhoto(
  uid: string,
  itemId: string,
  file: File
): Promise<GearPhoto> {
  const photoId = crypto.randomUUID();
  const extension = file.name.split(".").pop() || "jpg";
  const storagePath = `users/${uid}/gear/${itemId}/${photoId}.${extension}`;
  const storageRef = ref(storage, storagePath);
  await uploadBytes(storageRef, file);
  const url = await getDownloadURL(storageRef);
  return { url, storagePath };
}

export async function deleteGearPhoto(storagePath: string): Promise<void> {
  await deleteObject(ref(storage, storagePath));
}
