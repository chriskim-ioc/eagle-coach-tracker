// Units API: list and save units. Only this file imports Firebase for units.
import { collection, doc, getDocs, setDoc, serverTimestamp, query, where } from 'firebase/firestore'
import { initializeFirebase } from '../firebase'
import type { Unit } from '@shared/types'
import { unitSchema } from '@shared/schemas'

/** Fetches all units owned by the current coach. */
export async function listUnits(coachId: string): Promise<Unit[]> {
  const { db } = initializeFirebase()
  const unitsRef = collection(db, 'units')
  const q = query(unitsRef, where('coachId', '==', coachId))
  const snapshot = await getDocs(q)
  
  return snapshot.docs.map((doc) => doc.data() as Unit)
}

/** Validates and saves a unit. Returns the saved unit or throws with Zod errors. */
export async function saveUnit(unit: Unit): Promise<Unit> {
  const validated = unitSchema.parse(unit)
  const { db } = initializeFirebase()
  const unitRef = doc(db, 'units', validated.id)
  
  await setDoc(unitRef, {
    ...validated,
    updatedAt: serverTimestamp(),
  }, { merge: true })
  
  return validated
}