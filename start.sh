#!/bin/bash

# Nota: Las migraciones deben ejecutarse desde CI/CD o manualmente
# NO recomendamos ejecutarlas en el entrypoint del contenedor en producción

echo "Iniciando Apache..."
apache2-foreground