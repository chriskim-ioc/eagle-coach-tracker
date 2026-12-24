// Seed coach script: creates coaches/{uid} document for testing.
// Usage: npx tsx scripts/seedCoach.ts --uid <uid> --name "<name>" --email <email> --role admin --emulator
import { initializeApp } from 'firebase-admin/app'
import { getFirestore } from 'firebase-admin/firestore'

interface SeedOptions {
  uid: string
  name: string
  email: string
  role: 'admin' | 'coach'
  emulator: boolean
  production: boolean
}

function parseArgs(): SeedOptions {
  const args = process.argv.slice(2)
  const options: Partial<SeedOptions> = {}
  
  for (let i = 0; i < args.length; i++) {
    const arg = args[i]
    if (arg === '--uid') options.uid = args[++i]
    else if (arg === '--name') options.name = args[++i]
    else if (arg === '--email') options.email = args[++i]
    else if (arg === '--role') options.role = args[++i] as 'admin' | 'coach'
    else if (arg === '--emulator') options.emulator = true
    else if (arg === '--production') options.production = true
  }
  
  if (!options.uid || !options.name || !options.email || !options.role) {
    console.error('Missing required arguments: --uid, --name, --email, --role')
    process.exit(1)
  }
  
  if (!options.emulator && !options.production) {
    console.error('Must specify either --emulator or --production')
    process.exit(1)
  }
  
  return options as SeedOptions
}

async function seedCoach(options: SeedOptions) {
  if (options.emulator) {
    process.env.FIRESTORE_EMULATOR_HOST = 'localhost:8080'
  } else if (!options.production) {
    console.error('Refusing to run without --emulator or --production flag')
    process.exit(1)
  }
  
  initializeApp({ projectId: 'eagle-coach-tracker' })
  const db = getFirestore()
  
  const coachData = {
    name: options.name,
    email: options.email,
    role: options.role,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
  
  await db.collection('coaches').doc(options.uid).set(coachData)
  
  console.log(`Created coach document: coaches/${options.uid}`)
  console.log(JSON.stringify(coachData, null, 2))
}

const options = parseArgs()
seedCoach(options).catch((error) => {
  console.error('Error seeding coach:', error)
  process.exit(1)
})