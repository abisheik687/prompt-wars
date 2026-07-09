import { IDatabaseRepository } from "./interface";
import { SimDatabaseRepository } from "./sim-adapter";
import { LiveDatabaseRepository } from "./live-adapter";

export const db: IDatabaseRepository =
  process.env.GOOGLE_APPLICATION_CREDENTIALS || process.env.FIREBASE_CONFIG
    ? new LiveDatabaseRepository()
    : new SimDatabaseRepository();
export * from "./types";
export * from "./interface";
