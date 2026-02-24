# 🐛 TROUBLESHOOTING - Problemas Comunes y Soluciones

## Tabla Rápida de Problemas

| Síntoma | Causa Probable | Solución Rápida |
|---------|---|---|
| "Class not found" | Autoload desactualizado | `composer dump-autoload` |
| PDFs descarga vacío | Permisos insuficientes | `chmod -R 755 storage/` |
| Gráficos no cargan | Assets no compilados | `npm run build` |
| Estado online no actualiza | Middleware no registrado | Verificar `bootstrap/app.php` |
| Excel no descarga | Tabla no existe | `php artisan migrate` |
| 404 en rutas | Rutas no registradas | Verificar `routes/web.php` |

---

## 🔴 PROBLEMAS SERIOS

### ❌ Error: "No Application Encryption Key"

**Mensaje de Error:**
```
RuntimeException: No application encryption key has been specified.
```

**Causa:** La clave de encriptación no está configurada en `.env`

**Solución:**
```bash
# Generar clave
php artisan key:generate

# Verificar que .env tiene:
APP_KEY=base64:xxxxxxxxxxxx

# Luego limpiar cache
php artisan optimize:clear
```

---

### ❌ Error: "SQLSTATE[HY000]: General error: 1030 Got error..."

**Causa:** Base de datos no tiene espacio o está corrupta

**Solución:**
```bash
# Verificar integridad
php artisan migrate:status

# Reiniciar migraciones (solo desarrollo)
php artisan migrate:fresh
php artisan migrate:fresh --seed

# En producción: contactar DBA
```

---

### ❌ Error: "Method count does not exist"

**Mensaje:**
```
BadMethodCallException: Method count does not exist.
```

**Causa:** Relación Eloquent incorrecta

**Solución:**
```php
// ❌ MALO
$count = $animal->feedRecords->count();

// ✅ BUENO (optimizado)
$count = $animal->feedRecords()->count();
```

---

### ❌ Error: "CORS Error" o "Access-Control-Allow-Origin"

**Síntoma:** En console del navegador:
```
Access to XMLHttpRequest at 'http://api.domain/data' from origin
'http://domain' has been blocked by CORS policy
```

**Solución:**
```bash
# Si es API interna, usar ruta relativa
fetch('/api/analytics/dashboard-stats')  // ✅ Correcto
// NO: fetch('http://localhost:8000/api/...')

# Si necesitas CORS, instalar:
composer require fruitcake/laravel-cors
```

---

### ❌ Error: "Trying to access array offset on value of type null"

**Ubicación frecuente:** En Blade views (PDFs)

**Causa:** Variable no existe o es null

**Solución:**
```blade
{{-- ❌ Malo --}}
{{ $animal->health_records[0]->date }}

{{-- ✅ Bueno --}}
@if($animal->health_records->isNotEmpty())
  {{ $animal->health_records->first()->date }}
@endif

{{-- ✅ Alternativa corta --}}
{{ $animal->health_records->first()?->date ?? 'N/A' }}
```

---

## 🟠 PROBLEMAS MODERADOS

### ⚠️ Problema: PDFs se descargan pero vacíos

**Síntoma:** Archivo PDF descarga pero no tiene contenido

**Causas Posibles:**

1. **Memoria insuficiente**
   ```bash
   # Aumentar en php.ini
   memory_limit=256M
   
   # O en laravel:
   php_uname -s  # Ver SO
   ```

2. **Permisos en storage**
   ```bash
   chmod -R 777 storage/app
   chmod -R 777 storage/logs
   ```

3. **Blade syntax error**
   ```php
   // Verificar en routes/web.php que PDF se retorna correctamente
   return PDF::loadView('pdfs.animal_chart', ['animal' => $animal])
       ->stream();
   ```

**Diagnóstico:**
```bash
# Ver si hay error en log
tail -f storage/logs/laravel.log

# Probar manualmente
php artisan tinker
> $animal = Animal::first()
> View::make('pdfs.animal_chart', ['animal' => $animal])->render()
# Si hay error, lo mostrará aquí
```

---

### ⚠️ Problema: Gráficos cargan lentos o aparecen vacíos

**Síntoma:** Dashboard abre pero gráficos tardan o no muestran datos

**Causas Posibles:**

1. **API lenta**
   ```bash
   # Verificar tiempo de respuesta
   curl -i http://localhost:8000/api/analytics/dashboard-stats
   # Debería ser < 500ms
   ```

2. **Datos no existen**
   ```php
   // En tinker
   php artisan tinker
   > Animal::count()  // Debe ser > 0
   > HealthRecord::count()  // Debe ser > 0
   ```

3. **Componentes no compilados**
   ```bash
   npm run build
   php artisan optimize:clear
   ```

**Solución Paso a Paso:**
```bash
# 1. Verificar que hay datos
php artisan tinker
> Animal::count()

# 2. Verificar API en Postman/curl
curl http://localhost:8000/api/analytics/dashboard-stats

# 3. Verificar en navegador F12
# Network tab → ver si request está fallando
# Console → buscar errores

# 4. Si nada funciona
npm run dev  # Modo desarrollo con hot reload
php artisan serve  # Terminal separada
```

---

### ⚠️ Problema: Excel export no funciona

**Síntoma:** Clic en exportar y no pasa nada o error 500

**Causas Posibles:**

1. **Punto error: Tabla animals vacía**
   ```bash
   php artisan tinker
   > Animal::count()  # Debe ser > 0
   ```

2. **Permisos en storage**
   ```bash
   chmod -R 755 storage/
   chmod -R 755 public/
   ```

3. **Librería no activa**
   ```bash
   # Verificar que Excel está instalado
   composer show | grep excel
   # Debería mostrar: maatwebsite/excel
   ```

**Solución:**
```bash
# Reinstalar y cachear
composer require maatwebsite/excel
php artisan cache:clear
php artisan config:clear

# Luego probar en tinker
php artisan tinker
> \App\Exports\AnimalsExport::export()
```

---

### ⚠️ Problema: Estado online no se actualiza

**Síntoma:** Los usuarios siempre se muestran "offline"

**Causas Posibles:**

1. **Middleware no registrado**
   ```php
   // Verificar bootstrap/app.php
   // Debería tener TrackUserActivity en middleware
   ```

2. **La columna `status` no existe**
   ```bash
   php artisan migrate:status
   # Verificar que 2026_02_21_000000 está ✓
   ```

3. **Polling no actualiza**
   ```javascript
   // Verificar en navegador F12
   // Network tab → filtrar por "users"
   // Debería hacer requests cada 30 segundos
   ```

**Diagnóstico:**
```bash
# 1. Verificar middleware en bootstrap/app.php
grep -n "TrackUserActivity" bootstrap/app.php

# 2. Verificar tabla users
php artisan tinker
> User::first()->status
> User::first()->last_activity_at

# 3. Actualizar manualmente para probar
> User::first()->updateActivity('online')
> User::first()->isOnline()
```

**Solución Paso a Paso:**
1. Abrir `bootstrap/app.php`
2. Buscar la sección `->withMiddleware(function (Middleware $middleware) {`
3. Agregar si falta:
   ```php
   $middleware->web(append: [
       \App\Http\Middleware\TrackUserActivity::class,
   ]);
   ```
4. Ejecutar: `php artisan optimize:clear`
5. Refrescar navegador y prueba de nuevo

---

### ⚠️ Problema: Alertas no se crean

**Síntoma:** Tabla `alerts` vacía o no nueva

**Causas Posibles:**

1. **Job no se ejecuta**
   ```bash
   # Verificar cron (Linux)
   crontab -l | grep artisan
   # Debería mostrar línea de schedule:run
   ```

2. **Migración no ejecutada**
   ```bash
   php artisan migrate:status
   # Verificar 2026_02_21_000001 ✓
   ```

3. **Condiciones del job no se cumplen**
   ```php
   // Los animales deben existir primero
   php artisan tinker
   > Animal::count()  // Debe ser > 0
   ```

**Obligar Ejecución Manual:**
```bash
# Ejecutar job manualmente
php artisan tinker
> dispatch(new \App\Jobs\ProcessHealthAlerts());

# O con artisan
php artisan queue:work  # En otra terminal
```

---

## 🟡 PROBLEMAS LEVES

### ℹ️ Problema: Página lenta

**Síntoma:** Dashboard tarda en cargar

**Optimizaciones:**

1. **Activar eager loading**
   ```php
   // En AnalyticsController
   $animals = Animal::with('healthRecords', 'feedRecords')->get();
   // En lugar de
   $animals = Animal::all();  // Mal - hace N+1 queries
   ```

2. **Usar select() para reducir columnas**
   ```php
   User::select('id', 'name', 'email', 'status')->get();
   ```

3. **Agregar índices en BD**
   ```php
   // Ya en migraciones
   $table->index('animal_id');
   $table->index('user_id');
   ```

**Medir Rendimiento:**
```bash
# Usar Telescope (opcional)
composer require laravel/telescope

# Ver queries en desarrollo
DB::listen(function ($query) {
    echo $query->sql . "\n";
});
```

---

### ℹ️ Problema: "Trying to get property of non-object"

**Localización:** Normalmente en Blade views

**Causa:** Variable pasada es null

**Ejemplo Problemático:**
```blade
{{-- En animal_chart.blade.php --}}
{{ $animal->createdBy->name }}  {{-- Error si animal es null --}}
```

**Solución:**
```blade
{{-- Opción 1: Verificar si existe --}}
@if($animal)
  {{ $animal->createdBy->name ?? 'Sin asignar' }}
@endif

{{-- Opción 2: Usar null coalescing --}}
{{ $animal?->createdBy?->name ?? 'N/A' }}

{{-- Opción 3: En controlador --}}
// Asegurar que siempre viene
$animal = Animal::findOrFail($id);  // Lanza 404 si no existe
```

---

### ℹ️ Problema: Caracteres raros en Excel

**Síntoma:** En Excel salen caracteres como "Â", "ñ" aparece mal

**Causa:** Encoding UTF-8 no se aplicó

**Solución en AnimalsExport:**
```php
// Ya está agregado en la exportación:
->setFormat()->setShowGridlines(false);

// Si necesita más control:
class AnimalsExport {
    public function collection() {
        return Animal::all();
    }
    
    public function headings(): array {
        return ['ID', 'Arete', 'Sexo', ...];  // Asegura encoding
    }
}
```

---

## ✅ VALIDACIONES RÁPIDAS

### Verificar que todo está bien

```bash
# 1. Verificar migraciones
php artisan migrate:status
# Deberías ver dos nuevas migraciones con ✓

# 2. Verificar controladores
grep -r "class PDFController" app/Http/Controllers/

# 3. Verificar rutas
php artisan route:list | grep -E "pdf|analytics|users"

# 4. Verificar modelos
php artisan tinker
> User::first()->isOnline()  # Debería retornar true/false
> Alert::count()  # Debería retornar número

# 5. Verificar assets
ls -la public/build/  # Debería tener contenido

# 6. Verificar logs
tail -20 storage/logs/laravel.log  # No debería tener ERROR
```

---

## 📋 CHECKLIST PRE-DEPLOYMENT

```markdown
# Verificaciones finales antes de producción

**Seguridad:**
- [ ] .env no está en git (en .gitignore)
- [ ] APP_DEBUG=false en producción
- [ ] APP_KEY está configurada
- [ ] CORS está configurado correctamente
- [ ] Permisos de carpetas: 755 (archivos), 775 (carpetas)

**Rendimiento:**
- [ ] Índices en BD creados
- [ ] Lazy loading implementado
- [ ] Vite bundling activo
- [ ] Gzip compression enabled en servidor

**Datos:**
- [ ] Base de datos tiene datos de prueba
- [ ] Migraciones ejecutadas
- [ ] Seeders corrieron (si aplica)

**Frontend:**
- [ ] npm run build ejecutado
- [ ] public/build/ tiene contenido
- [ ] Componentes React compilan sin errors
- [ ] TypeScript without errors

**Backend:**
- [ ] composer dump-autoload ejecutado
- [ ] php artisan optimize:clear ejecutado
- [ ] Logs monitoreados
- [ ] Variables de entorno configuradas

**Testing:**
- [ ] PDF descargas correctamente
- [ ] Excel exporta con datos
- [ ] Gráficos cargan y muestran datos
- [ ] Usuarios aparecen online/offline
- [ ] Rutas protegidas por auth
```

---

## 🆘 SI NADA FUNCIONA

**Plan de Recuperación:**

```bash
# 1. Limpiar todo
php artisan optimize:clear
rm -rf storage/framework/cache/*
rm -rf storage/logs/*

# 2. Reinstalar dependencias
rm -rf vendor
rm -rf node_modules
composer install
npm install

# 3. Reconfigurar
php artisan key:generate
php artisan config:cache

# 4. Recrear BD
php artisan migrate:fresh --seed

# 5. Recompilar assets
npm run build

# 6. Verificar logs
tail -f storage/logs/laravel.log

# 7. Test básico
php artisan tinker
> Animal::count()
> User::count()
> exit
```

Si aún no funciona después de esto, revisar:
1. Versión PHP: `php --version` (debe ser 8.2+)
2. Versión Node: `node --version` (debe ser 18+)
3. Permisos de carpetas: `ls -la storage/`
4. MySQL running: `mysql -u root -p` 
5. Variables .env correctas: `cat .env | grep DB_`

---

## 📞 CONTACTO DEL SOPORTE

Para problemas específicos, proporcionar:
- Error completo (copiar del log o consola)
- Pasos para reproducir
- Comando que falló
- Resultado del: `php --version && npm --version && composer --version`
- Última línea del: `storage/logs/laravel.log`

**Recursos útiles:**
- [Laravel Docs](https://laravel.com/docs)
- [React Docs](https://react.dev)
- [Recharts Docs](https://recharts.org)
- [Tailwind Docs](https://tailwindcss.com/docs)

---

**Última actualización:** 21 de Febrero, 2026  
**Versión:** 1.0
