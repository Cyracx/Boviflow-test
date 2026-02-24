#!/bin/bash

# Script de Inicialización - Sistema de Control Ganadero
# Este script configura todas las nuevas funcionalidades

echo "🚀 Inicializando Sistema de Control Ganadero..."
echo ""

# Colores para output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 1. Ejecutar migraciones
echo -e "${BLUE}1️. Ejecutando migraciones...${NC}"
php artisan migrate
echo -e "${GREEN}✅ Migraciones completadas${NC}"
echo ""

# 2. Instalar dependencias PHP
echo -e "${BLUE}2️. Verificando dependencias composer...${NC}"
if ! composer show barryvdh/laravel-dompdf > /dev/null 2>&1; then
    echo "Instalando dompdf y maatwebsite/excel..."
    composer require barryvdh/laravel-dompdf maatwebsite/excel
else
    echo "Dependencias PHP ya instaladas"
fi
echo -e "${GREEN}✅ Dependencias PHP listas${NC}"
echo ""

# 3. Instalar dependencias NPM
echo -e "${BLUE}3️. Verificando dependencias npm...${NC}"
if ! npm list recharts > /dev/null 2>&1; then
    echo "Instalando recharts..."
    npm install recharts
else
    echo "Recharts ya está instalado"
fi
echo -e "${GREEN}✅ Dependencias NPM listas${NC}"
echo ""

# 4. Compilar assets
echo -e "${BLUE}4️. Compilando assets frontend...${NC}"
npm run build
echo -e "${GREEN}✅ Assets compilados${NC}"
echo ""

# 5. Limpiar cache
echo -e "${BLUE}5️. Limpiando caches...${NC}"
php artisan config:cache
php artisan view:cache
echo -e "${GREEN}✅ Caches actualizados${NC}"
echo ""

echo -e "${GREEN}=====================================${NC}"
echo -e "${GREEN}✨ ¡Sistema listo para usar!${NC}"
echo -e "${GREEN}=====================================${NC}"
echo ""
echo "📝 Próximos pasos:"
echo "1. Ejecuta: php artisan serve"
echo "2. Abre: http://localhost:8000"
echo "3. Inicia sesión con tu usuario admin"
echo ""
echo "🎯 Nuevas funcionalidades disponibles:"
echo "   ✅ Generación de PDFs (fichas, costos, sanitario)"
echo "   ✅ Gráficos de análisis en dashboard"
echo "   ✅ Gestión mejorada de usuarios (online/offline)"
echo "   ✅ Exportación a Excel"
echo "   ✅ Sistema de alertas automáticas"
echo ""
echo "📚 Ver NUEVAS_FUNCIONALIDADES.md para documentación completa"
