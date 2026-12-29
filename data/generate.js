// Fixed seed, UTC clock and deterministic IDs. No customer records are imported from outside.
const fs = require('node:fs')
const out = 'data/generated'
fs.mkdirSync(out, { recursive: true })
let seed = 2503
const rng = () =>
  (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
const n = (k) => Math.floor(rng() * k),
  pick = (a) => a[n(a.length)]
const sample = (name) =>
  JSON.parse(fs.readFileSync('data/samples/' + name + '.json', 'utf8'))
const write = (name, a) =>
  fs.writeFileSync(out + '/' + name + '.json', JSON.stringify(a))
const districts = ['Esil', 'Almaty', 'Nura', 'Saryarka', 'Baikonyr']
const people = [
  'Ayan',
  'Dana',
  'Ali',
  'Asel',
  'Zarina',
  'Arman',
  'Dina',
  'Miras',
  'Kamila',
  'Ilyas',
  'Amina',
  'Daniyar',
]
const person = () => pick(people) + ' ' + String.fromCharCode(65 + n(26)) + '.'
const address = () =>
  1 +
  n(180) +
  ' ' +
  pick([
    'Turan Ave',
    'Sauran St',
    'Dostyk St',
    'Kabanbay Ave',
    'Mangilik El Ave',
  ]) +
  ', Astana'
const customers = Array.from({ length: 10000 }, (_, i) => ({
  _id: 'C' + (10000 + i),
  name: person(),
  phone: '+7000' + String(i).padStart(7, '0'),
  address: address(),
}))
customers[0] = sample('customers')
const couriers = Array.from({ length: 125 }, (_, i) => ({
  _id: 'D' + (500 + i),
  name: person(),
  district: districts[i % 5],
  onShift: rng() < 0.67,
}))
couriers[0] = sample('couriers')
const dishes =
  'Chicken plov|Beef manty|Samsa|Chicken soup|Baursak|Potato dumplings|Pumpkin manty|Noodles|Kebab|Rice|Flatbread|Beef lagman|Beshbarmak|Shorpa|Grilled chicken|Beef roll|Ayran|Black tea|Green tea|Lemonade|Water|Coffee|Kompot|Apple juice|Carrot salad|Greek salad|Caesar salad|Lentil soup|Tomato salad|Beef plov|Chicken lagman|Fried rice|Cheesecake|Honey cake|Apple pie|Pancakes|Syrniki|Naan|Chak chak|Yogurt'.split(
    '|',
  )
const restaurants = Array.from({ length: 50 }, (_, i) => ({
  _id: 'R' + (200 + i),
  name:
    [
      'Aral',
      'Tulpar',
      'Dala',
      'Sarai',
      'Altyn',
      'Zher',
      'Steppe',
      'Orda',
      'Nomad',
      'Sulu',
    ][i % 10] +
    ' ' +
    ['Cafe', 'Kitchen', 'Table', 'House', 'Corner'][Math.floor(i / 10)],
  district: districts[i % 5],
  open: i % 9 !== 8,
  menu: dishes.map((name, j) => ({
    sku: 'M' + String(j + 1).padStart(2, '0'),
    name,
    price: 50 * (j >= 16 && j <= 23 ? 6 + n(12) : 18 + n(58)),
    available: rng() > 0.08,
  })),
}))
const r = sample('restaurants')
for (const dish of r.menu)
  restaurants[0].menu[Number(dish.sku.slice(1)) - 1] = dish
restaurants[0] = { ...r, menu: restaurants[0].menu }
for (const [k, a] of Object.entries({ customers, couriers, restaurants }))
  write(k, a)
const handle = fs.openSync(out + '/orders.json', 'w')
const save = (o) => fs.writeSync(handle, JSON.stringify(o) + '\n')
save(sample('orders'))
// A live kitchen queue at the end of the simulation. Older orders have completed.
for (let i = 1; i < 90000; i++) {
  const live = i >= 89940
  const kitchen =
    live && i % 4 === 0
      ? restaurants[0]
      : restaurants[Math.floor(50 * rng() ** 1.45)]
  const c =
    live && i % 7 === 0
      ? customers[0]
      : customers[Math.floor(10000 * rng() ** 1.35)]
  const status = live ? ['placed', 'ready', 'picked_up'][i % 3] : 'delivered'
  const indices = new Set(),
    count = 1 + n(5)
  while (indices.size < count) indices.add(Math.floor(40 * rng() ** 2))
  const lines = [...indices].map((j) => {
    const { sku, name, price } = kitchen.menu[j]
    return { sku, name, price, qty: rng() < 0.8 ? 1 : 2 + n(2) }
  })
  const fee = pick([0, 350, 450, 600, 600, 750])
  const minute = live
    ? 12 * 60 + Math.floor((i - 89940) / 2)
    : pick([11, 12, 12, 13, 17, 18, 19, 20]) * 60 + n(60)
  const placedAt = {
    $date: new Date(
      Date.UTC(
        2026,
        5,
        21 + Math.floor(i / 1000),
        0,
        i >= 89000 && !live ? (minute % 360) + 300 : minute,
      ),
    ).toISOString(),
  }
  const courierId =
    live && status === 'placed'
      ? undefined
      : live
        ? couriers.filter(
            (d) => d.onShift && d.district === kitchen.district,
          )[0]._id
        : couriers[(i % 25) * 5 + districts.indexOf(kitchen.district)]._id
  save({
    _id: 'O' + (100000 + i),
    customerId: c._id,
    restaurantId: kitchen._id,
    courierId,
    placedAt,
    status,
    address: c.address,
    lines,
    fee,
    total: fee + lines.reduce((a, l) => a + l.qty * l.price, 0),
  })
}
fs.closeSync(handle)
console.log(
  'Generated 90000 orders, 10000 customers, 125 couriers and 50 restaurants',
)
