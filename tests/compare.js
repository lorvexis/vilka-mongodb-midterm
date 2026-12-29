// Compare a clean execution with the checked-in shell transcripts.
const fs = require('node:fs')
const assert = require('node:assert/strict')
const normalize = text => text.replace(/\s+/g,' ').trim()
const files = fs.readdirSync('queries/midterm').filter(f=>/^q\d\d_.*\.js$/.test(f))
assert.equal(files.length,14)
for (const file of files) {
  const expected = fs.readFileSync('docs/midterm/results/'+file.slice(0,3)+'.txt','utf8')
  const observed = fs.readFileSync('.tmp/'+file+'.txt','utf8')
  assert.equal(normalize(observed),normalize(expected),file)
}
console.log('All 14 results match the reference run.')
