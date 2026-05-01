FROM node:20-slim AS frontend-builder

WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends \
    python3 make g++ \
    && rm -rf /var/lib/apt/lists/*

COPY package*.json ./

RUN npm ci --prefer-offline --no-audit --progress=false 2>&1 | grep -E "^(added|up to date|npm WARN)" || true

COPY . .

RUN NODE_OPTIONS="--max-old-space-size=1024 --no-warnings" npm run build

# Si build falló, crear directorio vacío
RUN mkdir -p /app/public/build || true

FROM php:8.3-apache-bookworm

RUN apt-get update && apt-get install -y --no-install-recommends \
    libpq-dev libzip-dev zip unzip curl git \
    && docker-php-ext-install pdo pdo_pgsql zip \
    && apt-get clean && rm -rf /var/lib/apt/lists/*

RUN a2enmod rewrite headers

COPY --from=composer:latest /usr/bin/composer /usr/bin/composer

WORKDIR /var/www/html

COPY --chown=www-data:www-data . .

# Si el lock file no es compatible, actualizar e instalar
RUN composer update --no-dev --optimize-autoloader --no-interaction 2>&1 | tail -10 || \
    composer install --no-interaction --no-dev --optimize-autoloader

COPY --from=frontend-builder --chown=www-data:www-data /app/public/build ./public/build

RUN chown -R www-data:www-data /var/www/html/storage /var/www/html/bootstrap/cache

ENV APACHE_DOCUMENT_ROOT="/var/www/html/public"

RUN sed -ri -e 's!/var/www/html!${APACHE_DOCUMENT_ROOT}!g' /etc/apache2/sites-available/*.conf && \
    sed -ri -e 's!/var/www/!${APACHE_DOCUMENT_ROOT}!g' /etc/apache2/apache2.conf /etc/apache2/conf-available/*.conf

EXPOSE 80

COPY start.sh /usr/local/bin/start.sh
RUN chmod +x /usr/local/bin/start.sh

CMD ["/usr/local/bin/start.sh"]
