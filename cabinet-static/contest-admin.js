(()=>{
 const root=document.getElementById('tab-contest');
 root.innerHTML=`
 <style>
 #tab-contest :is(select,input,textarea,button){box-sizing:border-box;width:100%;margin:5px 0;padding:12px;border:1px solid #336586;border-radius:12px;background:#12273d;color:#eef8ff;font:inherit}
 #tab-contest button{color:#55caff;cursor:pointer}
 #tab-contest .pair{display:grid;grid-template-columns:1fr 1fr;gap:6px}
 #tab-contest .card{white-space:pre-wrap;overflow-wrap:anywhere}
 </style>
 <h2>🎁 Розыгрыш</h2>
 <label>Конкурсы и история<select id="events"></select></label>
 <div class="pair"><button id="fresh">＋ Создать</button><button id="reloadList">Обновить</button></div>
 <h3 id="summary"></h3>
 <details><summary>Управление конкурсом</summary>
 <label>Название<input id="title" maxlength="150"></label>
 <label>Начало (МСК)<input id="start" type="datetime-local"></label>
 <label>Окончание (МСК)<input id="end" type="datetime-local"></label>
 <label>Сообщение · {number} — номер участника<textarea id="message" rows="7"></textarea></label>
 <button id="save">Сохранить расписание</button>
 <div class="pair"><button id="enable">Включить сейчас</button><button id="disable">Отключить</button></div>
 </details>
 <p id="notice" role="status"></p>
 <input id="query" placeholder="Номер, имя, @username или Telegram ID">
 <select id="sort"><option value="number">По номеру ↑</option><option value="-number">По номеру ↓</option><option value="-joined">Сначала новые</option><option value="joined">Сначала старые</option></select>
 <button id="export">Скачать Excel · все участники</button><div id="entries"></div>`;
 const $=id=>root.querySelector('#'+id);
 let events=[],people=[],selected,seq=0;
 const date=t=>new Date((t+10800)*1000).toISOString().slice(0,16);
 const stamp=id=>Date.parse($(id).value+':00+03:00')/1000;
 async function call(path='',data){
    const res=await fetch(API+'/contest/admin'+path,{cache:'no-store',method:data?'POST':'GET',
      headers:{'X-Telegram-Init-Data':tg.initData,...(data?{'Content-Type':'application/json'}:{})},
      body:JSON.stringify(data)});
    if(!res.ok){
       const detail=(await res.json().catch(()=>({}))).detail;
       throw Error(typeof detail==='string'?detail:'Ошибка запроса '+res.status);
    }
    return path.endsWith('/excel')?res.blob():res.json();
 }
 function run(fn){
    return async()=>{ $('notice').textContent='';
      try{await fn()}catch(err){$('notice').textContent=err.message}
    };
 }
 function render(){
    const q=$('query').value.trim().toLowerCase().replace(/^[№@]/,'');
    const sort=$('sort').value,key=sort.replace('-','');
    const rows=people.filter(p=>[String(p.number).padStart(4,'0'),p.telegram_id,p.username,
       [p.first_name,p.last_name].join(' ')].some(v=>String(v||'').toLowerCase().includes(q)))
       .sort((a,b)=>(a[key]-b[key])*(sort.startsWith('-')?-1:1));
    $('entries').replaceChildren('Найдено: '+rows.length);
    for(const p of rows){
       const card=document.createElement('div');
       card.className='card';
       card.textContent=['🎟 Участник №'+String(p.number).padStart(4,'0'),'Имя: '+(p.first_name||'—'),
         'Фамилия: '+(p.last_name||'—'),'Username: '+(p.username?'@'+p.username:'Не указан'),
         'Telegram ID: '+p.telegram_id,'Дата участия: '+p.date+' МСК'].join('\n');
       reviewCard(card,p.number);$('entries').append(card);
    }
 }
 async function select(e){
    const ticket=++seq;
    drafts.clear();display(null);selected=e;endpoint="/"+e?.id+"/audit"; people=[]; $('query').value=''; render();
    $('events').value=e?.id||'';
    $('title').value=e?.title||'';
    $('message').value=e?.message||'🎟 Ваш номер участника — {number}';
    for(const k of ['start','end'])$(k).value=e?date(e[k]):'';
    for(const k of ['enable','disable','export'])$(k).disabled=!e;
    $('summary').textContent=e?({Активен:'🟢',Завершён:'🔴',Запланирован:'🟡'}[e.status]+' '+e.status+' · Участников: '+e.total+(e.disabled?' · Отключён вручную':'')):'Новый конкурс';
    if(e){
       const data=await call('/'+e.id);
       if(ticket===seq){
          people=data;render();
          if(e.now>=e.end){
            const result=await call(endpoint);
            if(ticket===seq){display(result);render()}
          }
       }
    }
 }
 async function load(id){
    events=await call();
    $('events').replaceChildren(...events.map(e=>new Option(e.title+' · '+date(e.start).slice(0,10),e.id)));
    await select(events.find(e=>e.id===id)||events.find(e=>e.status==='Активен')||events[0]);
 }
 for(const action of ['save','enable','disable'])$(action).onclick=run(async()=>{
    const draft={id:selected?.id,title:$('title').value.trim(),message:$('message').value,
       start:stamp('start'),end:stamp('end'),disabled:!!selected?.disabled};
    if(action==='disable')draft.disabled=true;
    if(action==='enable'){
       const item=(await call()).find(x=>x.id===draft.id);
       draft.disabled=false;
       draft.start=Math.min(item.now,draft.start);
    }
    if(!draft.start||!(draft.end>draft.start))throw Error('Проверьте начало и окончание');
    const result=await call('',draft);
    await load(result.id);
    $('notice').textContent='Сохранено';
 });
 $('fresh').onclick=run(()=>{root.querySelector('details').open=true;return select(null)});
 $('reloadList').onclick=run(()=>load(selected?.id));
 $('events').onchange=run(()=>select(events.find(e=>e.id===Number($('events').value))));
 $('sort').onchange=$('query').oninput=render;
 $('export').onclick=run(async()=>{
    const id=selected.id,a=document.createElement('a');
    a.href=URL.createObjectURL(await call('/'+id+'/excel'));
    a.download='esimur-'+id+'.xlsx';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
 });
 setInterval(async()=>{
    if(root.hidden||document.hidden||!selected)return;
    const target=selected;
    try{
       const item=(await call()).find(x=>x.id===target.id);
       if(item && target===selected){
          $('summary').textContent=({Активен:'🟢',Завершён:'🔴',Запланирован:'🟡'}[item.status]+' '+item.status+' · Участников: '+item.total+(item.disabled?' · Отключён вручную':''));
          if(item.total!==people.length){
             const rows=await call('/'+item.id);
             if(target===selected){people=rows;render()}
          }
       }
    }catch{ $('notice').textContent='Не удалось обновить данные'; }
 },30000);
 const drafts=new Map();
 let auditData=null,busy=false;
 const panel=document.createElement('section');
 $('query').before(panel);
 let endpoint;
 const captions={pending:'На проверке',pass:'Допущен',fail:'Не допущен'};
 function display(data){
   auditData=data;
   panel.replaceChildren();
   if(!data)return;
   panel.innerHTML=`<h3>Проверка условий</h3><p>Регистрация в боте проверена по времени заявки. Подписка на @eSIMur_travel сейчас не доказывает её наличие на дату завершения. Проверьте условия на дату конкурса по сохранённым подтверждениям.</p>
   <p>На афише указан Instagram @esimur.travel, у автора Stories — @esimur_travel. Сверьте аккаунт и отметку вручную.</p>
   <strong></strong><div></div>`;
   if(data.event!==1)panel.querySelectorAll('p')[1].remove();
   panel.querySelector('strong').textContent=Object.entries(captions).map(([k,v])=>v+' · '+data.rows.filter(p=>p.status===k).length).join(' / ');
   const box=panel.querySelector('div');
   if(data.winners.length){
     results(box,data);
     return;
   }
   box.innerHTML='<button>Проверить Telegram у всех</button><button>Выбрать 3 победителей</button><small>Выбор однократный. Без рассылки и выдачи eSIM.</small><p role="status"></p>';
   const [check,draw]=box.querySelectorAll('button');
   check.disabled=drafts.size>0||!data.rows.length;
   check.onclick=()=>action(async()=>{
     let result=data;
     for(const [i,p] of data.rows.entries()){
       box.querySelector('p').textContent='Telegram · '+(i+1)+' из '+data.rows.length;
       result=await call(endpoint+'/check',{number:p.number,rev:p.rev});
       auditData=result;
     }
     return result;
   },box);
   const controls=document.createElement('div');
   controls.innerHTML='<h3>🏆 Выбор победителей</h3><div class="pair"><label>Победители<input type="number" min="1" max="100" value="3"></label><label>Запасные<input type="number" min="0" max="100" value="0"></label></div><p></p>';
   draw.before(controls);
   const [main,res]=controls.querySelectorAll('input');
   const total=data.rows.filter(p=>p.status==='pass').length;
   const info=controls.querySelector('p');
   const update=()=>{
     const count=main.valueAsNumber,reserve=res.valueAsNumber;
     draw.textContent='Выбрать без повторений';
     const invalid=![count,reserve].every(Number.isInteger)||!main.validity.valid||!res.validity.valid||count+reserve>total;
     info.textContent=invalid?'Допущено '+total+'. Проверьте количество мест.':'Участников в выборе · '+total;
     if(data.event===1)info.textContent+=' По афише 3 приза — 20, 10 и 5 ГБ. Дополнительные места без указанного приза.';
     draw.disabled=!!drafts.size||invalid||data.rows.some(p=>p.status==='pending');
   };
   main.oninput=res.oninput=update;update();
   draw.onclick=async()=>{
     const count=main.valueAsNumber,reserve=res.valueAsNumber;
     if(window.prompt('Победителей — '+count+', запасных — '+reserve+'. Повторить выбор нельзя. Введите ИТОГИ')!=='ИТОГИ')return;
     await action(()=>call(endpoint+'/draw',{count,reserve,confirm:'ИТОГИ',revisions:Object.fromEntries(data.rows.map(p=>[p.number,p.rev]))}),box);
     if(auditData?.winners.length)replay(auditData);
   };
 }
 const fmt=n=>'№'+String(n).padStart(4,'0');
 function place(w,i,data){
   return w.reserve?'Запасной '+(i+1-data.winners.filter(x=>!x.reserve).length):
     (i+1)+' место'+(w.gb?' · '+w.gb+' ГБ':'');
 }
 async function replay(data){
   const dialog=document.createElement('dialog');
   dialog.style.cssText='width:min(90vw,440px);padding:0;border:1px solid #36739a;border-radius:26px;color:white;background:radial-gradient(ellipse at 50% 35%,#144b70,#081321 72%);text-align:center;overflow:auto';
   dialog.innerHTML=`<style>dialog.drawShow::backdrop{background:#020812f5}
   .drawShow article{padding:30px 16px}.drawShow b{color:#56d5ff;letter-spacing:3px}
   .drawShow output{display:block;font:bold clamp(36px,12vw,66px) system-ui;font-variant-numeric:tabular-nums;text-shadow:0 0 24px #57d7ff99}
   .drawShow footer{line-height:1.9;white-space:pre-line}.drawShow button{padding:12px 24px;border:0;border-radius:16px;background:#43caff;color:#031827;margin-top:18px}</style>
   <article><b>eSIMur</b><h2>Итоги розыгрыша</h2><p></p><output></output><footer></footer><button>Закрыть</button></article>`;
   dialog.className='drawShow';document.body.append(dialog);
   dialog.querySelector('button').onclick=()=>dialog.close();
   dialog.onclose=()=>dialog.remove();dialog.showModal();
   const out=dialog.querySelector('output'),footer=dialog.querySelector('footer');
   const pool=data.rows.filter(p=>p.status==='pass');
   const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
   const wait=t=>new Promise(r=>setTimeout(r,t));
   for(const [i,w] of data.winners.entries()){
     if(!dialog.open)return;
     const title=place(w,i,data);
     dialog.querySelector('p').textContent=title;
     if(!reduced){
       for(let j=0;j<20 && dialog.open;j++){
         out.textContent=fmt(pool[(j+i)%pool.length].number);
         await wait(35+j*j*.55);
       }
       if(!dialog.open)return;
       out.animate?.([{transform:'scale(.72)',opacity:.35},{transform:'scale(1.1)'},{transform:'scale(1)'}],{duration:480});
     }
     out.textContent=fmt(w.number);
     if(!reduced)await wait(1400);
     footer.textContent+=title+'   '+fmt(w.number)+'\n';
     footer.scrollIntoView?.({block:'nearest'});
   }
   out.textContent='🏆';dialog.querySelector('p').textContent='Поздравляем победителей!';
 }
 function results(box,data){
   const h=document.createElement('h3');
   h.textContent='🏆 Итоги · '+new Date(data.drawn*1000).toLocaleString('ru-RU',{timeZone:'Europe/Moscow'})+' МСК';
   const play=document.createElement('button');play.textContent='▶ Показать номера для записи';
   play.onclick=()=>replay(data);
   box.append(h,play);
   data.winners.forEach((w,i)=>{
     const row=document.createElement('div');row.className='card';row.textContent=place(w,i,data)+' — '+fmt(w.number);box.append(row);
     if(w.reserve)return;
     const state=data.messages[w.number];
     const btn=document.createElement('button');
     btn.textContent=({sent:'Отправлено в Telegram',sending:'Отправка начата · проверьте чат',unknown:'Доставка неизвестна · проверьте чат',failed:'Ошибка · повторить отправку'})[state]||'Отправить поздравление';
     btn.disabled=!!state&&state!=='failed';
     btn.onclick=()=>{
       const prize=w.gb?' Ваш приз — eSIM на '+w.gb+' ГБ.':'';
       if(confirm('Отправить участнику '+fmt(w.number)+' через бота?\n\n🏆 Поздравляем! Вы выиграли в розыгрыше eSIMur. Ваш номер '+fmt(w.number)+'.'+prize+' Для получения приза обратитесь в поддержку eSIMur.'))
         action(()=>call(endpoint+'/greet',{number:w.number,confirm:'SEND'}),box);
     };
     row.append(btn);
   });
 }
 async function action(fn,box){
   if(busy)return;
   busy=true;
   root.inert=true;
   const ticket=seq,y=window.scrollY;
   try{
     const result=await fn();
     if(ticket===seq){display(result);render();window.scrollTo(0,y);$('notice').textContent='Сохранено'}
   }catch(err){
     if(ticket===seq){
       if(panel.contains(box)){display(auditData);render()}
       else box.querySelector('p').textContent=err.message;
       $('notice').textContent=err.message;
     }
   }finally{busy=false;root.inert=false}
 }
 function reviewCard(card,number){
   const p=auditData?.rows.find(x=>x.number===number);
   if(!p)return;
   const draft=drafts.get(number)||p;
   const box=document.createElement('div');
   card.append(box);
   const tg=p.checked?((p.current_tg==='yes'?'подписан':'не подписан')+' · '+new Date(p.checked*1000).toLocaleString('ru-RU',{timeZone:'Europe/Moscow'})+' МСК'):'нет данных';
   box.textContent='\n'+captions[p.status]+' · '+(p.registered?'Заявка в срок':'Проверить дату')+'\nTelegram на момент запроса — '+tg;
   for(const [k,label] of Object.entries({telegram:'Telegram к завершению',instagram:'Подписка Instagram',story:'Репост в Stories с отметкой'})){
     const el=document.createElement('label');
     el.style.display='block';el.style.marginTop='10px';el.textContent=label;
     const s=document.createElement('select');s.name=k;
     s.add(new Option('Нет данных','?'));s.add(new Option('Выполнено','yes'));s.add(new Option('Нарушение подтверждено','no'));
     s.value=draft[k]||'?';el.append(s);box.append(el);
   }
   const note=document.createElement('textarea');
   note.maxLength=350;note.placeholder='Instagram участника и основание решения';note.value=draft.note||'';
   box.append(note);
   if(auditData.winners.length){box.querySelectorAll('select,textarea').forEach(el=>el.disabled=true);return}
   const save=document.createElement('button');save.textContent='Сохранить проверку №'+number;
   box.append(save,document.createElement('p'));
   function fields(){
     const vals={number,rev:draft.rev,note:note.value};
     for(const el of box.querySelectorAll('select'))vals[el.name]=el.value;
     return vals;
   }
   box.oninput=box.onchange=()=>{
     drafts.set(number,fields());
     panel.querySelectorAll('button').forEach(el=>el.disabled=true);
     box.querySelector('p').textContent='Есть несохранённые изменения';
   };
   save.onclick=()=>{
     action(async()=>{
       const result=await call(endpoint+'/save',fields());
       drafts.delete(number);
       return result;
     },box);
   };
 }

 window.openContest=run(()=>load());
})();
