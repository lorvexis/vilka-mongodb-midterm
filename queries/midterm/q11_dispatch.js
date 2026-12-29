// Q11 (operation 11). Who can take the unassigned order in Esil?
const d=db.couriers.find({district:{$in:["Esil"]},onShift:true,
  name:{$not:/^Test/}},{_id:1}).sort({_id:1}).limit(1).next()
printjson(db.orders.findOneAndUpdate(
  {_id:"O90001",status:"ready",courierId:{$exists:false}},
  {$set:{courierId:d._id}},
  {returnDocument:"after",projection:{courierId:1,status:1}}))
