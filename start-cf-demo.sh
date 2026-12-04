#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$ROOT_DIR"

BACKEND_PID=""
cleanup() {
  echo ""
  echo "[demo] 正在停止后端服务..."
  if [[ -n "$BACKEND_PID" ]] && kill -0 "$BACKEND_PID" 2>/dev/null; then
    kill "$BACKEND_PID" 2>/dev/null || true
  fi
}
trap cleanup EXIT INT TERM

echo "[1/3] 检查 MongoDB (27017)..."
if ! (echo >/dev/tcp/127.0.0.1/27017) 2>/dev/null; then
  if command -v docker >/dev/null 2>&1; then
    echo "[demo] 27017 未监听，尝试用 Docker 启动 MongoDB..."
    if docker ps -a --format '{{.Names}}' | grep -qx "eshop-mongo"; then
      docker start eshop-mongo >/dev/null
    else
      docker run -d --name eshop-mongo -p 27017:27017 mongo:7 >/dev/null
    fi
    sleep 3
  else
    echo "错误: MongoDB(27017) 未运行且未检测到 docker，请先启动 MongoDB。"
    exit 1
  fi
fi

if [[ "${SKIP_SEED:-0}" != "1" ]]; then
  echo "[demo] 初始化/同步演示数据 (seed.js)..."
  (cd "$ROOT_DIR/backend" && node scripts/seed.js) || true
fi

echo "[2/3] 启动单端口服务 (前端 + API + 图片 + Socket.IO，端口 8000)..."
(cd "$ROOT_DIR/backend" && node server.js) &
BACKEND_PID=$!

for i in $(seq 1 30); do
  if curl -fsS http://127.0.0.1:8000/test >/dev/null 2>&1; then
    echo "[demo] 服务已就绪: http://127.0.0.1:8000"
    break
  fi
  if ! kill -0 "$BACKEND_PID" 2>/dev/null; then
    echo "错误: 后端启动失败，请检查上方日志。"
    exit 1
  fi
  sleep 1
done

echo "[3/3] 启动公网隧道..."
echo ""
echo "=== 演示测试账号 ==="
echo "  买家:   user@example.com     / user123"
echo "  卖家:   seller11@example.com / seller123  (Cosmetics & Care 彩妆店)"
echo "  管理员: admin@example.com    / admin123"
echo "===================="
echo ""

if [[ "${TUNNEL:-pinggy}" == "pinggy" ]]; then
  echo "[demo] 使用 Pinggy HTTPS 隧道（按 Ctrl+C 结束）..."
  ssh -p 443 -o StrictHostKeyChecking=no -o ServerAliveInterval=30 -R0:127.0.0.1:8000 a.pinggy.io
elif [[ "${TUNNEL:-}" == "ssh" ]]; then
  echo "[demo] 使用 localhost.run SSH 隧道（按 Ctrl+C 结束）..."
  ssh -o StrictHostKeyChecking=no -R 80:127.0.0.1:8000 nokey@localhost.run
else
  CLOUDFLARED_BIN="$(command -v cloudflared || echo "$HOME/.local/bin/cloudflared")"
  if [[ -x "$CLOUDFLARED_BIN" ]]; then
    echo "[demo] 直连启动 Cloudflare Quick Tunnel (HTTP/2，绕过系统代理)..."
    if ! env -u http_proxy -u https_proxy -u HTTP_PROXY -u HTTPS_PROXY -u ALL_PROXY -u all_proxy \
      "$CLOUDFLARED_BIN" tunnel --protocol http2 --url http://127.0.0.1:8000; then
      echo ""
      echo "[demo] Cloudflare Quick Tunnel 失败，自动切换至 Pinggy HTTPS 隧道..."
      ssh -p 443 -o StrictHostKeyChecking=no -o ServerAliveInterval=30 -R0:127.0.0.1:8000 a.pinggy.io
    fi
  else
    ssh -p 443 -o StrictHostKeyChecking=no -o ServerAliveInterval=30 -R0:127.0.0.1:8000 a.pinggy.io
  fi
fi
