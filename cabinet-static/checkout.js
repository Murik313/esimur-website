/* eSIMur Mini App: покупка, экран заказа, «Мои eSIM» (контракт API_CONTRACT.md 16.12).
   Использует глобалы index.html: API, tg, $, element, tr, show, api, money, countries, tariffs,
   localizedData, localizedCountry, localizedTariff, openCountry (через countries), currentTab. */
(function(){
'use strict';

// Mock только на localhost/127.0.0.1: на боевом домене ?mock игнорируется.
const MOCK = ['localhost','127.0.0.1'].includes(location.hostname) && new URLSearchParams(location.search).has('mock');
const EMAIL_KEY = 'esimur-checkout-email';
const PENDING_KEY = 'esimur-pending-order';
const STATUS_TEXT = {
    pending_payment: ['⏳','Ожидаем оплату','Если вы уже оплатили, это займёт несколько секунд.'],
    paid: ['✅','Оплата получена','Готовим вашу eSIM…'],
    issuing: ['⚙️','Выпускаем eSIM','Обычно до минуты. Страницу можно не закрывать.'],
    issued: ['🎉','eSIM готова','Отсканируйте QR или введите код активации.'],
    issue_failed: ['⚠️','Не удалось выдать eSIM','Мы уже получили сигнал и разберёмся. Деньги не пропадут: при необходимости вернём полностью.'],
    canceled: ['✖️','Заказ отменён','Оплата не прошла или была отменена. Деньги не списаны.'],
    refunded: ['↩️','Деньги возвращены','Возврат отправлен на карту. Банк может зачислить его до нескольких дней.']
};
const TERMINAL = ['issued','issue_failed','canceled','refunded'];

Object.assign(translations, {
 'Оформление заказа':'Checkout','Проверьте выбранный тариф':'Review your plan','ВАШ ЗАКАЗ':'YOUR ORDER',
 '🌐 Интернет':'🌐 Data','📅 Срок действия':'📅 Validity','📱 Тип SIM':'📱 SIM type',' дн.':' days',
 'Итого':'Total','Email для чека и QR':'Email for receipt and QR',
 'Мы отправим чек, QR и инструкции на почту. QR всегда доступен в разделе «Мои eSIM».':'We will email the receipt, QR and instructions. The QR is always available in My eSIM.',
 'Оплатить':'Pay','Оплата через Т-Банк. Откроется страница банка, после оплаты вернитесь в приложение.':'Payment via T-Bank. The bank page will open; return to the app after paying.',
 'Создаём заказ…':'Creating order…','Введите корректный email':'Enter a valid email',
 'Цена изменилась: ':'The price has changed: ','Перейти к оплате':'Continue to payment','Открыть страницу оплаты':'Open payment page',
 'Не удалось открыть оплату. Нажмите кнопку ниже.':'Could not open the payment. Tap the button below.',
 'Нет соединения с сервером. Проверьте интернет и повторьте.':'No connection to the server. Check your internet and retry.',
 'Тариф временно недоступен. Выберите другой.':'This plan is unavailable. Choose another.',
 'Слишком много попыток, попробуйте через минуту':'Too many attempts. Wait a minute.',
 'Заказ №':'Order №','Статус':'Status','Ожидаем оплату':'Waiting for payment','Если вы уже оплатили, это займёт несколько секунд.':'If you have paid already, it takes a few seconds.',
 'Оплата получена':'Payment received','Готовим вашу eSIM…':'Preparing your eSIM…','Выпускаем eSIM':'Issuing eSIM','Обычно до минуты. Страницу можно не закрывать.':'Usually under a minute. You can keep this page open.',
 'eSIM готова':'eSIM is ready','Отсканируйте QR или введите код активации.':'Scan the QR or enter the activation code.',
 'Не удалось выдать eSIM':'eSIM issue failed','Мы уже получили сигнал и разберёмся. Деньги не пропадут: при необходимости вернём полностью.':'We have been notified and will sort it out. If needed, you will be refunded in full.',
 'Заказ отменён':'Order canceled','Оплата не прошла или была отменена. Деньги не списаны.':'Payment failed or was canceled. No money was charged.',
 'Деньги возвращены':'Money refunded','Возврат отправлен на карту. Банк может зачислить его до нескольких дней.':'The refund was sent to your card. The bank may take several days.',
 'Проверить оплату':'Check payment','Повторить оплату':'Retry payment','Оплата не прошла':'Payment failed',
 'Банк не принял платёж. Деньги не списаны. Попробуйте ещё раз. Если вы всё же оплатили, экран обновится сам.':'The bank declined the payment. No money was charged. Try again. If you did pay, this screen will update itself.',
 'Проверьте email: сервер не принял адрес.':'Check the email: the server did not accept it.','Связь с сервером потеряна, пробуем снова…':'Connection lost, retrying…',
 'Код активации':'Activation code','Адрес SM-DP+':'SM-DP+ address','Строка LPA':'LPA string','Копировать':'Copy','Скопировано':'Copied',
 'Установить eSIM на iPhone':'Install eSIM on iPhone','Как установить eSIM':'How to install the eSIM',
 'Если QR не сканируется, введите данные вручную: адрес SM-DP+ и код активации.':'If the QR does not scan, enter the SM-DP+ address and activation code manually.',
 'У вас пока нет eSIM.':'You have no eSIMs yet.','Выберите тариф на главной: после оплаты eSIM появится здесь.':'Pick a plan on the home tab: after payment the eSIM will appear here.',
 'Открыть QR и инструкцию':'Open QR and instructions','Открыть заказ':'Open order','Обновить':'Refresh','Мои заказы':'My orders',
 'Купленные eSIM':'Purchased eSIMs','Всего заказов':'Orders in total','Не удалось загрузить список. ':'Could not load the list. ','Повторить':'Retry','← К списку eSIM':'← Back to my eSIM',
 'Заказ не найден.':'Order not found.','← Вернуться к тарифам':'← Back to plans'
});

/* --- утилиты --- */
const T = s => tr(s);
function money2(kop){ return money(Number(kop)/100); }
function fmtDate(s){ try{ return new Date(s).toLocaleString(appLanguage==='en'?'en-GB':'ru-RU',{dateStyle:'medium',timeStyle:'short'}); }catch(e){ return ''; } }
/* Проверка как на backend: латиница до @, без пустых меток и точек подряд. '' = верно. */
function emailError(v){
    v=String(v||'').trim();
    const bad='Проверьте email: похоже, в нём опечатка';
    const parts=v.split('@');
    if(!v||parts.length!==2||v.length>254||!parts[0]||!parts[1]) return bad;
    const local=parts[0], labels=parts[1].split('.');
    if(/[^\x00-\x7f]/.test(local)) return 'Часть email до @ должна быть латиницей (без русских букв)';
    const A="[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+";
    if(local.length>64||!new RegExp('^'+A+'(\\.'+A+')*$').test(local)) return bad;
    if(labels.length<2||labels.some(l=>!l||/\s/.test(l)||l[0]==='-'||l[l.length-1]==='-')) return bad;
    const tld=labels[labels.length-1];
    if(!/^xn--[a-z0-9-]+$/i.test(tld) && !/^[^\s\d_!-\/:-@\[-`{-~]{2,}$/.test(tld)) return bad;
    return '';
}
function errText(e){
    if(!e) return T('Ошибка сервера: ')+'?';
    if(e.network) return T('Нет соединения с сервером. Проверьте интернет и повторьте.');
    if(e.status===400){
        // detail от backend: русский показываем как есть, английский заменяем понятным текстом
        return /[А-Яа-яЁё]/.test(e.detail||'')?e.detail:T('Проверьте email: сервер не принял адрес.');
    }
    if(e.status===404||e.status===422) return e.detail||T('Тариф временно недоступен. Выберите другой.');
    if(e.status===429) return T('Слишком много попыток, попробуйте через минуту');
    return e.message;
}
function activateEsimTab(){
    currentTab='esim';
    document.querySelectorAll('nav button').forEach(x=>x.classList.toggle('active',x.dataset.tab==='esim'));
}
function tariffTitle(t){
    if(!t) return '';
    const cname=localizedCountry(t.country_code,t.country||'');
    const d=localizedData(t.data||'');
    return [cname,d,t.days?t.days+T(' дн.'):''].filter(Boolean).join(' · ');
}
function flagOf(t){
    const c=countries.find(c=>c.code===t?.country_code);
    return c?c.flag:'🌍';
}
async function copyText(text,btn){
    let ok=false;
    try{ await navigator.clipboard.writeText(text); ok=true; }catch(e){
        const ta=document.createElement('textarea'); ta.value=text; ta.style.position='fixed'; ta.style.opacity='0';
        document.body.append(ta); ta.select();
        try{ ok=document.execCommand('copy'); }catch(_){}
        ta.remove();
    }
    if(btn){ const old=btn.textContent; btn.textContent=ok?T('Скопировано'):'✖'; setTimeout(()=>btn.textContent=old,1500); }
    try{ tg?.HapticFeedback?.notificationOccurred(ok?'success':'error'); }catch(e){}
}
function openExternal(url){
    if(tg?.openLink) tg.openLink(url);
    else window.open(url,'_blank');
}

/* --- подтверждение и оплата (заменяет мёртвый confirmOrder) --- */
let creating=false, priceCache=null;
window.confirmOrder=function(t){
    stopPolling();
    $('plans').replaceChildren();
    $('countryTitle').textContent=T('Оформление заказа');
    $('status').textContent=T('Проверьте выбранный тариф');
    const country=countries.find(c=>c.code===t.country_code);

    const card=element('div',undefined,'checkout-card');
    card.append(element('small',T('ВАШ ЗАКАЗ')),
        element('h2',(country?country.flag:'🌍')+' '+(country?.name||t.country||'')));
    [[T('🌐 Интернет'),localizedData(t.data)],[T('📅 Срок действия'),t.days+T(' дн.')],[T('📱 Тип SIM'),'eSIM']]
        .forEach(([l,v])=>{ const r=element('div',undefined,'checkout-row'); r.append(element('span',l),element('strong',v)); card.append(r); });
    card.append(carrierDetails(t));
    const total=element('div',undefined,'checkout-total');
    total.append(element('small',T('Итого')),element('h2',money(t.price)));
    card.append(total,...simUnit(t));

    const emailBox=element('div',undefined,'note');
    const label=element('label',T('Email для чека и QR'),'co-label');
    const input=document.createElement('input');
    input.type='email'; input.required=true; input.autocomplete='email'; input.inputMode='email'; input.placeholder='name@example.com'; input.className='co-input';
    try{ input.value=portalLocal.getItem(EMAIL_KEY)||''; }catch(e){}
    label.htmlFor=input.id='co-email';
    emailBox.append(label,input,element('small',T('Мы отправим чек, QR и инструкции на почту. QR всегда доступен в разделе «Мои eSIM».')));

    const pay=element('button',T('Оплатить')+' '+money(t.price),'primary');
    const back=element('button',T('← Вернуться к тарифам'),'checkout-back');
    const info=element('small',T('Оплата через Т-Банк. Откроется страница банка, после оплаты вернитесь в приложение.'),'tariff-note');
    const msg=element('p','','co-msg');
    back.onclick=()=>{ if(creating) return; if(country) openCountry(country); };

    const promo=Club.promo(t,emailBox,total,pay);
    let order=null, orderEmail=''; // созданный заказ на этом экране: повторное нажатие не создаёт второй
    // вернулись на тот же тариф после «Цена изменилась»: заказ уже есть, второй Init не нужен
    if(priceCache && priceCache.tid===t.id && Date.now()-priceCache.ts<20*60e3
       && Math.round(Number(t.price)*100)===Number(priceCache.order.amount)){
        order=priceCache.order; orderEmail=priceCache.email; input.value=orderEmail;
    }
    function goPay(){
        saveReturn(order.order_id,order.payment_url);
        priceCache=null; // заказ ушёл в оплату: следующая покупка создаёт новый
        if(MOCK){ renderOrder(order.order_id); return; }
        try{ openExternal(order.payment_url); }catch(e){
            msg.className='error'; msg.textContent=T('Не удалось открыть оплату. Нажмите кнопку ниже.'); return; }
        renderOrder(order.order_id); // экран ожидания: опрос идёт, пока пользователь платит
    }
    pay.onclick=async()=>{
        if(creating) return;
        let offer;
        try{offer=promo.get()}catch(e){msg.textContent=e.message;return}
        if(offer.promo && order && order.promo!==offer.promo)order=null;
        const email=input.value.trim();
        msg.className='co-msg'; msg.textContent='';
        const eerr=emailError(email);
        if(eerr){ msg.className='error'; msg.textContent=email?eerr:T('Введите корректный email'); input.focus(); return; }
        if(order && orderEmail!==email){ order=null; priceCache=null; } // другой email: нужен новый заказ
        if(order){ goPay(); return; }
        promo.lock(true);creating=true; pay.disabled=true; back.disabled=true; input.disabled=true; pay.textContent=T('Создаём заказ…');
        try{
            if(!t.id) throw Object.assign(new Error('no id'),{status:404});
            order=await api('/checkout','POST',true,{tariff_id:t.id,channel:'miniapp',email:email,...offer});
            order.promo=offer.promo;
            orderEmail=email;
            try{ portalLocal.setItem(EMAIL_KEY,email); }catch(e){}
            if(!order.payment_url||!order.order_id) throw new Error(T('Ошибка сервера: ')+'payment_url');
            if((offer.expected??Math.round(Number(t.price)*100))!==Number(order.amount)){
                msg.className='error'; msg.textContent=T('Цена изменилась: ')+money2(order.amount);
                pay.textContent=T('Перейти к оплате')+' '+money2(order.amount);
                pay.disabled=false; back.disabled=false;
                priceCache={tid:t.id,email:email,order:order,ts:Date.now()};
                // каталог устарел: перечитываем, чтобы следующий выбор тарифа шёл с новой ценой
                try{ loadCatalog().then(()=>{ const nt=tariffs.find(x=>x.id===t.id); if(nt) t=nt; }); }catch(_){}
                return;
            }
            priceCache=null;
            goPay();
        }catch(e){
            msg.className='error'; msg.textContent=errText(e);
            pay.textContent=T('Повторить'); input.disabled=false;
            pay.disabled=false; back.disabled=false;
        }finally{ creating=false; promo.lock(!!order); if(order){ pay.disabled=false; back.disabled=false; } }
    };
    $('plans').append(card,emailBox,pay,info,back,msg);
};
function saveReturn(id,url){ try{ portalLocal.setItem(PENDING_KEY,JSON.stringify({id,url:url||null,ts:Date.now()})); }catch(e){} }
function savedPayUrl(id){
    try{
        const p=JSON.parse(portalLocal.getItem(PENDING_KEY)||'null');
        if(p && String(p.id)===String(id) && typeof p.url==='string' && /^https:\/\//i.test(p.url) && Date.now()-p.ts<24*3600e3) return p.url;
    }catch(e){}
    return null;
}
function clearReturn(){ try{ portalLocal.removeItem(PENDING_KEY); }catch(e){} }

/* --- экран заказа и опрос --- */
let pollToken=0, pollTimer=null, pollActive=false, pollBusy=false, ownShow=false, failedReturn=false;
function stopPolling(){ pollToken++; pollActive=false; pollBusy=false; clearTimeout(pollTimer); }
window.stopOrderPolling=stopPolling;
/* любая навигация (вкладки, назад, страна, тариф) останавливает опрос заказа */
(function(){
    const origShow=window.show;
    if(typeof origShow==='function'){
        window.show=function(id){ if(!ownShow) stopPolling(); return origShow.apply(this,arguments); };
    }
})();

function row(label,value,copy){
    const r=element('div',undefined,'co-copy');
    const left=element('div'); left.append(element('small',label),element('code',value,'co-code'));
    r.append(left);
    const b=element('button',T('Копировать'),'co-copybtn'); b.onclick=()=>copyText(value,b); r.append(b);
    return r;
}
function renderEsimBlock(esim){
    const box=element('div',undefined,'note co-esim');
    if(esim.qr_png_base64){
        const img=document.createElement('img');
        img.className='co-qr'; img.alt='QR eSIM';
        img.src=String(esim.qr_png_base64).startsWith('data:')?esim.qr_png_base64:'data:image/png;base64,'+esim.qr_png_base64;
        box.append(img);
    }
    box.append(element('small',T('Если QR не сканируется, введите данные вручную: адрес SM-DP+ и код активации.'),'co-hint'));
    if(esim.smdp_address) box.append(row(T('Адрес SM-DP+'),esim.smdp_address));
    if(esim.activation_code) box.append(row(T('Код активации'),esim.activation_code));
    if(esim.lpa) box.append(row(T('Строка LPA'),esim.lpa));
    if(typeof esim.install_url==='string' && /^https:\/\//i.test(esim.install_url)){
        const b=element('button',T('Установить eSIM на iPhone'),'primary'); b.onclick=()=>openExternal(esim.install_url); box.append(b);
    }
    const det=document.createElement('details'); det.className='co-guide'; det.open=true;
    det.append(element('summary',T('Как установить eSIM')));
    const ol=document.createElement('ol');
    (appLanguage==='en'?[
      'Connect to Wi-Fi.',
      'iPhone: Settings, Mobile Service, Add eSIM, Use QR Code. Android: Settings, Network, SIMs, Add eSIM.',
      'Scan the QR above (or enter the details manually).',
      'Name the line, e.g. "Travel", and keep it switched off until you arrive.',
      'At the destination: switch on the eSIM line and enable Data Roaming for it.'
    ]:[
      'Подключитесь к Wi-Fi.',
      'iPhone: Настройки, Сотовая связь, Добавить eSIM, Использовать QR-код. Android: Настройки, Сеть, SIM-карты, Добавить eSIM.',
      'Отсканируйте QR выше (или введите данные вручную).',
      'Назовите линию, например «Поездка», и не включайте её до приезда.',
      'На месте включите линию eSIM и разрешите ей передачу данных и роуминг.'
    ]).forEach(s=>ol.append(element('li',s)));
    det.append(ol); box.append(det);
    return box;
}

function paintOrder(root,o,net){
    root.replaceChildren();
    let st=STATUS_TEXT[o.status]||['❔',o.status,''];
    if(o.status==='pending_payment' && failedReturn) st=['✖️','Оплата не прошла','Банк не принял платёж. Деньги не списаны. Попробуйте ещё раз. Если вы всё же оплатили, экран обновится сам.'];
    const card=element('div',undefined,'note co-status co-'+o.status);
    card.append(element('div',st[0],'co-emoji'),element('h2',T(st[1])));
    if(st[2]) card.append(element('p',T(st[2])));
    if(!TERMINAL.includes(o.status)) card.append(element('div',undefined,'co-spinner'));
    if(net) card.append(element('small',T('Связь с сервером потеряна, пробуем снова…'),'error'));
    root.append(card);
    if(o.status==='issued'&&o.esim) root.append(renderEsimBlock(o.esim));

    const meta=element('div',undefined,'note');
    meta.append(element('small',T('Заказ №')+' '+o.order_id),
        element('h2',(o.tariff?flagOf(o.tariff)+' ':'')+tariffTitle(o.tariff)));
    if(o.amount!=null) meta.append(element('p',money2(o.amount)));
    if(o.created_at) meta.append(element('small',fmtDate(o.created_at)));
    root.append(meta);

    if(o.status==='pending_payment'){
        const url=savedPayUrl(o.order_id);
        if(url){ const pb=element('button',T(failedReturn?'Повторить оплату':'Открыть страницу оплаты'),'primary'); pb.onclick=()=>openExternal(url); root.append(pb); }
        const b=element('button',T('Проверить оплату'),url?'co-secondary':'primary'); b.onclick=()=>poll(true); root.append(b);
    }
}

let currentOrderId=null, pollFn=null;
function poll(now){ if(pollFn) pollFn(now); }

async function renderOrder(id,opts){
    stopPolling();
    const token=pollToken;
    pollActive=true;
    failedReturn=!!(opts&&opts.failed);
    currentOrderId=id;
    activateEsimTab();
    $('otherTitle').textContent=T('Заказ №')+' '+id;
    ownShow=true; try{ show('other'); }finally{ ownShow=false; }
    const root=$('otherText');
    root.replaceChildren(element('p',T('Загрузка заказов…')));
    const start=Date.now();
    let last=null;

    const nav=element('button',T('← К списку eSIM'),'checkout-back');
    nav.onclick=()=>{ stopPolling(); renderMyEsim(); };

    async function tick(){
        if(token!==pollToken || pollBusy) return;
        // экран заказа должен быть на виду, иначе не трогаем чужие вкладки
        if(currentTab!=='esim' || $('other').hidden){ stopPolling(); return; }
        pollBusy=true;
        let net=false;
        try{
            last=await api('/checkout/'+encodeURIComponent(id));
        }catch(e){
            if(token!==pollToken) return;
            if(e.status===404||e.status===403||e.status===401){
                root.replaceChildren(element('p',e.status===404?T('Заказ не найден.'):errText(e),'error'),nav); return;
            }
            net=true;
            if(!last){ root.replaceChildren(element('p',errText(e),'error')); }
        }
        if(token!==pollToken) return;
        pollBusy=false;
        if(last){
            paintOrder(root,last,net); root.append(nav);
            if(TERMINAL.includes(last.status)){ clearReturn(); try{ tg?.HapticFeedback?.notificationOccurred(last.status==='issued'?'success':'warning'); }catch(e){} return; }
        }
        const delay=net?10000:(Date.now()-start<180000)?3000:10000;
        clearTimeout(pollTimer);
        pollTimer=setTimeout(tick,delay);
    }
    pollFn=()=>{ if(token!==pollToken||pollBusy) return; clearTimeout(pollTimer); tick(); };
    tick();
}
window.renderOrder=renderOrder;

/* вернулись в приложение (из браузера с оплатой): сразу обновить */
document.addEventListener('visibilitychange',()=>{ if(!document.hidden && pollFn && pollActive && currentTab==='esim' && !$('other').hidden) poll(true); });

/* --- Мои eSIM --- */
function simLabel(code){
    const values={
        issued:['Выпущена','Issued'], active:['Активна','Active'], expired:['Срок истёк','Expired'],
        depleted:['Трафик закончился','Data used up'],cancelled:['Отменена','Cancelled'],
        revoked:['Отозвана','Revoked'],suspended:['Приостановлена','Suspended'],
        not_installed:['Не установлена','Not installed'],downloading:['Загружается','Downloading'],
        installed:['Установлена','Installed'],enabled:['Включена','Enabled'],disabled:['Выключена','Disabled'],deleted:['Удалена','Deleted']
    };
    return values[code]?simText(...values[code]):'—';
}
function repeatPlan(card,it){
    const b=element('button',simText('Купить снова','Buy again'),'co-secondary');
    const note=element('small','');
    b.onclick=async()=>{
        b.disabled=true;
        note.textContent=simText('Проверяем цену…','Checking price…');
        try{
            const res=await api('/country-prices','GET',false);
            if(!card.isConnected||$('other').hidden)return;
            const t=res.tariffs.find(x=>x.id===it.tariff?.id&&x.price>0&&soldPlan(x));
            if(!t){
                note.textContent=simText('Тариф больше недоступен. Выберите другой на главной.','Plan unavailable. Choose a different plan on Home.');
                return;
            }
            show('detail');
            window.confirmOrder(t);
        }catch(e){note.textContent=simText('Не удалось проверить цену. Попробуйте ещё раз.','Could not check price. Try again.')}
        finally{b.disabled=false}
    };
    card.append(b,note);
}

function addUsage(card,id,move){
    const t=(ru,en)=>appLanguage==='en'?en:ru;
    const box=element('div');
    box.style.cssText='padding:14px 0;margin:12px 0;border-block:1px solid #94a3b838;text-align:left';
    const line=(label)=>{
        const node=element('div'),v=element('strong','—');
        node.style.cssText='display:flex;align-items:baseline;justify-content:space-between;gap:12px;margin:6px 0;flex-wrap:wrap';
        node.append(element('span',label),v);box.append(node);return v;
    };
    const install=line(t('На устройстве','Installation'));
    const volume=line(t('Расход','Data used'));
    const left=line(t('Осталось','Remaining')), pct=line(t('Использовано','Used'));
    const track=element('div'),fill=element('div');
    track.style.cssText='height:7px;background:#94a3b838;border-radius:8px;overflow:hidden;margin:12px 0';
    fill.style.cssText='height:100%;background:#38bdf8;border-radius:8px';
    track.append(fill);track.hidden=true;box.append(track);
    const expiry=line(t('Действует до','Expires'));
    const days=line(t('Осталось времени','Time left'));
    const warn=element('div');
    warn.style.cssText='font-size:14px;font-weight:600;margin:8px 0';
    box.append(warn);
    const info=element('small',t('Загружаем данные…','Loading…'));
    const retry=element('button',t('Обновить данные','Refresh usage'),'co-secondary');
    retry.style.marginTop='10px';
    const topup=element("div");box.append(info,retry,topup);card.append(box);
    const fmt=v=>v&&Number.isFinite(Date.parse(v))?new Date(v).toLocaleString(appLanguage,{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit',timeZoneName:'short'}):'—';
    async function load(){
        if(retry.disabled||!box.isConnected)return;
        retry.disabled=true;
        info.textContent=t('Загружаем данные…','Loading…');
        try{
            const u=await simFetch(id);
            if(!box.isConnected)return;
            const meta=simInfo(u), ms=meta.ms;
            const badge=card.querySelector('.co-badge');
            badge.textContent=simLabel(meta.state||'issued');
            badge.style.color=meta.archived?'var(--muted,#94a3b8)':'';
            install.textContent=simLabel(u.install_status);
            const bytes=n=>n>0&&n<10737419?'< 0.01':(n/1073741824).toLocaleString(appLanguage,{maximumFractionDigits:2});
            volume.textContent=u.total_bytes>0&&Number.isFinite(u.used_bytes)?bytes(u.used_bytes)+t(' из ',' of ')+bytes(u.total_bytes)+t(' ГБ',' GB'):'—';
            days.textContent=!Number.isFinite(ms)||['cancelled','revoked'].includes(meta.state)?'—':
              ms<=0||meta.state==='expired'?t('Срок истёк','Expired'):ms<3600000?t('Меньше часа','Under an hour'):
              ms<86400000?Math.floor(ms/3600000)+t(' ч',' h'):Math.floor(ms/86400000)+t(' дн.',' d');
            warn.textContent=meta.alerts.map(k=>'⚠ '+t(...simAlertLabels[k])).join(' · ');
            topup.replaceChildren();Club.topup(topup,u);
            move(meta.archived);
            rerenderUsageAlerts();
            const b=u.remaining_bytes,p=u.used_percent;
            const gb=b/1073741824;
            left.textContent=Number.isFinite(b)?(b>0&&gb<0.01?'< 0.01':gb.toLocaleString(appLanguage,{maximumFractionDigits:2}))+t(' ГБ',' GB'):'—';
            pct.textContent=Number.isFinite(p)?p.toLocaleString(appLanguage)+'%':'—';
            fill.style.background=p>=90?'#f87171':p>=80?'#fbbf24':'#38bdf8';track.hidden=!Number.isFinite(p);
            if(!track.hidden)fill.style.width=p+'%';
            expiry.textContent=fmt(u.expires_at);
            info.textContent=u.synced_at?t('Данные на ','As of ')+fmt(u.synced_at):t('Время синхронизации неизвестно','Sync time unavailable');
        }catch(e){
            info.textContent=t('Не удалось обновить данные','Could not update usage');
        }finally{retry.disabled=false}
    }
    retry.onclick=load;
    setTimeout(load,0);
    const timer=setInterval(()=>{
        if(!box.isConnected||$('other').hidden){clearInterval(timer);return}
        if(!document.hidden&&!card.closest('details:not([open])'))load();
    },65000);
}

window.renderMyEsim=async function renderMyEsim(){
    stopPolling();
    $('otherTitle').textContent=T('Мои eSIM');
    $('otherText').textContent=T('Загрузка заказов…');
    show('other');
    const myToken=pollToken; // после show: show() сам сбрасывает опрос и меняет pollToken
    const root=$('otherText');
    try{
        const result=await api('/my-esims');
        if(currentTab!=='esim' || myToken!==pollToken) return;
        if(!Array.isArray(result.items)) throw new Error(T('Некорректный список заказов'));
        const items=result.items;
        root.replaceChildren();
        const hero=element('div',undefined,'hero esim-hero');
        hero.append(element('small',T('Личный кабинет eSIMur')),element('h2',T('Ваши eSIM')),element('p',T('Управляйте интернетом в путешествиях')));
        root.append(hero);
        const stats=element('div',undefined,'stats');
        const a=element('div',undefined,'note'); a.append(element('small',simText('Выпущено eSIM','Issued eSIMs')),element('h2',String(items.filter(i=>i.status==='issued').length)));
        const b=element('div',undefined,'note'); b.append(element('small',T('Всего заказов')),element('h2',String(items.length)));
        stats.append(a,b); root.append(stats);

        if(!items.length){
            const empty=element('div',undefined,'note co-empty');
            empty.append(element('div','▦','co-emoji'),element('h2',T('У вас пока нет eSIM.')),element('p',T('Выберите тариф на главной: после оплаты eSIM появится здесь.')));
            root.append(empty);
        }
        const current=element('div'), archive=element('details'), summary=element('summary');
        summary.style.cssText='padding:16px 0;font-weight:650;cursor:pointer';
        archive.append(summary);archive.hidden=true;
        root.append(current,archive);
        items.forEach(it=>{
            const st=STATUS_TEXT[it.status]||['❔',it.status,''];
            const card=element('div',undefined,'note co-card');
            card.append(element('small',T('Заказ №')+' '+it.order_id+(it.created_at?' · '+fmtDate(it.created_at):'')),
                element('h2',flagOf(it.tariff)+' '+tariffTitle(it.tariff)),
                element('p',st[0]+' '+T(st[1]),'co-badge co-b-'+it.status));
            if(it.status==='issued')addUsage(card,it.order_id,ended=>{
                const target=ended?archive:current;
                if(card.parentNode!==target)target.append(card);
                const count=archive.childElementCount-1;
                summary.textContent=simText('Архив eSIM','Archived eSIMs')+' · '+count;
                archive.hidden=count===0;
            });
            const btn=element('button',it.status==='issued'?T('Открыть QR и инструкцию'):T('Открыть заказ'),it.status==='issued'?'primary':'co-secondary');
            btn.onclick=()=>renderOrder(it.order_id);
            card.append(btn);
            if(it.status==='issued')repeatPlan(card,it);
            current.append(card);
        });
        const nb=element('button',T('+ Выбрать новую eSIM'),'primary');
        nb.onclick=()=>document.querySelector('[data-tab="home"]').click();
        root.append(nb);
        const gifts=element("div");root.append(gifts);Club.giftList(gifts).catch(()=>{});
    }catch(e){
        if(currentTab==='esim' && myToken===pollToken){
            root.replaceChildren(element('p',T('Не удалось загрузить список. ')+errText(e),'error'));
            const r=element('button',T('Повторить'),'primary'); r.onclick=()=>renderMyEsim(); root.append(r);
        }
    }
};

/* --- возврат из оплаты: startapp=order_{id} --- */
function startParam(){
    const q=new URLSearchParams(location.search);
    let p=tg?.initDataUnsafe?.start_param
        || q.get('tgWebAppStartParam')
        || new URLSearchParams(location.hash.replace(/^#/,'')).get('tgWebAppStartParam')
        || q.get('startapp') || (MOCK?q.get('start'):null);
    return p||'';
}
function handleStart(){
    if(Club.start(startParam()))return;
    const m=/^order_([A-Za-z0-9-]{1,64}?)(_fail)?$/.exec(startParam());
    if(m){ renderOrder(m[1],{failed:!!m[2]}); return; }
    // зависшая оплата (пользователь закрыл приложение, не дойдя до возврата)
    try{
        const p=JSON.parse(portalLocal.getItem(PENDING_KEY)||'null');
        if(p && Date.now()-p.ts<2*3600e3){
            const bar=element('div',undefined,'note co-resume');
            bar.append(element('p',T('Заказ №')+' '+p.id+': '+T('Ожидаем оплату')));
            const b=element('button',T('Открыть заказ'),'co-secondary'); b.onclick=()=>renderOrder(p.id);
            bar.append(b); $('home').prepend(bar);
        } else if(p) clearReturn();
    }catch(e){}
}

/* --- тема Telegram --- */
function applyTelegramTheme(){
    if(!tg) return;
    try{
        const hasUser=portalLocal.getItem('esimur-theme');
        if(!hasUser){ document.documentElement.dataset.theme=tg.colorScheme==='light'?'light':'dark'; }
        const bg=document.documentElement.dataset.theme==='light'?'#F7F5F0':'#080f1c';
        tg.setHeaderColor?.(bg); tg.setBackgroundColor?.(bg);
        const tp=tg.themeParams||{};
        if(tp.button_color) document.documentElement.style.setProperty('--tg-button',tp.button_color);
    }catch(e){}
}
tg?.onEvent?.('themeChanged',applyTelegramTheme);
applyTelegramTheme();

window.addEventListener('load',handleStart);
if(document.readyState==='complete') handleStart();
})();
