# 📖 GUÍA DE INSTALACIÓN - Nuevas Funcionalidades

## Tabla de Contenidos
1. [Requisitos Previos](#requisitos-previos)
2. [Instalación Paso a Paso](#instalación-paso-a-paso)
3. [Validación](#validación)
4. [Comandos Importantes](#comandos-importantes)
5. [Troubleshooting](#troubleshooting)

---

## Requisitos Previos

### Sistema
- PHP 8.2+ 
- Node.js 18+
- Composer
- Base de datos (MySQL 8.0+ o PostgreSQL)

### Verificar Instalación
```bash
php --version          # Debe ser 8.2+
node --version         # Debe ser 18+
composer --version     # Verificar que esté funcionando
npm --version          # Debe estar disponible
```

---

## Instalación Paso a Paso

### PASO 1: Actualizar Dependencias (Composer)

```bash
cd /path/to/control-ganadero

# Instalar nuevos paquetes PHP
composer require barryvdh/laravel-dompdf maatwebsite/excel

# Resultado esperado:
# Package operations: 9 installs
# ✓ barryvdh/laravel-dompdf installed
# ✓ maatwebsite/excel installed
```

### PASO 2: Actualizar Dependencias (NPM)

```bash
# Instalar Recharts para gráficos
npm install recharts

# Resultado esperado:
# added XX packages
# ✓ recharts installed
```

### PASO 3: Ejecutar Migraciones

```bash
# Crear nuevas tablas y campos
php artisan migrate

# Resultado esperado:
# ✓ Migration: 2026_02_21_000000_add_online_status_to_users_table
# ✓ Migration: 2026_02_21_000001_create_alerts_table
# ✓ Database migrations completed successfully
```

**¿Qué se crea?**
- Columnas en `users`: `status`, `last_activity_at`, `current_ip`
- Tabla nueva: `alerts`

### PASO 4: Compilar Assets Frontend

```bash
# Opción A: Compilación de Producción (recomendado para deploy)
npm run build

# Opción B: Compilación con Watch (para desarrollo)
npm run dev

# Resultado esperado:
# ✓ Frontend assets compiled successfully
# ✓ Bundle size: X.XX MB
```

### PASO 5: Limpiar Caches

```bash
# Limpiar cache de configuración
php artisan config:cache

# Limpiar cache de vistas
php artisan view:cache

# Limpiar cache de rutas
php artisan route:cache

# Resultado esperado:
# ✓ Configuration cache cleared
# ✓ Views cache cleared
# ✓ Routes cache cleared
```

---

## Validación

### ✅ Verificar que Todo Funciona

#### 1. **Verificar Migraciones**
```bash
php artisan migrate:status

# Debería mostrar:
# 2026_02_21_000000_add_online_status_to_users_table ✓
# 2026_02_21_000001_create_alerts_table             ✓
```

#### 2. **Verificar Controladores**
```bash
php artisan route:list | grep -E "(pdf|analytics|users|export)"

# Debería mostrar:
# GET /animals/{animal}/pdf
# GET /reports/feed-costs
# GET /reports/health-inventory
# GET /api/analytics/*
# GET /animals/export
```

#### 3. **Verificar Modelos**
```bash
php artisan tinker

# Ejecutar en la consola:
> User::first()->isOnline()
# Debería devolver: true/false

> User::first()->last_activity_at
# Debería mostrar: timestamp

> Alert::count()
# Debería contar alertas (probablemente 0 al principio)
```

#### 4. **Verificar en Navegador**

```bash
# Iniciar servidor
php artisan serve

# Luego visita en navegador:
# http://localhost:8000/dashboard
# Deberías ver:
# ✓ Menú de Reportes
# ✓ Gráficos cargando datos
# ✓ Estadísticas del dashboard
```

---

## Comandos Importantes

### 🚀 Inicializar Todo Automáticamente

```bash
# En Linux/Mac
bash init-features.sh

# En Windows (PowerShell)
powershell -ExecutionPolicy Bypass -File init-features.sh
```

### 📊 Trabajar con Datos

```bash
# Generar datos de prueba
php artisan db:seed

# Reiniciar base de datos (⚠️ SOLO en desarrollo)
php artisan migrate:fresh
php artisan migrate:fresh --seed

# Verificar estado de migraciones
php artisan migrate:status
```

### 🔄 Gestionar Jobs (Alertas)

```bash
# Procesar jobs en cola (necesario para que se envíen alertas)
php artisan queue:work

# Procesar job específico
php artisan queue:retry all

# Monitor de jobs
php artisan queue:list
```

### 📅 Configurar Scheduler (Alertas automáticas)

En `app/Console/Kernel.php`, agregar:

```php
protected function schedule(Schedule $schedule)
{
    // Procesar alertas diariamente a las 6 AM
    $schedule->job(new \App\Jobs\ProcessHealthAlerts::class)
        ->dailyAt('06:00')
        ->timezone('America/Bogota');  // Cambiar timezone según tu región
}
```

Luego en cron (Linux):
```bash
# Editar crontab
crontab -e

# Agregar línea:
* * * * * cd /path/to/project && php artisan schedule:run >> /dev/null 2>&1
```

### 🧹 Limpiar Sistema

```bash
# Limpiar todos los caches
php artisan optimize:clear

# Limpiar cache específico
php artisan cache:clear
php artisan config:clear
php artisan view:clear

# Limpiar logs
php artisan logs:clear
```

---

## Troubleshooting

### ❌ "PDFs no se descargan"

**Causa:** Permisos insuficientes o ruta no existe

```bash
# Crear carpeta
mkdir -p storage/pdfs

# Dar permisos
chmod -R 755 storage/pdfs
chmod -R 775 storage

# En Windows (PowerShell):
# Clic derecho > Propiedades > Seguridad > Editar > Permisos
```

### ❌ "Gráficos aparecen vacíos"

**Causa:** APIs no están devolviendo datos

```bash
# Verificar en consola del navegador (F12)
# Debería funcionar sin errores:
fetch('/api/analytics/dashboard-stats')
    .then(r => r.json())
    .then(d => console.log(d))

# Si hay error 404: verificar que rutas estén en web.php
# Si hay error 500: revisar app.log
```

**Solución:**
```bash
# Ver logs de errores
tail -f storage/logs/laravel.log

# Verificar configuración
php artisan route:list
```

### ❌ "Estado online no se actualiza"

**Causa:** Middleware no está configurado

```php
// Verificar en bootstrap/app.php
// Debería incluir en withMiddleware():
TrackUserActivity::class,
```

**Solución:**
```bash
# Agregar a bootstrap/app.php si falta
# Luego ejecutar:
php artisan optimize:clear
```

### ❌ "Excel no exporta / Error al descargar"

**Causa:** Permisos o librería no instalada

```bash
# Verificar que está instalado
composer show maatwebsite/excel

# Reinstalar si falta
composer require maatwebsite/excel

# Dar permisos a storage
chmod -R 777 storage
```

### ❌ "Error en migraciones"

**Problema:** Campos ya existen o tabla existe

```bash
# Verificar estado
php artisan migrate:status

# Si muestra errores:
# Opción 1 (desarrollo): Reiniciar todo
php artisan migrate:fresh

# Opción 2 (producción): Editar migración manualmente
# Luego marcar como ejecutada:
php artisan migrate:mark --batch=5
```

### ❌ "Alertas no se envían"

**Causa:** Queue no está procesando

```bash
# Verificar en database -> jobs table
SELECT COUNT(*) FROM jobs;

# Ejecutar queue worker
php artisan queue:work

# O usar modo sync para pruebas (no usar en producción)
# En .env cambiar: QUEUE_CONNECTION=sync
```

### ❌ "Error: Class 'PDFController' not found"

**Causa:** Autoload de composer necesita actualizar

```bash
# Regenerar autoloader
composer dump-autoload

# Limpiar cache
php artisan optimize:clear

# Reintentar
```

### ❌ "Recharts no carga"

**Causa:** npm run build no se ejecutó

```bash
# Compilar nuevamente
npm run build

# Si sigue sin funcionar:
npm run dev  # modo desarrollo

# Limpiar node_modules si hay conflictos
rm -rf node_modules
npm install
npm run build
```

---

## ✅ Checklist Post-Instalación

```markdown
# Validar Funcionamiento

## Migraciones
- [ ] `php artisan migrate:status` muestra las 2 nuevas migraciones como ✓
- [ ] Tabla `alerts` existe en BD
- [ ] Campos `status`, `last_activity_at`, `current_ip` existen en users

## Controladores
- [ ] `/animals/1/pdf` descarga PDF
- [ ] `/reports/feed-costs` descarga PDF
- [ ] `/reports/health-inventory` descarga PDF
- [ ] `/api/analytics/dashboard-stats` devuelve JSON

## Frontend
- [ ] Dashboard muestra gráficos
- [ ] `/users` muestra estado online de usuarios
- [ ] Menú de reportes visible
- [ ] `/animals/export` descarga Excel

## Modelos
- [ ] `User::first()->isOnline()` retorna valor
- [ ] `Alert::count()` ejecuta sin errores
- [ ] `User::first()->last_activity_at` tiene timestamp

## Sistema
- [ ] Logs no muestran errores: `tail -f storage/logs/laravel.log`
- [ ] Permisos de carpetas correctos: `755 o 775`
- [ ] Assets compilados: `public/build/` tiene contenido
```

---

## 📞 Soporte Rápido

| Problema | Solución Rápida |
|----------|-----------------|
| Nada funciona | `composer install && npm install && npm run build && php artisan migrate` |
| PDFs pueden no abrir | Verificar `storage/app/pdfs` existe y tiene permisos |
| Gráficos tan no cargan | Verificar F12 console, buscar errores de red |
| Estado online no actualiza | Revisar que `TrackUserActivity` está en `bootstrap/app.php` |
| Excel no descarga | Crear carpeta `storage/exports` si no existe |

---

## 🎯 Próximos Pasos Sugeridos

1. **Crear usuario admin de prueba:**
   ```bash
   php artisan tinker
   > User::create(['name'=>'Admin','email'=>'admin@test.com','password'=>Hash::make('password'),'role'=>'admin'])
   ```

2. **Cargar datos de prueba:**
   ```bash
   php artisan db:seed
   ```

3. **Configurar scheduler para alertas:**
   - Editar `app/Console/Kernel.php`
   - Configurar timezone mediante `app.timezone` en `config/app.php`

4. **Probar cada funcionalidad:**
   - Ir a `/dashboard` → verificar gráficos
   - Ir a `/animals` → desccargar Excel
   - Ir a primer animal → descargar PDF
   - Crear/editar usuario en `/users`

---

**¡Listo! Tu sistema está configurado con todas las nuevas funcionalidades.** 🎉
