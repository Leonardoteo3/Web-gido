"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Dia } from "@/lib/types";
import { cargarDias, guardarDias } from "@/lib/storage";
import { inicializarDias } from "@/lib/init-data";
import {
  getNombreEtapa,
  getBloqueColor,
  getSemaforoEmoji,
  getEstadoLabel,
  formatFecha,
  calcularProgreso,
} from "@/lib/utils";

export default function BentoCalendar() {
  const [dias, setDias] = useState<Dia[]>([]);
  const [vista, setVista] = useState<"bento" | "lista">("bento");

  useEffect(() => {
    let data = cargarDias();
    if (data.length === 0) {
      data = inicializarDias();
      guardarDias(data);
    }
    setDias(data);
  }, []);

  const exploratorios = dias.filter((d) => d.etapaCronograma === "exploratoria_previa");
  const oficiales = dias.filter((d) => d.etapaCronograma !== "exploratoria_previa");

  const stats = {
    total: dias.length,
    verdes: dias.filter((d) => d.estadoSemaforo === "verde").length,
    amarillos: dias.filter((d) => d.estadoSemaforo === "amarillo").length,
    rojos: dias.filter((d) => d.estadoSemaforo === "rojo").length,
    cerrados: dias.filter((d) => d.estado === "cerrado").length,
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div className="flex gap-4 text-sm">
          <span className="text-gray-500">
            Total: <strong className="text-gray-900">{stats.total}</strong>
          </span>
          <span>
            {"\u{1F7E2}"} <strong>{stats.verdes}</strong>
          </span>
          <span>
            {"\u{1F7E1}"} <strong>{stats.amarillos}</strong>
          </span>
          <span>
            {"\u{1F534}"} <strong>{stats.rojos}</strong>
          </span>
          <span className="text-gray-500">
            Cerrados: <strong className="text-gray-900">{stats.cerrados}</strong>
          </span>
        </div>
        <div className="flex gap-1 bg-gray-100 rounded-lg p-0.5">
          <button
            onClick={() => setVista("bento")}
            className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
              vista === "bento" ? "bg-white shadow-sm text-gray-900" : "text-gray-500 hover:text-gray-700"
            }`}
          >
            Bento
          </button>
          <button
            onClick={() => setVista("lista")}
            className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
              vista === "lista" ? "bg-white shadow-sm text-gray-900" : "text-gray-500 hover:text-gray-700"
            }`}
          >
            Lista
          </button>
        </div>
      </div>

      {exploratorios.length > 0 && (
        <div className="mb-8">
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
            Exploracion previa
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {exploratorios.map((dia) => (
              <DayCard key={dia.id} dia={dia} />
            ))}
          </div>
        </div>
      )}

      <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
        Cronograma oficial
      </h2>

      {vista === "bento" ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
          {oficiales.map((dia) => (
            <DayCard key={dia.id} dia={dia} />
          ))}
        </div>
      ) : (
        <div className="space-y-2">
          {oficiales.map((dia) => (
            <DayListRow key={dia.id} dia={dia} />
          ))}
        </div>
      )}
    </div>
  );
}

function DayCard({ dia }: { dia: Dia }) {
  const progreso = calcularProgreso(dia);
  const isExploratoria = dia.etapaCronograma === "exploratoria_previa";
  const bloqueNum = typeof dia.etapaCronograma === "number" ? dia.etapaCronograma : 0;
  const isLarge = bloqueNum === 2 || bloqueNum === 3 || bloqueNum === 5;

  return (
    <Link
      href={`/dia/${dia.id}`}
      className={`block rounded-xl border p-4 transition-all hover:shadow-md hover:scale-[1.01] ${getBloqueColor(
        dia.etapaCronograma
      )} ${isLarge ? "sm:col-span-2" : ""} ${dia.estado === "bloqueado" ? "opacity-70" : ""}`}
    >
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className="text-lg">{getSemaforoEmoji(dia.estadoSemaforo)}</span>
          {isExploratoria ? (
            <span className="text-xs bg-gray-200 text-gray-600 px-1.5 py-0.5 rounded font-medium">
              HIST
            </span>
          ) : (
              <span className="text-xs bg-white/60 text-gray-600 px-1.5 py-0.5 rounded font-mono">
              D{dia.diaNumero ?? "?"}
            </span>
          )}
        </div>
        <span
          className={`text-xs px-2 py-0.5 rounded-full font-medium ${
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

      <h3 className="font-semibold text-gray-900 text-sm mb-1 leading-tight">
        {dia.objetivoEtapa}
      </h3>
      <p className="text-xs text-gray-500 mb-3">{getNombreEtapa(dia.etapaCronograma)}</p>

      {dia.fecha && (
        <p className="text-xs text-gray-400 mb-2">{formatFecha(dia.fecha)}</p>
      )}

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-16 h-1.5 bg-gray-200 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${
                progreso === 100
                  ? "bg-green-500"
                  : progreso > 50
                  ? "bg-blue-500"
                  : "bg-gray-400"
              }`}
              style={{ width: `${progreso}%` }}
            />
          </div>
          <span className="text-xs text-gray-400">{progreso}%</span>
        </div>
        <div className="flex items-center gap-2 text-xs text-gray-400">
          <span>{dia.sesiones.length} ses.</span>
          <span>{dia.horasEstimadas}h est.</span>
        </div>
      </div>

      {dia.sesiones.some((s) => s.archivos.length > 0) && (
        <div className="mt-2 flex gap-1">
          <span className="text-xs bg-white/60 px-1.5 py-0.5 rounded text-gray-500">
            {dia.sesiones.reduce((acc, s) => acc + s.archivos.length, 0)} adj.
          </span>
        </div>
      )}
    </Link>
  );
}

function DayListRow({ dia }: { dia: Dia }) {
  const progreso = calcularProgreso(dia);

  return (
    <Link
      href={`/dia/${dia.id}`}
      className={`flex items-center gap-4 rounded-lg border px-4 py-3 transition-all hover:shadow-sm ${getBloqueColor(
        dia.etapaCronograma
      )}`}
    >
      <span className="text-lg">{getSemaforoEmoji(dia.estadoSemaforo)}</span>
      <span className="text-xs bg-white/60 text-gray-600 px-1.5 py-0.5 rounded font-mono w-8 text-center">
        {dia.diaNumero !== null ? `D${dia.diaNumero}` : "HIST"}
      </span>
      <div className="flex-1 min-w-0">
        <p className="font-medium text-sm text-gray-900 truncate">{dia.objetivoEtapa}</p>
        <p className="text-xs text-gray-500">{getNombreEtapa(dia.etapaCronograma)}</p>
      </div>
      {dia.fecha && (
        <span className="text-xs text-gray-400 hidden sm:block">{formatFecha(dia.fecha)}</span>
      )}
      <div className="w-20 h-1.5 bg-gray-200 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full ${
            progreso === 100 ? "bg-green-500" : progreso > 50 ? "bg-blue-500" : "bg-gray-400"
          }`}
          style={{ width: `${progreso}%` }}
        />
      </div>
      <span
        className={`text-xs px-2 py-0.5 rounded-full font-medium ${
          dia.estado === "cerrado"
            ? "bg-green-100 text-green-700"
            : dia.estado === "bloqueado"
            ? "bg-red-100 text-red-700"
            : "bg-gray-100 text-gray-500"
        }`}
      >
        {getEstadoLabel(dia.estado)}
      </span>
    </Link>
  );
}
