"use client";

import { Dia } from "@/lib/types";

interface Props {
  dia: Dia;
  onChange: (dia: Dia) => void;
}

export default function SafetyAlert({ dia, onChange }: Props) {
  if (typeof dia.etapaCronograma !== "number" || dia.etapaCronograma < 5) return null;

  const checks = [
    { key: "proc_aprobado", label: "Procedimiento escrito aprobado por tutor y responsable" },
    { key: "eval_riesgos", label: "Evaluacion de riesgos quimicos, termicos y de presion" },
    { key: "recipiente", label: "Recipiente compatible y certificado para 200 C" },
    { key: "campana", label: "Campana extractora operativa y EPP definido" },
    { key: "plan_respuesta", label: "Plan de respuesta ante derrame o rotura" },
    { key: "blanco_autorizado", label: "Ensayo de blanco de reactivos autorizado" },
    { key: "residuos_contenedor", label: "Contenedor, etiqueta y ruta de gestion para residuos" },
  ];

  const safetyData = (dia as unknown as Record<string, unknown>)._seguridad as
    | Record<string, boolean>
    | undefined;

  const safetyState: Record<string, boolean> = {};
  checks.forEach((c) => {
    safetyState[c.key] = safetyData?.[c.key] || false;
  });

  const allChecked = Object.values(safetyState).every(Boolean);

  function toggleCheck(key: string) {
    const newState = { ...safetyState, [key]: !safetyState[key] };
    onChange({
      ...dia,
      _seguridad: newState,
    } as unknown as Dia);
  }

  return (
    <div
      className={`rounded-xl border-2 p-4 transition-colors ${
        allChecked
          ? "border-green-300 bg-green-50"
          : "border-red-300 bg-red-50"
      }`}
    >
      <div className="flex items-center gap-2 mb-3">
        <span className="text-xl">{allChecked ? "\u2705" : "\u26A0\uFE0F"}</span>
        <h3 className="font-semibold text-gray-900">
          Seguridad - Derivatizacion con clorhidrato de piridina
        </h3>
      </div>

      <div className="bg-white rounded-lg border border-red-200 p-3 mb-4">
        <p className="text-sm text-red-800 font-medium mb-1">Bloqueo de seguridad</p>
        <p className="text-xs text-red-600">
          La derivatizacion de PCZ con clorhidrato de piridina y calentamiento a 200 C durante 3 h
          requiere todos los puntos siguientes registrados y aprobados. Si falta un punto, la etapa
          queda bloqueada.
        </p>
      </div>

      <div className="space-y-2">
        {checks.map((c) => (
          <label
            key={c.key}
            className={`flex items-center gap-3 p-2 rounded-lg cursor-pointer transition-colors ${
              safetyState[c.key] ? "bg-green-100" : "bg-white hover:bg-gray-50"
            }`}
          >
            <input
              type="checkbox"
              checked={safetyState[c.key]}
              onChange={() => toggleCheck(c.key)}
              className="rounded border-gray-300"
            />
            <span
              className={`text-sm ${
                safetyState[c.key] ? "text-green-800 line-through" : "text-gray-700"
              }`}
            >
              {c.label}
            </span>
          </label>
        ))}
      </div>

      {!allChecked && (
        <div className="mt-3 p-2 bg-red-100 rounded-lg">
          <p className="text-xs text-red-700 font-medium">
            Etapa bloqueada. Durante este tiempo se puede continuar con la caracterizacion del
            2,4,6-TCP estandar.
          </p>
        </div>
      )}
    </div>
  );
}
