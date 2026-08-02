"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Dia } from "@/lib/types";
import { cargarDias } from "@/lib/storage";
import { getNombreEtapa, getSemaforoEmoji, getEstadoLabel, descargarJSON, descargarCSV } from "@/lib/utils";

export default function Exportar() {
  const [dias, setDias] = useState<Dia[]>([]);
  const [seleccionados, setSeleccionados] = useState<Set<string>>(new Set());
  const [fechaInicio, setFechaInicio] = useState("");
  const [fechaFin, setFechaFin] = useState("");

  useEffect(() => {
    const data = cargarDias();
    setDias(data);
    setSeleccionados(new Set(data.map((d) => d.id)));
  }, []);

  function toggleDia(id: string) {
    const nuevos = new Set(seleccionados);
    if (nuevos.has(id)) {
      nuevos.delete(id);
    } else {
      nuevos.add(id);
    }
    setSeleccionados(nuevos);
  }

  function seleccionarTodos() {
    setSeleccionados(new Set(dias.map((d) => d.id)));
  }

  function deseleccionarTodos() {
    setSeleccionados(new Set());
  }

  const diasFiltrados = dias.filter((d) => {
    if (!seleccionados.has(d.id)) return false;
    if (fechaInicio && d.fecha < fechaInicio) return false;
    if (fechaFin && d.fecha > fechaFin) return false;
    return true;
  });

  function exportarJSONGlobal() {
    const data = {
      meta: {
        exportado: new Date().toISOString(),
        total_dias: diasFiltrados.length,
        total_sesiones: diasFiltrados.reduce((acc, d) => acc + d.sesiones.length, 0),
      },
      dias: diasFiltrados,
    };
    descargarJSON(data, `lab-notebook-export-${new Date().toISOString().split("T")[0]}.json`);
  }

  function exportarCSVGlobal() {
    const todasSesiones = diasFiltrados.flatMap((d) =>
      d.sesiones.map((s) => ({
        dia_id: d.id,
        etapa: getNombreEtapa(d.etapaCronograma),
        dia_estado: d.estado,
        dia_semaforo: d.estadoSemaforo,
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
      }))
    );

    if (todasSesiones.length === 0) {
      alert("No hay sesiones para exportar en los dias seleccionados.");
      return;
    }

    descargarCSV(todasSesiones, `lab-notebook-sesiones-${new Date().toISOString().split("T")[0]}.csv`);
  }

  function exportarResiduos() {
    const filas = diasFiltrados.flatMap((d) =>
      d.sesiones.map((s) => ({
        dia_id: d.id,
        etapa: getNombreEtapa(d.etapaCronograma),
        fecha: s.fecha,
        analito: s.analito,
        agua_ml: s.residuos.agua_ml,
        solvente_tipo: s.residuos.solvente_tipo,
        solvente_ml: s.residuos.solvente_ml,
        reactivos_peligrosos: s.residuos.reactivos_peligrosos,
        residuo_clasificacion: s.residuos.residuo_clasificacion,
        residuo_ml: s.residuos.residuo_ml,
        ensayos_descartados: s.residuos.ensayos_descartados,
      }))
    );

    if (filas.length === 0) {
      alert("No hay datos de residuos para exportar.");
      return;
    }

    descargarCSV(filas, `residuos-${new Date().toISOString().split("T")[0]}.csv`);
  }

  const totalSesiones = diasFiltrados.reduce((acc, d) => acc + d.sesiones.length, 0);
  const totalAdjuntos = diasFiltrados.reduce(
    (acc, d) => acc + d.sesiones.reduce((a, s) => a + s.archivos.length, 0),
    0
  );

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-6">
        <Link href="/" className="text-sm text-gray-400 hover:text-gray-600 transition-colors">
          {"\u2190"} Calendario
        </Link>
      </div>

      <div className="mb-8">
        <h1 className="text-xl font-bold text-gray-900 mb-2">Exportar datos</h1>
        <p className="text-sm text-gray-500">
          Selecciona los dias y el formato para exportar los datos del cuaderno de laboratorio.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl border border-gray-200 p-4 mb-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-gray-900">Filtros</h2>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={seleccionarTodos}
                  className="text-xs text-blue-600 hover:underline"
                >
                  Todos
                </button>
                <button
                  type="button"
                  onClick={deseleccionarTodos}
                  className="text-xs text-gray-400 hover:underline"
                >
                  Ninguno
                </button>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 mb-4">
              <div>
                <label className="text-xs text-gray-500 mb-1 block">Desde</label>
                <input
                  type="date"
                  value={fechaInicio}
                  onChange={(e) => setFechaInicio(e.target.value)}
                  className="input-field"
                />
              </div>
              <div>
                <label className="text-xs text-gray-500 mb-1 block">Hasta</label>
                <input
                  type="date"
                  value={fechaFin}
                  onChange={(e) => setFechaFin(e.target.value)}
                  className="input-field"
                />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <h2 className="text-sm font-semibold text-gray-900 mb-3">
              Dias ({diasFiltrados.length} de {dias.length})
            </h2>
            <div className="space-y-2 max-h-[400px] overflow-y-auto">
              {dias.map((dia) => {
                const checked = seleccionados.has(dia.id);
                const filtrado = diasFiltrados.includes(dia);
                return (
                  <label
                    key={dia.id}
                    className={`flex items-center gap-3 p-2 rounded-lg cursor-pointer transition-colors ${
                      checked && filtrado ? "bg-blue-50" : "hover:bg-gray-50"
                    } ${!filtrado ? "opacity-40" : ""}`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleDia(dia.id)}
                      className="rounded border-gray-300"
                    />
                    <span className="text-lg">{getSemaforoEmoji(dia.estadoSemaforo)}</span>
                    <span className="text-xs bg-gray-100 px-1.5 py-0.5 rounded font-mono">
                      {dia.etapaCronograma === "exploratoria_previa"
                        ? "HIST"
                        : `D${dia.etapaCronograma}`}
                    </span>
                    <span className="flex-1 text-sm text-gray-700 truncate">
                      {dia.objetivoEtapa}
                    </span>
                    <span className="text-xs text-gray-400">{dia.sesiones.length} ses.</span>
                  </label>
                );
              })}
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Resumen</h3>
            <div className="space-y-2 text-sm text-gray-600">
              <p>
                Dias: <strong>{diasFiltrados.length}</strong>
              </p>
              <p>
                Sesiones: <strong>{totalSesiones}</strong>
              </p>
              <p>
                Adjuntos: <strong>{totalAdjuntos}</strong>
              </p>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-4 space-y-3">
            <h3 className="text-sm font-semibold text-gray-900">Exportar</h3>
            <button
              type="button"
              onClick={exportarJSONGlobal}
              className="w-full px-4 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
            >
              Exportar todo (JSON)
            </button>
            <button
              type="button"
              onClick={exportarCSVGlobal}
              className="w-full px-4 py-2.5 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-200 transition-colors"
            >
              Exportar sesiones (CSV)
            </button>
            <button
              type="button"
              onClick={exportarResiduos}
              className="w-full px-4 py-2.5 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-200 transition-colors"
            >
              Exportar residuos (CSV)
            </button>
          </div>

          <div className="bg-gray-50 rounded-xl border border-gray-200 p-4">
            <h3 className="text-sm font-semibold text-gray-700 mb-2">Formato de solicitud diaria</h3>
            <pre className="text-xs text-gray-500 whitespace-pre-wrap bg-white p-3 rounded-lg border border-gray-100">
{`Revision diaria - [fecha]
Adjunto el paquete exportado del sitio y los archivos crudos.
Etapa actual: [nombre]
Revisa pico, replicas, blanco/control y sobrecarga.
Indica si la puerta de calidad queda cumplida, fallida o dudosa.
Propone el siguiente paso para manana y la variable unica a modificar.`}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
