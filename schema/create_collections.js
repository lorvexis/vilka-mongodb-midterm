// Run with mongosh against a fresh database. Never replace existing collections.
{
  const obj = (properties, required = Object.keys(properties)) => ({
    bsonType: 'object',
    additionalProperties: false,
    required,
    properties,
  })
  const str = (maxLength = 80) => ({
    bsonType: 'string',
    minLength: 1,
    maxLength,
    pattern: '\\S',
  })
  const id = (prefix) => ({
    ...str(16),
    pattern: '^' + prefix + '[0-9]{2,10}$',
  })
  const num = (minimum, maximum) => ({
    bsonType: 'number',
    minimum,
    maximum,
    multipleOf: 1,
  })
  const list = (items, maxItems) => ({
    bsonType: 'array',
    minItems: 1,
    maxItems,
    items,
  })
  const bool = { bsonType: 'bool' },
    district = {
      bsonType: 'string',
      enum: ['Esil', 'Almaty', 'Nura', 'Saryarka', 'Baikonyr'],
    }
  const item = { sku: id('M'), name: str(), price: num(1, 1000000) }
  const identity = (prefix) => ({ _id: id(prefix), name: str() })
  const schemas = {
    customers: obj({
      ...identity('C'),
      phone: { ...str(12), pattern: '^\\+7[0-9]{10}$' },
      address: str(160),
    }),
    couriers: obj({ ...identity('D'), district, onShift: bool }),
    restaurants: obj({
      ...identity('R'),
      district,
      open: bool,
      menu: list(obj({ ...item, available: bool }), 80),
    }),
    orders: obj(
      {
        _id: id('O'),
        customerId: id('C'),
        restaurantId: id('R'),
        courierId: id('D'),
        placedAt: { bsonType: 'date' },
        status: {
          bsonType: 'string',
          enum: ['quoted', 'placed', 'ready', 'picked_up', 'delivered'],
        },
        address: str(160),
        lines: list(obj({ ...item, qty: num(1, 20) }), 20),
        fee: num(0, 10000),
        total: num(1, 400010000),
      },
      [
        '_id',
        'customerId',
        'restaurantId',
        'placedAt',
        'status',
        'address',
        'lines',
        'fee',
        'total',
      ],
    ),
  }
  const uniqueSku = (path) => ({
    $expr: {
      $eq: [{ $size: path }, { $size: { $setUnion: [path + '.sku', []] } }],
    },
  })
  for (const [name, schema] of Object.entries(schemas)) {
    const rules = [{ $jsonSchema: schema }]
    if (name === 'restaurants') rules.push(uniqueSku('$menu'))
    if (name === 'orders')
      rules.push(
        uniqueSku('$lines'),
        {
          $or: [
            { status: { $nin: ['picked_up', 'delivered'] } },
            { courierId: { $exists: true } },
          ],
        },
        {
          $expr: {
            $eq: [
              '$total',
              {
                $add: [
                  '$fee',
                  {
                    $sum: {
                      $map: {
                        input: '$lines',
                        in: { $multiply: ['$$this.price', '$$this.qty'] },
                      },
                    },
                  },
                ],
              },
            ],
          },
        },
      )
    db.createCollection(name, {
      validator: rules.length === 1 ? rules[0] : { $and: rules },
      validationLevel: 'strict',
      validationAction: 'error',
    })
  }
  print('Created four strict collections')
}
