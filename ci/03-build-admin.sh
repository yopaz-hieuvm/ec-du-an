#!/bin/bash

cd admin
npm install
npm run build
mc mirror --overwrite --remove --attr "Cache-Control=public,max-age=31536000,immutable" admin/dist minio/admin
