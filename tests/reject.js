// Copy the reference order but violate only the nonnegative fee rule.
const bad = {
  ...db.orders.findOne({ _id: 'O80421' }),
  _id: 'O99998',
  fee: -1,
  total: 5049,
}
try {
  db.orders.insertOne(bad)
  throw Error('Invalid fee accepted')
} catch (e) {
  if (e.code !== 121) throw e
  print(e.code + ' ' + e.message)
  const rule = e.errInfo.details.clausesNotSatisfied[0].details
  printjson(rule.schemaRulesNotSatisfied[0].propertiesNotSatisfied[0])
}
