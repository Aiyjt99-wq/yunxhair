const cloud=require('wx-server-sdk')
const crypto=require('crypto')
cloud.init({env:cloud.DYNAMIC_CURRENT_ENV})
const db=cloud.database()
exports.main=async e=>{
 const uid=cloud.getWXContext().OPENID
 if(!uid||!process.env.OWNER_OPENID)throw Error('login')
 const owner=uid===process.env.OWNER_OPENID
 const cards=db.collection('cards')
 const show=c=>({owner,card:c?{code:c.code,left:c.left,rev:c.rev,log:c.log}:null})
 if(e.op==='home'&&owner)return show()
 let c
 if(!owner){
  if(e.op!=='home')throw Error('denied')
  c=(await cards.where({_id:uid}).get()).data[0]
  if(!c){
   c={_id:uid,code:String(crypto.randomInt(10000000,100000000)),left:0,rev:0,log:[]}
   await cards.add({data:c})
  }
  return show(c)
 }
 if(typeof e.code!=="string"||!/^\d{8}$/.test(e.code))throw Error('code')
 c=(await cards.where({code:e.code}).get()).data[0]
 if(!c||e.op==='find')return show(c)
 const delta=e.delta
 if(e.op!=='change'||!Number.isInteger(delta)||!(delta===-1||delta>=1&&delta<=99))throw Error('amount')
 return db.runTransaction(async tx=>{
  const doc=tx.collection('cards').doc(c._id)
  const old=(await doc.get()).data
  if(old.rev!==e.rev||old.left+delta<0||old.code!==e.code)throw Error('refresh')
  const log={at:Date.now(),delta,left:old.left+delta}
  const next={rev:old.rev+1,left:log.left,log:[log,...old.log].slice(0,30)}
  await doc.update({data:next})
  await tx.collection('ledger').add({data:{...log,member:c._id,operator:uid,rev:next.rev}})
  return show({...old,...next})
 })
}
