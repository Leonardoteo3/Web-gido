"use client";

import { useState } from "react";
import { Sesion, Tecnica, Analito } from "@/lib/types";

interface Props {
  sesion: Sesion;
  onChange: (s: Sesion) => void;
  onEliminar: () => void;
}

export default function SessionForm({ sesion, onChange, onEliminar }: Props) {
  const [expandido, setExpandido] = useState(true);

  function update<K extends keyof Sesion>(key: K, value: Sesion[K]) {
    onChange({ ...sesion, [key]: value });
  }

  function updateResiduos<K extends keyof Sesion["residuos"]>(
    key: K,
    value: Sesion["residuos"][K]
  ) {
    onChange({
      ...sesion,
      residuos: { ...sesion.residuos, [key]: value },
    });
  }

  function handleArchivo(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files) return;
    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        const adjunto = {
          nombre: file.name,
          tipo: file.type,
          datos: reader.result as string,
          tamano: file.size,
        };
        onChange({
          ...sesion,
          archivos: [...sesion.archivos, adjunto],
        });
      };
      reader.readAsDataURL(file);
    });
  }

  function eliminarArchivo(idx: number) {
    const nuevos = [...sesion.archivos];
    nuevos.splice(idx, 1);
    onChange({ ...sesion, archivos: nuevos });
  }

  return (
    <div className="border border-gray-200 rounded-xl bg-white overflow-hidden">
      <button
        type="button"
        onClick={() => setExpandido(!expandido)}
        className="w-full flex items-center justify-between px-4 py-3 bg-gray-50 hover:bg-gray-100 transition-colors"
      >
        <div className="flex items-center gap-3">
          <span className="text-xs font-mono bg-blue-100 text-blue-700 px-2 py-0.5 rounded">
            {sesion.tecnica}
          </span>
          <span className="text-sm font-medium text-gray-900">
            {sesion.analito}
          </span>
          {sesion.concentracionFinal && (
            <span className="text-xs text-gray-500">{sesion.concentracionFinal}</span>
          )}
          {sesion.currentOverload && (
            <span className="text-xs bg-red-100 text-red-700 px-1.5 py-0.5 rounded font-medium">
              OVERLOAD
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {sesion.archivos.length > 0 && (
            <span className="text-xs text-gray-400">{sesion.archivos.length} adj.</span>
          )}
          <span className="text-gray-400 text-sm">{expandido ? "\u25B2" : "\u25BC"}</span>
        </div>
      </button>

      {expandido && (
        <div className="p-4 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <Field label="Fecha" required>
              <input
                type="date"
                value={sesion.fecha}
                onChange={(e) => update("fecha", e.target.value)}
                className="input-field"
              />
            </Field>

            <Field label="Tecnica" required>
              <select
                value={sesion.tecnica}
                onChange={(e) => update("tecnica", e.target.value as Tecnica)}
                className="input-field"
              >
                <option value="CV">CV</option>
                <option value="DPV">DPV</option>
                <option value="DPSV">DPSV</option>
              </select>
            </Field>

            <Field label="Analito" required>
              <select
                value={sesion.analito}
                onChange={(e) => update("analito", e.target.value as Analito)}
                className="input-field"
              >
                <option value="blanco">Blanco</option>
                <option value="ferricianuro-ferrocianuro">Ferricianuro/Ferrocianuro</option>
                <option value="2,4,6-TCP">2,4,6-TCP</option>
                <option value="PCZ">PCZ</option>
                <option value="PCZ_derivatizado">PCZ derivatizado</option>
              </select>
            </Field>

            <Field label="Objetivo del ensayo">
              <input
                type="text"
                value={sesion.objetivoEnsayo}
                onChange={(e) => update("objetivoEnsayo", e.target.value)}
                className="input-field"
                placeholder="Ej: Verificar electrodo con ferri/ferrocianuro"
              />
            </Field>

            <Field label="Concentracion final">
              <input
                type="text"
                value={sesion.concentracionFinal}
                onChange={(e) => update("concentracionFinal", e.target.value)}
                className="input-field"
                placeholder="Ej: 1.0e-5 mol/L"
              />
            </Field>

            <Field label="Solvente y % etanol">
              <input
                type="text"
                value={sesion.solventeEtanolPct}
                onChange={(e) => update("solventeEtanolPct", e.target.value)}
                className="input-field"
                placeholder="Ej: PBS 0.1 M, 5% etanol"
              />
            </Field>

            <Field label="Electrolito/tampon">
              <input
                type="text"
                value={sesion.electrolitoTampon}
                onChange={(e) => update("electrolitoTampon", e.target.value)}
                className="input-field"
                placeholder="Ej: PBS 0.1 M"
              />
            </Field>

            <Field label="pH medido">
              <input
                type="text"
                value={sesion.phMedido}
                onChange={(e) => update("phMedido", e.target.value)}
                className="input-field"
                placeholder="Ej: 4.0"
              />
            </Field>

            <Field label="Electrodo trabajo + limpieza">
              <input
                type="text"
                value={sesion.electrodoTrabajo}
                onChange={(e) => update("electrodoTrabajo", e.target.value)}
                className="input-field"
                placeholder="Ej: Carbono vidrio, pulido con alumina"
              />
            </Field>

            <Field label="Referencia">
              <input
                type="text"
                value={sesion.referencia}
                onChange={(e) => update("referencia", e.target.value)}
                className="input-field"
                placeholder="Ag/AgCl, KCl 3M"
              />
            </Field>

            <Field label="Contraelectrodo">
              <input
                type="text"
                value={sesion.contraelectrodo}
                onChange={(e) => update("contraelectrodo", e.target.value)}
                className="input-field"
              />
            </Field>

            <Field label="Potencial inicial (V)">
              <input
                type="text"
                value={sesion.potencialInicial}
                onChange={(e) => update("potencialInicial", e.target.value)}
                className="input-field"
                placeholder="-0.1"
              />
            </Field>

            <Field label="Potencial final (V)">
              <input
                type="text"
                value={sesion.potencialFinal}
                onChange={(e) => update("potencialFinal", e.target.value)}
                className="input-field"
                placeholder="0.8"
              />
            </Field>

            <Field label="Velocidad barrido / params pulso">
              <input
                type="text"
                value={sesion.velocidadBarrido}
                onChange={(e) => update("velocidadBarrido", e.target.value)}
                className="input-field"
                placeholder="Ej: 50 mV/s o Amp 50mV, 50ms, 200ms"
              />
            </Field>

            <Field label="Tiempo/potencial acumulacion">
              <input
                type="text"
                value={sesion.tiempoPotencialAcumulacion}
                onChange={(e) => update("tiempoPotencialAcumulacion", e.target.value)}
                className="input-field"
                placeholder="Ej: 300 s a 0 V"
              />
            </Field>

            <Field label="Rango de corriente">
              <input
                type="text"
                value={sesion.rangoCorriente}
                onChange={(e) => update("rangoCorriente", e.target.value)}
                className="input-field"
                placeholder="Ej: 10 uA"
              />
            </Field>

            <Field label="Numero de replicas">
              <input
                type="text"
                value={sesion.numeroReplicas}
                onChange={(e) => update("numeroReplicas", e.target.value)}
                className="input-field"
              />
            </Field>

            <Field label="Potencial de pico (V)">
              <input
                type="text"
                value={sesion.potencialPico}
                onChange={(e) => update("potencialPico", e.target.value)}
                className="input-field"
                placeholder="Si aplica"
              />
            </Field>

            <Field label="Corriente de pico (A)">
              <input
                type="text"
                value={sesion.corrientePico}
                onChange={(e) => update("corrientePico", e.target.value)}
                className="input-field"
                placeholder="Si aplica"
              />
            </Field>
          </div>

          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={sesion.currentOverload}
                onChange={(e) => update("currentOverload", e.target.checked)}
                className="rounded border-gray-300"
              />
              <span className="text-red-600 font-medium">Current overload</span>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Observacion visual">
              <textarea
                value={sesion.observacionVisual}
                onChange={(e) => update("observacionVisual", e.target.value)}
                className="input-field min-h-[60px]"
                placeholder="Color, turbidez, comportamiento del electrodo..."
              />
            </Field>

            <Field label="Problema o duda">
              <textarea
                value={sesion.problemaODuda}
                onChange={(e) => update("problemaODuda", e.target.value)}
                className="input-field min-h-[60px]"
                placeholder="Incidencias a resolver..."
              />
            </Field>
          </div>

          <div className="border-t border-gray-100 pt-4">
            <h4 className="text-sm font-semibold text-gray-700 mb-3">Residuos generados</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <Field label="Agua (mL)">
                <input
                  type="text"
                  value={sesion.residuos.agua_ml}
                  onChange={(e) => updateResiduos("agua_ml", e.target.value)}
                  className="input-field"
                />
              </Field>
              <Field label="Tipo de solvente">
                <input
                  type="text"
                  value={sesion.residuos.solvente_tipo}
                  onChange={(e) => updateResiduos("solvente_tipo", e.target.value)}
                  className="input-field"
                />
              </Field>
              <Field label="Solvente (mL)">
                <input
                  type="text"
                  value={sesion.residuos.solvente_ml}
                  onChange={(e) => updateResiduos("solvente_ml", e.target.value)}
                  className="input-field"
                />
              </Field>
              <Field label="Reactivos peligrosos">
                <input
                  type="text"
                  value={sesion.residuos.reactivos_peligrosos}
                  onChange={(e) => updateResiduos("reactivos_peligrosos", e.target.value)}
                  className="input-field"
                />
              </Field>
              <Field label="Clasificacion residuo">
                <input
                  type="text"
                  value={sesion.residuos.residuo_clasificacion}
                  onChange={(e) => updateResiduos("residuo_clasificacion", e.target.value)}
                  className="input-field"
                />
              </Field>
              <Field label="Residuo (mL)">
                <input
                  type="text"
                  value={sesion.residuos.residuo_ml}
                  onChange={(e) => updateResiduos("residuo_ml", e.target.value)}
                  className="input-field"
                />
              </Field>
              <Field label="Ensayos descartados">
                <input
                  type="text"
                  value={sesion.residuos.ensayos_descartados}
                  onChange={(e) => updateResiduos("ensayos_descartados", e.target.value)}
                  className="input-field"
                />
              </Field>
            </div>
          </div>

          <div className="border-t border-gray-100 pt-4">
            <h4 className="text-sm font-semibold text-gray-700 mb-3">Archivos adjuntos</h4>
            <div className="flex flex-wrap gap-2 mb-3">
              {sesion.archivos.map((a, i) => (
                <div
                  key={i}
                  className="flex items-center gap-2 bg-gray-50 rounded-lg px-3 py-1.5 text-sm"
                >
                  <span className="text-gray-700 truncate max-w-[200px]">{a.nombre}</span>
                  <button
                    type="button"
                    onClick={() => eliminarArchivo(i)}
                    className="text-red-400 hover:text-red-600 text-xs"
                  >
                    \u2715
                  </button>
                </div>
              ))}
            </div>
            <label className="inline-flex items-center gap-2 px-3 py-2 bg-gray-50 hover:bg-gray-100 rounded-lg cursor-pointer text-sm text-gray-600 transition-colors">
              <span>+ Agregar archivo (.xlsx, imagen, PDF)</span>
              <input
                type="file"
                multiple
                accept=".xlsx,.xls,.csv,.png,.jpg,.jpeg,.pdf"
                onChange={handleArchivo}
                className="hidden"
              />
            </label>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="button"
              onClick={onEliminar}
              className="text-sm text-red-500 hover:text-red-700 hover:underline"
            >
              Eliminar sesion
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function Field({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="block text-xs font-medium text-gray-600 mb-1">
        {label}
        {required && <span className="text-red-400 ml-0.5">*</span>}
      </label>
      {children}
    </div>
  );
}
