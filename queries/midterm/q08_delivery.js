// Q8 (operation 8). Can the assigned courier close this pickup?
printjson(db.orders.updateOne(
  {_id:"O80421",courierId:"D407",status:"picked_up"},
  {$set:{status:"delivered"}}))
