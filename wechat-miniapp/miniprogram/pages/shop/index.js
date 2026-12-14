function notice(title){wx.showToast({title,icon:'none'})}
Page({
 ...require('../../shared')(),
 reload(){this.request(this.data.card?'find':'home')},
 async request(op,delta=0){
  if(this.busy)return
  const {code,card}=this.data
  if(op==='find'&&!/^\d{8}$/.test(code))return notice('请输入 8 位会员号')
  this.busy=true
  try{
   const r=await this.call({op,delta,code,rev:card?card.rev:0})
   if(!r.owner)return wx.reLaunch({url:'/pages/member/index'})
   this.show(r.card,!r.card&&op!=='home'?'未找到会员，请核对号码':'')
   if(op==='change')notice(delta<0?'已扣 1 次':'已充 '+delta+' 次')
  }catch(e){
   this.setData({verified:false,card:null,records:[],code:'',qty:'',status:'请重试并核对明细后再操作'})
  }finally{this.busy=false}
 },
 input(e){
  const k=e.currentTarget.dataset.field
  if(this.busy)return this.data[k]
  const v=e.detail.value.replace(/\D/g,'').slice(0,k==='code'?8:2)
  this.setData(k==='code'?{code:v,card:null,status:'',records:[],qty:''}:{qty:v})
  return v
 },
 act(e){
  if(this.busy||this.g)return
  const cmd=e.currentTarget.dataset.cmd
  if(cmd==='refresh')return this.reload()
  if(cmd==='find')return this.request('find')
  if(cmd==='history')return this.go(1)
  const {verified,card,qty}=this.data
  if(!verified||!card)return
  const d=cmd==='minus'?-1:Number(qty)
  if(!d||d>99)return notice('请输入 1 至 99 次')
  if(card.left+d<0)return notice('剩余次数不足')
  wx.showModal({title:(d<0?'扣除 1 次':'充入 '+d+' 次')+'？',content:'会员 '+card.code+'　'+card.left+' 次 → '+(card.left+d)+' 次',confirmText:'确认',success:r=>{
   if(r.confirm&&this.data.card&&this.data.card.code===card.code&&this.data.card.rev===card.rev)this.request('change',d)
  }})
 },
})
