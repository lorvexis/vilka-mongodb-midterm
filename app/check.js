const { run, command, uri } = require('./common')
const assert = require('node:assert/strict')
run(async (db) => {
  for (const [name, count] of Object.entries({
    restaurants: 50,
    customers: 10000,
    couriers: 125,
    orders: 90000,
  })) {
    const [spec] = await db.listCollections({ name }).toArray()
    assert.equal(spec.options.validationLevel, 'strict')
    assert.equal(spec.options.validationAction, 'error')
    assert.equal(await db.collection(name).countDocuments(), count)
    console.log(name, count)
  }
  const orders = db.collection('orders')
  for (const [field, from] of [
    ['customerId', 'customers'],
    ['courierId', 'couriers'],
    ['restaurantId', 'restaurants'],
  ]) {
    const missing = await orders
      .aggregate([
        { $match: { [field]: { $exists: true } } },
        {
          $lookup: { from, localField: field, foreignField: '_id', as: 'ref' },
        },
        {
          $match:
            from === 'restaurants'
              ? {
                  $expr: {
                    $not: [
                      {
                        $setIsSubset: [
                          '$lines.sku',
                          { $ifNull: [{ $first: '$ref.menu.sku' }, []] },
                        ],
                      },
                    ],
                  },
                }
              : { 'ref.0': { $exists: false } },
        },
        { $count: 'n' },
      ])
      .toArray()
    assert.deepEqual(missing, [], field)
    console.log(
      field,
      '0 orphans',
      from === 'restaurants' ? '(including menu SKUs)' : '',
    )
  }
  const anchor = await orders.findOne({ _id: 'O80421' })
  assert.equal(anchor.total, 5650)
  assert.equal(anchor.status, 'ready')
  for (const patch of [
    { lines: [] },
    { lines: Array(21).fill(anchor.lines[0]) },
    { total: 1 },
    { placedAt: 'yesterday' },
    { status: 'missing' },
    { status: 'delivered', courierId: null },
    { lines: [{ ...anchor.lines[0], qty: 0 }], total: 600 },
  ]) {
    await assert.rejects(
      orders.insertOne({ ...anchor, _id: 'O99997', ...patch }),
      { code: 121 },
    )
  }
  const restaurant = await db.collection('restaurants').findOne({ _id: 'R104' })
  for (const menu of [
    [],
    Array.from({ length: 81 }, (_, i) => ({
      ...restaurant.menu[0],
      sku: 'M' + (100 + i),
    })),
    [restaurant.menu[0], restaurant.menu[0]],
  ]) {
    await assert.rejects(
      db
        .collection('restaurants')
        .insertOne({ ...restaurant, _id: 'R999', menu }),
      { code: 121 },
    )
  }
  console.log('10 invalid structures refused')
  const counts = await orders
    .aggregate([
      { $unwind: '$lines' },
      { $group: { _id: '$lines.sku', n: { $sum: 1 } } },
      {
        $group: {
          _id: null,
          min: { $min: '$n' },
          max: { $max: '$n' },
          lines: { $sum: '$n' },
        },
      },
    ])
    .next()
  console.log('Line frequencies by dish code', counts)
  console.log(
    'UTC months',
    await orders
      .aggregate([
        { $group: { _id: { $month: '$placedAt' }, n: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ])
      .toArray(),
  )
  console.log(command('mongosh', [uri, '--quiet', '--file', 'tests/reject.js']))
})
