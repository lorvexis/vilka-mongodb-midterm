// Run in file order once on the baseline, capturing the actual mongosh responses.
const fs = require('node:fs')
const { run, uri, command } = require('./common')
const folder = 'queries/midterm'
run(async (db) => {
  if (
    (await db.collection('orders').findOne({ _id: 'O90001' })) ||
    !(await db.collection('orders').findOne({ _id: 'O80421', status: 'ready' }))
  )
    throw Error('Start with a fresh baseline. See README.')
  fs.mkdirSync('.tmp', { recursive: true })
  for (const file of fs.readdirSync(folder).sort()) {
    const result = command('mongosh', [
      uri,
      '--quiet',
      '--file',
      folder + '/' + file,
    ]).trim()
    console.log(file + '\n' + result)
    fs.writeFileSync('.tmp/' + file + '.txt', result + '\n')
  }
})
