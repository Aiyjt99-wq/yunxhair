App({
 onLaunch(){
  const env='' // 填写微信云开发环境 ID
  if(env&&wx.cloud){
   wx.cloud.init({env})
   this.ready=true
  }
 }
})
