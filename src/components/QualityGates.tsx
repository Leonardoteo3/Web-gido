"use client";

import { Dia, PuertaRespuesta } from "@/lib/types";
import { PUERTAS_CALIDAD } from "@/lib/data";

interface Props {
  dia: Dia;
  onChange: (dia: Dia) => void;
}

export default function QualityGates({ dia, onChange }: Props) {
  const puertasVisibles = PUERTAS_CALIDAD.filter((p) => {
    if (p.clave === "ferri_ferrocianuro") return true;
    if (p.clave === "blanco_pbs") return true;
    if (p.clave === "tcp_cv") return true;
    if (p.clave === "tcp_dpv") return dia.etapaCronograma === 3;
    if (p.clave === "calibracion") return dia.etapaCronograma === 4;
    if (p.clave === "pcz_derivatizado") return dia.etapaCronograma === 5;
    if (p.clave === "agua_fortificada") return dia.etapaCronograma === 6;
    return false;
  });

  function updatePuerta(clave: string, campo: "respuesta" | "nota", valor: PuertaRespuesta | string) {
    const nuevas = dia.puertasCalidad.map((p) =>
      p.clave === clave ? { ...p, [campo]: valor } : p
    );
    onChange({ ...dia, puertasCalidad: nuevas });
  }

  function getEstadoIcon(respuesta: PuertaRespuesta | ""): string {
    if (respuesta === "si") return "\u{1F7E2}";
    if (respuesta === "no") return "\u{1F534}";
    if (respuesta === "dudoso") return "\u{1F7E1}";
    return "\u26AA";
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4">
      <h3 className="text-sm font-semibold text-gray-900 mb-1">Puertas de calidad</h3>
      <p className="text-xs text-gray-500 mb-4">
        Confirma cada condicion basandote en los archivos crudos y la grafica. El sitio no interpreta la senal.
      </p>

      <div className="space-y-4">
        {puertasVisibles.map((pv) => {
          const puertaEstado = dia.puertasCalidad.find((p) => p.clave === pv.clave);
          const respuesta = puertaEstado?.respuesta || "";

          return (
            <div
              key={pv.clave}
              className={`rounded-lg border p-3 transition-colors ${
                respuesta === "no"
                  ? "border-red-200 bg-red-50"
                  : respuesta === "dudoso"
                  ? "border-yellow-200 bg-yellow-50"
                  : respuesta === "si"
                  ? "border-green-200 bg-green-50"
                  : "border-gray-200 bg-gray-50"
              }`}
            >
              <div className="flex items-start gap-3 mb-2">
                <span className="text-lg mt-0.5">{getEstadoIcon(respuesta)}</span>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900">{pv.pregunta}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    <strong>Evidencia:</strong> {pv.evidencia}
                  </p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    <strong>Si falla:</strong> {pv.siFalla}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 ml-8 mb-2">
                {(["si", "no", "dudoso"] as PuertaRespuesta[]).map((op) => (
                  <button
                    key={op}
                    type="button"
                    onClick={() => updatePuerta(pv.clave, "respuesta", op)}
                    className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                      respuesta === op
                        ? op === "si"
                          ? "bg-green-600 text-white"
                          : op === "no"
                          ? "bg-red-600 text-white"
                          : "bg-yellow-500 text-white"
                        : "bg-white border border-gray-200 text-gray-600 hover:bg-gray-50"
                    }`}
                  >
                    {op === "si" ? "Si" : op === "no" ? "No" : "Dudoso"}
                  </button>
                ))}
              </div>

              <div className="ml-8">
                <input
                  type="text"
                  value={puertaEstado?.nota || ""}
                  onChange={(e) => updatePuerta(pv.clave, "nota", e.target.value)}
                  className="w-full text-xs px-3 py-1.5 rounded-lg border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-300"
                  placeholder="Nota o justificacion..."
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
