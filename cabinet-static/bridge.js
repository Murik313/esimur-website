(()=>{
 const role=document.querySelector('meta[name=portal]').content;
 const id=Number(document.querySelector('meta[name=userid]').content);
 const native=window.fetch.bind(window), apiOrigin='https://api.esimur.com';
 const limit=role==='admin'?900000:3600000;
 const web=(route)=>native(apiOrigin+'/web/'+route,{credentials:'include',method:'POST',headers:{'X-Web-Role':role},redirect:'error'});
 const scoped=store=>{
 const prefix='portal-'+role+'-'+id+':';
 return {getItem:k=>store.getItem(prefix+k),setItem:(k,v)=>store.setItem(prefix+k,v),removeItem:k=>store.removeItem(prefix+k),
 clear:()=>Object.keys(store).filter(k=>k.startsWith(prefix)).forEach(k=>store.removeItem(k))}};
 window.portalLocal=scoped(localStorage);window.portalTab=scoped(sessionStorage);
 window.Telegram={WebApp:{initData:'portal',initDataUnsafe:{user:{id}},colorScheme:'dark',themeParams:{},ready(){},expand(){},openLink(url){
 const u=new URL(url,location.href);if(u.protocol==='https:')window.open(u.href,'_blank','noopener,noreferrer')
 }}};
 let last=Date.now(),sent=last,quitting=false;
 window.portalExit=async()=>{
 if(quitting)return;quitting=true;
 document.documentElement.style.visibility='hidden';
 try{if(!(await web('logout')).ok)throw Error();portalTab.clear();portalLocal.clear();location.replace('/')}
 catch{quitting=false;document.documentElement.style.visibility='';alert('Не удалось завершить сеанс. Проверьте интернет и нажмите «Выйти» повторно.')}
 };
 const check=()=>{if(Date.now()-last>=limit){location.reload();return true}};
 setInterval(check,5000);
 window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
 document.addEventListener('visibilitychange',check);
 for(const type of ['pointerdown','keydown','wheel','touchstart'])addEventListener(type,async e=>{
 if(!e.isTrusted||check())return;
 last=Date.now();if(last-sent<30000)return;sent=last;
 try{if(!(await web('touch')).ok)location.reload()}catch{}
 },{passive:true});
 window.fetch=async(input,opts={})=>{
 const u=new URL(input instanceof Request?input.url:input,document.baseURI);
 if(u.origin!==apiOrigin)return native(input,opts);
 const headers=new Headers(opts.headers);
 headers.set('X-Portal-Binding',document.querySelector('meta[name=binding]').content);headers.delete('X-Telegram-Init-Data');headers.set('X-Web-Role',role);
 const res=await native(apiOrigin+'/web/data'+u.pathname+u.search,{...opts,headers,credentials:'include',redirect:'error',cache:'no-store'});
 if(res.status===409&&!quitting&&res.headers.get('X-Session-Changed'))location.reload();
 if(res.status===401&&!quitting){const valid=await web('touch');if(valid.status===401)location.reload()}
 return res
 };
})();
