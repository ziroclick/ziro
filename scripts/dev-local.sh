#!/bin/bash
# ZIRO Local Development Server
# Starts all services with proper domain configuration
# Usage: ./scripts/dev-local.sh

set -e

echo "🚀 Starting ZIRO Local Development Environment"
echo "================================================"

# Kill any existing processes on our ports
echo "🧹 Cleaning up existing processes..."
lsof -ti:4173 | xargs kill -9 2>/dev/null || true
lsof -ti:4178 | xargs kill -9 2>/dev/null || true
lsof -ti:8787 | xargs kill -9 2>/dev/null || true

# Wait a moment for ports to free
sleep 1

echo ""
echo "📦 Building applications..."
echo ""

# Build web app
echo "Building Web App..."
cd apps/web && npm run build && cd ../..

# Build admin app
echo "Building Admin App..."
cd apps/admin && npm run build && cd ../..

echo ""
echo "🌐 Starting servers..."
echo ""

# Start API (if wrangler is available)
if command -v wrangler &> /dev/null; then
    echo "Starting API on http://api.ziro.local:8787"
    cd packages/api && wrangler dev --port 8787 &
    API_PID=$!
    cd ../..
    sleep 2
fi

# Start Web on port 4173 (ziro.local, www.ziro.local, templates.ziro.local, demo.ziro.local)
echo "Starting Web on http://ziro.local:4173"
cd apps/web && npm run preview -- --port 4173 --host 0.0.0.0 &
WEB_PID=$!
cd ../..

# Start Admin on port 4178 (admin.ziro.local)
echo "Starting Admin on http://admin.ziro.local:4178"
cd apps/admin && PUBLIC_API_URL=http://api.ziro.local:8787 npm run preview -- --port 4178 --host 0.0.0.0 &
ADMIN_PID=$!
cd ../..

echo ""
echo "================================================"
echo "✅ ZIRO Local Development Ready!"
echo ""
echo "🌐 Available URLs:"
echo "   Main Site:     http://ziro.local:4173"
echo "   Templates:     http://templates.ziro.local:4173"
echo "   Demo Tenant:   http://demo.ziro.local:4173"
echo "   Admin Panel:   http://admin.ziro.local:4178"
echo "   API:           http://api.ziro.local:8787"
echo ""
echo "📝 Make sure /etc/hosts has these entries:"
echo "   127.0.0.1 ziro.local"
echo "   127.0.0.1 www.ziro.local"
echo "   127.0.0.1 admin.ziro.local"
echo "   127.0.0.1 api.ziro.local"
echo "   127.0.0.1 templates.ziro.local"
echo "   127.0.0.1 demo.ziro.local"
echo ""
echo "Press Ctrl+C to stop all services"
echo "================================================"

# Wait for any process to exit
wait
