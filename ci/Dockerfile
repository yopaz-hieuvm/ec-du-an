# =====================
# Build React (Vite)
# =====================
FROM node:18 AS node_builder

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

# copy env (SIT example)
COPY .env.sit.example .env

RUN npm run build


# =====================
# PHP (Laravel)
# =====================
FROM php:8.3-cli

RUN apt-get update && apt-get install -y \
    git curl zip unzip \
    libpng-dev libonig-dev libxml2-dev libzip-dev \
    libicu-dev libssl-dev gettext \
    && docker-php-ext-install \
        mbstring \
        mysqli \
        pdo \
        pdo_mysql \
        gettext \
        intl \
        zip
RUN pecl install redis && docker-php-ext-enable redis

COPY --from=composer:latest /usr/bin/composer /usr/bin/composer

WORKDIR /var/www

COPY . .

# Copy React build
COPY --from=node_builder /app/public/build /var/www/public/build

ENV COMPOSER_ALLOW_SUPERUSER=1

RUN rm -rf bootstrap/cache/*
RUN composer install --no-dev --optimize-autoloader --no-scripts

RUN chown -R www-data:www-data /var/www

EXPOSE 8000

CMD ["php", "artisan", "serve", "--host=0.0.0.0", "--port=8000"]
