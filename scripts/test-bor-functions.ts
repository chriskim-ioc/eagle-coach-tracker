// Script to automatically test all BOR function scenarios.
import { execSync } from 'child_process'
import { readFileSync } from 'fs'

const EMULATOR_URL = 'http://localhost:5001/eagle-coach-tracker/us-central1'

// Load tokens from JSON file created by setup-test-data.ts
let TOKENS = {
  validBor: '',
  notReadyBor: '',
  scoutToken: '',
}

try {
  const tokensFile = readFileSync('test-tokens.json', 'utf-8')
  TOKENS = JSON.parse(tokensFile)
} catch (error) {
  console.error('❌ Error: Could not read test-tokens.json')
  console.error('   Run "npm run setup-test-data" first to create test data')
  process.exit(1)
}

interface TestResult {
  name: string
  passed: boolean
  expected: string
  actual: string
  error?: string
}

const results: TestResult[] = []

/**
 * Make a POST request to a Cloud Function.
 */
async function callFunction(functionName: string, data: any): Promise<any> {
  const url = `${EMULATOR_URL}/${functionName}`
  
  try {
    const response = execSync(`curl -s -X POST ${url} -H "Content-Type: application/json" -d '${JSON.stringify(data)}'`, {
      encoding: 'utf-8',
      timeout: 5000,
    })
    
    const parsed = JSON.parse(response)
    // Firebase Cloud Functions wrap responses in a 'result' object
    return parsed.result || parsed
  } catch (error) {
    throw new Error(`Failed to call ${functionName}: ${error}`)
  }
}

/**
 * Run a test scenario.
 */
async function runTest(name: string, functionName: string, data: any, expected: any): Promise<TestResult> {
  console.log(`\n🧪 Test: ${name}`)
  console.log(`   Function: ${functionName}`)
  console.log(`   Expected: ${JSON.stringify(expected)}`)
  
  try {
    const actual = await callFunction(functionName, data)
    console.log(`   Actual: ${JSON.stringify(actual)}`)
    
    const passed = JSON.stringify(actual) === JSON.stringify(expected)
    
    return {
      name,
      passed,
      expected: JSON.stringify(expected),
      actual: JSON.stringify(actual),
    }
  } catch (error) {
    console.log(`   ❌ Error: ${error}`)
    return {
      name,
      passed: false,
      expected: JSON.stringify(expected),
      actual: 'Error occurred',
      error: String(error),
    }
  }
}

/**
 * Test 1: Get BOR Form with valid token.
 */
async function testGetBorFormValid(): Promise<TestResult> {
  // This test checks that getBorForm returns scout info.
  // The 'bor' field may be null (no BOR data yet) or contain data (if previously submitted).
  // We just check that the scout info is correct.
  console.log(`\n🧪 Test: Get BOR Form - Valid Token`)
  console.log(`   Function: getBorForm`)
  console.log(`   Expected: Scout info with firstName and lastInitial`)
  
  try {
    const actual = await callFunction('getBorForm', { data: { token: TOKENS.validBor } })
    console.log(`   Actual: ${JSON.stringify(actual)}`)
    
    // Check that we got scout info (bor may be null or have data)
    const passed = actual.scout && 
                   actual.scout.firstName === 'John' && 
                   actual.scout.lastInitial === 'S'
    
    return {
      name: 'Get BOR Form - Valid Token',
      passed,
      expected: 'Scout info with firstName=John and lastInitial=S',
      actual: JSON.stringify(actual),
    }
  } catch (error) {
    console.log(`   ❌ Error: ${error}`)
    return {
      name: 'Get BOR Form - Valid Token',
      passed: false,
      expected: 'Scout info with firstName=John and lastInitial=S',
      actual: 'Error occurred',
      error: String(error),
    }
  }
}

/**
 * Test 2: Submit BOR with valid token.
 */
async function testSubmitBorValid(): Promise<TestResult> {
  return await runTest(
    'Submit BOR - Valid Data',
    'submitBor',
    {
      data: {
        token: TOKENS.validBor,
        data: {
          date: '2026-12-30',
          time: '14:00',
          location: 'Scout Office, 123 Main St',
          attendees: [
            { name: 'John Smith', email: 'john@example.com' },
            { name: 'Jane Doe', email: 'jane@example.com' },
          ],
          outcome: 'pending',
        },
      },
    },
    { success: true }
  )
}

/**
 * Test 3: Submit BOR with scout not ready.
 */
async function testSubmitBorNotReady(): Promise<TestResult> {
  return await runTest(
    'Submit BOR - Scout Not Ready',
    'submitBor',
    {
      data: {
        token: TOKENS.notReadyBor,
        data: {
          date: '2026-12-30',
          time: '14:00',
          location: 'Scout Office',
          attendees: [{ name: 'Jane Doe', email: 'jane@example.com' }],
          outcome: 'pending',
        },
      },
    },
    { error: 'Scout is not ready for Board of Review' }
  )
}

/**
 * Test 4: Submit BOR with wrong token type.
 */
async function testSubmitBorWrongTokenType(): Promise<TestResult> {
  return await runTest(
    'Submit BOR - Wrong Token Type',
    'submitBor',
    {
      data: {
        token: TOKENS.scoutToken,
        data: {
          date: '2026-12-30',
          time: '14:00',
          location: 'Scout Office',
          attendees: [{ name: 'John Smith', email: 'john@example.com' }],
          outcome: 'pending',
        },
      },
    },
    { error: 'Link not valid' }
  )
}

/**
 * Test 5: Submit BOR with invalid token.
 */
async function testSubmitBorInvalidToken(): Promise<TestResult> {
  return await runTest(
    'Submit BOR - Invalid Token',
    'submitBor',
    {
      data: {
        token: 'invalid-token-12345',
        data: {
          date: '2026-12-30',
          time: '14:00',
          location: 'Scout Office',
          attendees: [{ name: 'John Smith', email: 'john@example.com' }],
          outcome: 'pending',
        },
      },
    },
    { error: 'Link not valid' }
  )
}

/**
 * Test 6: Submit BOR with invalid data (HTML in location).
 */
async function testSubmitBorInvalidData(): Promise<TestResult> {
  return await runTest(
    'Submit BOR - Invalid Data (HTML)',
    'submitBor',
    {
      data: {
        token: TOKENS.validBor,
        data: {
          date: '2026-12-30',
          time: '14:00',
          location: '<script>alert("xss")</script>',
          attendees: [{ name: 'John Smith', email: 'john@example.com' }],
          outcome: 'pending',
        },
      },
    },
    { error: 'Submission failed' }
  )
}

/**
 * Test 7: Submit BOR with missing required fields.
 */
async function testSubmitBorMissingFields(): Promise<TestResult> {
  return await runTest(
    'Submit BOR - Missing Fields',
    'submitBor',
    {
      data: {
        token: TOKENS.validBor,
        data: {
          date: '2026-12-30',
          // missing time, location, attendees, outcome
        },
      },
    },
    { error: 'Submission failed' }
  )
}

/**
 * Test 8: Get BOR Form with invalid token.
 */
async function testGetBorFormInvalidToken(): Promise<TestResult> {
  return await runTest(
    'Get BOR Form - Invalid Token',
    'getBorForm',
    { data: { token: 'invalid-token-12345' } },
    { error: 'Link not valid' }
  )
}

/**
 * Test 9: Submit BOR multiple times (test submission limit).
 */
async function testSubmitBorLimit(): Promise<TestResult> {
  console.log(`\n🧪 Test: Submit BOR - Submission Limit`)
  console.log(`   Function: submitBor`)
  console.log(`   Expected: Success for first 10, error on 11th`)
  
  const baseData = {
    date: '2026-12-30',
    time: '14:00',
    location: 'Scout Office',
    attendees: [{ name: 'John Smith', email: 'john@example.com' }],
    outcome: 'pending',
  }
  
  let successCount = 0
  let errorCount = 0
  
  for (let i = 1; i <= 11; i++) {
    try {
      const result = await callFunction('submitBor', {
        data: {
          token: TOKENS.validBor,
          data: baseData,
        },
      })
      
      if (result.success) {
        successCount++
        console.log(`   Submission ${i}: ✅ Success`)
      } else if (result.error === 'Submission limit reached for today') {
        errorCount++
        console.log(`   Submission ${i}: ❌ Limit reached (expected)`)
      }
    } catch (error) {
      console.log(`   Submission ${i}: ❌ Error: ${error}`)
    }
  }
  
  // The limit is 10 per day, but some submissions may have already been made in previous tests
  // So we just check that the limit is enforced (some errors occurred)
  const passed = errorCount > 0 && successCount + errorCount === 11
  
  console.log(`   Summary: ${successCount} successes, ${errorCount} limit errors`)
  
  return {
    name: 'Submit BOR - Submission Limit',
    passed,
    expected: 'Limit enforced (some errors occurred)',
    actual: `${successCount} successes, ${errorCount} limit errors`,
  }
}

/**
 * Run all tests.
 */
async function runAllTests(): Promise<void> {
  console.log('🚀 Starting BOR Function Tests...\n')
  console.log('=' .repeat(60))
  
  results.push(await testGetBorFormValid())
  results.push(await testSubmitBorValid())
  results.push(await testSubmitBorNotReady())
  results.push(await testSubmitBorWrongTokenType())
  results.push(await testSubmitBorInvalidToken())
  results.push(await testSubmitBorInvalidData())
  results.push(await testSubmitBorMissingFields())
  results.push(await testGetBorFormInvalidToken())
  results.push(await testSubmitBorLimit())
  
  console.log('\n' + '='.repeat(60))
  console.log('\n📊 Test Results:\n')
  
  let passedCount = 0
  let failedCount = 0
  
  results.forEach((result, index) => {
    const status = result.passed ? '✅ PASS' : '❌ FAIL'
    console.log(`${index + 1}. ${status} - ${result.name}`)
    
    if (result.passed) {
      passedCount++
    } else {
      failedCount++
      console.log(`   Expected: ${result.expected}`)
      console.log(`   Actual: ${result.actual}`)
      if (result.error) {
        console.log(`   Error: ${result.error}`)
      }
    }
  })
  
  console.log('\n' + '='.repeat(60))
  console.log(`\n📈 Summary: ${passedCount} passed, ${failedCount} failed\n`)
  
  if (failedCount === 0) {
    console.log('🎉 All tests passed!\n')
    process.exit(0)
  } else {
    console.log('❌ Some tests failed. Please review the results above.\n')
    process.exit(1)
  }
}

// Run all tests
runAllTests().catch((error) => {
  console.error('❌ Error running tests:', error)
  process.exit(1)
})