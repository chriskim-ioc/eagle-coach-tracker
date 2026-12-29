#!/bin/bash

# Script to clean up test data and run BOR function tests.

echo "🧹 Cleaning up test data..."
echo ""

npm run cleanup-test-data

echo ""
echo "✅ Test data cleaned up"
echo ""

echo "📦 Setting up fresh test data..."
echo ""

npm run setup-test-data

echo ""
echo "✅ Test data ready"
echo ""

echo "🧪 Running BOR function tests..."
echo ""

npm run test-bor-functions