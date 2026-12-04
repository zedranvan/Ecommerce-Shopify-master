#!/usr/bin/env bash
# 在 Docker 里的 MongoDB 中创建 ecommerce_shopify 库（若容器未启动则先启动）
set -e

CONTAINER=""
for name in 2026eshop-mongo-1 eshop-mongo mongo; do
  if docker ps -a --format '{{.Names}}' | grep -qx "$name"; then
    CONTAINER="$name"
    break
  fi
done

if [ -z "$CONTAINER" ]; then
  echo "未找到 MongoDB 容器。请先启动 Mongo，例如："
  echo "  docker start 2026eshop-mongo-1"
  echo "或用 docker run -d -p 27017:27017 --name mongo mongo:7"
  exit 1
fi

echo "使用容器: $CONTAINER"
docker start "$CONTAINER" 2>/dev/null || true
sleep 2

echo "创建数据库 ecommerce_shopify ..."
docker exec "$CONTAINER" mongosh --quiet --eval "
  db = db.getSiblingDB('ecommerce_shopify');
  db.createCollection('_init');
  print('OK: 数据库 ecommerce_shopify 已创建');
"

echo "完成。"
