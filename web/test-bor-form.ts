// Test script to debug BOR page issue
import { getBorForm } from '../src/lib/api/public'

const token = 'zVxSRN2NHgLsOCU3WdG0mz55Qpq-Zv0muL6NuUDIg3g'

console.log('Testing BOR form with token:', token)
console.log('')

try {
  const response = await getBorForm(token)
  console.log('Response:', JSON.stringify(response, null, 2))
  
  if ('error' in response) {
    console.log('❌ Error:', response.error)
  } else {
    console.log('✅ Success!')
    console.log('Scout:', response.scout)
    console.log('BOR data:', response.bor)
  }
} catch (err) {
  console.error('❌ Exception:', err)
}