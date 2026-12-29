// Q14 (operation 4). Which unaccepted quotes can expire after 15 minutes?
const now=ISODate("2026-09-18T12:50:00Z")
printjson(db.orders.deleteMany({status:"quoted",
  placedAt:{$lte:new Date(now.getTime()-15*60000)},
  _id:{$in:["O91001","O91002"]}}))
