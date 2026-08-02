import { Dia, Semaforo, PuertaRespuesta } from "./types";

export function evaluarSemaforo(dia: Dia): { semaforo: Semaforo; siguientePaso: string } {
  const puertas = dia.puertasCalidad;

  for (const puerta of puertas) {
    if (puerta.respuesta === "") continue;

    if (puerta.respuesta === "no") {
      if (["ferri_ferrocianuro", "blanco_pbs", "tcp_cv"].includes(puerta.clave)) {
        return {
          semaforo: "rojo",
          siguientePaso: getSiguientePaso(puerta.clave, "no"),
        };
      }
      return {
        semaforo: "amarillo",
        siguientePaso: getSiguientePaso(puerta.clave, "no"),
      };
    }

    if (puerta.respuesta === "dudoso") {
      return {
        semaforo: "amarillo",
        siguientePaso: getSiguientePaso(puerta.clave, "dudoso"),
      };
    }
  }

  const todasRespondidas = puertas.every((p) => p.respuesta !== "");
  const todasSi = puertas.every((p) => p.respuesta === "si");

  if (todasRespondidas && todasSi) {
    return {
      semaforo: "verde",
      siguientePaso: "Avanzar a la siguiente etapa del cronograma.",
    };
  }

  if (todasRespondidas) {
    return {
      semaforo: "amarillo",
      siguientePaso: "Revisar las puertas pendientes antes de avanzar.",
    };
  }

  return {
    semaforo: dia.estadoSemaforo || "amarillo",
    siguientePaso: dia.siguientePasoSugerido || "Completar las puertas de calidad pendientes.",
  };
}

function getSiguientePaso(clave: string, respuesta: PuertaRespuesta): string {
  const pasos: Record<string, Record<string, string>> = {
    ferri_ferrocianuro: {
      no: "Revisar electrodo, conexiones, referencia y limpieza. No avanzar.",
      dudoso: "Revisar junto con la guia de interpretacion antes de decidir.",
    },
    blanco_pbs: {
      no: "Cambiar agua, preparar PBS nuevo, limpiar celda y electrodo. No avanzar.",
      dudoso: "Revisar el blanco con la guia de interpretacion.",
    },
    tcp_cv: {
      no: "No derivatizar PCZ todavia. Ajustar pH, concentracion, ventana de potencial y tecnica.",
      dudoso: "Revisar la senal de TCP con la guia de interpretacion.",
    },
    tcp_dpv: {
      no: "Mantener CV como diagnostico y ajustar parametros de pulso.",
      dudoso: "Revisar parametros de pulso con la guia de interpretacion.",
    },
    calibracion: {
      no: "Reducir el intervalo de concentracion o revisar saturacion/adsorcion.",
      dudoso: "Revisar la curva con la guia de interpretacion.",
    },
    pcz_derivatizado: {
      no: "Revisar la conversion y posibles perdidas en la preparacion de la derivatizacion.",
      dudoso: "Revisar la senal de PCZ derivatizado con la guia de interpretacion.",
    },
    agua_fortificada: {
      no: "Aplicar adicion estandar o revisar filtracion/pretratamiento de la muestra.",
      dudoso: "Revisar la recuperacion con la guia de interpretacion.",
    },
  };

  return pasos[clave]?.[respuesta] || "Revisar la etapa actual.";
}
