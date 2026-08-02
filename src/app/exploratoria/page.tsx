"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Dia } from "@/lib/types";
import { cargarDias, guardarDia, crearSesionVacia } from "@/lib/storage";
import SessionForm from "@/components/SessionForm";
import { Sesion } from "@/lib/types";

export default function Exploratoria() {
  const [dias, setDias] = useState<Dia[]>([]);
  const [diaExp, setDiaExp] = useState<Dia | null>(null);

  useEffect(() => {
    const data = cargarDias();
    setDias(data);
    const exp = data.find((d) => d.etapaCronograma === "exploratoria_previa");
    if (exp) setDiaExp(exp);
  }, []);

  function actualizarDia(nuevo: Dia) {
    setDiaExp(nuevo);
    guardarDia(nuevo);
  }

  function agregarSesion() {
    if (!diaExp) return;
    const nueva = crearSesionVacia();
    nueva.analito = "PCZ";
    actualizarDia({ ...diaExp, sesiones: [...diaExp.sesiones, nueva] });
  }

  function actualizarSesion(idx: number, sesion: Sesion) {
    if (!diaExp) return;
    const nuevas = [...diaExp.sesiones];
    nuevas[idx] = sesion;
    actualizarDia({ ...diaExp, sesiones: nuevas });
  }

  function eliminarSesion(idx: number) {
    if (!diaExp) return;
    const nuevas = [...diaExp.sesiones];
    nuevas.splice(idx, 1);
    actualizarDia({ ...diaExp, sesiones: nuevas });
  }

  if (!diaExp) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <p className="text-gray-500 mb-4">No se encontro la etapa exploratoria.</p>
        <Link href="/" className="text-blue-600 hover:underline">
          Volver al calendario
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-6">
        <Link href="/" className="text-sm text-gray-400 hover:text-gray-600 transition-colors">
          {"\u2190"} Calendario
        </Link>
      </div>

      <div className="mb-8">
        <h1 className="text-xl font-bold text-gray-900 mb-2">
          Etapa exploratoria previa
        </h1>
        <p className="text-sm text-gray-500">
          Resultados existentes de PCZ directo. Esta etapa NO afecta el cronograma oficial.
        </p>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-4 mb-6">
        <h2 className="text-sm font-semibold text-gray-700 mb-3">Contexto experimental</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-gray-600">
          <div>
            <p className="text-gray-400 text-xs mb-1">Solventes evaluados</p>
            <p>Etanol-agua, Acetonitrilo, DMSO</p>
          </div>
          <div>
            <p className="text-gray-400 text-xs mb-1">Electrolitos soporte</p>
            <p>KCl, TBAPF6</p>
          </div>
          <div>
            <p className="text-gray-400 text-xs mb-1">Electrodo de trabajo</p>
            <p>Carbono vitreo</p>
          </div>
          <div>
            <p className="text-gray-400 text-xs mb-1">Referencia</p>
            <p>Ag/AgCl</p>
          </div>
          <div>
            <p className="text-gray-400 text-xs mb-1">Contraelectrodo</p>
            <p>Grafito</p>
          </div>
          <div>
            <p className="text-gray-400 text-xs mb-1">Resultado</p>
            <p className="text-red-600 font-medium">
              No se observo un pico faradaico definido y reproducible para cuantificacion directa de
              PCZ.
            </p>
          </div>
        </div>
      </div>

      <div className="bg-amber-50 rounded-xl border border-amber-200 p-4 mb-6">
        <p className="text-sm text-amber-800">
          <strong>Conclusion:</strong> La ausencia de pico de oxidacion directa del Prochloraz en
          las condiciones evaluadas justifica la derivatizacion a 2,4,6-triclorofenol (2,4,6-TCP)
          para su determinacion indirecta.
        </p>
      </div>

      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-semibold text-gray-900">
          Sesiones exploratorias ({diaExp.sesiones.length})
        </h2>
        <button
          type="button"
          onClick={agregarSesion}
          className="px-3 py-1.5 bg-gray-600 text-white rounded-lg text-sm font-medium hover:bg-gray-700 transition-colors"
        >
          + Agregar sesion
        </button>
      </div>

      <div className="space-y-4">
        {diaExp.sesiones.map((sesion, i) => (
          <SessionForm
            key={sesion.id}
            sesion={sesion}
            onChange={(s) => actualizarSesion(i, s)}
            onEliminar={() => eliminarSesion(i)}
          />
        ))}
        {diaExp.sesiones.length === 0 && (
          <div className="text-center py-8 text-gray-400 text-sm">
            No hay sesiones exploratorias registradas. Agrega las mediciones de PCZ directo que ya
            realizaste.
          </div>
        )}
      </div>
    </div>
  );
}
