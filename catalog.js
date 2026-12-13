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

    try {
        const response = await fetch(
            'https://api.esimur.com/country-prices',
            {cache:'no-store'}
        );
        if (!response.ok) throw new Error('API');
        const data = await response.json();
        const list = Object.entries(data.prices).map(([code, price]) => ({
            code, price, name:names.of(code)
        })).sort((a,b)=>a.name.localeCompare(b.name,'ru'));

        function showTariffs(country) {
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
                    element('p',t.days+' дн.'),
                    element('p',money.format(t.price),'catalog-price'),
                    element('p','Скоро в продаже')
                );
                tariffs.append(card);
            });
        }

        function render() {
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
