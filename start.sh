#!/bin/bash

echo "Ejecutando migraciones de la base de datos..."
# El flag --force es obligatorio en producción para que no pida confirmación interactiva
php artisan migrate --force

echo "Iniciando Apache..."
apache2-foreground