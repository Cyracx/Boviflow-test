#!/bin/bash

################################################################################
#                            SETUP RÁPIDO                                     #
#                    Sistema Control Ganadero - v1.0                          #
#                                                                              #
# Script de instalación automática de todas las nuevas funcionalidades       #
# Desarrollado para Windows/Mac/Linux                                        #
#                                                                              #
# Uso: bash setup.sh                                                          #
################################################################################

set -e  # Exit on error

# Colores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Headers
echo ""
echo -e "${BLUE}╔════════════════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║        SETUP AUTOMÁTICO - CONTROL GANADERO v1.0            ║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════════════════════════╝${NC}"
echo ""

# Función para imprimir con prefijo
log() {
    echo -e "${GREEN}✓${NC} $1"
}

error() {
    echo -e "${RED}✗${NC} $1"
}

warning() {
    echo -e "${YELLOW}⚠${NC} $1"
}

info() {
    echo -e "${BLUE}ℹ${NC} $1"
}

banner() {
    echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo -e "${BLUE}  $1${NC}"
    echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
}

# =============================================================================
# SECCIÓN 1: VERIFICAR REQUISITOS
# =============================================================================

banner "PASO 1: Verificando Requisitos"

# Verificar PHP
if ! command -v php &> /dev/null; then
    error "PHP no está instalado"
    exit 1
fi
PHP_VERSION=$(php --version | head -n1)
log "PHP instalado: $PHP_VERSION"

# Verificar Composer
if ! command -v composer &> /dev/null; then
    error "Composer no está instalado"
    exit 1
fi
log "Composer instalado ✓"

# Verificar Node.js
if ! command -v node &> /dev/null; then
    error "Node.js no está instalado"
    exit 1
fi
NODE_VERSION=$(node --version)
log "Node.js instalado: $NODE_VERSION"

# Verificar npm
if ! command -v npm &> /dev/null; then
    error "npm no está instalado"
    exit 1
fi
NPM_VERSION=$(npm --version)
log "npm instalado: $NPM_VERSION"

# Verificar que estamos en la carpeta correcta
if [ ! -f "composer.json" ]; then
    error "composer.json no encontrado. ¿Estás en la carpeta correcta?"
    exit 1
fi
log "Ubicación correcta: $(pwd)"

# =============================================================================
# SECCIÓN 2: INSTALAR DEPENDENCIAS
# =============================================================================

banner "PASO 2: Instalando Dependencias"

info "Instalando paquetes PHP..."
echo ""
composer require barryvdh/laravel-dompdf maatwebsite/excel --no-interaction
log "Paquetes PHP instalados"

info "Instalando paquetes npm..."
echo ""
npm install recharts
log "Paquetes npm instalados"

# =============================================================================
# SECCIÓN 3: GENERAR CLAVE
# =============================================================================

banner "PASO 3: Configuración de Aplicación"

if [ -f ".env" ]; then
    if grep -q "APP_KEY=" .env && [ "$(grep 'APP_KEY=' .env | cut -d'=' -f2)" != "" ]; then
        log "APP_KEY ya está configurada"
    else
        warning "Generando APP_KEY..."
        php artisan key:generate
        log "APP_KEY generada"
    fi
else
    warning ".env no encontrado. Copiando de .env.example..."
    cp .env.example .env
    php artisan key:generate
    log ".env creado y APP_KEY generada"
fi

# =============================================================================
# SECCIÓN 4: EJECUTAR MIGRACIONES
# =============================================================================

banner "PASO 4: Preparando Base de Datos"

info "Verificando estado de migraciones..."
php artisan migrate:status

warning "Ejecutando migraciones..."
php artisan migrate --force
log "Migraciones completadas"

# =============================================================================
# SECCIÓN 5: COMPILAR ASSETS
# =============================================================================

banner "PASO 5: Compilando Assets Frontend"

warning "Compilando React y Tailwind CSS..."
npm run build
log "Assets compilados correctamente"

# =============================================================================
# SECCIÓN 6: LIMPIAR CACHES
# =============================================================================

banner "PASO 6: Limpiando Caches"

info "Limpiando caches del sistema..."
php artisan optimize:clear
log "Caches limpiados"

info "Cachando configuración..."
php artisan config:cache
info "Cachando rutas..."
php artisan route:cache
log "Configuración cacheada"

# =============================================================================
# SECCIÓN 7: VALIDACIONES FINALES
# =============================================================================

banner "PASO 7: Validando Instalación"

echo ""
info "Verificando que todo está en su lugar..."
echo ""

# Verificar migraciones
if php artisan migrate:status | grep -q "2026_02_21_000000"; then
    log "Migración 1: add_online_status_to_users_table ✓"
else
    error "Migración 1 no encontrada"
fi

if php artisan migrate:status | grep -q "2026_02_21_000001"; then
    log "Migración 2: create_alerts_table ✓"
else
    error "Migración 2 no encontrada"
fi

# Verificar controladores
if [ -f "app/Http/Controllers/PDFController.php" ]; then
    log "Controlador PDFController ✓"
else
    error "PDFController no encontrado"
fi

if [ -f "app/Http/Controllers/AnalyticsController.php" ]; then
    log "Controlador AnalyticsController ✓"
else
    error "AnalyticsController no encontrado"
fi

# Verificar build
if [ -d "public/build" ] && [ "$(ls -A public/build)" ]; then
    log "Assets compilados en public/build/ ✓"
else
    warning "public/build/ puede estar vacío, ejecuta: npm run build"
fi

# Verificar componentes
if [ -f "resources/js/components/charts/DashboardStatsWidget.tsx" ]; then
    log "Componentes React ✓"
fi

# =============================================================================
# SECCIÓN 8: INFORMACIÓN FINAL
# =============================================================================

echo ""
banner "✅ INSTALACIÓN COMPLETADA"

echo ""
echo -e "${GREEN}Próximos Pasos:${NC}"
echo ""
echo "1. ${BLUE}Iniciar servidor de desarrollo:${NC}"
echo "   ${YELLOW}php artisan serve${NC}"
echo ""
echo "2. ${BLUE}En otra terminal, compilar en modo watch:${NC}"
echo "   ${YELLOW}npm run dev${NC}"
echo ""
echo "3. ${BLUE}Abrir en navegador:${NC}"
echo "   ${YELLOW}http://localhost:8000/dashboard${NC}"
echo ""
echo "4. ${BLUE}Validar que funciona:${NC}"
echo "   ✓ Gráficos cargan datos"
echo "   ✓ Menú de reportes visible"
echo "   ✓ Estado de usuarios mostrando online/offline"
echo ""
echo -e "${GREEN}Documentación disponible:${NC}"
echo ""
echo "  📖 GUIA_INSTALACION.md         - Instalación paso a paso"
echo "  📖 NUEVAS_FUNCIONALIDADES.md   - Descripción de features"
echo "  📖 REFERENCIA_RAPIDA.md        - Quick reference"
echo "  📖 TROUBLESHOOTING.md          - Problemas comunes"
echo "  📖 RESUMEN_IMPLEMENTACION.md   - Resumen técnico"
echo "  🌐 CHECKLIST_INTERACTIVO.html  - Checklist visual"
echo ""
echo -e "${BLUE}════════════════════════════════════════════════════════════${NC}"
echo ""
echo -e "${GREEN}¡Sistema listo para usar! 🚀${NC}"
echo ""
echo "Preguntas? Revisar TROUBLESHOOTING.md"
echo ""
