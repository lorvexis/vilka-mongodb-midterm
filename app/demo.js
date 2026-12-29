// Driver demonstration of Q01 / Op 1 and Q03 / Op 3.
const { run } = require('./common')
run(async (db) => {
  const orders = db.collection('orders')
  const receipt = () =>
    orders.findOne(
      { _id: 'O80421', customerId: 'C2081' },
      { projection: { status: 1, lines: 1, fee: 1, total: 1, placedAt: 1 } },
    )
  const pickup = () =>
    orders.updateOne(
      { _id: 'O80421', courierId: 'D407', status: 'ready' },
      { $set: { status: 'picked_up' } },
      { writeConcern: { w: 'majority', j: true } },
    )
  const original = await receipt()
  if (original?.status !== 'ready')
    throw Error('Run demo before queries on a clean baseline')
  console.log('Before', original)
  console.log('Modified', (await pickup()).modifiedCount)
  console.log('Retry', (await pickup()).modifiedCount)
  console.log('After', await receipt())
  // Lab fixture reset only. Never use this in a production pickup handler.
  if (process.argv.includes('--restore')) {
    const result = await orders.updateOne(
      { _id: 'O80421', courierId: 'D407', status: 'picked_up' },
      { $set: { status: 'ready' } },
    )
    if (result.modifiedCount !== 1) throw Error('Fixture changed during demo')
    console.log('Restored O80421 to ready')
  }
})
