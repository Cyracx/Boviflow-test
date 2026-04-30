#!/bin/bash

# Setup Control Ganadero v1.0
# Ejecutar desde la raíz del proyecto

set -e

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

log() { echo -e "${GREEN}[OK]${NC} $1"; }
error() { echo -e "${RED}[ERROR]${NC} $1"; exit 1; }
warning() { echo -e "${YELLOW}[WARN]${NC} $1"; }
info() { echo -e "-- $1"; }

echo "Iniciando setup..."

# 1. Requisitos
info "Verificando dependencias..."
command -v php >/dev/null 2>&1 || error "PHP no encontrado en el sistema"
command -v composer >/dev/null 2>&1 || error "Composer no encontrado"
command -v node >/dev/null 2>&1 || error "Node.js no encontrado"
command -v npm >/dev/null 2>&1 || error "npm no encontrado"

if [ ! -f "composer.json" ]; then
    error "No se encontró composer.json. Ejecuta el script desde la raíz del proyecto."
fi

# 2. Dependencias
info "Instalando paquetes PHP (Composer)..."
composer require barryvdh/laravel-dompdf maatwebsite/excel --no-interaction --quiet
log "Dependencias PHP listas."

info "Instalando paquetes JS (NPM)..."
npm install recharts --silent
log "Dependencias JS listas."

# 3. Configuración
info "Verificando .env y APP_KEY..."
if [ ! -f ".env" ]; then
    cp .env.example .env
    php artisan key:generate --ansi > /dev/null
    log "Archivo .env creado y key generada."
elif ! grep -q "^APP_KEY=." .env; then
    php artisan key:generate --ansi > /dev/null
    log "APP_KEY generada en .env existente."
fi

# 4. Base de datos
info "Ejecutando migraciones..."
php artisan migrate --force
log "Base de datos actualizada."

# 5. Assets
info "Compilando frontend (React/Tailwind)..."
npm run build --silent
log "Assets compilados."

# 6. Cache
info "Limpiando y regenerando caché de Laravel..."
php artisan optimize:clear > /dev/null
php artisan config:cache > /dev/null
php artisan route:cache > /dev/null
log "Caché optimizada."

# 7. Validaciones
info "Ejecutando validaciones de estructura..."

if ! php artisan migrate:status | grep -q "2026_02_21_000000"; then
    warning "Falta migración: add_online_status_to_users_table"
fi

if ! php artisan migrate:status | grep -q "2026_02_21_000001"; then
    warning "Falta migración: create_alerts_table"
fi

[ -f "app/Http/Controllers/PDFController.php" ] || warning "PDFController no encontrado"
[ -f "app/Http/Controllers/AnalyticsController.php" ] || warning "AnalyticsController no encontrado"
[ -d "public/build" ] || warning "El directorio public/build no existe"
[ -f "resources/js/components/charts/DashboardStatsWidget.tsx" ] || warning "DashboardStatsWidget.tsx no encontrado"

echo ""
echo -e "${GREEN}Setup completado.${NC}"
echo ""
echo "Para levantar el entorno:"
echo "  Terminal 1: php artisan serve"
echo "  Terminal 2: npm run dev"
echo ""
echo "Revisa TROUBLESHOOTING.md si encuentras algún problema."