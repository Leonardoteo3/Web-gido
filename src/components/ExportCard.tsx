"use client";

import { Dia } from "@/lib/types";
import { getSemaforoEmoji, getEstadoLabel, getNombreEtapa, descargarJSON, descargarCSV } from "@/lib/utils";

interface Props {
  dia: Dia;
}

export default function ExportCard({ dia }: Props) {
  function exportarJSON() {
    const data = {
      meta: {
        exportado: new Date().toISOString(),
        etapa: getNombreEtapa(dia.etapaCronograma),
        estado: dia.estado,
        semaforo: dia.estadoSemaforo,
      },
      dia,
    };
    descargarJSON(data, `dia-${dia.id}.json`);
  }

  function exportarCSV() {
    if (dia.sesiones.length === 0) {
      alert("No hay sesiones para exportar.");
      return;
    }

    const filas = dia.sesiones.map((s) => ({
      fecha: s.fecha,
      tecnica: s.tecnica,
      analito: s.analito,
      concentracion: s.concentracionFinal,
      solvente: s.solventeEtanolPct,
      electrolito: s.electrolitoTampon,
      ph: s.phMedido,
      electrodo_trabajo: s.electrodoTrabajo,
      referencia: s.referencia,
      contraelectrodo: s.contraelectrodo,
      potencial_inicial: s.potencialInicial,
      potencial_final: s.potencialFinal,
      velocidad_barrido: s.velocidadBarrido,
      acumulacion: s.tiempoPotencialAcumulacion,
      rango_corriente: s.rangoCorriente,
      replicas: s.numeroReplicas,
      current_overload: s.currentOverload ? "si" : "no",
      potencial_pico: s.potencialPico,
      corriente_pico: s.corrientePico,
      observacion: s.observacionVisual,
      problema: s.problemaODuda,
      agua_ml: s.residuos.agua_ml,
      solvente_tipo: s.residuos.solvente_tipo,
      solvente_ml: s.residuos.solvente_ml,
      reactivos_peligrosos: s.residuos.reactivos_peligrosos,
      residuo_clasificacion: s.residuos.residuo_clasificacion,
      residuo_ml: s.residuos.residuo_ml,
      ensayos_descartados: s.residuos.ensayos_descartados,
    }));

    descargarCSV(filas, `dia-${dia.id}-sesiones.csv`);
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4">
      <h3 className="text-sm font-semibold text-gray-900 mb-3">Exportar dia</h3>
      <div className="flex flex-col gap-2 text-sm text-gray-600 mb-4">
        <p>
          <strong>Etapa:</strong> {getNombreEtapa(dia.etapaCronograma)}
        </p>
        <p>
          <strong>Estado:</strong> {getSemaforoEmoji(dia.estadoSemaforo)} {getEstadoLabel(dia.estado)}
        </p>
        <p>
          <strong>Sesiones:</strong> {dia.sesiones.length}
        </p>
        <p>
          <strong>Adjuntos:</strong>{" "}
          {dia.sesiones.reduce((acc, s) => acc + s.archivos.length, 0)}
        </p>
      </div>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={exportarJSON}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
        >
          Exportar JSON
        </button>
        <button
          type="button"
          onClick={exportarCSV}
          className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-200 transition-colors"
        >
          Exportar CSV
        </button>
      </div>
    </div>
  );
}
