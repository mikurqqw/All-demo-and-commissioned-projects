import { create } from "zustand";

export type Severity = "critical" | "warning" | "info" | "normal";

export interface Incident {
  id: string;
  district: string;
  street: string;
  description: string;
  severity: Severity;
}

interface TrafficData {
  [key: string]: number;
}

interface CityStore {
  incidents: Incident[];
  districts: string[];
  traffic: TrafficData;
  setDistricts: (districts: string[]) => void;
  addIncident: (incident: Omit<Incident, "id">) => void;
  removeIncident: (id: string) => void; // <-- Новая функция удаления
  updateTraffic: (district: string, value: number) => void;
}

export const useCityStore = create<CityStore>((set) => ({
  incidents: [],
  districts: [],
  traffic: {},
  setDistricts: (districts) => {
    const initialTraffic: TrafficData = {};
    districts.forEach(
      (d) => (initialTraffic[d] = Math.floor(Math.random() * 4) + 1),
    );
    set({ districts, traffic: initialTraffic });
  },
  addIncident: (incident) =>
    set((state) => ({
      incidents: [
        ...state.incidents,
        { ...incident, id: Date.now().toString() },
      ],
    })),
  removeIncident: (id) =>
    set((state) => ({
      // <-- Логика удаления
      incidents: state.incidents.filter((inc) => inc.id !== id),
    })),
  updateTraffic: (district, value) =>
    set((state) => ({
      traffic: { ...state.traffic, [district]: value },
    })),
}));
