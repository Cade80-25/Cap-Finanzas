// Single source of truth para la versión de la app.
// Se lee desde package.json para que Instalar, AboutDialog,
// auto-updater y release notes nunca se desfasen.
import pkg from "../../package.json";

export const APP_VERSION: string = pkg.version;
export const DL_BASE = "https://capfinanzas.com";

/** URL directa de descarga desde capfinanzas.com (sin GitHub). */
export const releaseAssetUrl = (file: string, version: string = APP_VERSION) =>
  `${DL_BASE}/${file}`;

/** Nombres de los instaladores que produce electron-builder por defecto. */
export const installerFiles = (version: string = APP_VERSION) => ({
  windows: `Cap-Finanzas-Setup-${version}.exe`,
  macArm: `Cap-Finanzas-${version}-arm64.dmg`,
  macIntel: `Cap-Finanzas-${version}.dmg`,
  linuxAppImage: `Cap-Finanzas-${version}.AppImage`,
});
