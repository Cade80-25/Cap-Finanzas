# Descargas móviles — Cap Finanzas

## Estado actual

| Plataforma | Archivo | Estado | Ubicación |
|---|---|---|---|
| Windows | `Cap-Finanzas-Setup-1.1.91.exe` | ✅ Disponible | `public/Cap-Finanzas-Setup-1.1.91.exe` |
| Android (APK) | `Cap-Finanzas-Android.apk` | ⏳ Pendiente de generar | No hay APK compilado en el repo |

## APK para Android

**No hay APK compilado en este repositorio.** La carpeta `android/` contiene el proyecto de Capacitor (configuración nativa), pero no se ha generado ningún APK porque no hay Java/Android SDK disponible en este entorno.

### Para generar el APK (próximo paso):

1. Instalar Android Studio y configurar `ANDROID_HOME`
2. Ejecutar desde la carpeta `android/`:
   ```bash
   ./gradlew assembleRelease
   ```
3. El APK se generará en `android/app/build/outputs/apk/release/app-release.apk`
4. Copiarlo a `public/downloads/Cap-Finanzas-Android.apk` para que la landing page pueda servirlo

### Enlaces en la landing page

La página de descarga (`/landing`) apunta a:
- Windows: `https://capfinanzas.com/Cap-Finanzas-Setup-1.1.91.exe`
- Android: `https://capfinanzas.com/downloads/Cap-Finanzas-Android.apk`

Cuando el APK esté disponible, colocar el archivo en `public/downloads/` y se servirá automáticamente desde `capfinanzas.com/downloads/`.

---

**Nota:** GitHub no se menciona en ningún lado de la página pública. Los descargables se sirven directamente desde `capfinanzas.com`.
