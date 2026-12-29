// Q4 (operation 4). Can C2081 buy two portions at the quoted 2450 KZT each?
const c=db.customers.findOne({_id:"C2081"})
const r=db.restaurants.findOne({_id:"R104",open:true})
const m=r.menu.find(x=>x.sku==="M12" && x.available)
if(!m || m.price!==2450) throw Error("Requote")
const line={sku:m.sku,name:m.name,price:m.price,qty:2}
const o={_id:"O90001",customerId:c._id,restaurantId:r._id,
  address:c.address,placedAt:ISODate("2026-09-18T12:30:00Z"),
  status:"placed",lines:[line],fee:600,total:2*m.price+600}
printjson({id:db.orders.insertOne(o).insertedId,total:o.total})
