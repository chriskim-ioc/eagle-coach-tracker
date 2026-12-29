# Restart Emulators Script

## Quick Start

To restart the emulators with updated functions:

```bash
cd /Users/chriskim/Developer/eagle-coach-tracker
./scripts/restart-emulators.sh
```

Or manually:

```bash
# Stop existing emulators
pkill -f "firebase emulators"

# Wait a moment
sleep 2

# Start emulators
npm run emulators
```

## What the Script Does

The `restart-emulators.sh` script:

1. Stops any running emulator processes
2. Clears the emulator cache
3. Rebuilds the functions
4. Starts the emulators

## Why This Is Needed

When you add new Cloud Functions (like `getBorForm` and `submitBor`), you need to:

1. **Compile the functions**: `npm run build` in the functions directory
2. **Restart the emulator**: So it picks up the new functions
3. **Verify the functions are deployed**: Check that the functions appear in the emulator

## Complete Testing Workflow

```bash
# 1. Restart emulators (this rebuilds functions and restarts)
./scripts/restart-emulators.sh

# 2. Wait for "All emulators ready" message

# 3. Set up test data (in another terminal)
npm run setup-test-data

# 4. Run automated tests
npm run test-bor-functions

# 5. Clean up when done
npm run cleanup-test-data
```

## Troubleshooting

### Issue: "Function us-central1-getBorForm does not exist"

**Cause**: Functions haven't been compiled or emulator wasn't restarted
**Solution**: 
```bash
cd functions
npm run build
cd ..
./scripts/restart-emulators.sh
```

### Issue: "Port 5001 is not open"

**Cause**: Another emulator instance is running
**Solution**:
```bash
pkill -f "firebase emulators"
sleep 2
npm run emulators
```

### Issue: Emulator won't start

**Cause**: Port conflicts or cache issues
**Solution**:
```bash
./scripts/restart-emulators.sh
```

## Manual Steps if Script Doesn't Work

If the script doesn't work, try these manual steps:

```bash
# 1. Stop emulators
pkill -f "firebase emulators"

# 2. Wait
sleep 2

# 3. Clear cache
rm -rf .firebase/emulator-cache

# 4. Build functions
cd functions
npm run build
cd ..

# 5. Start emulators
npm run emulators
```

## Verifying Functions Are Deployed

After restarting the emulator, verify the functions are available:

```bash
# Test ping function (should always work)
curl http://localhost:5001/eagle-coach-tracker/us-central1/ping

# Test getBorForm (should return error, not "function does not exist")
curl -X POST http://localhost:5001/eagle-coach-tracker/us-central1/getBorForm \
  -H "Content-Type: application/json" \
  -d '{"data": {"token": "test"}}'
```

Expected responses:
- `ping`: `{"message":"pong"}`
- `getBorForm`: `{"error":"Link not valid"}` (not "function does not exist")

## Summary

The key steps are:
1. ✅ Compile functions: `cd functions && npm run build`
2. ✅ Restart emulator: `./scripts/restart-emulators.sh` or `npm run emulators`
3. ✅ Verify functions are deployed: Check with curl
4. ✅ Run tests: `npm run test-bor-functions`

Happy testing! 🎉