# Guía de Importación de Animales

## Descripción

La funcionalidad de importación permite cargar fácilmente múltiples animales al sistema desde un archivo CSV o Excel. Esto es útil para:

- **Carga inicial de datos** cuando comienzas a usar el sistema
- **Actualización masiva** de registros existentes
- **Integración** con otros sistemas de gestión

## Cómo Usar

### 1. Acceder a la Importación

1. Navega a **Inventario de Ganado** → **Importar**
2. Se abrirá un diálogo modal con las opciones de importación

### 2. Descargar Plantilla (Recomendado)

Haz clic en el botón **"📥 Download Template"** para descargar un archivo CSV de ejemplo con la estructura correcta.

### 3. Preparar tu Archivo

Puedes usar dos formatos:

#### Opción A: Archivo CSV
- Crea un archivo en Excel y guárdalo como `.csv`
- O usa un editor de texto y copia el contenido del ejemplo

#### Opción B: Archivo Excel
- Crea un archivo `.xlsx` o `.xls`
- El sistema lo procesará automáticamente

### 4. Estructura del Archivo

Tu archivo debe contener los siguientes campos:

| Campo | Requerido | Formato | Ejemplo |
|-------|-----------|---------|---------|
| **Ear Number** | ✅ Sí | Texto | 001, A001, VACA-001 |
| **Sex** | No | M/F, Male/Female, Macho/Hembra | M, F |
| **Birth Date** | No | DD/MM/YYYY | 15/01/2023 |
| **Birth Weight** | No | Número (kg) | 35.5 |
| **Weaning Weight** | No | Número (kg) | 50.2 |
| **One Year Weight** | No | Número (kg) | 120.0 |
| **Current Weight** | No | Número (kg) | 250.5 |
| **Current Weight Date** | No | DD/MM/YYYY | 15/02/2025 |
| **Status** | No | active/sold/deceased | active |
| **Mating Date** | No | DD/MM/YYYY | 10/12/2024 |
| **Insemination Date** | No | DD/MM/YYYY | 12/12/2024 |
| **Calving Date** | No | DD/MM/YYYY | 05/09/2025 |

### 5. Cargar el Archivo

1. Haz clic en el área de selección de archivos o arrastra tu archivo
2. Verifica el nombre del archivo
3. Haz clic en el botón **"Importar"**

### 6. Revisar Resultados

El sistema mostrará:
- ✅ Número de animales importados exitosamente
- ⚠️ Número de filas con errores (si las hay)
- 📋 Detalles específicos de cada error

## Características Importantes

### Actualización de Registros Existentes

Si importas un animal con un **Número de Oreja (Ear Number)** que ya existe:
- El sistema **actualizará** el registro existente
- No creará un duplicado
- Los datos existentes se sobrescribirán con los del archivo

### Manejo Automático de Datos

El sistema es inteligente y puede:
- Reconocer múltiples idiomas (inglés y español)
- Procesar diferentes formatos de fechas
- Convertir automáticamente texto a minúsculas donde sea apropiado
- Manejar números con comas o puntos

### Validaciones

El sistema valida automáticamente:
- Que el **Ear Number** (Número de Oreja) esté presente
- Que las **fechas** sean válidas
- Que los **pesos** sean números válidos
- Que el **sexo** y **estado** sean valores permitidos

## Ejemplos

### Ejemplo 1: CSV Básico

```csv
Ear Number,Sex,Birth Date,Current Weight,Status
001,M,15/01/2023,250.5,active
002,F,20/01/2023,240.0,active
003,M,25/01/2023,260.0,sold
```

### Ejemplo 2: CSV Completo

```csv
Ear Number,Sex,Birth Date,Birth Weight,Weaning Weight,One Year Weight,Current Weight,Current Weight Date,Status,Mating Date,Insemination Date,Calving Date
001,M,15/01/2023,35.5,50.2,120.0,250.5,15/02/2025,active,,,
002,F,20/01/2023,34.2,48.5,115.0,240.0,15/02/2025,active,10/12/2024,12/12/2024,
003,F,25/01/2023,36.1,52.0,125.0,260.0,15/02/2025,active,15/12/2023,17/12/2023,05/09/2024
```

## Requerimientos de Archivo

- **Tamaño máximo**: 10 MB
- **Formatos aceptados**: CSV, XLSX, XLS
- **Codificación**: UTF-8 (recomendado)
- **Separador**: Coma (,)

## Solución de Problemas

### "Formato de archivo no soportado"
- Asegúrate de usar `.csv`, `.xlsx` o `.xls`
- Evita formatos como `.txt`, `.ods`, etc.

### "Ear Number is required"
- Verifica que todos los animales tengan un número de oreja
- Este campo es obligatorio

### "Invalid date format"
- Usa el formato DD/MM/YYYY
- Ejemplo: **15/01/2023** (no 2023-01-15 o 01/15/2023)

### "Algunos animales no se importaron"
- Revisa la sección de **Errores** en los resultados
- Corrige los datos problemáticos

### El archivo se ve vacío

Si usas Excel:
1. Asegúrate de guardar como **CSV** (Delimitado por comas)
2. Los datos deben estar en la **primera hoja**
3. La primera fila debe contener los nombres de las columnas

## Consejos Útiles

✅ **DO:**
- Descarga la plantilla primero
- Usa el formato exacto especificado
- Verifica los datos antes de importar
- Ten un respaldo de tus datos originales

❌ **DON'T:**
- No uses caracteres especiales en "Ear Number"
- No mezcles formatos de fecha
- No dejes espacios extras en los campos
- No modifiques los nombres de las columnas

## Después de Importar

Una vez completada la importación:

1. **Verifica los datos** en la tabla de Inventario de Ganado
2. **Revisa los detalles** de algunos animales para confirmar
3. **Actualiza** manualmente cualquier campo que necesite ajuste
4. **Agrega registros de salud y alimentación** en la vista de detalles del animal

## Preguntas Frecuentes

**P: ¿Puede importar múltiples archivos a la vez?**
R: No, pero puedes importar un archivo a la vez. Combina tus datos en un único archivo si necesitas importar mucho volumen.

**P: ¿Qué sucede con los campos vacíos?**
R: Se ignoran. Solo se actualizan los campos que contienen datos.

**P: ¿Puedo importar datos parciales y completar el resto manualmente?**
R: Sí, es una forma común de usar la importación. Puedes importar solo números de oreja y peso, y completar otros datos después.

**P: ¿Existe un límite de animales por importación?**
R: No existe un límite específico, pero el archivo no puede exceder 10 MB.

## Contacto y Soporte

Si encuentras problemas:
1. Revisa esta guía en la sección de **Solución de Problemas**
2. Descarga la plantilla nuevamente
3. Verifica que tu archivo cumpla con los requisitos
