// Q12 (operation 12). Does changing the default affect the accepted destination?
db.customers.updateOne({_id:"C2081"},
  {$set:{address:"7 Sauran St, Astana"}})
printjson({next:db.customers.findOne({_id:"C2081"}).address,
  accepted:db.orders.findOne({_id:"O90001"}).address})
