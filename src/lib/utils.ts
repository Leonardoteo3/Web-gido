"use client";

import { Dia } from "./types";
import { ETAPAS } from "./data";

export function getNombreEtapa(etapa: number | "exploratoria_previa"): string {
  const found = ETAPAS.find((e) => e.bloque === etapa);
  return found?.nombre || "Sin etapa";
}

export function getBloqueColor(bloque: number | "exploratoria_previa"): string {
  if (bloque === "exploratoria_previa") return "bg-gray-100 border-gray-300";
  const colors = [
    "",
    "bg-blue-50 border-blue-300",
    "bg-emerald-50 border-emerald-300",
    "bg-teal-50 border-teal-300",
    "bg-amber-50 border-amber-300",
    "bg-red-50 border-red-300",
    "bg-purple-50 border-purple-300",
  ];
  return colors[bloque as number] || "bg-gray-50 border-gray-300";
}

export function getSemaforoEmoji(s: string): string {
  if (s === "verde") return "\u{1F7E2}";
  if (s === "amarillo") return "\u{1F7E1}";
  return "\u{1F534}";
}

export function getEstadoLabel(e: string): string {
  const labels: Record<string, string> = {
    planificado: "Planificado",
    en_curso: "En curso",
    reportado: "Reportado",
    cerrado: "Cerrado",
    bloqueado: "Bloqueado",
  };
  return labels[e] || e;
}

export function formatFecha(fecha: string): string {
  if (!fecha) return "";
  const d = new Date(fecha + "T00:00:00");
  return d.toLocaleDateString("es-EC", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

export function descargarJSON(datos: unknown, nombre: string): void {
  const blob = new Blob([JSON.stringify(datos, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = nombre;
  a.click();
  URL.revokeObjectURL(url);
}

export function descargarCSV(filas: Record<string, string | number | boolean>[], nombre: string): void {
  if (filas.length === 0) return;
  const headers = Object.keys(filas[0]);
  const csv = [
    headers.join(","),
    ...filas.map((f) =>
      headers
        .map((h) => {
          const v = f[h];
          if (typeof v === "string" && (v.includes(",") || v.includes('"'))) {
            return `"${v.replace(/"/g, '""')}"`;
          }
          return String(v);
        })
        .join(",")
    ),
  ].join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = nombre;
  a.click();
  URL.revokeObjectURL(url);
}

export function calcularProgreso(dia: Dia): number {
  const total = dia.objetivos.length;
  if (total === 0) return 0;
  const cumplidos = dia.objetivos.filter((o) => o.cumplido).length;
  return Math.round((cumplidos / total) * 100);
}
