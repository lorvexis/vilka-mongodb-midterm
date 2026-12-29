// Q6 (operation 6). Can R104 release the newly placed order?
printjson(db.orders.updateOne(
  {_id:"O90001",restaurantId:"R104",status:"placed"},
  {$set:{status:"ready"}}))
