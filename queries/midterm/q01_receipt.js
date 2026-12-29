// Q1 (operation 1). What did C2081 agree to pay for O80421?
printjson(db.orders.findOne(
  {_id:"O80421",customerId:"C2081"},
  {status:1,lines:1,fee:1,total:1,placedAt:1}))
