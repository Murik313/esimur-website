const CareAdmin = (() => {
    const statuses = {
        new:'Новое',
        in_progress:'В работе',
        waiting_customer:'Ожидает клиента',
        resolved:'Решено',
        closed:'Закрыто'
    };

    const priorities = {
        low:'Низкий',
        normal:'Обычный',
        high:'Высокий'
    };

    const categories = {
        installation:'Установка eSIM',
        internet:'Нет интернета',
        network:'Проблемы с сетью',
        compatibility:'Совместимость',
        order:'Заказы',
        payment:'Оплата',
        refund:'Возврат',
        other:'Другой вопрос'
    };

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

    function select(values,current){
        const s = document.createElement('select');
        Object.entries(values).forEach(([k,v])=>{
            s.add(new Option(v,k));
        });
        if(current) s.value = current;
        return s;
    }

    async function request(path,method='GET',body){
        if(!tg?.initData){
            throw new Error('Откройте панель через Telegram.');
        }

        const response = await fetch(
            API+'/admin/support'+path,{
                method,
                cache:'no-store',
                headers:{
                    'Content-Type':'application/json',
                    'X-Telegram-Init-Data':tg.initData
                },
                body:body === undefined
                    ? undefined : JSON.stringify(body)
            }
        );

        if(!response.ok){
            throw new Error('Ошибка API: '+response.status);
        }

        return response.json();
    }

    function error(root,e){
        root.append(el('p',e.message,'care-error'));
    }

    let generation = 0;

    async function load(){
        const version = ++generation;
        const root = $('careAdminRoot');

        root.replaceChildren(
            el('p','Загрузка обращений...')
        );

        try{
            const [stats,data] = await Promise.all([
                request('/stats'),
                request('/tickets')
            ]);

            if(version !== generation) return;

            root.replaceChildren();

            const grid = el('div',undefined,'care-grid');

            const metrics = [
                ['Всего',stats.total],
                ['Новые',stats.statuses.new || 0],
                ['В работе',stats.statuses.in_progress || 0],
                ['Ожидают клиента',
                    stats.statuses.waiting_customer || 0],
                ['Решено',stats.statuses.resolved || 0],
                ['Закрыто',stats.statuses.closed || 0],
                ['Средняя оценка',
                    stats.average_rating === null
                        ? '—' : stats.average_rating+'/5'],
                ['Время первого ответа',
                    stats.average_response_minutes === null
                        ? '—' : stats.average_response_minutes+' мин']
            ];

            metrics.forEach(([name,value])=>{
                const card = panel();
                card.append(
                    el('small',name),
                    el('h2',String(value))
                );
                grid.append(card);
            });

            const filter = select({
                all:'Все статусы',
                ...statuses
            });

            const search = document.createElement('input');
            search.placeholder = 'Поиск по теме или номеру';

            const controls = panel();
            controls.append(
                el('h3','Очередь обращений'),
                search,filter,
                button('↻ Обновить',load)
            );

            const list = el('div');

            function render(){
                list.replaceChildren();
                const q = search.value.trim().toLowerCase();

                const tickets = data.tickets.filter(ticket=>{
                    return (
                        filter.value === 'all' ||
                        ticket.status === filter.value
                    ) && (
                        ticket.subject+' '+ticket.id
                    ).toLowerCase().includes(q);
                });

                if(!tickets.length){
                    list.append(el('p','Обращений нет'));
                }

                tickets.forEach(ticket=>{
                    const card = panel();

                    card.append(
                        el('small','#ES-'+ticket.id),
                        el('strong',ticket.subject),
                        el('p',categories[ticket.category]),
                        el('p',
                            statuses[ticket.status]+' · '+
                            priorities[ticket.priority]
                        ),
                        button('Открыть обращение',
                            ()=>detail(ticket.id))
                    );

                    list.append(card);
                });
            }

            search.oninput = render;
            filter.onchange = render;

            root.append(grid,controls,list);
            render();

        }catch(e){
            if(version !== generation) return;
            root.replaceChildren();
            error(root,e);
        }
    }

    async function detail(id){
        const version = ++generation;
        const root = $('careAdminRoot');

        root.replaceChildren(
            button('← Все обращения',load),
            el('h2','#ES-'+id)
        );

        try{
            const data = await request('/tickets/'+id);

            if(version !== generation) return;

            const ticket = data.ticket;
            const box = panel();

            const status = select(statuses,ticket.status);
            const priority = select(priorities,ticket.priority);

            async function action(b,fn){
                b.disabled = true;
                try{
                    await fn();
                    if(version === generation) detail(id);
                }catch(e){
                    error(box,e);
                    b.disabled = false;
                }
            }

            const save = button('Сохранить изменения',()=>{
                action(save,()=>request('/tickets/'+id,'PATCH',{
                    status:status.value,
                    priority:priority.value
                }));
            });

            box.append(
                el('h3',ticket.subject),
                el('small','Клиент: '+ticket.telegram_id),
                el('small','Категория: '+categories[ticket.category]),
                el('small','Заказ: '+(ticket.order_id || '—')),
                el('small','Язык: '+ticket.language.toUpperCase()),
                el('small','Оценка: '+(ticket.rating || '—')),
                el('small','Статус'),
                status,
                el('small','Приоритет'),
                priority,save
            );

            const chat = panel();
            chat.append(el('h3','Переписка'));

            data.messages.forEach(msg=>{
                const bubble = el(
                    'div',undefined,
                    'care-message '+msg.sender_role
                );

                bubble.append(
                    el('small',msg.sender_role === 'admin'
                        ? 'eSIMur Care' : 'Клиент'),
                    el('p',msg.body),
                    el('small',msg.created_at+' UTC')
                );

                if(msg.attachment_id){
                    bubble.append(
                        CareAttachments.viewer(
                            msg.attachment_id,true
                        )
                    );
                }

                chat.append(bubble);
            });

            if(!['resolved','closed'].includes(ticket.status)){
                const reply = document.createElement('textarea');
                reply.maxLength = 4000;
                reply.placeholder = 'Ответ клиенту...';

                const quick = select({
                    none:'Быстрые ответы',
                    hello:'Здравствуйте! Чем можем помочь?',
                    model:'Уточните модель вашего устройства.',
                    check:'Проверяем информацию по вашему обращению.',
                    done:'Удалось ли решить проблему?'
                });

                quick.onchange = ()=>{
                    if(quick.value !== 'none'){
                        reply.value = quick.options[
                            quick.selectedIndex
                        ].text;
                    }
                };

                const send = button('Отправить ответ',()=>{
                    if(!reply.value.trim()) return;

                    action(send,()=>request(
                        '/tickets/'+id+'/messages','POST',{
                            message:reply.value.trim()
                        }
                    ));
                });

                chat.append(
                    quick,reply,send,
                    CareAttachments.uploader(
                        id,true,()=>detail(id)
                    )
                );
            }

            const notes = panel();

            notes.append(
                el('h3','Внутренние заметки'),
                el('small','Не видны клиенту')
            );

            data.notes.forEach(note=>{
                notes.append(
                    el('p',note.body),
                    el('small',note.created_at+' UTC')
                );
            });

            const note = document.createElement('textarea');
            note.maxLength = 4000;
            note.placeholder = 'Добавить заметку...';

            const add = button('Сохранить заметку',()=>{
                if(!note.value.trim()) return;

                action(add,()=>request(
                    '/tickets/'+id+'/notes','POST',{
                        message:note.value.trim()
                    }
                ));
            });

            notes.append(note,add);

            root.append(box,chat,notes);

        }catch(e){
            if(version === generation) error(root,e);
        }
    }

    return {load};
})();
