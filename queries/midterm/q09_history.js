// Q9 (operation 9). Which kitchens served the last 20 confirmed orders for C2081?
const rows=db.orders.aggregate([
  {$match:{customerId:"C2081",status:{$ne:"quoted"}}},
  {$sort:{placedAt:-1,_id:-1}},{$limit:20},
  {$lookup:{from:"restaurants",localField:"restaurantId",
    foreignField:"_id",as:"kitchen"}},
  {$project:{total:1,name:{$first:"$kitchen.name"}}}
]).toArray()
printjson({count:rows.length,preview:rows.slice(0,2)})
