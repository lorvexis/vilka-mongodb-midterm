// Q7 (operation 7). Which two active jobs should D407 check first?
printjson(db.orders.find({courierId:"D407",
  $or:[{status:"ready"},{status:"picked_up"}],
  $nor:[{status:"quoted"},{address:""}]},
  {status:1,address:1}).sort({placedAt:1,_id:1}).limit(2).toArray())
