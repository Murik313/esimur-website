(()=>{
 const isAdmin=!!document.querySelector('#adminNav');
 const bar=document.createElement('div');bar.id='portalBar';
 bar.innerHTML='<a href="/">← eSIMur.com</a><button type="button">Выйти</button>';
 bar.querySelector('button').onclick=window.portalExit;document.querySelector('main').prepend(bar);
 if(isAdmin){
 const side=document.createElement('aside');side.id='portalSide';side.innerHTML='<strong>eSIMur Admin</strong>';
 const tabs={overview:'Обзор',analytics:'Аналитика',orders:'Заказы',clients:'Клиенты',tariffs:'Тарифы',gifts:'Подарочные eSIM',sales:'Продажи',promo:'Промокоды',news:'Уведомления',contest:'Розыгрыш',support:'Поддержка',system:'Система'};
 for(const [key,name] of Object.entries(tabs)){
 const b=document.createElement('button');b.textContent=name;b.dataset.page=key;b.onclick=()=>showTab(key);side.append(b)}
 document.body.append(side);
 const original=showTab;showTab=key=>{original(key);for(const b of side.querySelectorAll('button'))b.classList.toggle('active',b.dataset.page===key)};
 side.querySelector('button').className='active';
 }else{
 const nav=document.querySelector('#nav'),anchor=document.createComment('nav');nav.before(anchor);
 const view=matchMedia('(min-width:980px)');
 function position(){if(view.matches)document.querySelector('.header-actions').before(nav);else anchor.after(nav)}
 position();view.addEventListener('change',position);
 const tab=new URLSearchParams(location.search).get('tab');
 if(['esim','help','profile'].includes(tab))window.addEventListener('load',()=>nav.querySelector('[data-tab='+tab+']')?.click());
 }
})();
