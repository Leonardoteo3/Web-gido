"use client";

import { Dia, ChecklistItem, Objetivo, PuertaCalidad } from "./types";
import { ETAPAS } from "./data";

function generarId(): string {
  return Math.random().toString(36).substring(2, 11) + Date.now().toString(36);
}

function crearChecklist(items: string[]): ChecklistItem[] {
  return items.map((texto) => ({ texto, hecho: false }));
}

function crearObjetivos(items: string[]): Objetivo[] {
  return items.map((texto) => ({ texto, cumplido: false }));
}

function crearPuertas(claves: string[]): PuertaCalidad[] {
  return claves.map((clave) => ({
    clave,
    pregunta: "",
    respuesta: "" as "",
    nota: "",
  }));
}

function crearDia(
  etapaCronograma: number | "exploratoria_previa",
  fecha: string,
  horasEstimadas: number,
  objetivoDia: string,
  checklistDia: string[],
  consejosDia: string[],
  puertasDia: string[] = []
): Dia {
  const etapa = ETAPAS.find((e) => e.bloque === etapaCronograma);
  if (!etapa && etapaCronograma !== "exploratoria_previa")
    throw new Error(`Etapa no encontrada: ${etapaCronograma}`);

  return {
    id: generarId(),
    diaNumero: null,
    fecha,
    etapaCronograma,
    nombreEtapa: etapa?.nombre || "Exploracion previa",
    objetivoEtapa: objetivoDia,
    checklistPrevio: crearChecklist(checklistDia),
    objetivos: crearObjetivos(checklistDia.slice(0, 5)),
    consejos: consejosDia,
    sesiones: [],
    puertasCalidad: crearPuertas(puertasDia),
    estadoSemaforo: "amarillo",
    siguientePasoSugerido: etapa?.seguridad
      ? "Etapa de derivatizacion: verificar lista de seguridad antes de iniciar."
      : "Completar checklist y objetivos del dia.",
    notas: "",
    estado: "planificado",
    horasEstimadas,
    horasReales: 0,
    bloqueoMotivo: "",
  };
}

export function inicializarDias(): Dia[] {
  const dias: Dia[] = [];

  // Exploratory stage (historical)
  dias.push(
    crearDia(
      "exploratoria_previa",
      "",
      0,
      "Archivar resultados existentes de PCZ directo",
      [
        "Archivos .xlsx originales localizados",
        "Graficas asociadas localizadas",
        "Condiciones experimentales documentadas (solventes, electrolitos)",
      ],
      [
        "Esta etapa NO afecta el cronograma oficial.",
        "Registrar solventes: etanol-agua, acetonitrilo, DMSO.",
        "Registrar electrolitos: KCl, TBAPF6.",
        "Resultado esperado: no hubo pico faradaico definido para PCZ directo.",
      ]
    )
  );

  // Block 1: Preparation and system control (Days 1-3)
  dias.push(
    crearDia(
      1, "", 4,
      "Inventario de reactivos y evaluacion de riesgos",
      [
        "Inventario de reactivos completado",
        "Evaluacion de riesgos registrada",
        "Reactivos etiquetados",
        "Hoja de bitacora iniciada",
        "Confirmar electrodo Ag/AgCl (concentracion KCl interna)",
      ],
      [
        "Antes de medir nada, completa el inventario y la evaluacion de riesgos.",
        "Registra la concentracion de KCl interno del Ag/AgCl.",
        "Verifica que el carbono vidrio, Ag/AgCl y grafito esten disponibles.",
      ],
      []
    )
  );

  dias.push(
    crearDia(
      1, "", 4,
      "Pulido del electrodo de carbono vidrio y limpieza",
      [
        "Carbono vidrio pulido con alumina",
        "Ag/AgCl verificado con potencial estable",
        "Contraelectrodo de grafito limpio",
        "Celda electroquimica limpia",
        "KCl preparado para verificacion",
      ],
      [
        "Pulir el carbono vidrio con alumina en papel fino.",
        "Verificar que el Ag/AgCl tenga potencial estable en KCl.",
        "Limpiar la celda y el contraelectrodo antes de medir.",
      ],
      []
    )
  );

  dias.push(
    crearDia(
      1, "", 4,
      "Verificacion con ferricianuro/ferrocianuro",
      [
        "Ferricianuro/ferrocianuro preparado en KCl",
        "Blanco de KCl medido",
        "Al menos 3 ciclos de ferri/ferrocianuro registrados",
        "Senal reproducible entre ciclos",
        "Sin Current overload",
      ],
      [
        "Medir primero el blanco de KCl sin analito.",
        "Luego medir ferri/ferrocianuro a concentracion conocida.",
        "Debe aparecer un par redox claro y reproducible.",
        "Si hay sobrecarga, ajustar rango de corriente.",
        "No avanzar si la senal no es reproducible.",
      ],
      ["ferri_ferrocianuro"]
    )
  );

  // Block 2: TCP by CV (Days 4-7)
  dias.push(
    crearDia(
      2, "", 4,
      "Preparar PBS 0.1 M a pH 4 y medir blanco",
      [
        "NaH2PO4 y Na2HPO4 pesados",
        "PBS 0.1 M preparado",
        "pH ajustado a 4.0 con H3PO4",
        "Blanco de PBS medido por CV",
        "Ventana de potencial: -0.1 a 0.8 V vs. Ag/AgCl",
      ],
      [
        "El blanco debe estar limpio en la zona donde esperas el pico de TCP.",
        "Si el blanco tiene senal intensa, preparar PBS y agua nuevos.",
        "Usar la misma ventana de potencial para todas las mediciones.",
      ],
      ["blanco_pbs"]
    )
  );

  dias.push(
    crearDia(
      2, "", 4,
      "Primera medicion de 2,4,6-TCP estandar por CV",
      [
        "Solucion madre de 2,4,6-TCP preparada",
        "Dilucion de trabajo preparada",
        "Blanco de PBS medido antes del TCP",
        "TCP medido por CV",
        "Pico de oxidacion identificado",
      ],
      [
        "Preparar TCP estandar en etanol y diluir en PBS.",
        "Mantener etanol al minimo (menos del 10%).",
        "Comparar blanco vs TCP: debe haber un pico nuevo.",
        "Registrar potencial de pico vs Ag/AgCl.",
      ],
      ["tcp_cv"]
    )
  );

  dias.push(
    crearDia(
      2, "", 4,
      "Optimizar pH del PBS para TCP por CV",
      [
        "PBS preparado a pH 3, 4, 5, 6, 7 y 8",
        "TCP medido a cada pH",
        "Potencial y corriente de pico registrados por pH",
        "pH optimo seleccionado",
      ],
      [
        "Medir TCP a cada pH con la misma concentracion y velocidad.",
        "El pico debe ser mas alto y definido al pH optimo.",
        "El articulo de referencia reporta pH 4 como optimo.",
      ],
      ["tcp_cv"]
    )
  );

  dias.push(
    crearDia(
      2, "", 4,
      "Optimizar velocidad de barrido para TCP por CV",
      [
        "Velocidades probadas: 25, 50, 75, 100, 150 mV/s",
        "Potencial y corriente de pico registrados por velocidad",
        "Velocidad optima seleccionada",
        "Replicas a velocidad optima",
      ],
      [
        "A mayor velocidad, mayor corriente pero peor resolucion.",
        "Buscar velocidad con buen compromiso senal/ruido.",
        "Registrar al menos 3 replicas a la velocidad elegida.",
      ],
      ["tcp_cv"]
    )
  );

  // Block 3: TCP by DPV/DPSV (Days 8-10)
  dias.push(
    crearDia(
      3, "", 5,
      "Configurar DPV/DPSV con parametros iniciales",
      [
        "Tecnica cambiada a DPV o DPSV",
        "Parametros iniciales: amplitud 50 mV, pulso 50 ms, periodo 200 ms",
        "Blanco de PBS medido",
        "TCP medido con parametros iniciales",
        "Pico de TCP identificado en DPV/DPSV",
      ],
      [
        "DPV/DPSV deberia dar mejor resolucion que CV.",
        "El pico debe ser mas estrecho y definido.",
        "Si no hay pico, ajustar amplitud o pulso.",
      ],
      ["tcp_dpv"]
    )
  );

  dias.push(
    crearDia(
      3, "", 5,
      "Optimizar tiempo y potencial de acumulacion",
      [
        "Potencial de acumulacion probado: 0 V",
        "Tiempos probados: 60, 120, 180, 240, 300 s",
        "Corriente de pico vs tiempo de acumulacion registrada",
        "Tiempo optimo seleccionado",
      ],
      [
        "La acumulacion preconcentra el analito en el electrodo.",
        "A mayor tiempo, mayor senal, pero puede saturar.",
        "Buscar el tiempo donde la senal se estabiliza.",
      ],
      ["tcp_dpv"]
    )
  );

  dias.push(
    crearDia(
      3, "", 5,
      "Verificar repetibilidad de TCP por DPV/DPSV",
      [
        "Al menos 5 replicas con los parametros optimizados",
        "Corriente de pico calculada para cada replica",
        "%RSD calculado",
        "Senal estable y repetible confirmada",
      ],
      [
        "El %RSD debe ser menor al 10% para considerarse repetible.",
        "Si es mayor, revisar limpieza del electrodo o preparacion.",
        "Esta senal es la base para la calibracion.",
      ],
      ["tcp_dpv"]
    )
  );

  // Block 4: TCP calibration (Days 11-12)
  dias.push(
    crearDia(
      4, "", 5,
      "Construir curva de calibracion de TCP (niveles bajos)",
      [
        "Minimo 5 concentraciones preparadas (niveles bajos)",
        "Blanco medido",
        "Cada nivel medido con replicas",
        "Concentraciones, corriente de pico y linea base registradas",
      ],
      [
        "Usar exactamente los mismos parametros que en la optimizacion.",
        "Incluir blanco (0 M) como primer punto.",
        "No usar puntos con Current overload.",
        "Registrar concentracion y corriente de pico de cada nivel.",
      ],
      ["calibracion"]
    )
  );

  dias.push(
    crearDia(
      4, "", 5,
      "Completar curva de calibracion y calcular R2",
      [
        "Niveles altos medidos",
        "Curva completa: corriente de pico vs concentracion",
        "R2 calculado",
        "Linealidad verificada",
        "LOD y LOQ estimados",
      ],
      [
        "Si la curva no es lineal, reducir el intervalo.",
        "Revisar si hay saturacion en los puntos altos.",
        "R2 debe ser mayor a 0.99 para buena linealidad.",
        "LOD = 3*SD(blank)/slope; LOQ = 10*SD(blank)/slope.",
      ],
      ["calibracion"]
    )
  );

  // Block 5: PCZ derivatization (Days 13-16)
  dias.push(
    crearDia(
      5, "", 4,
      "Verificar lista de seguridad para derivatizacion",
      [
        "Procedimiento escrito aprobado por tutor",
        "Evaluacion de riesgos completada",
        "Recipiente compatible verificado",
        "Campana extractora operativa",
        "Plan de respuesta ante derrame definido",
        "Contenedores de residuos preparados",
      ],
      [
        "BLOQUEADO hasta que toda la lista este completa.",
        "No iniciar sin autorizacion formal.",
        "Si falta algun punto, continuar con TCP estandar.",
      ],
      ["pcz_derivatizado"]
    )
  );

  dias.push(
    crearDia(
      5, "", 4,
      "Derivatizacion de PCZ estandar a 2,4,6-TCP",
      [
        "PCZ estandar disuelto",
        "Clorhidrato de piridina preparado",
        "Calentamiento a 200 C por 3 h realizado",
        "Extraccion con acetona/acetato de etilo",
        "Producto derivatizado recuperado",
      ],
      [
        "Seguir exactamente el procedimiento aprobado.",
        "Registrar tiempo, temperatura y volumenes usados.",
        "El producto debe contener 2,4,6-TCP.",
      ],
      ["pcz_derivatizado"]
    )
  );

  dias.push(
    crearDia(
      5, "", 4,
      "Medir PCZ derivatizado por DPV/DPSV",
      [
        "Blanco de reactivos medido",
        "TCP estandar medido como referencia",
        "PCZ sin derivatizar medido",
        "PCZ derivatizado medido",
        "Comparacion de potenciales realizada",
      ],
      [
        "El PCZ derivatizado debe coincidir en potencial con el TCP.",
        "El PCZ sin derivatizar no deberia tener pico.",
        "El blanco de reactivos debe estar limpio.",
      ],
      ["pcz_derivatizado"]
    )
  );

  dias.push(
    crearDia(
      5, "", 4,
      "Determinar rendimiento de conversion y ajustar",
      [
        "Rendimiento de conversion calculado",
        "Variabilidad entre replicas evaluada",
        "Condiciones de derivatizacion ajustadas si es necesario",
        "Replica de derivatizacion realizada",
      ],
      [
        "El rendimiento se calcula comparando senal de PCZ derivatizado vs TCP estandar.",
        "Si el rendimiento es bajo, repetir con ajustes.",
        "Registrar todas las condiciones para trazabilidad.",
      ],
      ["pcz_derivatizado"]
    )
  );

  // Block 6: Basic validation (Days 17-20)
  dias.push(
    crearDia(
      6, "", 5,
      "Precision y repetibilidad del metodo completo",
      [
        "Al menos 6 replicas del metodo completo",
        "%RSD calculado para corriente de pico",
        "%RSD calculado para potencial de pico",
        "Repetibilidad intradía documentada",
      ],
      [
        "El %RSD debe ser menor al 10%.",
        "Incluir todas las etapas: derivatizacion + medicion.",
        "Si es mayor, buscar la fuente de variabilidad.",
      ],
      ["agua_fortificada"]
    )
  );

  dias.push(
    crearDia(
      6, "", 5,
      "Recuperacion en agua ultrapura fortificada",
      [
        "Agua ultrapura fortificada con PCZ a 3 niveles",
        "Deratizacion realizada para cada nivel",
        "DPV/DPSV medido para cada nivel",
        "Recuperacion calculada para cada nivel",
      ],
      [
        "Recuperacion esperada: 80-120%.",
        "Si es baja, revisar perdidas en la preparacion.",
        "Registrar concentracion nominal y encontrada.",
      ],
      ["agua_fortificada"]
    )
  );

  dias.push(
    crearDia(
      6, "", 5,
      "Recuperacion en agua agroambiental fortificada",
      [
        "Agua agroambiental recolectada y filtrada",
        "Fortificada con PCZ a 3 niveles",
        "Deratizacion y medicion realizadas",
        "Recuperacion y efecto de matriz evaluados",
      ],
      [
        "Si hay efecto de matriz, usar adicion estandar.",
        "Comparar curva en PBS vs curva en matriz.",
        "Registrar tipo de agua, origen y pretratamiento.",
      ],
      ["agua_fortificada"]
    )
  );

  dias.push(
    crearDia(
      6, "", 5,
      "Calculo de LOD, LOQ y cierre del metodo",
      [
        "LOD y LOQ finales calculados",
        "Intervalo lineal final definido",
        "Parametros del metodo documentados",
        "Conclusiones preliminares redactadas",
      ],
      [
        "LOD = 3*SD(blank)/slope.",
        "LOQ = 10*SD(blank)/slope.",
        "Documentar todos los parametros finales del metodo.",
        "Esta informacion va directo a la tesis.",
      ],
      ["agua_fortificada"]
    )
  );

  return dias.map((dia, index) => ({
    ...dia,
    diaNumero: index === 0 ? null : index,
  }));
}
