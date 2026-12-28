// API functions for scout operations: CRUD, requirements, and activity logging.
import { 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  setDoc, 
  updateDoc, 
  query, 
  where, 
  writeBatch,
  serverTimestamp 
} from 'firebase/firestore'
import { getDb } from '../firebase'
import type { Scout, Requirement } from '@shared/types'
import { REQUIREMENT_KEYS } from '@shared/constants'

export async function listScouts(coachId: string): Promise<Scout[]> {
  const db = getDb()
  const q = query(collection(db, 'scouts'), where('coachId', '==', coachId))
  const snapshot = await getDocs(q)
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Scout))
}

export async function getScout(scoutId: string): Promise<Scout | null> {
  const db = getDb()
  const docRef = doc(db, 'scouts', scoutId)
  const snapshot = await getDoc(docRef)
  return snapshot.exists() ? { id: snapshot.id, ...snapshot.data() } as Scout : null
}

export async function createScout(scoutData: Omit<Scout, 'id'>): Promise<string> {
  const db = getDb()
  const today = new Date().toISOString().split('T')[0]
  
  // First, create the scout document
  const scoutRef = doc(collection(db, 'scouts'))
  await setDoc(scoutRef, {
    ...scoutData,
    stageDates: {
      collecting_documents: today,
    },
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
  
  // Then create the 8 requirement documents
  REQUIREMENT_KEYS.forEach(key => {
    const reqRef = doc(db, 'scouts', scoutRef.id, 'requirements', key)
    setDoc(reqRef, {
      key,
      status: 'not_submitted',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
  })
  return scoutRef.id
}

export async function updateScout(scoutId: string, updates: Partial<Scout>): Promise<void> {
  const db = getDb()
  const scoutRef = doc(db, 'scouts', scoutId)
  await updateDoc(scoutRef, {
    ...updates,
    updatedAt: serverTimestamp(),
  })
}

export async function getRequirements(scoutId: string): Promise<Requirement[]> {
  const db = getDb()
  const q = collection(db, 'scouts', scoutId, 'requirements')
  const snapshot = await getDocs(q)
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Requirement))
}

export async function updateRequirement(scoutId: string, requirementId: string, updates: Partial<Requirement>, coachId: string): Promise<void> {
  const db = getDb()
  const reqRef = doc(db, 'scouts', scoutId, 'requirements', requirementId)
  await updateDoc(reqRef, {
    ...updates,
    updatedAt: serverTimestamp(),
    updatedBy: coachId,
  })
}

export async function addActivity(scoutId: string, requirementKey: string, oldStatus: string, newStatus: string, coachId: string): Promise<void> {
  const db = getDb()
  const activityRef = doc(collection(db, 'scouts', scoutId, 'activity'))
  await setDoc(activityRef, {
    requirementKey,
    oldStatus,
    newStatus,
    coachId,
    timestamp: serverTimestamp(),
  })
}

export async function advanceStage(scoutId: string, newStage: string, stageDate: string, coachId: string): Promise<void> {
  const db = getDb()
  const scoutRef = doc(db, 'scouts', scoutId)
  
  // Update scout stage and record the date
  await updateDoc(scoutRef, {
    stage: newStage,
    [`stageDates.${newStage}`]: stageDate,
    updatedAt: serverTimestamp(),
  })
  
  // If BOR passed, set eagle earned date
  if (newStage === 'bor_passed') {
    await updateDoc(scoutRef, {
      eagleEarnedDate: stageDate,
    })
  }
  
  // Log the stage change
  const activityRef = doc(collection(db, 'scouts', scoutId, 'activity'))
  await setDoc(activityRef, {
    type: 'stage_change',
    newStage,
    coachId,
    timestamp: serverTimestamp(),
  })
}