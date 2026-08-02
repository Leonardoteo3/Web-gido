"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Dia, Sesion } from "@/lib/types";
import { cargarDias, guardarDia, crearSesionVacia, eliminarDia } from "@/lib/storage";
import { getNombreEtapa, getSemaforoEmoji, getEstadoLabel, calcularProgreso } from "@/lib/utils";
import { evaluarSemaforo } from "@/lib/decision-tree";
import { ETAPAS } from "@/lib/data";
import SessionForm from "@/components/SessionForm";
import QualityGates from "@/components/QualityGates";
import SafetyAlert from "@/components/SafetyAlert";
import ExportCard from "@/components/ExportCard";

export default function DiaDetalle() {
  const params = useParams();
  const router = useRouter();
  const [dia, setDia] = useState<Dia | null>(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    const data = cargarDias();
    const found = data.find((d) => d.id === params.id);
    if (found) {
      setDia(found);
    }
    setCargando(false);
  }, [params.id]);

  function actualizarDia(nuevo: Dia) {
    setDia(nuevo);
    guardarDia(nuevo);
  }

  function agregarSesion() {
    if (!dia) return;
    const nueva = crearSesionVacia();
    nueva.fecha = dia.fecha || new Date().toISOString().split("T")[0];
    actualizarDia({ ...dia, sesiones: [...dia.sesiones, nueva] });
  }

  function actualizarSesion(idx: number, sesion: Sesion) {
    if (!dia) return;
    const nuevas = [...dia.sesiones];
    nuevas[idx] = sesion;
    actualizarDia({ ...dia, sesiones: nuevas });
  }

  function eliminarSesion(idx: number) {
    if (!dia) return;
    if (!confirm("Eliminar esta sesion?")) return;
    const nuevas = [...dia.sesiones];
    nuevas.splice(idx, 1);
    actualizarDia({ ...dia, sesiones: nuevas });
  }

  function toggleObjetivo(idx: number) {
    if (!dia) return;
    const nuevos = dia.objetivos.map((o, i) =>
      i === idx ? { ...o, cumplido: !o.cumplido } : o
    );
    actualizarDia({ ...dia, objetivos: nuevos });
  }

  function toggleChecklist(idx: number) {
    if (!dia) return;
    const nuevos = dia.checklistPrevio.map((c, i) =>
      i === idx ? { ...c, hecho: !c.hecho } : c
    );
    const nuevoDia = { ...dia, checklistPrevio: nuevos };
    if (nuevoDia.estado === "planificado") {
      nuevoDia.estado = "en_curso";
    }
    actualizarDia(nuevoDia);
  }

  function cerrarDia() {
    if (!dia) return;
    const { semaforo, siguientePaso } = evaluarSemaforo(dia);
    actualizarDia({
      ...dia,
      estado: "cerrado",
      estadoSemaforo: semaforo,
      siguientePasoSugerido: siguientePaso,
    });
  }

  function eliminarDiaAction() {
    if (!dia) return;
    if (!confirm("Eliminar este dia permanentemente?")) return;
    eliminarDia(dia.id);
    router.push("/");
  }

  if (cargando) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center text-gray-400">
        Cargando...
      </div>
    );
  }

  if (!dia) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <p className="text-gray-500 mb-4">Dia no encontrado.</p>
        <Link href="/" className="text-blue-600 hover:underline">
          Volver al calendario
        </Link>
      </div>
    );
  }

  const etapa = ETAPAS.find((e) => e.bloque === dia.etapaCronograma);
  const progreso = calcularProgreso(dia);
  const isExploratoria = dia.etapaCronograma === "exploratoria_previa";

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-6">
        <Link href="/" className="text-sm text-gray-400 hover:text-gray-600 transition-colors">
          {"\u2190"} Calendario
        </Link>
      </div>

      <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <span className="text-2xl">{getSemaforoEmoji(dia.estadoSemaforo)}</span>
            <h1 className="text-xl font-bold text-gray-900">{dia.objetivoEtapa}</h1>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-sm text-gray-500">
            <span className="bg-gray-100 px-2 py-0.5 rounded font-mono text-xs">
              {isExploratoria ? "HISTORICO" : `Dia ${dia.etapaCronograma}`}
            </span>
            <span>{getNombreEtapa(dia.etapaCronograma)}</span>
            <span
              className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                dia.estado === "cerrado"
                  ? "bg-green-100 text-green-700"
                  : dia.estado === "bloqueado"
                  ? "bg-red-100 text-red-700"
                  : dia.estado === "reportado"
                  ? "bg-blue-100 text-blue-700"
                  : dia.estado === "en_curso"
                  ? "bg-yellow-100 text-yellow-700"
                  : "bg-gray-100 text-gray-500"
              }`}
            >
              {getEstadoLabel(dia.estado)}
            </span>
          </div>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={cerrarDia}
            className="px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700 transition-colors"
          >
            Cerrar dia
          </button>
          <button
            type="button"
            onClick={eliminarDiaAction}
            className="px-4 py-2 bg-red-50 text-red-600 rounded-lg text-sm font-medium hover:bg-red-100 transition-colors"
          >
            Eliminar
          </button>
        </div>
      </div>

      {etapa?.seguridad && <div className="mb-6"><SafetyAlert dia={dia} onChange={actualizarDia} /></div>}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-gray-900">Objetivos del dia</h3>
              <span className="text-xs text-gray-400">{progreso}% cumplidos</span>
            </div>
            <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden mb-4">
              <div
                className={`h-full rounded-full transition-all ${
                  progreso === 100 ? "bg-green-500" : progreso > 50 ? "bg-blue-500" : "bg-gray-300"
                }`}
                style={{ width: `${progreso}%` }}
              />
            </div>
            <div className="space-y-2">
              {dia.objetivos.map((obj, i) => (
                <label
                  key={i}
                  className={`flex items-center gap-3 p-2 rounded-lg cursor-pointer transition-colors ${
                    obj.cumplido ? "bg-green-50" : "hover:bg-gray-50"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={obj.cumplido}
                    onChange={() => toggleObjetivo(i)}
                    className="rounded border-gray-300"
                  />
                  <span
                    className={`text-sm ${
                      obj.cumplido ? "text-green-700 line-through" : "text-gray-700"
                    }`}
                  >
                    {obj.texto}
                  </span>
                </label>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Checklist previo</h3>
            <div className="space-y-2">
              {dia.checklistPrevio.map((item, i) => (
                <label
                  key={i}
                  className={`flex items-center gap-3 p-2 rounded-lg cursor-pointer transition-colors ${
                    item.hecho ? "bg-green-50" : "hover:bg-gray-50"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={item.hecho}
                    onChange={() => toggleChecklist(i)}
                    className="rounded border-gray-300"
                  />
                  <span
                    className={`text-sm ${
                      item.hecho ? "text-green-700 line-through" : "text-gray-700"
                    }`}
                  >
                    {item.texto}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {dia.consejos.length > 0 && (
            <div className="bg-amber-50 rounded-xl border border-amber-200 p-4">
              <h3 className="text-sm font-semibold text-amber-800 mb-2">Consejos</h3>
              <ul className="space-y-1.5">
                {dia.consejos.map((c, i) => (
                  <li key={i} className="text-sm text-amber-700 flex items-start gap-2">
                    <span className="text-amber-400 mt-0.5">{"\u2022"}</span>
                    {c}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-gray-900">
                Sesiones de medicion ({dia.sesiones.length})
              </h3>
              <button
                type="button"
                onClick={agregarSesion}
                className="px-3 py-1.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
              >
                + Nueva sesion
              </button>
            </div>
            <div className="space-y-4">
              {dia.sesiones.map((sesion, i) => (
                <SessionForm
                  key={sesion.id}
                  sesion={sesion}
                  onChange={(s) => actualizarSesion(i, s)}
                  onEliminar={() => eliminarSesion(i)}
                />
              ))}
              {dia.sesiones.length === 0 && (
                <div className="text-center py-8 text-gray-400 text-sm">
                  No hay sesiones registradas. Haz clic en "+ Nueva sesion" para comenzar.
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <QualityGates dia={dia} onChange={actualizarDia} />

          {dia.siguientePasoSugerido && (
            <div className="bg-blue-50 rounded-xl border border-blue-200 p-4">
              <h3 className="text-sm font-semibold text-blue-800 mb-2">Siguiente paso</h3>
              <p className="text-sm text-blue-700">{dia.siguientePasoSugerido}</p>
            </div>
          )}

          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Horas</h3>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-gray-500 mb-1 block">Estimadas</label>
                <input
                  type="number"
                  value={dia.horasEstimadas}
                  onChange={(e) =>
                    actualizarDia({ ...dia, horasEstimadas: Number(e.target.value) })
                  }
                  className="input-field"
                />
              </div>
              <div>
                <label className="text-xs text-gray-500 mb-1 block">Reales</label>
                <input
                  type="number"
                  value={dia.horasReales}
                  onChange={(e) =>
                    actualizarDia({ ...dia, horasReales: Number(e.target.value) })
                  }
                  className="input-field"
                />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <h3 className="text-sm font-semibold text-gray-900 mb-2">Notas</h3>
            <textarea
              value={dia.notas}
              onChange={(e) => actualizarDia({ ...dia, notas: e.target.value })}
              className="input-field min-h-[100px]"
              placeholder="Notas generales del dia..."
            />
          </div>

          {dia.bloqueoMotivo && (
            <div className="bg-red-50 rounded-xl border border-red-200 p-4">
              <h3 className="text-sm font-semibold text-red-800 mb-2">Motivo de bloqueo</h3>
              <p className="text-sm text-red-700">{dia.bloqueoMotivo}</p>
            </div>
          )}

          <ExportCard dia={dia} />
        </div>
      </div>
    </div>
  );
}
