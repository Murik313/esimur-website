(function () {
    const params = new URLSearchParams(location.search);
    const id = params.get('id');
    const token = params.get('t');
    const root = document.getElementById('order');
    const money = new Intl.NumberFormat('ru-RU', {style: 'currency', currency: 'RUB', maximumFractionDigits: 2});
    const TERMINAL = ['issued', 'canceled', 'refunded'];
    const failed = params.get('fail') === '1';   // банк вернул на FailURL
    let timer = null, started = Date.now(), failures = 0, lastKey = '', inflight = false;
    let device = 'iphone';

    function h(tag, attrs, children) {
        const n = document.createElement(tag);
        Object.entries(attrs || {}).forEach(([k, v]) => {
            if (k === 'class') n.className = v;
            else if (k === 'text') n.textContent = v;
            else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
            else n.setAttribute(k, v);
        });
        (children || []).forEach(c => n.append(c));
        return n;
    }
    function state(icon, title, text, extra) {
        const box = h('div', {class: 'state'}, [
            icon === 'spin' ? h('div', {class: 'spinner'}) : h('div', {class: 'icon', text: icon}),
            h('h1', {text: title})
        ]);
        if (text) box.append(h('p', {text: text}));
        return box;
    }
    function metaBlock(o) {
        const t = o.tariff || {};
        const vol = String(t.data || '').toLowerCase() === 'unlimited' ? 'Безлимит' : t.data;
        const m = h('div', {class: 'meta'});
        const add = (k, v) => v && m.append(h('span', {}, [k + ': ', h('b', {text: v})]));
        add('Тариф', t.name || [t.country, vol, t.days ? t.days + ' дн.' : ''].filter(Boolean).join(', '));
        if (typeof o.amount === 'number') add('Сумма', money.format(o.amount / 100));
        add('Заказ', String(o.order_id));
        return m;
    }
    // ссылка на оплату сохраняется на странице каталога перед переходом в банк
    function payUrl() {
        try {
            const v = JSON.parse(localStorage.getItem('esimur-pay-' + id) || 'null');
            if (v && typeof v.url === 'string' && /^https:\/\//.test(v.url) && Date.now() - v.ts < 24 * 3600e3) return v.url;
        } catch (_) {}
        return null;
    }
    function payButton(text) {
        const u = payUrl();
        return u ? h('div', {class: 'actions'}, [h('a', {class: 'btn', href: u, rel: 'noopener', text: text})]) : null;
    }
    function set(nodes) { root.replaceChildren(...nodes); }

    function copyRow(label, value) {
        const btn = h('button', {class: 'btn', type: 'button', text: 'Копировать'});
        btn.addEventListener('click', async () => {
            try { await navigator.clipboard.writeText(value); }
            catch (_) {
                const ta = h('textarea', {style: 'position:fixed;opacity:0'}); ta.value = value;
                document.body.append(ta); ta.select();
                try { document.execCommand('copy'); } catch (__) {}
                ta.remove();
            }
            btn.textContent = 'Скопировано';
            setTimeout(() => btn.textContent = 'Копировать', 1800);
        });
        return h('div', {class: 'field'}, [
            h('label', {text: label}),
            h('div', {class: 'copy'}, [h('code', {text: value}), btn])
        ]);
    }

    const STEPS = {
        iphone: [
            'Подключитесь к Wi-Fi.',
            'Откройте «Настройки» → «Сотовая связь» → «Добавить eSIM».',
            'Выберите «Использовать QR-код» и отсканируйте код выше (QR можно сохранить в «Фото» и открыть оттуда) или нажмите «Ввести данные вручную».',
            'Следуйте подсказкам и подтвердите установку.',
            'В «Сотовых данных» выберите новую eSIM и включите «Роуминг данных» на время поездки.'
        ],
        android: [
            'Подключитесь к Wi-Fi.',
            'Откройте «Настройки» → «Сеть и интернет» (Samsung: «Подключения») → «SIM-карты» → «Добавить eSIM».',
            'Отсканируйте QR-код выше или введите код активации вручную.',
            'Подтвердите установку и включите передачу данных через новую eSIM.',
            'Включите «Роуминг данных» для этой eSIM на время поездки.'
        ]
    };

    function renderIssued(o) {
        const e = o.esim || {};
        const nodes = [
            h('div', {class: 'state'}, [h('div', {class: 'icon', text: '✅'}), h('h1', {text: 'Ваша eSIM готова'}),
                h('p', {text: 'Отсканируйте QR-код на телефоне, где будете пользоваться интернетом. Копия отправлена на почту.'})]),
            metaBlock(o)
        ];
        if (e.qr_png_base64) {
            const src = /^data:/.test(e.qr_png_base64) ? e.qr_png_base64 : 'data:image/png;base64,' + e.qr_png_base64;
            nodes.push(h('div', {class: 'qr'}, [h('img', {src: src, alt: 'QR-код для установки eSIM'})]));
            nodes.push(h('p', {class: 'muted', style: 'text-align:center', text: 'QR-код нельзя сканировать с того же экрана: откройте его на компьютере или другом устройстве, либо используйте ручной ввод или кнопку ниже.'}));
        }
        if (e.lpa) nodes.push(copyRow('Код активации (LPA), одной строкой', e.lpa));
        if (e.smdp_address) nodes.push(copyRow('Адрес SM-DP+', e.smdp_address));
        if (e.activation_code) nodes.push(copyRow('Код активации', e.activation_code));
        if (typeof e.install_url === 'string' && /^https:\/\//i.test(e.install_url)) {
            nodes.push(h('div', {class: 'actions'}, [
                h('a', {class: 'btn', href: e.install_url, target: '_blank', rel: 'noopener', text: 'Установить eSIM на этом устройстве'})
            ]));
        }
        nodes.push(h('h2', {text: 'Как установить'}));
        const tabs = h('div', {class: 'tabs', role: 'tablist'});
        const list = h('ol', {class: 'steps'});
        const more = h('a', {class: 'btn ghost', href: 'instructions.html?device=iphone', text: 'Подробная инструкция'});
        function paint() {
            list.replaceChildren(...STEPS[device].map(s => h('li', {text: s})));
            more.href = 'instructions.html?device=' + device;
            tabs.querySelectorAll('.tab').forEach(t => t.setAttribute('aria-selected', t.dataset.d === device));
        }
        [['iphone', 'iPhone'], ['android', 'Android']].forEach(([d, label]) => {
            const t = h('button', {class: 'tab', type: 'button', role: 'tab', text: label, 'data-d': d});
            t.addEventListener('click', () => { device = d; paint(); });
            tabs.append(t);
        });
        paint();
        nodes.push(tabs, list, h('div', {class: 'actions'}, [more]));
        nodes.push(h('div', {class: 'notice warn', text: 'Не удаляйте eSIM после установки: восстановить её будет нельзя. Сохраните это письмо или ссылку на страницу.'}));
        set(nodes);
    }

    function render(o) {
        const key = o.status + (o.esim ? '+e' : '');
        if (key === lastKey) return;
        lastKey = key;
        switch (o.status) {
            case 'pending_payment': {
                const pb = payButton(failed ? 'Повторить оплату' : 'Открыть страницу оплаты');
                const back = h('div', {class: 'actions'}, [h('a', {class: 'btn ghost', href: 'index.html#web-catalog', text: 'Вернуться в каталог'})]);
                if (failed) {
                    set([state('✖', 'Оплата не прошла', 'Банк не принял платёж. Деньги не списаны. Попробуйте ещё раз или другой картой. Если вы всё же оплатили, страница обновится сама.'), metaBlock(o)]
                        .concat(pb ? [pb] : [back]));
                } else {
                    set([state('spin', 'Ожидаем оплату', 'Если вы уже оплатили, страница обновится сама в течение минуты. Не закрывайте её.'), metaBlock(o)]
                        .concat(pb ? [pb] : []));
                }
                break;
            }
            case 'paid':
            case 'issuing':
                set([state('spin', 'Оплата получена, выдаём eSIM', 'Обычно это занимает меньше минуты. Страница обновится сама.'), metaBlock(o)]);
                break;
            case 'issued':
                renderIssued(o);
                break;
            case 'issue_failed':
                set([state('🛠', 'Мы уже разбираемся с выдачей', 'Оплата прошла, но eSIM выдалась не сразу. Мы решаем это вручную и напишем на вашу почту. Ничего повторно оплачивать не нужно.'), metaBlock(o),
                    h('div', {class: 'notice warn', text: 'Если письма нет дольше нескольких часов, проверьте «Спам» или ответьте на чек, указав номер заказа.'})]);
                break;
            case 'canceled':
                set([state('✖', 'Заказ отменён', 'Оплата не прошла или была отменена, деньги не списаны. Вы можете оформить заказ заново.'), metaBlock(o),
                    h('div', {class: 'actions'}, [h('a', {class: 'btn', href: 'index.html#web-catalog', text: 'Вернуться в каталог'})])]);
                break;
            case 'refunded':
                set([state('↩', 'Деньги возвращены', 'Платёж по этому заказу возвращён. Срок зачисления зависит от банка, обычно до 5 рабочих дней.'), metaBlock(o),
                    h('div', {class: 'actions'}, [h('a', {class: 'btn', href: 'index.html#web-catalog', text: 'Вернуться в каталог'})])]);
                break;
            default:
                set([state('spin', 'Проверяем статус заказа', 'Обновляем данные...'), metaBlock(o)]);
        }
    }

    function fatal(title, text) {
        set([state('⚠', title, text), h('div', {class: 'actions'}, [h('a', {class: 'btn', href: 'index.html', text: 'На главную'})])]);
    }

    function delay() {
        return Date.now() - started < 180000 ? 3000 : 10000;
    }

    async function poll() {
        if (inflight) return;      // один опрос за раз
        clearTimeout(timer);
        inflight = true;
        let again = true;
        try {
            const resp = await ESIMUR.api('/checkout/' + encodeURIComponent(id), {headers: {'X-Order-Token': token}});
            if (resp.status === 404 || resp.status === 403 || resp.status === 401) {
                inflight = false;
                fatal('Заказ не найден', 'Проверьте ссылку: она должна быть из письма или со страницы оплаты целиком.');
                return;
            }
            if (!resp.ok) throw new Error('HTTP ' + resp.status);
            const o = await resp.json();
            failures = 0;
            render(o);
            again = TERMINAL.indexOf(o.status) < 0;
        } catch (e) {
            console.error(e);
            failures++;
            if (failures >= 3 && !lastKey) fatal('Не удалось загрузить заказ', 'Проверьте интернет и обновите страницу. Если оплата уже прошла, eSIM придёт на почту.');
            else if (failures >= 3 && !document.getElementById('neterr')) root.prepend(h('div', {class: 'notice bad', id: 'neterr', text: 'Нет связи с сервером, пробуем снова...'}));
        }
        inflight = false;
        const note = document.getElementById('neterr');
        if (note && failures === 0) note.remove();
        if (again && document.getElementById('order')) timer = setTimeout(poll, failures ? 10000 : delay());
    }

    if (!id || !token) {
        fatal('Ссылка неполная', 'Откройте страницу по ссылке из письма или вернитесь к оплате.');
        return;
    }
    document.addEventListener('visibilitychange', () => { if (!document.hidden && !TERMINAL.includes(lastKey.split('+')[0])) poll(); });
    window.addEventListener('pageshow', e => { if (e.persisted && !TERMINAL.includes(lastKey.split('+')[0])) poll(); });
    poll();
})();
