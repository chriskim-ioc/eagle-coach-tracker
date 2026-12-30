// Public status API: calls Cloud Functions for public status pages.
import { httpsCallable } from 'firebase/functions'
import { initializeFirebase } from '../firebase'

interface UnitScout {
  firstName: string
  lastInitial: string
  stage: string
  progress: {
    percent: number
    outstandingCount: number
  }
  needsCorrection: boolean
}

interface UnitStatus {
  unit: {
    troopNumber: string
    scouts: UnitScout[]
  }
}

interface BorAttendee {
  name: string
  email: string
}

interface BorData {
  date: string
  time: string
  location: string
  attendees: BorAttendee[]
  outcome: 'pending' | 'passed' | 'not_passed'
}

interface BorFormResponse {
  scout: {
    firstName: string
    lastInitial: string
    stage: string
  }
  bor: BorData | null
}

interface SubmitBorResponse {
  success: boolean
  error?: string
}

/** Calls getUnitStatus function to fetch unit status using a public token. */
export async function getUnitStatus(token: string): Promise<UnitStatus | { error: string }> {
  const { functions } = initializeFirebase()
  const getUnitStatusFn = httpsCallable<{ token: string }, UnitStatus | { error: string }>(functions, 'getUnitStatus')
  const result = await getUnitStatusFn({ token })
  return result.data
}

/** Calls revokeLink function to revoke a unit access token. */
export async function revokeUnitLink(unitId: string): Promise<void> {
  const { functions } = initializeFirebase()
  const revokeLinkFn = httpsCallable<{ type: string; targetId: string }, { success: boolean }>(functions, 'revokeLink')
  await revokeLinkFn({ type: 'unit', targetId: unitId })
}

/** Calls issueLink function to generate a new unit access token. */
export async function issueUnitLink(unitId: string): Promise<{ token: string }> {
  const { functions } = initializeFirebase()
  const issueLinkFn = httpsCallable<{ type: string; targetId: string }, { token: string }>(functions, 'issueLink')
  const result = await issueLinkFn({ type: 'unit', targetId: unitId })
  return result.data
}

/** Calls getBorForm function to fetch BOR form data using a public token. */
export async function getBorForm(token: string): Promise<BorFormResponse | { error: string }> {
  const { functions } = initializeFirebase()
  const getBorFormFn = httpsCallable<{ token: string }, BorFormResponse | { error: string }>(functions, 'getBorForm')
  const result = await getBorFormFn({ token })
  return result.data
}

/** Calls submitBor function to submit BOR data using a public token. */
export async function submitBor(token: string, data: BorData): Promise<SubmitBorResponse> {
  const { functions } = initializeFirebase()
  const submitBorFn = httpsCallable<{ token: string; data: BorData }, SubmitBorResponse>(functions, 'submitBor')
  const result = await submitBorFn({ token, data })
  return result.data
}