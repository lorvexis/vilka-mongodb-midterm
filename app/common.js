const { MongoClient } = require('mongodb')
const { execFileSync } = require('node:child_process')
const uri = process.env.MONGODB_URI
if (!uri) throw Error('Set MONGODB_URI in .env')
const client = new MongoClient(uri, { serverSelectionTimeoutMS: 5000 })
const db = client.db()
if (!/^vilka_midterm(_[a-z0-9]+)?$/.test(db.databaseName))
  throw Error('Select a dedicated vilka_midterm database in the URI.')
async function run(task) {
  try {
    await client.connect()
    await task(db)
  } catch (e) {
    console.error(e.message.replaceAll(uri, '[URI]'))
    process.exitCode = 1
  } finally {
    await client.close()
  }
}
function command(tool, args) {
  try {
    return execFileSync(tool, args, {
      encoding: 'utf8',
      windowsHide: true,
      stdio: ['ignore', 'pipe', 'pipe'],
    })
  } catch (e) {
    throw Error((e.stderr || e.stdout || e.message).replaceAll(uri, '[URI]'))
  }
}
module.exports = { run, uri, command }
