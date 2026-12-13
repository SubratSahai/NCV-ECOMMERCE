#!/usr/bin/env bash
set -e

echo "=== Pulling latest code from GitHub ==="
git pull origin main

echo "=== Updating Backend ==="
cd backend
npm install
npm run migrate
npm run build

echo "=== Updating Frontend ==="
cd ../frontend
npm install
npm run build

echo "=== Reloading PM2 processes ==="
cd ..
pm2 restart ecosystem.config.js --update-env || pm2 start ecosystem.config.js
pm2 save

echo "=== Deployment updated successfully! ==="
