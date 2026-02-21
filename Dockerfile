FROM php:8.3-apache

# 1. Instalar dependencias para PostgreSQL (Supabase) y utilidades zip
RUN apt-get update && apt-get install -y \
    libpq-dev \
    libzip-dev \
    zip \
    unzip \
    && docker-php-ext-install pdo pdo_pgsql zip

# 2. Habilitar mod_rewrite de Apache para las rutas internas de Laravel
RUN a2enmod rewrite

# 3. Instalar Composer
COPY --from=composer:latest /usr/bin/composer /usr/bin/composer

# 4. Establecer el directorio de trabajo
WORKDIR /var/www/html

# 5. Copiar los archivos de tu proyecto
COPY . .

# 6. Instalar dependencias de Laravel
RUN composer install --optimize-autoloader --no-dev

# 7. Configurar permisos para que Laravel pueda crear sus archivos de caché y sesión
RUN chown -R www-data:www-data /var/www/html/storage /var/www/html/bootstrap/cache

# 8. Modificar la configuración de Apache para apuntar el tráfico a la carpeta /public
ENV APACHE_DOCUMENT_ROOT /var/www/html/public
RUN sed -ri -e 's!/var/www/html!${APACHE_DOCUMENT_ROOT}!g' /etc/apache2/sites-available/*.conf
RUN sed -ri -e 's!/var/www/!${APACHE_DOCUMENT_ROOT}!g' /etc/apache2/apache2.conf /etc/apache2/conf-available/*.conf

# 9. Abrir el puerto 80 para que Render escuche el tráfico
EXPOSE 80