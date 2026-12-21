# Descargas móviles — Cap Finanzas

## Estado actual

| Plataforma | Archivo | Estado | Ubicación |
|---|---|---|---|
| Windows | `Cap-Finanzas-Setup-1.1.91.exe` | ✅ Disponible | `public/Cap-Finanzas-Setup-1.1.91.exe` |
| Android (APK) | `Cap-Finanzas-Android.apk` | ✅ Generado | `public/downloads/Cap-Finanzas-Android.apk` |

## APK para Android

**APK generado y disponible** en `public/downloads/Cap-Finanzas-Android.apk`.

### Cómo se generó

1. Java JDK 17 (Temurin) instalado en `C:\Users\USUARIO\hermes-tools\jdk17\jdk-17.0.12+7`
2. Android SDK instalado en `C:\Users\USUARIO\hermes-tools\android-sdk` (platform 36, build-tools 36.0.0, platform-tools)
3. Proyecto Capacitor sincronizado con `npx cap sync android`
4. APK Release compilado con `./gradlew assembleRelease`
5. Copiado a `public/downloads/Cap-Finanzas-Android.apk`

### Enlaces en la landing page

La página de descarga (`/landing`) apunta a:
- Windows: `https://capfinanzas.com/Cap-Finanzas-Setup-1.1.91.exe`
- Android: `https://capfinanzas.com/downloads/Cap-Finanzas-Android.apk`

Cuando el APK esté disponible, colocar el archivo en `public/downloads/` y se servirá automáticamente desde `capfinanzas.com/downloads/`.

---

**Nota:** GitHub no se menciona en ningún lado de la página pública. Los descargables se sirven directamente desde `capfinanzas.com`.
