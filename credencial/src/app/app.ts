import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Camera, CameraDirection } from '@capacitor/camera';
import {
  IonAvatar, IonButton, IonCard, IonCardContent, IonContent, IonHeader, IonInput,
  IonItem, IonList, IonNote, IonSelect, IonSelectOption, IonTitle, IonToolbar,
} from '@ionic/angular';
import { Almacen, type Membresia } from './servicios/almacen';

@Component({
  selector: 'app-root',
  imports: [
    ReactiveFormsModule, IonHeader, IonToolbar, IonTitle, IonContent, IonList, IonItem,
    IonInput, IonSelect, IonSelectOption, IonButton, IonAvatar, IonCard, IonCardContent, IonNote,
  ],
  templateUrl: './app.html',
})
export class App implements OnInit {
  protected readonly almacen = inject(Almacen);
  protected readonly foto = signal<string | null>(null); // la foto recién tomada, antes de guardar
  protected readonly aviso = signal<string | null>(null);

  // El mismo formulario reactivo del panel de Angular (Práctica 21).
  protected readonly form = inject(FormBuilder).nonNullable.group({
    nombre: ['', [Validators.required, Validators.minLength(3)]],
    membresia: ['basica' as Membresia, Validators.required],
  });

  // Al abrir la app se lee lo guardado: si ya hay credencial, se enseña directo.
  async ngOnInit(): Promise<void> {
    await this.almacen.cargar();
  }

  // Capacitor elige la cámara de cada plataforma: en Android abre la app de la
  // cámara; en la computadora, la webcam (gracias a pwa-elements en main.ts).
  protected async tomarFoto(): Promise<void> {
    try {
      const resultado = await Camera.takePhoto({
        quality: 70,
        targetWidth: 480,
        targetHeight: 480,
        cameraDirection: CameraDirection.Front,
      });
      const base64 = resultado.thumbnail;
      if (base64) {
        this.foto.set(base64.startsWith('data:') ? base64 : `data:image/jpeg;base64,${base64}`);
      }
    } catch (e) {
      const mensaje = e instanceof Error ? e.message : String(e);
      // Cerrar la cámara sin tomar foto también "falla": eso no es un error.
      if (!/cancel/i.test(mensaje)) this.aviso.set(`No se pudo usar la cámara: ${mensaje}`);
    }
  }

  protected async guardar(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched(); // así sale el error del nombre
      return;
    }
    await this.almacen.guardar({ ...this.form.getRawValue(), foto: this.foto() });
  }

  protected async borrar(): Promise<void> {
    await this.almacen.borrar();
    this.form.reset();
    this.foto.set(null);
  }
}
