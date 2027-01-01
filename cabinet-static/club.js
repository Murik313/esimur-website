const Club=(()=>{
const el=(tag,text,cls)=>{const a=document.createElement(tag);if(text!=null)a.textContent=text;if(cls)a.className=cls;return a};
const ru=(r,e)=>document.documentElement.lang==='en'?e:r;
const add=(root,...parts)=>{root.append(...parts);return parts.at(-1)};
const box=(root,title)=>{const b=add(root,el('div',null,'club'));if(title)b.append(el('strong',title));return b};
const field=(root,label,type='text',value='')=>{
 const l=add(root,el('label',label)),f=add(l,el('input'));f.type=type;f.value=value;return f;
};
const rub=n=>(n/100).toLocaleString(document.documentElement.lang,{maximumFractionDigits:2})+' ₽';
const button=(root,text,fn)=>{
 const b=add(root,el('button',text,'clubBtn'));b.type='button';
 b.onclick=async()=>{if(b.disabled)return;b.disabled=true;
 try{await fn(b)}catch(e){const a=el('p',e.detail||e.message,'clubError');b.after(a);setTimeout(()=>a.remove(),8000)}
 finally{b.disabled=false}};return b
};
const call=async(path,data)=>{
 const r=await fetch('https://api.esimur.com/member/'+path,{method:data?'POST':'GET',cache:'no-store',headers:{'X-Telegram-Init-Data':window.Telegram?.WebApp?.initData||'',...(data?{'Content-Type':'application/json'}:{})},body:data?JSON.stringify(data):undefined});
 const j=await r.json();if(!r.ok)throw Error(typeof j.detail==='string'?j.detail:ru('Не удалось получить данные','Request failed'));return j
};
const copy=async(b,s)=>{await navigator.clipboard.writeText(s);b.textContent=ru('Скопировано','Copied')};
const link=(prefix,key)=>'https://t.me/eSIMurbot?startapp='+prefix+'_'+key;
const style=el('style',`
.club{display:grid;grid-template-columns:minmax(0,1fr);gap:12px;padding:17px;border-radius:18px;border:1px solid #879bb440;background:#648ab510;margin:14px 0;overflow-wrap:anywhere;text-align:left}
.club>strong{font-size:17px;line-height:1.35}.club p,.club small{margin:0;line-height:1.5;color:inherit;opacity:.86}
.club label{display:block;color:inherit;font-size:14px}
.club input:not([type=checkbox]){width:100%;margin-top:7px;padding:12px;border:1px solid #8599ad70;color:inherit;background:#789abb12;border-radius:12px;font:inherit;box-sizing:border-box}
.club input[type=checkbox]{width:19px;height:19px;vertical-align:middle;accent-color:#20abdf;margin-right:10px}
button.clubBtn,#giftPanel button.clubBtn{display:block;width:100%;font:600 14px/1.35 system-ui;color:inherit;background:#38bdf81a;border:1px solid #38bdf865;border-radius:13px;padding:13px;cursor:pointer;margin:4px 0;white-space:normal}
.clubBtn:disabled{opacity:.55}.clubError{color:#ef785a!important}.club img{max-width:100%;width:270px;justify-self:center}
.club a{color:inherit;text-decoration:underline}.club details>summary{cursor:pointer;padding:7px 0}
.clubRow{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;border-bottom:1px solid #91a5bd26;padding:9px 0}
`);document.head.append(style);
function page(title){
 const r=$('otherText');r.replaceChildren();$('otherTitle').textContent=title;show('other');
 button(r,ru('← Профиль','← Profile'),renderProfile);return add(r,el('div'));
}
async function account(){
 const root=page(ru('Покупки и бонусы','Purchases and rewards'));
 const a=await call('account');
 const h=box(root,ru('Оплачено за всё время','Total paid'));
 add(h,el('h2',rub(a.total)),el('small',ru('Подтверждённые покупки без возвращённых заказов. Последние 100 ниже.','Confirmed purchases excluding refunded orders. Last 100 below.')));
 const list=add(h,el('details'));add(list,el('summary',ru('История покупок','Purchase history')));
 if(!a.history.length)add(list,el('p',ru('Покупок пока нет','No purchases yet')));
 for(const i of a.history)button(list,'#'+i.id+' · '+i.country+' · '+i.created_at.slice(0,10)+' · '+rub(i.amount),()=>renderOrder(String(i.id)));
 const ref=box(root,ru('Пригласить друга','Invite a friend'));
 if(a.reward){
 add(ref,el('p',ru('Друг открывает ссылку до первого заказа. После оплаты и выпуска первой eSIM каждый получит скидку на одну покупку.','Your friend opens the link before ordering. Once their first paid eSIM is issued, both of you get a one-use discount.')+' '+a.reward+'%'),el('small',ru('Приглашено: ','Invited: ')+a.invited));
 button(ref,ru('Скопировать ссылку','Copy invite link'),b=>copy(b,link('ref',a.ref)));
 }else add(ref,el('p',ru('Программа приостановлена','Program paused')));
 for(const c of a.codes)button(ref,'−'+c.pct+'% · '+c.code+' · '+ru('Копировать','Copy'),b=>copy(b,c.code));
 const prefs=box(root,ru('Уведомления и день рождения','Alerts and birthday'));
 const consent=field(prefs,ru('Получать в Telegram сообщения о выпуске, подарках, трафике и сроке действия eSIM','Receive Telegram messages about issuance, gifts, usage and expiry'),'checkbox');
 consent.checked=a.consent;consent.parentElement.prepend(consent);
 add(prefs,el('small',ru('Можно отключить в любой момент. Для доставки сообщений запустите бота.','Turn off any time. Start the bot to receive messages.')));
 const date=field(prefs,ru('День рождения · ДД.ММ (необязательно)','Birthday · DD.MM (optional)'),'text',a.birthday.split('-').reverse().join('.'));
 date.placeholder='31.12';
 add(prefs,el('small',ru('День и месяц доступны администратору для поздравления. Чтобы удалить дату, очистите поле и сохраните.','The admin can see your day and month for birthday greetings. Clear and save to remove.')));
 button(prefs,ru('Сохранить','Save'),async b=>{
 if(date.value&&!/^\d{2}\.\d{2}$/.test(date.value))throw Error('ДД.ММ / DD.MM');
 if(consent.checked&&!a.consent&&tg?.isVersionAtLeast?.('6.9')&&tg.requestWriteAccess){
 const granted=await new Promise(resolve=>tg.requestWriteAccess(resolve));if(!granted)throw Error(ru('Доступ к сообщениям не предоставлен','Message permission was not granted'));
 }
 await call('settings',{consent:consent.checked,birthday:date.value.split('.').reverse().join('-'),lang:appLanguage});
 a.consent=consent.checked;b.textContent=ru('Сохранено ✓','Saved ✓');setTimeout(()=>b.textContent=ru('Сохранить','Save'),2200)
 });
}
// ALO activation.install_links on existing profiles, including gifts.
// Build only the two provisioning URLs verified against the provider response.
function quickInstall(root, profile, mini=false, guest=false) {
    const tg = mini ? window.Telegram?.WebApp : null;
    const platform = tg?.platform;
    const ua = navigator.userAgent;
    const android = /^android/.test(platform || '') || /Android/i.test(ua);
    const ios = platform === 'ios' || /iPhone|iPad|iPod/i.test(ua) ||
        (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    if (!ios && !android) return;
    const en = !guest && (typeof appLanguage !== 'undefined' ? appLanguage : document.documentElement.lang) === 'en';
    const version = /(?:CPU (?:iPhone )?OS|iPhone OS) (\d+)[_.](\d+)/i.exec(ua);
    const old = !android && version && (+version[1] < 17 || (+version[1] === 17 && +version[2] < 4));
    let lpa = profile.lpa;
    if (!lpa && profile.install_url) {
        try {
            const url = new URL(profile.install_url);
            if (url.origin === 'https://esimsetup.apple.com' && url.pathname === '/esim_qrcode_provisioning')
                lpa = url.searchParams.get('carddata');
        } catch { return; }
    }
    if (typeof lpa !== 'string' || !/^LPA:1\$[^$\s]+\$[^$\s]+(?:\$[^\s]*)?$/i.test(lpa)) return;
    const group = document.createElement('div');
    group.style.cssText = 'display:grid;gap:10px;width:100%;margin:12px 0;text-align:center';
    if (!old) {
        const host = android ? 'esimsetup.android.com' : 'esimsetup.apple.com';
        const url = 'https://' + host + '/esim_qrcode_provisioning?carddata=' + encodeURIComponent(lpa);
        const useTelegram = typeof tg?.openLink === 'function';
        const action = document.createElement(useTelegram ? 'button' : 'a');
        action.textContent = en ? 'Install eSIM' : 'Установить eSIM';
        action.className = guest ? 'btn' : 'primary';
        action.style.cssText = 'display:block;width:100%;box-sizing:border-box;text-align:center;text-decoration:none;padding:15px;line-height:1.35';
        if (useTelegram) {
            action.type = 'button';
            action.onclick = () => {
                try { tg.openLink(url); }
                catch { hint.textContent = en ? 'Use the QR code or manual setup below.' : 'Используйте QR-код или ручной ввод ниже.'; }
            };
        } else {
            action.href = url;
            action.target = '_blank';
            action.rel = 'noopener noreferrer';
            action.referrerPolicy = 'no-referrer';
        }
        group.append(action);
    }
    const hint = document.createElement('small');
    hint.style.cssText = 'font-size:14px;line-height:1.45;opacity:.85';
    hint.textContent = old
        ? (en ? 'Quick setup requires iOS 17.4 or later. Use QR or manual setup.' : 'Для быстрой установки нужна iOS 17.4 или новее. Используйте QR-код или ручной ввод.')
        : android
        ? (en ? 'On supported Android phones, confirm setup. Otherwise use QR or manual setup.' : 'Подтвердите установку на Android. Если окно не открылось, используйте QR-код или ручной ввод.')
        : (en ? 'iOS 17.4 or later. Tap Allow, then Continue.' : 'На iOS 17.4 и новее нажмите «Разрешить», затем «Продолжить».');
    group.append(hint);
    root.append(group);
}

async function giftProfile(root,g){
 const p=await call('gifts/'+g.gid+'/profile');
 root.replaceChildren();
 quickInstall(root,p,false);
 const img=add(root,el('img'));img.alt='QR eSIM';img.src='data:image/png;base64,'+p.qr;
 button(root,ru('Скопировать LPA','Copy LPA'),b=>copy(b,p.lpa));
 button(root,ru('Инструкция по установке','Installation guide'),()=>document.querySelector('nav [data-tab=help]').click());
 button(root,ru('Скрыть QR','Hide QR'),()=>root.replaceChildren());
}
function giftCard(root,g){
 const item=box(root,'🎁 '+g.label);
 if(g.greeting)add(item,el('p',g.greeting));
 if(!g.received){
 button(item,ru('Забрать подарок','Claim gift'),()=>claim(g.gid));return;
 }
 const pane=add(item,el('div'));
 button(item,ru('Показать QR и установку','Show QR and installation'),()=>giftProfile(pane,g));
 const usage=add(item,el('div'));
 button(item,ru('Проверить трафик и срок','Check usage and expiry'),async()=>{
 const u=await call('gifts/'+g.gid+'/usage');
 usage.textContent=ru('Осталось: ','Left: ')+(u.remaining_bytes==null?'—':(u.remaining_bytes/1073741824).toFixed(2)+ru(' ГБ',' GB'))+' · '+ru('Использовано: ','Used: ')+(u.used_percent==null?'—':u.used_percent+'%')+' · '+ru('До: ','Until: ')+(u.expires_at?new Date(u.expires_at).toLocaleString(appLanguage):'—');
 topup(usage,u);
 });
}
async function claim(key){
 await call('claim',{key:key.trim()});await gifts();refreshBell();
}
async function gifts(code=''){
 const root=page(ru('Мои подарки','My gifts'));
 const b=box(root,ru('Получить по коду','Redeem a code'));
 const f=field(b,ru('Код подарка','Gift code'),'text',code);f.autocomplete='off';
 button(b,ru('Забрать подарок','Claim gift'),()=>claim(f.value));
 const data=await call('gifts');
 if(!data.length)add(root,el('p',ru('Здесь появятся подарки для вас.','Your gifts will appear here.')));
 for(const g of data)giftCard(root,g)
}
async function giftList(root){
 const gs=await call('gifts');if(gs.some(g=>g.received))root.parentElement?.querySelector('.co-empty')?.remove();for(const g of gs.filter(g=>g.received))giftCard(root,g)
}
function topup(root,u){
 if(!u.topup_url||!/^https:\/\/(www\.)?aloesim\.am\//.test(u.topup_url))return;
 button(root,ru('Пополнить эту eSIM через ALO ↗','Top up via ALO ↗'),()=>{
 if(confirm(ru('Откроется страница ALO. Проверьте стоимость и условия пополнения перед оплатой.','Check price and terms on the ALO page before paying.')))tg.openLink(u.topup_url);
 });
}
function profile(root){
 button(root,'🎁 '+ru('Мои подарки','My gifts')+' →',()=>gifts()).className='profile-link';
 button(root,ru('Покупки, бонусы и уведомления','Purchases, rewards and notifications')+' →',account).className='profile-link';
}
function start(p){
 const m=/^(gift|ref)_([A-Za-z0-9_-]{8,64})$/.exec(p);
 if(!m)return false;
 const fail=e=>add($('otherText'),el('p',e.message));
 if(m[1]==='gift')gifts(m[2]).catch(fail);
 else{
 const r=page(ru('Приглашение друга','Friend invitation'));
 button(r,ru('Принять приглашение','Accept invitation'),async()=>{await call('invite',{key:m[2]});await account()});
 }
 return true
}
function promo(t,container,total,pay){
 const b=box(container);
 const code=field(b,ru('Промокод или бонус','Promo or reward code'));
 code.maxLength=32;
 const note=add(b,el('small',ru('Один код на заказ. Резервируется при переходе к оплате.','One code per order. Reserved when proceeding to payment.')));
 let amount=null,verified='';
 function reset(){
 amount=null;verified='';total.querySelector('h2').textContent=money(t.price);
 pay.textContent=ru('Оплатить ','Pay ')+money(t.price);
 }
 code.oninput=reset;
 const apply=button(b,ru('Применить','Apply'),async()=>{
 reset();const raw=code.value.trim();
 const q=await call('quote',{promo:raw,tariff_id:String(t.id)});
 if(code.value.trim()!==raw)return;
 verified=raw;amount=q.amount;
 total.querySelector('h2').textContent=rub(amount);pay.textContent=ru('Оплатить ','Pay ')+rub(amount);
 note.textContent=ru('Код применён. Итог ','Code applied. Total ')+rub(amount);
 });
 button(b,ru('Проверить совместимость устройства','Check device compatibility'),()=>renderCompatibility(()=>show('detail')));
 const consent=field(b,ru('Проверил поддержку eSIM на своём устройстве','I checked that my device supports eSIM'),'checkbox');consent.parentElement.prepend(consent);
 return {get(){
 if(!consent.checked)throw Error(ru('Проверьте поддержку eSIM и поставьте галочку','Confirm eSIM support first'));
 if(code.value.trim()!==verified)throw Error(ru('Примените код или очистите поле','Apply or remove the code'));
 return {promo:verified,expected:amount};
 },lock(flag){code.disabled=apply.disabled=flag}}
}
function compare(c){
 const chosen=new Map(),panel=el('div',null,'club');
 function draw(){
 panel.replaceChildren();
 add(panel,el('strong',ru('Сравнение тарифов','Plan comparison')+' · '+chosen.size+'/3'));
 for(const t of chosen.values()){
 const line=add(panel,el('div',null,'clubRow'));
 add(line,el('strong',localizedData(t.data)),el('span',t.days+tr(' дн.')),el('strong',money(t.price)),...simUnit(t));
 button(line,ru('Выбрать','Choose'),()=>confirmOrder(t));
 }
 if(chosen.size)button(panel,ru('Сбросить сравнение','Clear comparison'),()=>{chosen.clear();document.querySelectorAll('.compareCheck').forEach(x=>x.checked=false);draw()});
 }
 draw();
 return {panel,add(card,t){
 const check=field(card,ru('Сравнить','Compare'),'checkbox');check.className='compareCheck';check.parentElement.prepend(check);check.checked=chosen.has(t.id);
 check.onchange=()=>{if(!check.checked)chosen.delete(t.id);else if(chosen.size<3)chosen.set(t.id,t);else{check.checked=false;alert(ru('Выберите до трёх тарифов','Choose up to three plans'))}draw()};
 }}
}
function inside(x,y,ring){
 let yes=false;
 for(let i=0,j=ring.length-1;i<ring.length;j=i++){
 const [a,b]=ring[i],[c,d]=ring[j];
 if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)yes=!yes;
 }
 return yes
}
function locate(root){
 const r=el('div');root.before(r);
 button(r,ru('Определить страну','Detect country'),async()=>{
 if(!confirm(ru('Разрешить определение страны? Координаты обрабатываются на устройстве и не сохраняются.','Detect country? Coordinates are processed on this device and not saved.')))return;
 if(!navigator.geolocation)throw Error(ru('Выберите страну вручную','Choose a country manually'));
 const {coords}=await new Promise((ok,no)=>navigator.geolocation.getCurrentPosition(ok,()=>no(Error(ru('Нет доступа к геолокации. Выберите страну вручную.','Location unavailable. Choose a country manually.'))),{timeout:10000}));
 const data=await (await fetch('./regions.json')).json();
 const match=data.find(([code,poly])=>inside(coords.longitude,coords.latitude,poly[0])&&!poly.slice(1).some(h=>inside(coords.longitude,coords.latitude,h)));
 const c=match&&countries.find(c=>c.code===match[0]);
 if(!c)throw Error(ru('Нет точного совпадения. Выберите страну вручную.','No match. Choose manually.'));
 if(!$('home').hidden&&confirm(ru('Открыть тарифы: ','Show plans for ')+c.name+'?'))openCountry(c)
 })
}
return {quickInstall,profile,topup,promo,compare,locate,start,gifts,giftList};
})();
