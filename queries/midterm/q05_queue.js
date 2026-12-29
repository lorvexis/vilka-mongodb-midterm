// Q5 (operation 5). Which two accepted R104 orders need preparation first?
printjson(db.orders.find({$and:[
  {restaurantId:"R104",status:"placed"},
  {placedAt:{$lte:ISODate("2026-09-18T12:30:00Z")}},
  {total:{$gt:0}}]},
  {status:1,placedAt:1}).sort({placedAt:1,_id:1}).limit(2).toArray())
