// Q2 (operation 2). What does M12 cost at the open kitchen now?
printjson(db.restaurants.findOne(
  {_id:"R104",open:true,menu:{$elemMatch:{sku:"M12",available:true}}},
  {name:1,"menu.$":1}))
