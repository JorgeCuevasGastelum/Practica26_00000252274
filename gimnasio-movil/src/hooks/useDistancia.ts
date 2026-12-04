// src/hooks/useDistancia.ts
// Hook que pide permiso de ubicación, lee el GPS y calcula a cuántos km
// estás del gimnasio. Es un hook como los de la Unidad III (estado +
// useEffect + limpieza): lo nativo no cambia la forma de React, sólo
// cambia de dónde salen los datos.
import { useEffect, useState } from 'react';
// expo-location: el módulo de Expo que habla con el GPS de Android/iOS
import * as Location from 'expo-location';

// Dónde está el gimnasio (ITSON Náinari, aproximado).
// latitude = norte/sur, longitude = este/oeste, en grados.
const GIMNASIO = { latitude: 27.4918, longitude: -109.9705 };

// Los cuatro casos posibles del GPS. Es una "unión discriminada":
// el campo tipo dice en qué caso estamos, y TypeScript no te deja
// usar km o mensaje sin revisar antes el tipo.
type Estado =
  | { tipo: 'buscando' } // todavía no hay respuesta
  | { tipo: 'sin-permiso' } // el usuario dijo que no
  | { tipo: 'error'; mensaje: string } // el GPS falló
  | { tipo: 'listo'; km: number }; // ya tenemos la distancia

export function useDistancia() {
  // Al arrancar, siempre estamos "buscando"
  const [estado, setEstado] = useState<Estado>({ tipo: 'buscando' });

  // [] al final = el efecto corre UNA sola vez, al montar la pantalla
  useEffect(() => {
    // Si la pantalla se desmonta antes de que el GPS responda,
    // vigente pasa a false y ya no tocamos el estado.
    let vigente = true;

    // useEffect no puede ser async; por eso la función async va adentro
    async function medir() {
      // PASO 1 · Pedir permiso. Android enseña SU ventana:
      // "¿Permitir que Gimnasio Titanes acceda a la ubicación?"
      // "Foreground" = sólo mientras la app está abierta.
      const { status } = await Location.requestForegroundPermissionsAsync();

      // 'granted' = aceptó. Cualquier otra cosa = no hay GPS.
      if (status !== 'granted') {
        // La app NO truena: sólo avisa y el catálogo sigue funcionando
        if (vigente) setEstado({ tipo: 'sin-permiso' });
        return; // sin permiso no se puede leer el GPS: salimos
      }

      // PASO 2 · Leer la posición. Tarda (el GPS busca satélites),
      // por eso es await y por eso existe el estado "buscando".
      // Balanced = precisión de cuadra: gasta menos batería y responde
      // más rápido. Para "a cuántos km estás" sobra.
      const posicion = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      // posicion.coords trae { latitude, longitude, ... } del teléfono
      const km = distanciaKm(posicion.coords, GIMNASIO);
      if (vigente) setEstado({ tipo: 'listo', km });
    }

    // Si algo falla (GPS apagado, sin señal), cae aquí
    medir().catch(() => {
      if (vigente) setEstado({ tipo: 'error', mensaje: 'GPS no disponible' });
    });

    // Limpieza: corre cuando la pantalla se desmonta
    return () => {
      vigente = false;
    };
  }, []);

  // Quien use el hook recibe el estado y decide qué pintar
  return estado;
}

// Un punto en el mapa: latitud y longitud en grados
type Punto = { latitude: number; longitude: number };

// Fórmula de haversine: distancia EN LÍNEA RECTA entre dos puntos
// de la Tierra (no es la distancia en coche). Regresa kilómetros.
function distanciaKm(a: Punto, b: Punto): number {
  // Las funciones de Math trabajan en radianes, no en grados
  const rad = (g: number) => (g * Math.PI) / 180;
  const dLat = rad(b.latitude - a.latitude); // diferencia norte/sur
  const dLon = rad(b.longitude - a.longitude); // diferencia este/oeste
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(a.latitude)) * Math.cos(rad(b.latitude)) * Math.sin(dLon / 2) ** 2;
  // 6371 = radio de la Tierra en km
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}
