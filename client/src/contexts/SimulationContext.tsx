/**
 * Simulation Context v5 — Market-Input Based Engine
 * Manages global simulation state with auto-derived outputs
 */
import { createContext, useContext, useState, useMemo, useCallback, type ReactNode } from "react";
import {
  type SimulationParams,
  type MonthlyData,
  type FreshCutRecommendation,
  DEFAULT_PARAMS,
  runSimulation,
} from "@/lib/simulation";

interface SimulationContextType {
  params: SimulationParams;
  setParams: (params: SimulationParams) => void;
  updateParam: <K extends keyof SimulationParams>(key: K, value: SimulationParams[K]) => void;
  results: MonthlyData[];
  freshCutRecommendations: FreshCutRecommendation[];
  resetParams: () => void;
}

const SimulationContext = createContext<SimulationContextType | null>(null);

export function SimulationProvider({ children }: { children: ReactNode }) {
  const [params, setParams] = useState<SimulationParams>(DEFAULT_PARAMS);

  const updateParam = useCallback(<K extends keyof SimulationParams>(
    key: K,
    value: SimulationParams[K]
  ) => {
    setParams((prev) => ({ ...prev, [key]: value }));
  }, []);

  const resetParams = useCallback(() => {
    setParams(DEFAULT_PARAMS);
  }, []);

  const simulation = useMemo(() => runSimulation(params), [params]);

  return (
    <SimulationContext.Provider value={{
      params,
      setParams,
      updateParam,
      results: simulation.data,
      freshCutRecommendations: simulation.freshCutRecommendations,
      resetParams,
    }}>
      {children}
    </SimulationContext.Provider>
  );
}

export function useSimulation() {
  const ctx = useContext(SimulationContext);
  if (!ctx) throw new Error("useSimulation must be used within SimulationProvider");
  return ctx;
}
