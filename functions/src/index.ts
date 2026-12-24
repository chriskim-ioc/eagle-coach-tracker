// Entry point for Cloud Functions. ping is a connectivity test used during setup.
import { onCall } from 'firebase-functions/v2/https'
import { setGlobalOptions } from 'firebase-functions/v2'

setGlobalOptions({ region: 'us-central1', maxInstances: 10 })

/** Returns a hello-world payload used to confirm the emulator and function wiring work. */
export const ping = onCall(() => ({ ok: true, time: new Date().toISOString() }))