Page({
 ...require('../../shared')(),
 async reload(){
  if(this.busy)return
  this.busy=true
  try{
   const r=await this.call({op:'home'})
   if(r.owner)wx.reLaunch({url:'/pages/shop/index'})
   else this.show(r.card)
  }catch(e){this.setData({status:'读取失败，请检查云端配置或网络',card:null})}
  finally{this.busy=false}
 },
 act(e){if(e.currentTarget.dataset.cmd==='history')this.go(1);else this.reload()}
})
