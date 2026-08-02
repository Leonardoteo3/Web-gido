export type DiaEstado = "planificado" | "en_curso" | "reportado" | "cerrado" | "bloqueado";
export type Semaforo = "verde" | "amarillo" | "rojo";
export type Tecnica = "CV" | "DPV" | "DPSV";
export type Analito = "blanco" | "ferricianuro-ferrocianuro" | "2,4,6-TCP" | "PCZ" | "PCZ_derivatizado";
export type PuertaRespuesta = "si" | "no" | "dudoso";

export interface ChecklistItem {
  texto: string;
  hecho: boolean;
}

export interface Objetivo {
  texto: string;
  cumplido: boolean;
}

export interface ArchivoAdjunto {
  nombre: string;
  tipo: string;
  datos: string; // base64 o URL
  tamano: number;
}

export interface Residuos {
  agua_ml: string;
  solvente_tipo: string;
  solvente_ml: string;
  reactivos_peligrosos: string;
  residuo_clasificacion: string;
  residuo_ml: string;
  ensayos_descartados: string;
}

export interface Sesion {
  id: string;
  fecha: string;
  objetivoEnsayo: string;
  tecnica: Tecnica;
  analito: Analito;
  concentracionFinal: string;
  solventeEtanolPct: string;
  electrolitoTampon: string;
  phMedido: string;
  electrodoTrabajo: string;
  referencia: string;
  contraelectrodo: string;
  potencialInicial: string;
  potencialFinal: string;
  velocidadBarrido: string;
  tiempoPotencialAcumulacion: string;
  rangoCorriente: string;
  numeroReplicas: string;
  currentOverload: boolean;
  potencialPico: string;
  corrientePico: string;
  observacionVisual: string;
  problemaODuda: string;
  residuos: Residuos;
  archivos: ArchivoAdjunto[];
}

export interface PuertaCalidad {
  clave: string;
  pregunta: string;
  respuesta: PuertaRespuesta | "";
  nota: string;
}

export interface Dia {
  id: string;
  diaNumero: number | null;
  fecha: string;
  etapaCronograma: number | "exploratoria_previa";
  nombreEtapa: string;
  objetivoEtapa: string;
  checklistPrevio: ChecklistItem[];
  objetivos: Objetivo[];
  consejos: string[];
  sesiones: Sesion[];
  puertasCalidad: PuertaCalidad[];
  estadoSemaforo: Semaforo;
  siguientePasoSugerido: string;
  notas: string;
  estado: DiaEstado;
  horasEstimadas: number;
  horasReales: number;
  bloqueoMotivo: string;
}

export interface EtapaCronograma {
  bloque: number | "exploratoria_previa";
  nombre: string;
  jornadasEstimadas: string;
  objetivo: string;
  checklistDefault: string[];
  consejos: string[];
  puertas: string[];
  seguridad: boolean;
}
