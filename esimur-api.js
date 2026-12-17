/* eSIMur: единая точка настройки API и mock-режим. Подключать ПЕРВЫМ скриптом. */
(function () {
    // ВСЕ адреса бэкенда и юридических страниц задаются только здесь.
    const API_BASE = 'https://api.esimur.com';
    const LEGAL = {
        // Заглушка: страниц оферты/политики в репозитории сайта нет, берём страницы Mini App.
        offer:   'https://app.esimur.com/legal/offer.html',
        privacy: 'https://app.esimur.com/legal/privacy.html'
    };

    const params = new URLSearchParams(location.search);
    // Mock только на localhost/127.0.0.1: на боевом домене ?mock и флаг в sessionStorage игнорируются.
    const LOCAL = ['localhost', '127.0.0.1'].indexOf(location.hostname) >= 0;
    if (LOCAL && params.get('mock') === '1') sessionStorage.setItem('esimur_mock', '1');
    if (params.get('mock') === '0') sessionStorage.removeItem('esimur_mock');
    if (!LOCAL) sessionStorage.removeItem('esimur_mock');
    const MOCK = LOCAL && sessionStorage.getItem('esimur_mock') === '1';

    // ---------- mock ----------
    const MOCK_STATUSES = ['pending_payment', 'paid', 'issuing', 'issued', 'issue_failed', 'canceled', 'refunded'];
    // 1x1 прозрачный PNG не нужен: рисуем QR-заглушку SVG в data:image/png-подобном виде (svg->base64, браузер покажет)
    function mockQr() {
        let cells = '';
        const n = 25, s = 8;
        let seed = 7;
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
            seed = (seed * 1103515245 + 12345) & 0x7fffffff;
            const finder = (x < 7 && y < 7) || (x > n - 8 && y < 7) || (x < 7 && y > n - 8);
            if (!finder && seed % 3 === 0) cells += '<rect x="' + x * s + '" y="' + y * s + '" width="' + s + '" height="' + s + '"/>';
        }
        [[0, 0], [n - 7, 0], [0, n - 7]].forEach(function (p) {
            cells += '<rect x="' + p[0] * s + '" y="' + p[1] * s + '" width="' + 7 * s + '" height="' + 7 * s + '"/>' +
                '<rect fill="#fff" x="' + (p[0] + 1) * s + '" y="' + (p[1] + 1) * s + '" width="' + 5 * s + '" height="' + 5 * s + '"/>' +
                '<rect x="' + (p[0] + 2) * s + '" y="' + (p[1] + 2) * s + '" width="' + 3 * s + '" height="' + 3 * s + '"/>';
        });
        const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + n * s + ' ' + n * s + '"><rect width="100%" height="100%" fill="#fff"/>' + cells + '</svg>';
        return 'data:image/svg+xml;base64,' + btoa(svg);
    }
    const mockPolls = {};
    function mockOrder(id) {
        let status = id.replace(/^mock-/, '');
        if (status === 'flow') { // pending -> paid -> issuing -> issued по числу опросов
            const k = mockPolls[id] = (mockPolls[id] || 0) + 1;
            status = k < 3 ? 'pending_payment' : k < 4 ? 'paid' : k < 5 ? 'issuing' : 'issued';
        }
        if (status === 'pending') status = 'pending_payment';
        if (status === 'failed') status = 'issue_failed';
        if (MOCK_STATUSES.indexOf(status) < 0) return null;
        return {
            order_id: id, status: status,
            tariff: {id: 'mock-tariff', name: 'Европа 5 GB / 15 дней', country: 'DE', data: '5 GB', days: 15},
            amount: 129000, created_at: new Date().toISOString(),
            esim: status === 'issued' ? {
                iccid: '8999900000000000001', qr_png_base64: mockQr(),
                lpa: 'LPA:1$smdp.example.com$MOCK-ACTIVATION-CODE',
                smdp_address: 'smdp.example.com', activation_code: 'MOCK-ACTIVATION-CODE',
                install_url: 'https://esimsetup.apple.com/esim_qrcode_provisioning?carddata=LPA:1$smdp.example.com$MOCK'
            } : null
        };
    }
    function jsonResp(status, body) {
        return new Response(JSON.stringify(body), {status: status, headers: {'Content-Type': 'application/json'}});
    }
    async function mockFetch(path, opts) {
        await new Promise(function (r) { setTimeout(r, 300); });
        const method = ((opts && opts.method) || 'GET').toUpperCase();
        if (path === '/country-prices') {
            return jsonResp(200, {
                prices: {DE: 399, TR: 249, TH: 299, AE: 590},
                tariffs: [
                    {id: 'de-1', country_code: 'DE', data: '1 GB', days: 7, price: 399},
                    {id: 'de-5', country_code: 'DE', data: '5 GB', days: 15, price: 1290},
                    {id: 'de-u', country_code: 'DE', data: 'unlimited', days: 7, price: 2490},
                    {id: 'tr-3', country_code: 'TR', data: '3 GB', days: 10, price: 249},
                    {id: 'tr-3-premium', country_code: 'TR', data: '3 GB', days: 10, price: 249, variant: 'Premium'},
                    {id: 'th-5', country_code: 'TH', data: '5 GB', days: 15, price: 299},
                    {id: 'ae-3', country_code: 'AE', data: '3 GB', days: 7, price: 590}
                ]
            });
        }
        if (path === '/checkout' && method === 'POST') {
            const body = JSON.parse(opts.body);
            if (/limit@/i.test(body.email || '')) return jsonResp(429, {detail: 'Слишком много попыток, попробуйте через минуту'});
            if (/fail@/i.test(body.email || '')) return jsonResp(502, {detail: 'Платёжная система недоступна'});
            if (/bad@/i.test(body.email || '')) return jsonResp(422, {detail: 'Некорректный email'});
            const target = params.get('mockstatus') || 'flow';
            return jsonResp(200, {
                order_id: 'mock-' + target, access_token: 'mocktoken', amount: 129000, currency: 'RUB',
                payment_url: 'order.html?id=mock-' + target + '&t=mocktoken&mock=1'
            });
        }
        const m = path.match(/^\/checkout\/([^?]+)/);
        if (m && method === 'GET') {
            const o = mockOrder(decodeURIComponent(m[1]));
            return o ? jsonResp(200, o) : jsonResp(404, {detail: 'Заказ не найден'});
        }
        return jsonResp(404, {detail: 'mock: нет маршрута ' + path});
    }

    window.ESIMUR = {
        API_BASE: API_BASE, LEGAL: LEGAL, MOCK: MOCK,
        // path начинается с "/"; возвращает Response
        // Таймаут 15 с: зависший запрос превращается в TypeError (как обрыв сети).
        api: function (path, opts) {
            if (MOCK) return mockFetch(path, opts);
            const ctl = new AbortController();
            const timer = setTimeout(function () { ctl.abort(); }, 15000);
            return fetch(API_BASE + path, Object.assign({}, opts, {signal: ctl.signal}))
                .catch(function (e) { throw new TypeError(e && e.name === 'AbortError' ? 'timeout' : (e && e.message) || 'network'); })
                .finally(function () { clearTimeout(timer); });
        },
        // Проверка email как на backend: латиница до @, без пустых меток и точек подряд.
        // Возвращает текст ошибки или пустую строку.
        emailError: function (v) {
            v = String(v || '').trim();
            if (!v) return 'Введите email';
            const bad = 'Проверьте email: похоже, в нём опечатка';
            const parts = v.split('@');
            if (parts.length !== 2 || v.length > 254) return bad;
            const local = parts[0], domain = parts[1];
            if (!local || !domain) return bad;
            if (/[^\x00-\x7f]/.test(local)) return 'Часть email до @ должна быть латиницей (без русских букв)';
            const A = "[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+";
            if (local.length > 64 || !new RegExp('^' + A + '(\\.' + A + ')*$').test(local)) return bad;
            const labels = domain.split('.');
            if (labels.length < 2 || labels.some(function (l) { return !l || /[\s]/.test(l) || l[0] === '-' || l[l.length - 1] === '-'; })) return bad;
            const tld = labels[labels.length - 1];
            if (!/^xn--[a-z0-9-]+$/i.test(tld) && !/^[^\s\d_!-\/:-@\[-`{-~]{2,}$/.test(tld)) return bad;
            return '';
        }
    };
})();
