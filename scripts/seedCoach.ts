// Seed coach script: creates coaches/{uid} document for testing.
// Usage: npx tsx scripts/seedCoach.ts --email <email> --name "<name>" --role <role> --emulator
import { initializeApp } from 'firebase-admin/app'
import { getAuth } from 'firebase-admin/auth'
import { getFirestore } from 'firebase-admin/firestore'

interface SeedOptions {
  email?: string
  uid?: string
  name: string
  role: 'admin' | 'coach'
  emulator: boolean
  production: boolean
}

function parseArgs(): SeedOptions {
  const args = process.argv.slice(2)
  const options: Partial<SeedOptions> = {}

  for (let i = 0; i < args.length; i++) {
    const arg = args[i]
    if (arg === '--email') options.email = args[++i]
    else if (arg === '--uid') options.uid = args[++i]
    else if (arg === '--name') options.name = args[++i]
    else if (arg === '--role') options.role = args[++i] as 'admin' | 'coach'
    else if (arg === '--emulator') options.emulator = true
    else if (arg === '--production') options.production = true
  }

  if (!options.name || !options.role) {
    console.error('Missing required arguments: --name, --role')
    process.exit(1)
  }

  if (!options.email && !options.uid) {
    console.error('Must provide either --email or --uid')
    process.exit(1)
  }

  if (!options.emulator && !options.production) {
    console.error('Must specify either --emulator or --production')
    process.exit(1)
  }

  return options as SeedOptions
}

async function findUidByEmail(email: string): Promise<string> {
  const auth = getAuth()
  const users = await auth.listUsers(1000)
  const user = users.users.find(u => u.email === email)
  if (!user) {
    console.error(`No user found with email: ${email}`)
    console.error('Sign in with the emulator first to create the user.')
    process.exit(1)
  }
  return user.uid
}

async function seedCoach(options: SeedOptions) {
  if (options.emulator) {
    process.env.FIRESTORE_EMULATOR_HOST = 'localhost:8080'
    process.env.FIREBASE_AUTH_EMULATOR_HOST = 'localhost:9099'
  }

  initializeApp({ projectId: 'eagle-coach-tracker' })
  const db = getFirestore()

  let uid = options.uid
  if (!uid && options.email) {
    uid = await findUidByEmail(options.email)
    console.log(`Found uid for ${options.email}: ${uid}`)
  }

  const coachData = {
    name: options.name,
    email: options.email || '',
    role: options.role,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }

  await db.collection('coaches').doc(uid).set(coachData)

  console.log(`Created coach document: coaches/${uid}`)
  console.log(JSON.stringify(coachData, null, 2))
}

const options = parseArgs()
seedCoach(options).catch((error) => {
  console.error('Error seeding coach:', error)
  process.exit(1)
})