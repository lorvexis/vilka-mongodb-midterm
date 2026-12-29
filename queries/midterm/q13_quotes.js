// Q13 (operation 4). Can checkout stage two unconfirmed tea quotes together?
const r=db.restaurants.findOne({_id:"R104",open:true})
const m=r.menu.find(x=>x.sku==="M18" && x.available)
const c=db.customers.findOne({_id:"C2081"})
const quotes=[1,2].map(qty=>({_id:"O9100"+qty,
  restaurantId:r._id,customerId:c._id,address:c.address,
  status:"quoted",placedAt:ISODate("2026-09-18T12:35:00Z"),
  lines:[{sku:m.sku,name:m.name,qty,price:m.price}],
  fee:600,total:qty*m.price+600}))
printjson(db.orders.insertMany(quotes))
