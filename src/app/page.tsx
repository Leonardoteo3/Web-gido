"use client";

import BentoCalendar from "@/components/BentoCalendar";
import Link from "next/link";
import { useEffect, useState } from "react";
import { cargarDias, guardarDias } from "@/lib/storage";
import { inicializarDias } from "@/lib/init-data";

export default function Home() {
  const [diasCount, setDiasCount] = useState(0);

  useEffect(() => {
    let data = cargarDias();
    if (data.length === 0) {
      data = inicializarDias();
      guardarDias(data);
    }
    setDiasCount(data.length);
  }, []);

  function resetearDatos() {
    if (
      confirm(
        "Esto borrara todos los datos guardados y recreara el cronograma inicial. Continuar?"
      )
    ) {
      const data = inicializarDias();
      guardarDias(data);
      setDiasCount(data.length);
      window.location.reload();
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 mb-1">
              Cuaderno de Laboratorio
            </h1>
            <p className="text-sm text-gray-500">
              Metodo voltamperometrico indirecto para Prochloraz (PCZ) via 2,4,6-TCP.
              Electrodo de carbono vidrio / Ag-AgCl / grafito.
            </p>
          </div>
          <div className="flex gap-2">
            <Link
              href="/exploratoria"
              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-200 transition-colors"
            >
              Ver exploratoria
            </Link>
            <Link
              href="/exportar"
              className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
            >
              Exportar datos
            </Link>
          </div>
        </div>

        <div className="mt-4 bg-white rounded-xl border border-gray-200 p-4">
          <h2 className="text-sm font-semibold text-gray-700 mb-2">Sistema confirmado</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm text-gray-600">
            <div>
              <span className="text-gray-400">Trabajo:</span> Carbono vitreo
            </div>
            <div>
              <span className="text-gray-400">Referencia:</span> Ag/AgCl
            </div>
            <div>
              <span className="text-gray-400">Contraelectrodo:</span> Grafito
            </div>
          </div>
          <p className="text-xs text-gray-400 mt-2">
            Exploracion previa: PCZ directo en etanol-agua, acetonitrilo y DMSO con KCl y TBAPF6.
            Sin pico faradaico definido. Se justifica derivatizacion a 2,4,6-TCP.
          </p>
        </div>
      </div>

      <BentoCalendar />

      <div className="mt-8 pt-6 border-t border-gray-200">
        <button
          type="button"
          onClick={resetearDatos}
          className="text-xs text-gray-400 hover:text-red-500 transition-colors"
        >
          Resetear todos los datos
        </button>
        <p className="text-xs text-gray-300 mt-1">{diasCount} dias cargados</p>
      </div>
    </div>
  );
}
