FROM php:8.3-apache

# 1. Instalar Node.js (necesario para React/Vite) y dependencias de PostgreSQL
RUN curl -fsSL https://deb.nodesource.com/setup_20.x | bash - \
    && apt-get update && apt-get install -y \
    nodejs \
    libpq-dev \
    libzip-dev \
    zip \
    unzip \
    && docker-php-ext-install pdo pdo_pgsql zip

# 2. Habilitar mod_rewrite de Apache
RUN a2enmod rewrite

# 3. Instalar Composer
COPY --from=composer:latest /usr/bin/composer /usr/bin/composer

# 4. Establecer el directorio de trabajo
WORKDIR /var/www/html

# 5. Copiar los archivos de tu proyecto
COPY . .

# 6. Instalar dependencias de Laravel (Backend)
RUN composer install --optimize-autoloader --no-dev

# 7. Instalar dependencias de Node.js y compilar la interfaz de React (Frontend)
RUN npm install
RUN npm run build

# 8. Configurar permisos para que Laravel pueda crear sus archivos
RUN chown -R www-data:www-data /var/www/html/storage /var/www/html/bootstrap/cache

# 9. Modificar la configuración de Apache para apuntar el tráfico a la carpeta /public
ENV APACHE_DOCUMENT_ROOT /var/www/html/public
RUN sed -ri -e 's!/var/www/html!${APACHE_DOCUMENT_ROOT}!g' /etc/apache2/sites-available/*.conf
RUN sed -ri -e 's!/var/www/!${APACHE_DOCUMENT_ROOT}!g' /etc/apache2/apache2.conf /etc/apache2/conf-available/*.conf

# 10. Abrir el puerto 80 para Render
EXPOSE 80

# 11. Copiar script de inicio y dar permisos de ejecución
COPY start.sh /usr/local/bin/start.sh
RUN chmod +x /usr/local/bin/start.sh

# 12. Ejecutar el script al iniciar el contenedor
CMD ["start.sh"]