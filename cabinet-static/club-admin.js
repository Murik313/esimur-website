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
#giftPanel .club label[hidden]{display:none!important}.club select{width:100%;padding:12px;border:1px solid #456782;background:#142236;color:white;border-radius:12px;font:inherit}.club label{display:block;color:inherit;font-size:14px}
.club input:not([type=checkbox]){width:100%;margin-top:7px;padding:12px;border:1px solid #8599ad70;color:inherit;background:#789abb12;border-radius:12px;font:inherit;box-sizing:border-box}
.club input[type=checkbox]{width:19px;height:19px;vertical-align:middle;accent-color:#20abdf;margin-right:10px}
button.clubBtn,#giftPanel button.clubBtn{display:block;width:100%;font:600 14px/1.35 system-ui;color:inherit;background:#38bdf81a;border:1px solid #38bdf865;border-radius:13px;padding:13px;cursor:pointer;margin:4px 0;white-space:normal}
.clubBtn:disabled{opacity:.55}.clubError{color:#ef785a!important}.club img{max-width:100%;width:270px;justify-self:center}
.club a{color:inherit;text-decoration:underline}.club details>summary{cursor:pointer;padding:7px 0}
.clubRow{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;border-bottom:1px solid #91a5bd26;padding:9px 0}
`);document.head.append(style);
let page=0;
const pending=new WeakMap();
function open(tab){
 const area=document.getElementById('area-'+tab);
 const load=async()=>{
 const token={};pending.set(area,token);
 if(!area.children.length)area.textContent='Загрузка…';
 let s;
 try{s=await call('admin/summary?page='+(tab==='sales'?page:0))}
 catch(e){if(pending.get(area)===token){area.textContent=e.message;button(area,'Повторить',load)}return}
 if(pending.get(area)!==token)return;
 area.replaceChildren();
 const control=async body=>{await call('admin/control',body);await load()};
 button(area,'Обновить',load);
 if(tab==='sales'){
 const opts=box(area,'Бонусы и порог баланса ALO');
 const rate=field(opts,'Скидка каждому за первую покупку друга, % · 0 отключает новые бонусы','number',s.settings.reward);
 const low=field(opts,'Порог ALO, ₽ · 0 отключает','number',s.settings.low/100);
 button(opts,'Сохранить',()=>control({action:'settings',pct:+rate.value,value:Math.round(+low.value*100)}));
 }
 if(tab==='gifts'){
 const bdays=box(area,'Дни рождения сегодня · МСК');
 if(!s.birthdays.length)add(bdays,el('small','Сегодня нет именинников'));
 for(const person of s.birthdays)button(bdays,'Подготовить подарок для '+person.uid,()=>{
 document.getElementById('recipient').resetRecipient(person.uid);
 document.getElementById('greeting').value='С днём рождения! Желаем ярких путешествий вместе с eSIMur!';
 document.querySelector('#giftLaunch').click();
 });
 }
 if(tab==='promo'){
 const promos=box(area,'Промокоды');
 const key=field(promos,'Код · A–Z, цифры, дефис, подчёркивание');
 const pct=field(promos,'Скидка, %','number','10');
 const cap=field(promos,'Лимит заказов · один на человека','number','1');
 const days=field(promos,'Срок в днях · 0 без ограничения','number','30');
 button(promos,'Создать код',()=>control({action:'promo',code:key.value,pct:+pct.value,cap:+cap.value,days:+days.value}));
 for(const p of s.promos){
 add(promos,el('small',p.code+' · −'+p.pct+'% · занято '+p.reserved+'/'+p.cap+(p.until_ts?' · до '+new Date(p.until_ts*1000).toLocaleDateString('ru') : '')));
 button(promos,p.enabled?'Отключить':'Включить',()=>control({action:'toggle',code:p.code}))
 }
 }
 if(tab==='news'){
 const news=box(area,'Публикации в колокольчике');
 const title=field(news,'Заголовок'),body=field(news,'Сообщение'),kind=field(news,'Акция','checkbox');
 button(news,'Опубликовать для всех',async()=>{if(confirm('Опубликовать сообщение в мини-приложении?'))await control({action:'publish',title:title.value,body:body.value,kind:kind.checked?'offers':'system'})});
 for(const n of s.posts)button(news,'Снять публикацию · '+n.title,()=>control({action:'hide',value:n.id}));
 }
 if(tab==='sales'){
 const stats=box(area,'Продажи по странам');
 add(stats,el('small','Подтверждённые платежи без возвращённых заказов. Частичные возвраты не включены.'));
 for(const n of s.countries)add(stats,el('p',n.country+' · '+n.qty+' шт. · '+rub(n.total)));
 const orders=box(area,'Доход по заказам');
 add(orders,el('small','Доход = оплата − списание ALO − внесённые расходы. Укажите все комиссии, налоги и другие расходы, включая нулевые. Пополнения на странице ALO сюда не входят.'));
 for(const o of s.orders){
 const row=add(orders,el('details'));add(row,el('summary','#'+o.id+' · '+o.country+' · '+rub(o.amount)));
 if(o.purchase==null)button(row,'Получить списание ALO',async()=>{await call('admin/cost/'+o.id,{});await load()});
 else{
 add(row,el('p','Закупка '+rub(o.purchase)),el('p',o.fees==null?'Расходы не заполнены':'Прибыль по внесённым данным '+rub(o.amount-o.purchase-o.fees)));
 const fees=field(row,'Дополнительные расходы, ₽','number',o.fees==null?'':o.fees/100);
 button(row,'Сохранить расходы',()=>{if(fees.value==='')throw Error('Введите сумму');return control({action:'fees',code:String(o.id),value:Math.round(+fees.value*100)})})
 }
 }
 if(page)button(orders,'Назад',()=>{page--;return load()});
 if(s.orders.length===50)button(orders,'Следующие 50',()=>{page++;return load()});
}
 };
 load().catch(e=>area.textContent=e.message);
}
function recipientPicker(root,initial=''){
 const mode=add(root,el('select'));
 mode.setAttribute('aria-label','Способ получения');
 for(const [key,title] of [['id','По Telegram ID'],['client','Из списка клиентов'],['contest','По номеру участника'],['code','Одноразовый код или ссылка']]){
   mode.add(new Option(title,key));
 }
 const input=field(root,'Telegram ID','text',initial);
 input.inputMode='numeric';
 const area=add(root,el('div'));
 const note=add(root,el('small'));
 let generation=0,timer;
 const label=p=>[p.first_name,p.last_name,p.username?'@'+p.username:'',String(p.telegram_id)].filter(Boolean).join(' · ');
 input.checkedValue=()=>{
   const value=input.value.trim();
   if(mode.value==='code')return '';
   if(!/^[1-9]\d{0,15}$/.test(value)||!Number.isSafeInteger(Number(value)))throw Error('Выберите получателя или способ «Одноразовый код или ссылка»');
   return value;
 };
 input.resetRecipient=(value='')=>{mode.value='id';mode.onchange();input.value=value};
 mode.onchange=async()=>{
   const version=++generation;
   clearTimeout(timer);
   input.value='';area.replaceChildren();note.textContent='';
   input.parentElement.hidden=mode.value!=='id';
   if(mode.value==='id')return;
   if(mode.value==='code'){note.textContent='Забрать подарок сможет первый человек с кодом или ссылкой.';return}
   const choose=p=>{input.value=String(p.telegram_id);note.textContent='Получатель · '+label(p)};
   const clear=()=>{input.value='';note.textContent=''};
   try{
     if(mode.value==='contest'){
       const events=await request('/contest/admin');
       if(version!==generation)return;
       const list=add(area,el('select'));
       list.setAttribute('aria-label','Розыгрыш');
       for(const e of events)list.add(new Option(e.title+' · '+e.status,e.id));
       if(!events.length)throw Error('Розыгрышей пока нет');
       list.value=(events.find(e=>e.status==='Активен')||events[0]).id;
       const num=field(area,'Номер участника','text');num.placeholder='№0001';num.inputMode='numeric';
       let turn=0;
       list.onchange=num.oninput=()=>{turn++;clear()};
       button(area,'Найти участника',async()=>{
         const number=num.value.trim().replace(/^№\s*/,'');
         if(!/^\d+$/.test(number)||!Number(number))throw Error('Введите номер участника');
         clear();const ticket=++turn;
         const rows=await request('/contest/admin/'+list.value);
         if(ticket!==turn||version!==generation)return;
         const found=rows.find(p=>p.number===Number(number));
         if(!found)throw Error('В этом розыгрыше такого номера нет');
         choose(found);
       });
     }else{
       const search=field(area,'Имя, @username или Telegram ID','search');
       const results=add(area,el('div'));results.style.cssText='max-height:230px;overflow:auto';
       let turn=0;
       async function lookup(offset=0){
         const ticket=++turn;
         try{
           const data=await request('/admin/gifts/recipients?q='+encodeURIComponent(search.value.trim())+'&offset='+offset);
           if(ticket!==turn||version!==generation)return;
           if(!offset)results.replaceChildren();
           else results.querySelector('[data-next]')?.remove();
           if(!data.rows.length&&!offset)results.textContent='Никого не нашли';
           for(const person of data.rows)button(results,label(person),()=>choose(person));
           if(data.more)button(results,'Показать ещё',()=>lookup(offset+25)).dataset.next='1';
         }catch(e){if(version===generation&&ticket===turn)note.textContent=e.message}
       }
       search.oninput=()=>{clear();turn++;results.replaceChildren();clearTimeout(timer);timer=setTimeout(()=>lookup(),250)};
       await lookup();
     }
   }catch(e){if(version===generation)note.textContent=e.message}
 };
 return input;
}

function fields(){
 const b=box(document.getElementById('giftCreate').parentElement,'Получатель');
 const target=recipientPicker(b);target.id='recipient';target.inputMode='numeric';
 const text=field(b,'Поздравление');text.id='greeting';text.maxLength=400;
 add(b,el('small','После выпуска проверьте готовность и отдельно подтвердите назначение. Не передавайте код посторонним.'));
 document.getElementById('giftCreate').before(b)
}
async function giftData(){return await call('admin/deliveries')}
function giftTools(card,g,all){
 const assigned=all.find(x=>x.gid===g.id);
 const v=assigned?.draft==null?assigned:null;
 if(!v&&g.status!=='issued')return;
 const b=box(card,'Получение подарка');
 if(!v){
 const pref=assigned?{target:assigned.target,text:assigned.draft}:JSON.parse(portalTab.getItem('gift-pref-'+g.id)||'{}');
 const target=recipientPicker(b,pref.target||'');
 const greeting=field(b,'Поздравление','text',pref.text||'');
 button(b,'Назначить получателя или создать код',async()=>{
 const id=target.checkedValue();
 if(id&&!/^[1-9]\d{0,15}$/.test(id))throw Error('Проверьте Telegram ID');
 if(!confirm(id?'Закрепить подарок за '+id+'?':'Подарок заберёт первый обладатель ссылки. Создать код?'))return;
 await call('admin/assign',{gid:g.id,target:Number(id),greeting:greeting.value});
 portalTab.removeItem('gift-pref-'+g.id);
 b.remove();giftTools(card,g,await giftData())
 });
 return
 }
 add(b,el('p',v.claimed?'Получен · '+v.claimed+' · '+new Date(v.received*1000).toLocaleString('ru'):v.target?'Ожидает · '+v.target:'Ожидает получения по ссылке'));
 if(v.token){
 button(b,'Копировать код',btn=>copy(btn,v.token));
 button(b,'Копировать ссылку',btn=>copy(btn,link('gift',v.token)));
 if(v.target&&!v.sent)button(b,'Отправить через бота',async btn=>{
 if(!confirm('Отправить подарок пользователю '+v.target+'?'))return;
 await call('admin/gifts/'+g.id+'/send',{});btn.remove();add(b,el('p','Отправлено'))
 });
 }
 if(v.sent)add(b,el('small',v.sent===1?'Бот отправил сообщение':'Проверьте отправку'));
 button(b,'Проверить активацию',async btn=>{
 const info=await call('admin/gifts/'+g.id+'/status');
 btn.textContent=[info.status,info.installed,info.activation?new Date(info.activation).toLocaleString('ru'):''].filter(Boolean).join(' · ')||'Нет данных'
 });
}
async function draft(id){
 const target=document.getElementById('recipient').value.trim(),greeting=document.getElementById('greeting').value;
 if(target||greeting)await call('admin/draft',{gid:id,target:Number(target),greeting});
}
fields();
return {open,giftTools,giftData,draft};
})();
