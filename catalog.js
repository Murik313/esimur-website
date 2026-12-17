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
        form.email.focus();

        form.addEventListener('submit', async e => {
            e.preventDefault();
            if (busy) return;
            const email = form.email.value.trim();
            const email2 = form.email2.value.trim();
            ['email','email2','agree','global'].forEach(n=>setErr(n,''));
            let ok = true;
            const emailProblem = ESIMUR.emailError(email);
            if (emailProblem) { setErr('email', emailProblem); ok = false; }
            if (ok && email.toLowerCase() !== email2.toLowerCase()) { setErr('email2','Адреса не совпадают'); ok = false; }
            if (!form.agree.checked) { setErr('agree','Нужно согласие с офертой и политикой'); ok = false; }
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
            back.onclick = render;
            tariffs.append(back);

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

        function render() {
            currentTariffs = null;
            tariffs.replaceChildren();
            countries.hidden = false;
            countries.style.display = 'grid';
            countries.replaceChildren();

            const q = search.value.trim().toLowerCase();
            const filtered = list.filter(c=>
                c.name.toLowerCase().includes(q) ||
                c.code.toLowerCase().includes(q)
            );

            status.textContent = filtered.length + ' направлений';

            filtered.forEach(c=>{
                const card = element('button','','catalog-card catalog-country');
                card.append(
                    element('h3',
    (/^[A-Z]{2}$/.test(c.code)
    ? String.fromCodePoint(...[...c.code].map(x=>127397+x.charCodeAt(0)))+' '
    : '')+c.name),
                    element('p','от '+money.format(c.price),'catalog-price')
                );
                card.onclick = ()=>showTariffs(c);
                countries.append(card);
            });
        }

        search.addEventListener('input',render);
        render();
    } catch (error) {
        status.textContent = 'Не удалось загрузить каталог. Обновите страницу.';
        console.error(error);
    }
})();
