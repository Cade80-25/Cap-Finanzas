#!/usr/bin/env bash
# =============================================================================
# SCRIPT DE DESPLIEGUE — Cap-Finanzas en capfinanzas.com
# Ejecutar en el servidor donde se aloja capfinanzas.com
# =============================================================================

set -e

echo "=============================================="
echo "  DESPLEGANDO CAP-FINANZAS EN capfinanzas.com"
echo "=============================================="
echo ""

# --- CONFIGURACIÓN (ajusta estas rutas según tu servidor) ---
REPO_DIR="/ruta/de/tu/repo/Cap-Finanzas-repo"
WEB_ROOT="/var/www/capfinanzas.com"  # Cambia si usas otra ruta
BACKUP_ROOT="/var/www/capfinanzas.com.backup"
# ------------------------------------------------------------

echo "[1/7] Deteniendo servicios temporales (opcional)..."
# sudo systemctl stop nginx  # Descomentar si usas Nginx y quieres detenerlo durante el despliegue

echo "[2/7] Creando backup de la versión actual..."
if [ -d "$WEB_ROOT" ]; then
    rm -rf "$BACKUP_ROOT"
    cp -r "$WEB_ROOT" "$BACKUP_ROOT"
    echo "   Backup creado en: $BACKUP_ROOT"
else
    echo "   No hay versión previa. Se omite backup."
fi

echo "[3/7] Obteniendo el código más reciente de GitHub..."
cd "$REPO_DIR"
git pull origin main

echo "[4/7] Instalando dependencias..."
bun install --frozen-lockfile

echo "[5/7] Creando archivo de entorno de producción..."
if [ ! -f "$REPO_DIR/.env" ]; then
    cat > "$REPO_DIR/.env" <<'ENVEOF'
VITE_SUPABASE_URL=https://vpxqgxehmealrwbwmicm.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_pub...7taQ
ENVEOF
    echo "   Archivo .env creado. REVISA y completa VITE_SUPABASE_PUBLISHABLE_KEY con tu clave real."
else
    echo "   Archivo .env ya existe. Se conserva."
fi

echo "[6/7] Construyendo para producción..."
bun run build

echo "[7/7] Copiando archivos a la raíz web ($WEB_ROOT)..."
rm -rf "$WEB_ROOT"
cp -r "$REPO_DIR/dist" "$WEB_ROOT"

echo ""
echo "=============================================="
echo "  DESPLEGUE COMPLETADO"
echo "=============================================="
echo ""
echo "Sitio desplegado en: $WEB_ROOT"
echo "Verifica en tu navegador: https://capfinanzas.com/"
echo ""
echo "Si usas Nginx, recarga la configuración:"
echo "  sudo nginx -t && sudo systemctl reload nginx"
echo ""
echo "Si algo falla, restaura el backup:"
echo "  rm -rf $WEB_ROOT && cp -r $BACKUP_ROOT $WEB_ROOT"
echo ""
echo "Archivos desplegados:"
ls -la "$WEB_ROOT" | head -20
echo ""
echo "Total de archivos: $(find "$WEB_ROOT" -type f | wc -l)"
