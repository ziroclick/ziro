#!/bin/bash
lsof -t -i:8787 | xargs -r kill -9
lsof -t -i:3000 | xargs -r kill -9
pkill -f "pnpm"
pkill -f "vite"
pkill -f "wrangler"
pkill -f "workerd"
echo "Killed all processes"
