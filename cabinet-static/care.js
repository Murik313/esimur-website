const Care = (() => {
    const t = (ru,en) => appLanguage === 'en' ? en : ru;

    const categories = {
        installation:['Установка eSIM','eSIM installation'],
        internet:['Нет интернета','No internet'],
        network:['Проблемы с сетью','Network issues'],
        compatibility:['Совместимость','Compatibility'],
        order:['Мои заказы','My orders'],
        payment:['Оплата','Payment'],
        refund:['Возврат','Refund'],
        other:['Другой вопрос','Other question']
    };

    const statuses = {
        new:['Новое','New'],
        in_progress:['В работе','In progress'],
        waiting_customer:['Ожидает ответа','Awaiting reply'],
        resolved:['Решено','Resolved'],
        closed:['Закрыто','Closed']
    };

    const label = pair => t(...pair);
    const el = (tag,text,cls) => element(tag,text,cls);

    function button(text,action){
        const b = el('button',text,'care-button');
        b.type = 'button';
        b.onclick = action;
        return b;
    }

    function panel(){
        return el('div',undefined,'care-panel');
    }

    function screen(title){
        const root = $('otherText');
        root.replaceChildren(
            button(t('← Центр поддержки','← Support center'),
                () => renderSupport()),
            el('h2',title)
        );
        $('otherTitle').textContent = 'eSIMur Care';
        return root;
    }

    async function request(path,method='GET',body){
        if(!tg?.initData){
            throw new Error(t(
                'Откройте приложение через Telegram.',
                'Open the app in Telegram.'
            ));
        }

        const response = await fetch(API+'/support'+path,{
            method,
            cache:'no-store',
            headers:{
                'Content-Type':'application/json',
                'X-Telegram-Init-Data':tg.initData
            },
            body:body === undefined
                ? undefined : JSON.stringify(body)
        });

        if(response.status === 401){
            throw new Error(t(
                'Откройте приложение заново.',
                'Please reopen the app.'
            ));
        }

        if(response.status === 429){
            throw new Error(t(
                'Слишком много запросов. Попробуйте позже.',
                'Too many requests. Try again later.'
            ));
        }

        if(!response.ok){
            throw new Error(t('Ошибка: ','Error: ')+response.status);
        }

        return response.json();
    }

    function error(root,e){
        root.append(el('p',e.message,'care-error'));
    }

    function select(items){
        const s = document.createElement('select');
        for(const [value,text] of items){
            s.add(new Option(text,value));
        }
        return s;
    }

    const knowledge = [
        [
            ['Как установить eSIM?','How to install an eSIM?'],
            ['Подключитесь к Wi-Fi и откройте инструкцию для своего устройства.',
             'Connect to Wi-Fi and open the guide for your device.']
        ],
        [
            ['Почему нет интернета?','Why is there no internet?'],
            ['Проверьте выбранную SIM для мобильных данных и настройки тарифа.',
             'Check the selected mobile data SIM and plan settings.']
        ],
        [
            ['Можно ли удалить eSIM?','Can I delete my eSIM?'],
            ['Не удаляйте профиль до консультации с поддержкой. Повторная установка может быть недоступна.',
             'Do not delete the profile before contacting support. Reinstallation may be unavailable.']
        ],
        [
            ['Как проверить совместимость?','How to check compatibility?'],
            ['Проверьте модель, регион устройства и отсутствие блокировки оператора.',
             'Check the model, device region and carrier lock status.']
        ],
        [
            ['Безопасность QR-кода','QR code security'],
            ['Не передавайте QR-код активации, пароли и банковские данные.',
             'Never share activation QR codes, passwords or banking details.']
        ]
    ];

    function mount(root){
        const hero = panel();
        hero.classList.add('care-hero');

        hero.append(
            el('small','ESIMUR CARE PRO'),
            el('h2',t('Всегда рядом','Always here to help')),
            el('p',t(
                'Ваш персональный центр помощи в путешествиях.',
                'Your personal travel support center.'
            )),
            button(t('✦ Умная диагностика','✦ Smart diagnostics'),
                diagnostic)
        );

        const actions = el('div',undefined,'care-grid');

        actions.append(
            button(t('💬 Написать нам','💬 Contact us'),create),
            button(t('📋 Мои обращения','📋 My tickets'),history),
            button(t('📱 Совместимость','📱 Compatibility'),
                () => renderCompatibility()),
            button(t('📡 Статус сервисов','📡 Service status'),
                serviceStatus)
        );

        const faq = panel();
        const search = document.createElement('input');

        search.type = 'search';
        search.placeholder = t(
            'Поиск по базе знаний...',
            'Search knowledge base...'
        );

        const results = el('div');

        function update(){
            results.replaceChildren();
            const q = search.value.toLowerCase().trim();

            for(const [question,answer] of knowledge){
                const title = label(question);
                const text = label(answer);

                if(!(title+' '+text).toLowerCase().includes(q)){
                    continue;
                }

                const item = el('details',undefined,'support-card');
                item.append(el('summary',title),el('p',text));
                results.append(item);
            }

            if(!results.children.length){
                results.append(el('p',t(
                    'Ничего не найдено. Напишите нам.',
                    'No results. Contact us for help.'
                )));
            }
        }

        search.oninput = update;
        update();

        faq.append(
            el('h3',t('База знаний','Knowledge base')),
            search,results
        );


        const offline = panel();

        offline.append(
            el('h3',t(
                '✈ Помощь без интернета',
                '✈ Offline travel guide'
            )),
            el('p',t(
                'Сохраните инструкцию перед путешествием.',
                'Save the guide before traveling.'
            )),
            button(t(
                '↓ Скачать инструкцию',
                '↓ Download guide'
            ),CareOffline.download)
        );


        const assistant = panel();

        assistant.append(
            el('small','ESIMUR SMART ASSISTANT'),
            el('h3',t(
                '✦ Умный помощник',
                '✦ Smart Assistant'
            )),
            el('p',t(
                'Получите быстрый ответ на ваш вопрос.',
                'Get a quick answer to your question.'
            )),
            button(t(
                'Начать диалог',
                'Start conversation'
            ),()=>CareAssistant.open(create))
        );

        root.prepend(hero,assistant,actions,offline,faq);
    }

    function diagnostic(){
        const root = screen(t(
            'Умная диагностика','Smart diagnostics'
        ));

        const box = panel();

        const device = select([
            ['ios','Apple iPhone'],
            ['samsung','Samsung Galaxy'],
            ['android','Android']
        ]);

        const problem = select(
            ['internet','installation','network','compatibility']
            .map(k => [k,label(categories[k])])
        );

        const result = panel();
        result.hidden = true;

        box.append(
            el('h3',t('Ваше устройство','Your device')),
            device,
            el('h3',t('Выберите проблему','Choose an issue')),
            problem,
            button(t('Подобрать решение','Find a solution'),()=>{
                const tips = {
                    internet:[
                        device.value === 'ios'
                            ? t('Откройте настройки сотовой связи.',
                                'Open Cellular settings.')
                            : t('Откройте настройки SIM-карт.',
                                'Open SIM settings.'),
                        t('Проверьте SIM для мобильных данных.',
                          'Check the mobile data SIM.'),
                        t('Проверьте настройки роуминга по инструкции тарифа.',
                          'Check roaming settings in your plan guide.')
                    ],
                    installation:[
                        t('Подключитесь к стабильному Wi-Fi.',
                          'Connect to stable Wi-Fi.'),
                        t('Проверьте совместимость устройства.',
                          'Check device compatibility.'),
                        t('Не удаляйте уже установленную eSIM.',
                          'Do not delete an installed eSIM.')
                    ],
                    network:[
                        t('Проверьте покрытие тарифа.',
                          'Check plan coverage.'),
                        t('Убедитесь, что линия eSIM включена.',
                          'Make sure the eSIM line is enabled.'),
                        t('Проверьте автоматический выбор сети.',
                          'Check automatic network selection.')
                    ],
                    compatibility:[
                        t('Проверьте точную модель и регион устройства.',
                          'Check the exact model and device region.'),
                        t('Уточните наличие блокировки оператора.',
                          'Check for carrier restrictions.')
                    ]
                };

                result.replaceChildren(
                    el('h3',t('Рекомендации','Recommendations'))
                );

                tips[problem.value].forEach((tip,i)=>{
                    result.append(el('p',`${i+1}. ${tip}`));
                });

                result.append(
                    el('small',t(
                        'Это рекомендации, а не автоматическая проверка телефона.',
                        'These are recommendations, not an automatic device check.'
                    )),
                    button(t('Проблема осталась','Still need help'),
                        ()=>create(problem.value))
                );

                result.hidden = false;
            })
        );

        root.append(box,result);
    }

    function create(category='other'){
        const root = screen(t(
            'Новое обращение','New ticket'
        ));

        const box = panel();

        const categoryInput = select(
            Object.entries(categories)
                .map(([k,v])=>[k,label(v)])
        );

        categoryInput.value = category;

        const order = select([
            ['',t('Без привязки к заказу','No linked order')]
        ]);

        api('/orders').then(data=>{
            if(!box.isConnected) return;

            for(const item of data.orders || []){
                order.add(new Option(
                    '#'+item.id+' · '+item.country+' · '+item.tariff,
                    String(item.id)
                ));
            }
        }).catch(()=>{
            if(!box.isConnected) return;
            order.add(new Option(
                t('Заказы недоступны','Orders unavailable'),''
            ));
        });

        const subject = document.createElement('input');
        subject.maxLength = 150;
        subject.placeholder = t('Тема обращения','Subject');

        const message = document.createElement('textarea');
        message.maxLength = 4000;
        message.rows = 5;
        message.placeholder = t(
            'Опишите проблему...',
            'Describe your issue...'
        );

        const send = button(t('Отправить','Send'),async()=>{
            if(!subject.value.trim() || !message.value.trim()){
                return;
            }

            send.disabled = true;

            try{
                const ticket = await request('/tickets','POST',{
                    category:categoryInput.value,
                    subject:subject.value.trim(),
                    message:message.value.trim(),
                    order_id:order.value
                        ? Number(order.value) : null,
                    language:appLanguage
                });

                detail(ticket.id);
            }catch(e){
                error(box,e);
            }finally{
                send.disabled = false;
            }
        });

        box.append(
            categoryInput,order,subject,message,
            el('small',t(
                'Не отправляйте пароли, банковские данные и QR-коды eSIM.',
                'Do not send passwords, banking details or eSIM QR codes.'
            )),
            send
        );

        root.append(box);
    }

    async function history(){
        const root = screen(t(
            'Мои обращения','My tickets'
        ));

        const list = panel();
        root.append(list);

        list.append(el('p',t('Загрузка...','Loading...')));

        try{
            const data = await request('/tickets');
            list.replaceChildren();

            if(!data.tickets.length){
                list.append(el('p',t(
                    'У вас пока нет обращений.',
                    'You have no tickets yet.'
                )));
            }

            for(const ticket of data.tickets){
                const card = panel();

                card.append(
                    el('small','#ES-'+ticket.id),
                    el('strong',ticket.subject),
                    el('p',label(statuses[ticket.status])),
                    button(t('Открыть переписку','Open conversation'),
                        ()=>detail(ticket.id))
                );

                list.append(card);
            }
        }catch(e){
            list.replaceChildren();
            error(list,e);
        }
    }

    async function detail(id){
        const root = screen('#ES-'+id);
        const box = panel();
        root.append(box);

        try{
            const data = await request('/tickets/'+id);
            const ticket = data.ticket;

            box.append(
                el('h3',ticket.subject),
                el('small',label(statuses[ticket.status])),
                button(t('↻ Обновить','↻ Refresh'),()=>detail(id))
            );

            for(const msg of data.messages){
                const bubble = el('div',undefined,
                    'care-message '+msg.sender_role);

                bubble.append(
                    el('small',msg.sender_role === 'admin'
                        ? 'eSIMur Care' : t('Вы','You')),
                    el('p',msg.body),
                    el('small',msg.created_at+' UTC')
                );

                if(msg.attachment_id){
                    bubble.append(
                        CareAttachments.viewer(
                            msg.attachment_id,false
                        )
                    );
                }

                box.append(bubble);
            }

            if(['resolved','closed'].includes(ticket.status)){
                if(ticket.rating !== null){
                    box.append(el('p',
                        t('Ваша оценка: ','Your rating: ')+ticket.rating+'/5'
                    ));
                }else{
                    const rating = select(
                        [5,4,3,2,1].map(n=>[n,'★'.repeat(n)])
                    );

                    const rate = button(
                        t('Оценить поддержку','Rate support'),
                        async()=>{
                            rate.disabled = true;
                            try{
                                await request('/tickets/'+id+'/rating',
                                    'POST',{rating:Number(rating.value)});
                                detail(id);
                            }catch(e){
                                error(box,e);
                                rate.disabled = false;
                            }
                        }
                    );

                    box.append(rating,rate);
                }

                return;
            }

            const message = document.createElement('textarea');
            message.maxLength = 4000;
            message.placeholder = t(
                'Написать сообщение...','Write a message...'
            );

            const send = button(t('Отправить','Send'),async()=>{
                if(!message.value.trim()) return;

                send.disabled = true;

                try{
                    await request('/tickets/'+id+'/messages','POST',{
                        message:message.value.trim()
                    });
                    detail(id);
                }catch(e){
                    error(box,e);
                    send.disabled = false;
                }
            });

            box.append(
                message,send,
                CareAttachments.uploader(
                    id,false,()=>detail(id)
                )
            );
        }catch(e){
            error(box,e);
        }
    }

    async function serviceStatus(){
        const root = screen(t(
            'Статус сервисов','Service status'
        ));

        const box = panel();
        root.append(box);

        try{
            const response = await fetch(API+'/health',{
                cache:'no-store'
            });

            const data = await response.json();

            if(!response.ok || data.status !== 'ok'){
                throw new Error();
            }

            box.append(el('p',t(
                '● API eSIMur доступен',
                '● eSIMur API available'
            )));
        }catch(e){
            box.append(el('p',t(
                'Не удалось проверить API.',
                'Unable to check API.'
            )));
        }

        box.append(el('small',t(
            'Статус мобильных операторов отдельно не проверяется.',
            'Mobile carrier status is not checked separately.'
        )));
    }

    return {mount,openTicket:detail};
})();
