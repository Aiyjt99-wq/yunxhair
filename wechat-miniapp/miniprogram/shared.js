function svg(content,box='0 0 24 24'){
 const xml='<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+box+'">'+content+'</svg>'
 const alpha='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'
 let out=''
 for(let i=0;i<xml.length;i+=3){
  const b=(xml.charCodeAt(i)<<16)|(xml.charCodeAt(i+1)<<8)|xml.charCodeAt(i+2)
  out+=alpha[b>>18]+alpha[(b>>12)&63]+(i+1<xml.length?alpha[(b>>6)&63]:'=')+(i+2<xml.length?alpha[b&63]:'=')
 }
 return 'data:image/svg+xml;base64,'+out
}
function makeIcons(){
 const paths=[
 'M5 4h14q3 0 3 3v10q0 3-3 3H5q-3 0-3-3V7q0-3 3-3ZM2 9h20M6 15h4',
 'M7 3v4M17 3v4M3 10h18M6 5h12q3 0 3 3v10q0 3-3 3H6q-3 0-3-3V8q0-3 3-3ZM12 13v5M9.5 15.5h5',
 'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 0 1 19 0M12 6.5v6l4 2',
 'M16.2 7.4a4.2 4.2 0 1 1-8.4 0 4.2 4.2 0 1 1 8.4 0M4 21c0-9 16-9 16 0Z',
 'M9 6a3.1 3.1 0 1 1-6.2 0A3.1 3.1 0 0 1 9 6ZM9 18a3.1 3.1 0 1 1-6.2 0A3.1 3.1 0 0 1 9 18ZM8 8l13 12M8 16 21 4',
 'M10 3c.4 7 2 8 8 9-6 1-7.6 2-8 9-1-7-2-8-8-9 6-1 7-2 8-9ZM19 2v5m-2.5-2.5h5',
 'M12 2Q4 12 5 16a7.2 7.2 0 0 0 14 0Q20 12 12 2ZM9 15q0 3 3 3',
 'M2 9l5-6h10l5 6-10 12ZM2 9h20M8 9l4 12 4-12-4-6Z',
 'M12 22Q4 15 4 10a8 8 0 1 1 16 0q0 5-8 12ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0']
 return paths.map(p=>svg('<path fill="none" stroke="#2c2c27" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" d="'+p+'"/>'))
}
function silk(){
 let lines=''
 for(let i=0;i<70;i++){
  lines+='<path opacity="'+(.22+.36*Math.pow(Math.cos(i*.07),2)).toFixed(2)+'" d="M-20 '+(110+i*2)+' C165 '+(330-i*2)+' '+(200+i)+' '+(-90+i*5)+' 410 '+(35+i*2)+'"/>'
 }
 return svg('<defs><linearGradient id="a"><stop stop-color="#e2d5b5" stop-opacity="0"/><stop offset=".53" stop-color="#e2d5b5"/><stop offset=".84" stop-color="#fff"/><stop offset="1" stop-color="#ede4cb"/></linearGradient></defs><g fill="none" stroke="url(#a)" stroke-width=".8">'+lines+'</g>','0 0 360 194')
}
function stamp(t){
 const d=new Date(t+28800000)
 return d.toISOString().slice(0,16).replace('T','  ')
}
module.exports=function(){
 return {
 data:{safe:55,tab:0,top:0,u:0,b:0,ux:0,bx:0,drag:'',upper:['全部','扣次','充次'],lower:['次卡','明细'],card:null,records:[],icons:[],scroll:0,code:'',qty:'',status:'正在读取',verified:false},
 onLoad(){
  const box=wx.getMenuButtonBoundingClientRect()
  this.setData({safe:box.bottom?box.bottom+12:60,icons:makeIcons(),silk:silk()})
 },
 onShow(){this.reload()},
 show(card,status=''){
  this.setData({verified:true,card,status,code:card?card.code:'',qty:'',records:this.rows(card,this.data.top)})
 },
 rows(card,top){
  return card?card.log.filter(x=>!top||(top===1?x.delta<0:x.delta>0)).map(x=>({...x,date:stamp(x.at)})):[]
 },
 async call(data){
  if(!getApp().ready)throw Error('config')
  return (await wx.cloud.callFunction({name:'counter',data})).result
 },
 scrolled(e){this.y=e.detail.scrollTop},
 go(tab,top=this.data.top){
  this.g=null
  this.setData({tab,top,records:this.rows(this.data.card,top),u:top,b:tab,ux:top*100,bx:tab*100,drag:'',scroll:this.y||0},()=>this.setData({scroll:0}))
 },
 onReady(){this.measure()},
 onResize(){this.measure()},
 measure(){
  const q=wx.createSelectorQuery()
  q.select('#u').boundingClientRect()
  q.select('#b').boundingClientRect()
  q.exec(a=>{this.rects={u:a[0],b:a[1]}})
 },
 start(e){
  const k=e.currentTarget.dataset.k,r=this.rects&&this.rects[k]
  if(this.busy||!r||this.g||e.touches.length!==1)return
  const point=e.touches[0],n=k==='u'?this.data.upper.length:2
  const step=r.width/n
  const pos=(point.clientX-r.left)/step-.5
  const i=this.data[k]
  this.g={k,n,step,x:point.clientX,offset:Math.abs(pos-i)<=.5?i:pos,id:point.identifier}
  this.track(point)
 },
 track(pt){
  const g=this.g
  if(!g||!pt||pt.identifier!==g.id)return
  const pos=Math.max(0,Math.min(g.n-1,g.offset+(pt.clientX-g.x)/g.step))
  g.pick=Math.round(pos)
  this.setData({drag:g.k,[g.k+'x']:Math.round(pos*1000)/10,[g.k]:g.pick})
 },
 move(e){this.track(e.touches[0])},
 end(e){
  const g=this.g
  if(!g||e.changedTouches[0].identifier!==g.id)return
  this.track(e.changedTouches[0])
  this.g=null
  const {tab,top}=this.data
  const t=g.k==='b'?g.pick:tab
  const section=g.k==='u'?g.pick:top
  if(t===tab&&section===top)this.abort()
  else this.go(g.k==="u"&&section?1:t,g.k==="b"&&!t?0:section)
 },
 abort(){
  this.g=null
  const {top,tab}=this.data
  this.setData({drag:'',u:top,b:tab,ux:top*100,bx:tab*100})
 },
}
}
