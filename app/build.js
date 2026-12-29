const { run, uri, command } = require('./common')
run(async (db) => {
  if ((await db.listCollections().toArray()).length)
    throw Error('Database must be empty. Select a fresh suffix in .env.')
  console.log(db.databaseName, (await db.admin().serverInfo()).version)
  require('../data/generate')
  for (const path of ['schema/create_collections.js', 'data/load.js'])
    console.log(command('mongosh', [uri, '--quiet', '--file', path]))
  command('mongoimport', [
    '--uri',
    uri,
    '--collection',
    'orders',
    '--file',
    'data/generated/orders.json',
    '--stopOnError',
  ])
  console.log('mongoimport:', await db.collection('orders').countDocuments())
})
