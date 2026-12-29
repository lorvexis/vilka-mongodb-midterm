// Q10 (operation 10). Does a 100 KZT price rise change an old bill?
const hit=db.restaurants.updateOne({_id:"R104",
  menu:{$elemMatch:{sku:"M12",price:2450}}},
  {$inc:{"menu.$.price":100}})
const bill=db.orders.findOne({_id:"O80421"})
const menu=db.restaurants.findOne({_id:"R104"}).menu
printjson({changed:hit.modifiedCount,
  live:menu.find(m=>m.sku==="M12").price,
  agreed:bill.lines[0].price,total:bill.total})
