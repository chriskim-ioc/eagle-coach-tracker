#!/bin/bash
# Quick test script for BOR page

echo "=== BOR Page Quick Test ==="
echo ""

# Check if test-tokens.json exists
if [ ! -f "test-tokens.json" ]; then
    echo "❌ Error: test-tokens.json not found"
    echo "Run 'npm run setup-test-data' first"
    exit 1
fi

# Get tokens
VALID_BOR=$(cat test-tokens.json | jq -r '.validBor')
NOT_READY=$(cat test-tokens.json | jq -r '.notReadyBor')
SCOUT_TOKEN=$(cat test-tokens.json | jq -r '.scoutToken')

echo "📋 Available Tokens:"
echo ""
echo "1. Scout ready for BOR (John Smith):"
echo "   http://localhost:5173/b/$VALID_BOR"
echo ""
echo "2. Scout not ready (Jane Doe):"
echo "   http://localhost:5173/b/$NOT_READY"
echo ""
echo "3. Scout token (WRONG TYPE - will show 'Link not valid'):"
echo "   http://localhost:5173/b/$SCOUT_TOKEN"
echo ""

# Test the valid token
echo "🧪 Testing valid BOR token..."
RESPONSE=$(curl -s -X POST http://localhost:5001/eagle-coach-tracker/us-central1/getBorForm \
  -H "Content-Type: application/json" \
  -d "{\"data\": {\"token\": \"$VALID_BOR\"}}")

if echo "$RESPONSE" | grep -q '"scout"'; then
    echo "✅ Valid token works!"
    echo "   Response: $RESPONSE"
else
    echo "❌ Valid token failed!"
    echo "   Response: $RESPONSE"
    echo "   Make sure the emulator is running: npm run emulators"
fi

echo ""
echo "📝 Instructions:"
echo "1. Make sure emulator is running: npm run emulators"
echo "2. Make sure web server is running: cd web && npm run dev"
echo "3. Open one of the URLs above in your browser"
echo "4. Test the form by filling it out and submitting"
echo ""
echo "🎯 Recommended URL to test:"
echo "   http://localhost:5173/b/$VALID_BOR"