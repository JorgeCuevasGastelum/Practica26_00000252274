# Practica 26 — Mi credencial del gimnasio: Ionic, Capacitor y el APK
## Jorge Cuevas Gastelum - 00000252274
## Topico de Aplicaciones Web 7:30 - 9:00 P:M

La credencial digital del socio, hecha con Angular, Ionic y Capacitor a
partir del codigo base. Tiene el nombre, la membresia y una foto tomada con
la camara: en la computadora abre la webcam, y en el telefono, la camara de
Android. Se guarda en el telefono con Preferences: al volver a abrir la app
la credencial ya esta ahi. Al final se genera su APK.

Lo que se hizo sobre el codigo base:

- src/app/servicios/almacen.ts: el servicio Almacen. cargar() viene de
  ejemplo en el README; **guardar() y borrar()** se escribieron a mano con
  Preferences.set y Preferences.remove.
- src/app/app.ts: la logica de la pantalla, el formulario reactivo y la foto
  con Camera.takePhoto.
- src/app/app.html: la vista con los componentes de Ionic.
- .gitignore: se agrego /android, porque la carpeta la genera Capacitor y
  no se sube.

## Como correrlo

En el navegador:

```bash
npm install
ng serve
```

Se abre http://localhost:4200, mejor con la vista de celular de DevTools
(F12 → icono del telefono).

El APK:

```bash
ng build
npx cap add android      # solo la primera vez
npx cap open android     # abre el proyecto en Android Studio
```

En Android Studio: Build → Generate App Bundles or APKs → Generate APKs. El
APK queda en android/app/build/outputs/apk/debug/app-debug.apk.

Cada vez que se cambia el codigo: `ng build` y `npx cap sync`, y se vuelve a
generar el APK.

Las capturas estan en la carpeta evidencias/.


## Preguntas — Ejercicio 1

### 1. ¿Que hace Ionic y que hace Capacitor? ¿Por que se necesitan los dos?

**Ionic** es solo **la vista**: una libreria de componentes web
(`<ion-header>`, `<ion-button>`, `<ion-input>`, `<ion-card>`…) que se ven y
se comportan como los de una app de telefono, con el estilo Material de
Android. Corre en cualquier navegador; no sabe nada de APKs ni de camaras.

**Capacitor** es **el puente con el telefono**:

- Crea un proyecto nativo de Android (y de iOS) cuya unica pantalla es un
  WebView, el navegador sin barra, que carga nuestra web.
- Da **plugins**: la misma funcion en TypeScript, con una implementacion
  para cada plataforma. Aqui son @capacitor/camera y @capacitor/preferences.

Se necesitan los dos porque cada uno resuelve la mitad:

- Solo con Ionic seria una pagina web que **parece** app, pero no se instala
  ni puede usar la camara de Android.
- Solo con Capacitor se instalaria como app, pero se veria como una pagina
  web dentro del telefono.

Juntos (y Angular como framework): **se ve como app, se instala como app y
usa el hardware.** Es una aplicacion hibrida.

### 2. ¿Que hace Preferences.set en el navegador y que hace en Android?

Es la misma llamada en los dos, pero el plugin elige donde guardar segun la
plataforma:

- **En el navegador** usa **localStorage**, con el prefijo «CapacitorStorage.».
  En DevTools → Application → Local Storage aparece la clave
  **CapacitorStorage.credencial**, con el JSON
  `{"nombre":"Jorge Cuevas","membresia":"plus","foto":null}`. Por eso, al
  recargar la pagina, la credencial sigue ahi.
- **En Android** usa **SharedPreferences**, el almacenamiento clave-valor de
  Android. Es un archivo XML dentro de la carpeta privada de la app
  (/data/data/mx.itson.credencial/shared_prefs/CapacitorStorage.xml). Ninguna
  otra app lo puede leer, sobrevive a cerrar la app y a reiniciar el
  telefono, y se borra solo si se desinstala la app.

En los dos casos guarda **texto**. Por eso guardar() hace JSON.stringify de
la credencial y cargar() hace JSON.parse. La foto va como texto en base64.

### 3. ¿En que se diferencia de la app de React Native (Practica 25)?

| | React Native (Practica 25) | Ionic + Capacitor (esta practica) |
|---|---|---|
| Que dibuja la pantalla | **Vistas nativas** de Android: `<View>` es un android.view.View | **HTML y CSS** dentro de un WebView |
| Framework | React con componentes de react-native | Angular con componentes web de Ionic |
| Funciona en el navegador | Solo con react-native-web y adaptaciones | Si, es una pagina web: `ng serve` |
| Funciones del telefono | Modulos de Expo (expo-location, expo-haptics) | Plugins de Capacitor (camera, preferences) |
| Que genera para Android | `expo prebuild`: proyecto con codigo C++ y el JavaScript compilado por Hermes | `cap add android`: proyecto Java con un WebView y la web copiada en assets/public |
| El APK debug | No trae el JavaScript (lo pide al servidor de Expo), por eso se compilo release | Si trae la web adentro, por eso el debug sirve |
| Permisos en el AndroidManifest | Los de ubicacion, agregados por el plugin de expo-location | Solo INTERNET: la camara se abre con la app de camara del sistema |

En resumen: React Native se siente mas "nativo" porque lo es. La app de
Capacitor es la misma web de Angular, envuelta en una app. Es mas facil
reusar lo que ya se sabe de la web, pero se ve y se mueve como una pagina.


## Preguntas — Ejercicio 2

### 1. ¿Que hay en android/app/src/main/assets/public/ y de donde salio?

Esta **la web ya compilada**: el index.html, los archivos .js de Angular y
de Ionic, el CSS, avatar.svg y favicon.ico. Son los mismos 25 archivos que
`ng build` dejo en dist/credencial/browser/; el index.html es identico, byte
por byte.

Lo copio **Capacitor** con `npx cap add android` (y lo vuelve a copiar
`npx cap sync`). Sabe de donde copiarlo por el `webDir` de
capacitor.config.ts. Al lado dejo capacitor.config.json, con el appId
mx.itson.credencial y el appName «Mi Credencial».

Cuando la app abre, el WebView carga ese index.html desde dentro del APK, no
de internet. Por eso la app funciona sin red y sin ningun servidor.

### 2. ¿Por que hay que correr npx cap sync despues de cambiar el codigo?

Porque el APK no usa el codigo de src/ ni el de dist/: usa **la copia** que
esta en android/app/src/main/assets/public/. `ng build` solo actualiza dist/;
la copia dentro de android/ se queda como estaba. Si se genera el APK sin
sincronizar, el telefono tiene **la version vieja**.

`npx cap sync` hace dos cosas:

1. **copy**: vuelve a copiar dist/credencial/browser/ a assets/public y
   actualiza capacitor.config.json.
2. **update**: revisa los plugins instalados y los registra en el proyecto
   de Android. Si se instala un plugin nuevo (por ejemplo @capacitor/haptics),
   sin sync Android no lo conoce.

El orden siempre es: `ng build` → `npx cap sync` → generar el APK.
