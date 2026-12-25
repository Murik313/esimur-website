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
       $('entries').append(card);
    }
 }
 async function select(e){
    const ticket=++seq;
    selected=e; people=[]; $('query').value=''; render();
    $('events').value=e?.id||'';
    $('title').value=e?.title||'';
    $('message').value=e?.message||'🎟 Ваш номер участника — {number}';
    for(const k of ['start','end'])$(k).value=e?date(e[k]):'';
    for(const k of ['enable','disable','export'])$(k).disabled=!e;
    $('summary').textContent=e?({Активен:'🟢',Завершён:'🔴',Запланирован:'🟡'}[e.status]+' '+e.status+' · Участников: '+e.total+(e.disabled?' · Отключён вручную':'')):'Новый конкурс';
    if(e){
       const data=await call('/'+e.id);
       if(ticket===seq){people=data;render()}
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
 window.openContest=run(()=>load());
})();
