// servicios/almacen.ts — guardar la credencial EN EL TELÉFONO.
// Preferences guarda texto con una llave. En el navegador usa localStorage
// (aparece como «CapacitorStorage.credencial»); en Android, SharedPreferences.
import { Injectable, signal } from '@angular/core';
import { Preferences } from '@capacitor/preferences';

export type Membresia = 'basica' | 'plus' | 'premium';

export interface Credencial {
  nombre: string;
  membresia: Membresia;
  foto: string | null; // la foto en base64 (data:image/jpeg;base64,…) o null
}

const LLAVE = 'credencial';

@Injectable({ providedIn: 'root' })
export class Almacen {
  // La credencial guardada, como signal: la pantalla se entera sola cuando cambia.
  readonly credencial = signal<Credencial | null>(null);

  // cargar() — viene de ejemplo en el README: lee la llave y la convierte en objeto.
  async cargar(): Promise<void> {
    const { value } = await Preferences.get({ key: LLAVE });
    this.credencial.set(value ? (JSON.parse(value) as Credencial) : null);
  }

  // guardar() — Preferences sólo guarda TEXTO: el objeto se convierte con
  // JSON.stringify. Después se actualiza la signal para que la pantalla cambie.
  async guardar(c: Credencial): Promise<void> {
    await Preferences.set({ key: LLAVE, value: JSON.stringify(c) });
    this.credencial.set(c);
  }

  // borrar() — quita la llave del almacenamiento y deja la signal en null,
  // así la pantalla regresa al formulario.
  async borrar(): Promise<void> {
    await Preferences.remove({ key: LLAVE });
    this.credencial.set(null);
  }
}
