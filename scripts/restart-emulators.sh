#!/bin/bash
# Script to restart Firebase emulators and clear cache

echo "=== Firebase Emulator Restart Script ==="
echo ""
echo "1. Stopping any running emulators..."
pkill -f "firebase emulators" || true
sleep 2

echo ""
echo "2. Clearing emulator cache..."
rm -rf .firebase/emulator-cache 2>/dev/null || true

echo ""
echo "3. Building functions..."
cd functions && npm run build
cd ..

echo ""
echo "4. Starting emulators..."
echo "   (Press Ctrl+C to stop)"
echo ""
npm run emulators