# Practica 25 — El gimnasio de bolsillo: React Native y el APK
## Jorge Cuevas Gastelum - 00000252274
## Topico de Aplicaciones Web 7:30 - 9:00 P:M

La app del gimnasio para el celular, hecha con React Native y Expo (SDK 58)
a partir del codigo base de la practica:

- Enseña el catalogo de clases de la API en un FlatList. Mientras carga sale
  una rueda; si falla, un mensaje con Reintentar; y se puede jalar hacia
  abajo para recargar.
- Al tocar una tarjeta, el telefono vibra (expo-haptics) y se abre su
  descripcion.
- Arriba dice a cuantos km estas del gimnasio, con el GPS (expo-location).
- Se compila como APK para instalarla sin Expo Go.

Lo que se hizo sobre el codigo base:

- src/componentes/TarjetaClase.tsx: el **return** (el JSX) se escribio a
  mano, con Pressable, Image, View y Text. Los imports, las props y los
  estilos se pegaron del README.
- App.tsx: la lista con FlatList (Paso 2) y la distancia en el encabezado
  (Paso 3).
- src/hooks/useDistancia.ts: el GPS (Paso 3).

Del codigo base, src/tipos.ts, src/servicios/gimnasio.ts y
src/hooks/useClases.ts son los de la app de React, sin cambios.
src/servicios/api.ts cambia solo en de donde saca la URL de la API.

## Como correrlo

1. **El backend** (gimnasio-backend de la Unidad IV, que escucha en 0.0.0.0):
   `npm run start:dev`, en el puerto 3000.
2. **La IP:** copiar .env.ejemplo como .env y poner la IPv4 de la
   computadora (sale con `ipconfig`):
   ```
   EXPO_PUBLIC_API_URL=http://192.168.1.100:3000
   ```
3. **En el celular con Expo Go**, con el celular en la misma red Wi-Fi:
   `npm install` y `npx expo start`, y escanear el QR con Expo Go.
4. **El APK:**
   ```bash
   npx expo prebuild --platform android
   cd android
   .\gradlew.bat assembleRelease
   ```
   Queda en android/app/build/outputs/apk/release/app-release.apk. Necesita
   el JDK de Android Studio en JAVA_HOME
   (C:\Program Files\Android\Android Studio\jbr).

### El unico cambio al codigo base: sin react-native-safe-area-context

Con el codigo base tal cual, `gradlew assembleRelease` no compilo en esta
computadora:

```
ninja: error: Stat(...react_codegen_safeareacontext.dir/...ComponentDescriptors.cpp.o):
Filename longer than 260 characters
```

Windows no acepta rutas de mas de 260 caracteres (248 para carpetas), y la
herramienta que compila el codigo C++ de react-native-safe-area-context
(ninja) arma rutas larguisimas que incluyen la ruta completa del proyecto.

Se movio el proyecto a una ruta corta, como dice el README del codigo base,
y tampoco alcanzo:

| Desde | Lo que paso |
|---|---|
| C:\Users\jorge\OneDrive\Escritorio\p25\gimnasio-movil | Archivo de 287 caracteres: «Filename longer than 260 characters» |
| C:\dev\gimnasio-movil | Carpeta de unos 253: `mkdir … No such file or directory` |
| C:\dev\gm | Carpeta de unos 261: `mkdir … No such file or directory` |

Las carpetas del codigo C++ generado son tan largas que ni la ruta mas corta
posible (C:\gm, unos 253) cabia. La otra solucion era activar las rutas
largas de Windows en el registro, como administrador.

Asi que se quito esa libreria. Solo servia para que el encabezado no quedara
debajo de la barra de estado del telefono. Ahora App.tsx usa un `<View>`
normal, y el encabezado oscuro se estira hasta arriba con
`StatusBar.currentHeight`, que ya trae React Native. Todo lo demas es el
codigo base. Asi compila desde cualquier carpeta: **BUILD SUCCESSFUL**.

Las capturas estan en la carpeta evidencias/.


## Preguntas — Ejercicio 1

### 1. ¿En que se diferencia una app de React Native de una pagina web dentro de una app?

Una pagina web dentro de una app (una app hibrida, o la PWA de la Practica
24) es HTML y CSS pintados por un navegador escondido, un WebView. Los
botones y las listas son elementos del DOM que **imitan** a los del
sistema.

En React Native no hay HTML, ni DOM, ni CSS. El JavaScript corre en el
motor Hermes dentro del telefono, y cada componente se convierte en una
**vista nativa de Android**, la misma que usaria una app hecha en Kotlin:

- `<View>` es un android.view.View.
- `<Text>` es un TextView.
- `<Image>` es un ImageView.
- El FlatList recicla las filas como la lista nativa.

Por eso se ve, se desliza y responde como cualquier app del telefono, y
puede usar los modulos nativos directamente: el GPS con expo-location y la
vibracion con expo-haptics.

Lo que se queda igual es React: componentes, props, useState, useEffect y
hooks propios. Cambia solo **quien pinta**: react-dom pinta HTML, y
react-native pinta vistas nativas.

### 2. ¿Que archivos de React se reusaron sin cambios y por que se pudo?

Se reusaron:

- **src/tipos.ts**: las interfaces Clase, Horario, Inscripcion…
- **src/servicios/gimnasio.ts**: traerClases(), traerClase()…
- **src/hooks/useClases.ts**: el hook con cargando, error y reintentar.

Se pudo porque **ninguno dibuja pantalla**. Los tipos son TypeScript puro,
el servicio solo usa Axios (que funciona igual en el celular), y el hook
solo usa useState y useEffect, que son de React y no de react-dom. Ninguno
usa HTML, el DOM, window ni localStorage. Por eso, desde la Unidad III, la
logica (hooks y servicios) se separo de lo que se pinta (componentes).

Lo que **si cambio**:

- **api.ts**: la URL sale de `process.env.EXPO_PUBLIC_API_URL` (el .env) en
  lugar de `import.meta.env.VITE_API_URL`, porque Expo no usa Vite. Ademas
  ya no tiene sesion, porque usaba localStorage, que en el celular no
  existe.
- **Los componentes**: se reescribieron con View, Text, Image y Pressable
  en lugar de div, span, img y Link.

### 3. ¿Por que en el celular no sirve http://localhost:3000?

Porque localhost siempre quiere decir "esta misma maquina". En el celular,
localhost es **el celular**, y ahi no esta corriendo ninguna API. El backend
corre en la computadora, asi que el celular tiene que llegar a ella por su
direccion en la red: la IP de la computadora (http://192.168.1.100:3000),
que va en el .env.

Para que funcione:

- El celular y la computadora tienen que estar en la **misma red Wi-Fi**.
- El backend tiene que escuchar en **0.0.0.0** (todas las interfaces) y no
  solo en localhost. El de la Unidad IV ya lo hace.
- El **firewall de Windows** tiene que dejar entrar a Node.

La IP queda guardada dentro del APK: si cambia la red, hay que cambiar el
.env y volver a compilar.


## Preguntas — Ejercicio 2

### 1. ¿Que agrego expo prebuild al AndroidManifest.xml y de donde lo saco?

Estos son los permisos que quedaron en
android/app/src/main/AndroidManifest.xml:

```xml
<uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION"/>
<uses-permission android:name="android.permission.ACCESS_FINE_LOCATION"/>
<uses-permission android:name="android.permission.INTERNET"/>
<uses-permission android:name="android.permission.VIBRATE"/>
...
<application ... android:usesCleartextTraffic="true">
```

| Lo que agrego | De donde salio |
|---|---|
| ACCESS_COARSE_LOCATION y ACCESS_FINE_LOCATION (ubicacion aproximada y precisa) | El config plugin de **expo-location** en app.json. Sin ellos Android ni siquiera enseña la ventana de permiso |
| VIBRATE | El modulo **expo-haptics** |
| usesCleartextTraffic="true" | El plugin **expo-build-properties** en app.json. Android bloquea por defecto las peticiones http (sin "s") en las apps release, y la API del laboratorio es http:// |
| INTERNET, SYSTEM_ALERT_WINDOW y los de almacenamiento | La plantilla de Expo y React Native |

El **nombre** «Gimnasio Titanes» y el **paquete** mx.itson.titanes tambien
salen de app.json. Por eso MainActivity.kt quedo en
android/app/src/main/java/mx/itson/titanes/.

prebuild lee app.json y cada plugin modifica los archivos nativos. Por eso
la carpeta android/ no se sube al repo: se vuelve a generar igualita con
`npx expo prebuild`. Lo que hay que cuidar es app.json.

### 2. ¿Que hace la app si se niega el permiso de ubicacion y por que es importante?

Sigue funcionando. requestForegroundPermissionsAsync() regresa un status
distinto de 'granted', el hook useDistancia pasa al estado 'sin-permiso' y
se sale **sin leer el GPS**. Arriba dice «Sin permiso de ubicacion», y el
catalogo, que no necesita la ubicacion, se ve y se recarga normal. Si el GPS
esta apagado o falla, cae en el catch y dice «GPS no disponible». Tampoco
truena.

Es importante por varias razones:

- **El permiso es decision de la persona.** La app tiene que respetar el
  "no" y seguir sirviendo para lo demas, en lugar de cerrarse o quedarse
  trabada.
- **Nunca se puede dar por hecho.** La persona puede quitarlo despues desde
  Ajustes, y Android, despues de dos "no", ya no vuelve a preguntar.
- **Si se leyera el GPS sin revisar el permiso**, getCurrentPositionAsync
  lanzaria un error.
- **Pedir solo lo necesario** (ubicacion mientras la app esta abierta, no en
  segundo plano) es lo que piden la privacidad y las reglas de Google Play.
