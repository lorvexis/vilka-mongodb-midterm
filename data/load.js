// mongosh. Load the smaller collections in batches.
for (const name of ['restaurants', 'customers', 'couriers']) {
  const docs = EJSON.parse(
    require('fs').readFileSync('data/generated/' + name + '.json', 'utf8'),
  )
  for (let i = 0; i < docs.length; i += 1000)
    db[name].insertMany(docs.slice(i, i + 1000))
  print(name + ' ' + db[name].countDocuments())
}
