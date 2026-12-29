// Q3 (operation 3). Can D407 collect the same order twice?
function pickup(){
  return db.orders.updateOne(
    {_id:"O80421",courierId:"D407",status:"ready"},
    {$set:{status:"picked_up"}},
    {writeConcern:{w:"majority",j:true}}).modifiedCount
}
printjson({first:pickup(),replay:pickup()})
