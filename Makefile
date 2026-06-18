.PHONY: format format-php format-eslint format-prettier fresh test-prepare test coverage coverage-html commit sync ci check-file-length build build-customer build-admin build-seller valet-setup

format: format-php format-eslint format-prettier

format-php:
	./vendor/bin/pint

format-eslint:
	npm exec -- eslint "resources/js" --ext .js,.jsx,.ts,.tsx --fix

format-prettier:
	npm exec -- prettier --write "resources/js/**/*.{js,jsx,ts,tsx}" "resources/views/**/*.blade.php"

fresh:
	php artisan migrate:fresh --seed --force

test-prepare:
	php artisan migrate:fresh --seed --env=testing

test:
	php artisan test --env=testing

coverage:
	XDEBUG_MODE=coverage ./vendor/bin/phpunit --coverage-text

coverage-html:
	mkdir -p public/coverage
	XDEBUG_MODE=coverage ./vendor/bin/phpunit --coverage-html public/coverage --coverage-text

commit: format
	git add . && git commit -m "Auto commit" && git push

sync:
	git pull && make commit

ci:
	php artisan down
	COMPOSER_ALLOW_SUPERUSER=1 composer install
	npm install
	npm run build
	php artisan migrate --force
	php artisan optimize
	php artisan queue:restart
	php artisan up

build:
	bash scripts/build-all.sh

build-customer:
	bash scripts/build-all.sh --only=customer

build-admin:
	bash scripts/build-all.sh --only=admin

build-seller:
	bash scripts/build-all.sh --only=seller

valet-setup:
	@echo "Linking admin.ec.test and seller.ec.test in Valet…"
	mkdir -p admin/dist seller/dist
	cd admin/dist  && valet link admin.ec
	cd seller/dist && valet link seller.ec
	valet secure admin.ec
	valet secure seller.ec
	@echo "Done. Visit https://admin.ec.test and https://seller.ec.test"

500:
	@echo "Scanning for PHP/JS/JSX files over 500 lines..."
	@set -e; \
	LONG_FILES=$$(find . \( -path './vendor/*' -o -path './node_modules/*' -o -path './storage/*' -o -path './bootstrap/cache/*' -o -path './public/*' -o -path './build/*' -o -path './workdir/*' -o -path './frontend/*' \) -prune -o -type f \( -name '*.php' -o -name '*.js' -o -name '*.jsx' \) -print0 | xargs -0 wc -l | awk '$$2!="total" && $$1>500 {printf "%s\t%s\n", $$1, $$2}'); \
	if [ -n "$$LONG_FILES" ]; then \
		echo "Found files exceeding 500 lines (line count	path):"; \
		echo "$$LONG_FILES"; \
		exit 1; \
	else \
		echo "No files exceed 500 lines."; \
	fi
