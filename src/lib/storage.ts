"use client";

import { Dia, Sesion } from "./types";

const STORAGE_KEY = "lab-notebook-data";
const STORAGE_VERSION_KEY = "lab-notebook-version";
const STORAGE_VERSION = "2";

function generarId(): string {
  return Math.random().toString(36).substring(2, 11) + Date.now().toString(36);
}

export function guardarDias(dias: Dia[]): void {
  if (typeof window === "undefined") return;
  try {
    const serializable = dias.map((d) => ({
      ...d,
      sesiones: d.sesiones.map((s) => ({
        ...s,
        archivos: s.archivos.map((a) => ({ ...a })),
      })),
    }));
    localStorage.setItem(STORAGE_KEY, JSON.stringify(serializable));
    localStorage.setItem(STORAGE_VERSION_KEY, STORAGE_VERSION);
  } catch {
    console.error("Error guardando datos");
  }
}

export function cargarDias(): Dia[] {
  if (typeof window === "undefined") return [];
  try {
    // Discard the pre-v2 seed: it contained repeated activities per block.
    if (localStorage.getItem(STORAGE_VERSION_KEY) !== STORAGE_VERSION) return [];
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as Dia[];
  } catch {
    return [];
  }
}

export function guardarDia(dia: Dia): void {
  const dias = cargarDias();
  const idx = dias.findIndex((d) => d.id === dia.id);
  if (idx >= 0) {
    dias[idx] = dia;
  } else {
    dias.push(dia);
  }
  guardarDias(dias);
}

export function eliminarDia(id: string): void {
  const dias = cargarDias().filter((d) => d.id !== id);
  guardarDias(dias);
}

export function crearSesionVacia(): Sesion {
  return {
    id: generarId(),
    fecha: new Date().toISOString().split("T")[0],
    objetivoEnsayo: "",
    tecnica: "CV",
    analito: "blanco",
    concentracionFinal: "",
    solventeEtanolPct: "",
    electrolitoTampon: "PBS 0.1 M",
    phMedido: "4.0",
    electrodoTrabajo: "Carbono vitreo",
    referencia: "Ag/AgCl",
    contraelectrodo: "Grafito",
    potencialInicial: "-0.1",
    potencialFinal: "0.8",
    velocidadBarrido: "50",
    tiempoPotencialAcumulacion: "",
    rangoCorriente: "10 uA",
    numeroReplicas: "3",
    currentOverload: false,
    potencialPico: "",
    corrientePico: "",
    observacionVisual: "",
    problemaODuda: "",
    residuos: {
      agua_ml: "",
      solvente_tipo: "",
      solvente_ml: "",
      reactivos_peligrosos: "",
      residuo_clasificacion: "",
      residuo_ml: "",
      ensayos_descartados: "",
    },
    archivos: [],
  };
}

export { generarId };
