(async function () {
    const status = document.getElementById('catalog-status');
    const countries = document.getElementById('catalog-countries');
    const tariffs = document.getElementById('catalog-tariffs');
    const search = document.getElementById('catalog-search');
    const names = new Intl.DisplayNames(['ru'], {type:'region'});
    const money = new Intl.NumberFormat('ru-RU', {
        style:'currency', currency:'RUB', maximumFractionDigits:2
    });

    function element(tag, text, cls) {
        const node = document.createElement(tag);
        node.textContent = text;
        if (cls) node.className = cls;
        return node;
    }

    function tariffTitle(t) {
        const v = String(t.data);
        return (v.toLowerCase()==='unlimited' ? 'Безлимитный интернет' : v) + ', ' + t.days + ' дн.';
    }

    function tariffKey(t) {
        return t.id != null ? String(t.id) : [t.country_code, t.data, t.days].join('-');
    }

    function buyButton(t, country) {
        const b = element('button','Купить','btn catalog-buy');
        b.type = 'button';
        b.onclick = ()=>openCheckout(t, country);
        return b;
    }

    // ---------- форма покупки ----------
    let modal = null;
    let modalBusy = false;      // идёт запрос: закрывать модалку нельзя
    let modalReset = null;      // сброс формы (bfcache, pageshow)
    let modalSetPrice = null;   // обновить сумму в открытой модалке
    let refreshCatalog = null;  // перечитать каталог (задаётся ниже)
    let currentTariffs = null;  // {code}, если открыт список тарифов страны

    function closeModal() {
        if (!modal || modalBusy) return;
        modal.remove(); modal = null; modalReset = null; modalSetPrice = null;
        document.body.classList.remove('modal-open');
        document.removeEventListener('keydown', onKey);
    }
    function onKey(e) { if (e.key === 'Escape') closeModal(); }
    // Назад из банка: bfcache возвращает страницу с заблокированной кнопкой
    window.addEventListener('pageshow', e => { if (e.persisted && modalReset) modalReset(); });

    function rememberPayUrl(orderId, url) {
        try { localStorage.setItem('esimur-pay-' + orderId, JSON.stringify({url: url, ts: Date.now()})); } catch (_) {}
    }

    function openCheckout(t, country) {
        closeModal();
        const L = ESIMUR.LEGAL;
        modal = document.createElement('div');
        modal.className = 'co-overlay';
        modal.innerHTML =
            '<form class="co-box" novalidate role="dialog" aria-modal="true" aria-labelledby="co-title">' +
            '<button type="button" class="co-close" aria-label="Закрыть">×</button>' +
            '<h3 id="co-title">Покупка eSIM</h3>' +
            '<p class="co-sum"></p>' +
            '<label>Email для чека и QR-кода<input type="email" name="email" required autocomplete="email" inputmode="email" placeholder="you@example.com"></label>' +
            '<div class="co-err" data-for="email"></div>' +
            '<label>Повторите email<input type="email" name="email2" required autocomplete="off" placeholder="you@example.com"></label>' +
            '<div class="co-err" data-for="email2"></div>' +
            '<label class="co-check"><input type="checkbox" name="agree"><span>Я согласен с <a target="_blank" rel="noopener" href="' + L.offer + '">офертой</a> и <a target="_blank" rel="noopener" href="' + L.privacy + '">политикой конфиденциальности</a></span></label>' +
            '<div class="co-err" data-for="agree"></div>' +
            '<div class="co-err co-global" data-for="global" role="alert"></div>' +
            '<button type="submit" class="btn co-submit">Перейти к оплате</button>' +
            '<p class="co-note">QR-код и инструкция появятся на сайте после оплаты и придут на почту.</p>' +
            '</form>';
        const form = modal.querySelector('form');

        const err = n => form.querySelector('[data-for="'+n+'"]');
        const setErr = (n, msg) => { err(n).textContent = msg || ''; };
        const submit = form.querySelector('.co-submit');
        form.querySelector('.co-sum').textContent = country.name + ': ' + tariffTitle(t) + ', ' + money.format(t.price);
        let busy = false;
        let confirmed = null;   // заказ после «Цена изменилась»: второй заказ не создаём
        const setBusy = v => { busy = v; modalBusy = v; };
        const sumText = () => country.name + ': ' + tariffTitle(t) + ', ' + money.format(t.price);
        modalReset = () => {
            setBusy(false); submit.disabled = false;
            submit.textContent = confirmed
                ? 'Подтвердить и оплатить ' + money.format(confirmed.amount / 100)
                : 'Перейти к оплате';
        };
        modalSetPrice = nt => { if (nt) t = nt; form.querySelector('.co-sum').textContent = sumText(); };

        form.querySelector('.co-close').onclick = closeModal;
        modal.addEventListener('mousedown', e => { if (e.target === modal) closeModal(); });
        document.addEventListener('keydown', onKey);
        document.body.classList.add('modal-open');
        document.body.append(modal);
        form.elements.email.focus();

        form.addEventListener('submit', async e => {
            e.preventDefault();
            if (busy) return;
            const email = form.elements.email.value.trim();
            const email2 = form.elements.email2.value.trim();
            ['email','email2','agree','global'].forEach(n=>setErr(n,''));
            let ok = true;
            const emailProblem = ESIMUR.emailError(email);
            if (emailProblem) { setErr('email', emailProblem); ok = false; }
            if (ok && email.toLowerCase() !== email2.toLowerCase()) { setErr('email2','Адреса не совпадают'); ok = false; }
            if (!form.elements.agree.checked) { setErr('agree','Нужно согласие с офертой и политикой'); ok = false; }
            if (!ok) return;

            setBusy(true);
            submit.disabled = true;
            try {
                if (confirmed && confirmed.email === email) {
                    // пользователь подтвердил новую цену: идём по уже созданному заказу
                    submit.textContent = 'Переходим к оплате...';
                    rememberPayUrl(confirmed.order_id, confirmed.url);
                    location.href = confirmed.url;
                    return;
                }
                confirmed = null;
                submit.textContent = 'Создаём заказ...';
                const resp = await ESIMUR.api('/checkout', {
                    method:'POST',
                    headers:{'Content-Type':'application/json'},
                    body: JSON.stringify({
                        tariff_id: tariffKey(t),
                        channel:'web', email
                    })
                });
                let body = null;
                try { body = await resp.json(); } catch (_) {}
                if (!resp.ok) {
                    let msg = 'Не удалось создать заказ. Попробуйте ещё раз чуть позже.';
                    const detail = body && typeof body.detail === 'string' ? body.detail : '';
                    if (resp.status === 400) msg = /[А-Яа-яЁё]/.test(detail) ? detail
                        : 'Проверьте email: сервер не принял адрес.';
                    else if (resp.status === 422) msg = 'Сервер не принял данные. Проверьте email и попробуйте снова.';
                    else if (resp.status === 404) msg = 'Этот тариф сейчас недоступен. Обновите страницу и выберите другой.';
                    else if (resp.status === 429) msg = 'Слишком много попыток, попробуйте через минуту';
                    throw new Error(msg);
                }
                const url = body && body.payment_url;
                if (!url || !(ESIMUR.MOCK || /^https:\/\//.test(url))) {
                    throw new Error('Не получили ссылку на оплату. Деньги не списаны, попробуйте ещё раз.');
                }
                const orderId = body.order_id;
                if (!ESIMUR.MOCK) {
                    // сумма в банк должна совпадать с ценой на карточке
                    const shown = Math.round(Number(t.price) * 100);
                    const amount = Number(body.amount);
                    if (!Number.isFinite(amount) || body.amount == null) {
                        throw new Error('Не получили сумму заказа. Деньги не списаны, попробуйте ещё раз.');
                    }
                    if (amount !== shown) {
                        confirmed = {url: url, amount: amount, email: email, order_id: orderId};
                        setErr('global', 'Цена изменилась: ' + money.format(amount / 100) +
                            '. Проверьте сумму и подтвердите оплату.');
                        setBusy(false);
                        submit.disabled = false;
                        submit.textContent = 'Подтвердить и оплатить ' + money.format(amount / 100);
                        if (refreshCatalog) { const myModal = modal; refreshCatalog().then(nt => { if (modal !== myModal) return; modalSetPrice && modalSetPrice(nt && nt.find(x => tariffKey(x) === tariffKey(t))); }); }
                        return;
                    }
                }
                submit.textContent = 'Переходим к оплате...';
                if (orderId != null) rememberPayUrl(orderId, url);
                location.href = url; // кнопка остаётся заблокированной
            } catch (error) {
                console.error(error);
                setErr('global', error instanceof TypeError
                    ? 'Нет связи с сервером. Проверьте интернет и попробуйте ещё раз.'
                    : error.message);
                setBusy(false);
                submit.disabled = false;
                submit.textContent = confirmed ? 'Подтвердить и оплатить ' + money.format(confirmed.amount / 100) : 'Перейти к оплате';
            }
        });
    }

    try {
        let data = null, list = [];
        async function loadData() {
            const response = await ESIMUR.api('/country-prices', {cache:'no-store'});
            if (!response.ok) throw new Error('API');
            const d = await response.json();
            data = d;
            list = Object.entries(d.prices).map(([code, price]) => ({
                code, price, name:names.of(code)
            })).sort((a,b)=>a.name.localeCompare(b.name,'ru'));
        }
        await loadData();
        // после «Цена изменилась»: перечитать каталог и перерисовать открытый экран
        refreshCatalog = async function () {
            try {
                await loadData();
                if (currentTariffs) {
                    const c = list.find(x => x.code === currentTariffs.code);
                    if (c) showTariffs(c); else render();
                } else render();
                return data.tariffs;
            } catch (e) { console.error(e); return null; }
        };

        function showTariffs(country) {
            currentTariffs = {code: country.code};
            countries.hidden = true;
            countries.style.display = 'none';
            tariffs.replaceChildren();

            const back = element('button','← Все страны','btn');
            const oldStatus=status.textContent,oldFocus=document.activeElement;
            back.onclick=()=>{currentTariffs=null;tariffs.replaceChildren();countries.hidden=false;countries.style.display='block';status.textContent=oldStatus;oldFocus?.focus();oldFocus?.scrollIntoView({block:'center'})};
            tariffs.append(back);
            window.Travel?.mount(tariffs,country.code);

            const plans = data.tariffs
                .filter(t=>t.country_code===country.code)
                .sort((a,b)=>a.price-b.price);

            status.textContent = country.name + ' — ' + plans.length + ' тарифов';

            plans.forEach(t=>{
                const card = element('article','','catalog-card');
                const volume = String(t.data);
                card.append(
                    element('h3',volume.toLowerCase()==='unlimited'
                        ? 'Безлимитный интернет' : volume),
                    ...(t.variant ? [element('p',t.variant,'catalog-variant')] : []),
                    element('p',t.days+' дн.'),
                    element('p',money.format(t.price),'catalog-price'),
                    buyButton(t, country)
                );
                tariffs.append(card);
            });
        }

        const regions={"Европа": "AX AL AD AT BY BE BA BG HR CZ DK EE FO FI FR DE GR GG HU IS IE IM IT JE XK LV LI LT LU MT MD MC ME NL MK NO PL PT RO RU SM RS SK SI ES SE CH UA GB VA GI", "Азия": "AF MV AM AZ BH BD BT BN KH CN CY GE HK IN ID IQ IL JP JO KZ KW KG LA MO MY MN NP OM PK PH QA SA SG KR LK TJ TH TR AE UZ VN YE", "Африка": "DZ MU SC AO BJ BW BF CM CV CF TD CI CD EG SZ ET GA GM GH GN GW KE LS LR LY MG MW ML MR MA MZ NE NG CG RW SN SL ZA SS SD TZ TG TN UG ZM YT RE", "Северная Америка": "AI AG AW BS BB BZ BM CA KY CR CW DM DO SV GL GD GT HN HT JM MX MS NI PA PR BL KN LC MF VC TT TC US VG BQ GP MQ", "Южная Америка": "AR BO BR CL CO EC GY PY PE SR UY VE GF", "Океания": "AU FJ PF GU NR NC NZ PG WS TO VU"};
        const regionOf=new Map(Object.entries(regions).flatMap(([name,codes])=>codes.split(' ').map(code=>[code,name])));
        const en=new Intl.DisplayNames(['en'],{type:'region'});
        const aliases={AE:'ОАЭ Эмираты Дубай',US:'США Америка',GB:'Англия',KR:'Южная Корея'};
        const label=n=>n+' '+(n%100>=11&&n%100<=14?'направлений':n%10===1?'направление':[2,3,4].includes(n%10)?'направления':'направлений');
        function grid(items){
            const g=element('div','','dest-grid');
            for(const c of items){
                const b=element('button','','catalog-card catalog-country');
                b.append(element('span',String.fromCodePoint(...[...c.code].map(x=>127397+x.charCodeAt(0))),'flag'),element('strong',c.name),element('span','от '+money.format(c.price),'catalog-price'));
                b.onclick=()=>{b.focus({preventScroll:true});showTariffs(c);status.scrollIntoView({block:'start'});tariffs.querySelector('button').focus({preventScroll:true})};
                g.append(b);
            }
            return g;
        }
        function render(){
            currentTariffs=null;tariffs.replaceChildren();countries.hidden=false;countries.style.display='block';countries.replaceChildren();
            const norm=x=>x.toLowerCase().replaceAll('ё','е');
            const q=norm(search.value.trim());
            if(q){
                const found=list.filter(c=>[c.name,c.code,en.of(c.code),aliases[c.code]||''].some(x=>norm(x).includes(q)));
                status.textContent=found.length?label(found.length):'Ничего не найдено. Проверьте название страны.';
                countries.append(grid(found));return;
            }
            status.textContent=label(list.length);
            const top='TR AE EG CN TH GE AZ AM IT'.split(' ').map(code=>list.find(c=>c.code===code)).filter(Boolean);
            const groups=element('div','','dest-regions');
            countries.append(element('h3','Популярные направления'),grid(top),element('h3','По регионам'),groups);
            for(const name of [...Object.keys(regions),'Другие направления']){
                const items=list.filter(c=>(regionOf.get(c.code)||'Другие направления')===name);
                if(!items.length)continue;
                const panel=element('details'),head=element('summary',name);
                head.append(element('span',String(items.length)));panel.append(head);
                panel.ontoggle=()=>{if(panel.open&&!panel.querySelector('.dest-grid'))panel.append(grid(items))};
                groups.append(panel);
            }
            const toggle=element('button','','dest-toggle'),all=element('div');
            let expanded=false;
            function update(){
                toggle.textContent=expanded?'Свернуть список':'Показать все '+label(list.length);
                toggle.setAttribute('aria-expanded',String(expanded));all.replaceChildren();
                if(expanded)all.append(grid(list));
            }
            toggle.onclick=()=>{expanded=!expanded;update()};update();countries.append(toggle,all);
        }
        search.addEventListener('input',render);
        render();
    } catch (error) {
        status.textContent = 'Не удалось загрузить каталог. Обновите страницу.';
        console.error(error);
    }
})();
