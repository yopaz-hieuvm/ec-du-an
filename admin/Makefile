deploy:
	npm run build
	mc mirror --overwrite --remove --attr "Cache-Control=public,max-age=31536000,immutable" dist minio/admin
