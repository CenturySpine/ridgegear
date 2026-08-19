import { getFunctions } from "firebase/functions";
import { firebaseApp } from "@/lib/firebase/client";

// Region must match functions/index.js's setGlobalOptions region.
export const functions = getFunctions(firebaseApp, "europe-west9");
