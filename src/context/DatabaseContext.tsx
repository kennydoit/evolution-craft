/**
 * DatabaseContext
 *
 * Provides the ExpoDbAdapter and EvolutionEngine to the entire React Native
 * app through a single context.  The database is opened, migrated, and seeded
 * exactly once — when the DatabaseProvider mounts.  All child components
 * access the ready-to-use instances via the useDatabase() hook.
 *
 * Lifecycle:
 *   1. DatabaseProvider mounts → status = "loading"
 *   2. initExpoDb() opens / creates the SQLite file and runs DDL (once)
 *   3. seedExpoDb() inserts biomes + ingredients if this is a fresh install
 *   4. EvolutionEngine is created with the adapter → status = "ready"
 *   5. Any error during setup → status = "error"
 */

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";
import { Platform } from "react-native";
import { ExpoDbAdapter, initExpoDb } from "../database/expoAdapter";
import { EvolutionEngine } from "../engine/evolutionEngine";
import { seedExpoDb } from "../utils/seedExpoDb";

// ── Context shape ─────────────────────────────────────────────────────────────

type DbStatus = "loading" | "ready" | "error";

interface DatabaseContextValue {
  status: DbStatus;
  error: string | null;
  db: ExpoDbAdapter | null;
  engine: EvolutionEngine | null;
}

const DatabaseContext = createContext<DatabaseContextValue>({
  status: "loading",
  error: null,
  db: null,
  engine: null,
});

// ── Provider ──────────────────────────────────────────────────────────────────

interface DatabaseProviderProps {
  children: ReactNode;
}

export function DatabaseProvider({ children }: DatabaseProviderProps) {
  const [state, setState] = useState<DatabaseContextValue>({
    status: "loading",
    error: null,
    db: null,
    engine: null,
  });

  useEffect(() => {
    let cancelled = false;

    async function bootstrap() {
      try {
        // Web doesn't support expo-sqlite, show notice
        if (Platform.OS === "web") {
          if (!cancelled) {
            setState({
              status: "error",
              error: "Web version coming soon! Use Android/iOS with Expo Go.",
              db: null,
              engine: null,
            });
          }
          return;
        }

        // 1. Open the SQLite file and run CREATE TABLE IF NOT EXISTS once
        const db = await initExpoDb();

        // 2. Seed biomes + ingredients on first install (no-op after that)
        await seedExpoDb(db);

        // 3. Wire up the engine
        const engine = new EvolutionEngine(db);

        if (!cancelled) {
          setState({ status: "ready", error: null, db, engine });
        }
      } catch (err) {
        if (!cancelled) {
          setState({
            status: "error",
            error: err instanceof Error ? err.message : String(err),
            db: null,
            engine: null,
          });
        }
      }
    }

    bootstrap();
    return () => { cancelled = true; };
  }, []); // runs once on mount

  return (
    <DatabaseContext.Provider value={state}>
      {children}
    </DatabaseContext.Provider>
  );
}

// ── Hook ──────────────────────────────────────────────────────────────────────

/**
 * useDatabase()
 *
 * Returns the current database context.  Always check `status` before using
 * `db` or `engine` — they are null until status === "ready".
 *
 * Example:
 *   const { status, engine } = useDatabase();
 *   if (status !== "ready") return <LoadingScreen />;
 *   const result = await engine.evolve({ biome, selectedIngredients });
 */
export function useDatabase(): DatabaseContextValue {
  return useContext(DatabaseContext);
}
