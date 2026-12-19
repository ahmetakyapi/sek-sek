// Test helper for tests/araclar.test.ts: a "step" that prints, then hangs (or fails) on request, so the runner's timeout and
// failure handling can be exercised without a real solver.
const [mode = 'uyu'] = process.argv.slice(2)
console.log(`adım başladı: ${mode}`)
if (mode === 'fail-satiri') console.log('FAIL deneme: satırla düşen adım')
if (mode === 'kod') process.exit(3)
if (mode === 'uyu') setTimeout(() => console.log('bitti'), 60_000)
