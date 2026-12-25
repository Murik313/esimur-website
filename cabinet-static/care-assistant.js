const CareAssistant = (() => {
    const t = (ru,en) => appLanguage === 'en' ? en : ru;

    const knowledge = [
        {
            category:'internet',
            words:/интернет|internet|offline|данные|mobile data|apn/i,
            ru:'Проверьте, выбрана ли eSIM для мобильного интернета. Сверьте настройки APN и роуминга с инструкцией вашего тарифа.',
            en:'Check that your eSIM is selected for mobile data. Verify APN and roaming settings using your plan guide.'
        },
        {
            category:'installation',
            words:/установ|install|qr|активац|activat/i,
            ru:'Подключитесь к Wi-Fi, откройте настройки SIM-карт и выберите добавление eSIM. Не удаляйте существующий профиль.',
            en:'Connect to Wi-Fi, open SIM settings and select Add eSIM. Do not delete an existing profile.'
        },
        {
            category:'network',
            words:/сеть|сети|сигнал|network|signal|coverage|покрыти/i,
            ru:'Проверьте покрытие тарифа, включена ли линия eSIM и автоматический выбор сети.',
            en:'Check plan coverage, make sure the eSIM line is enabled and verify automatic network selection.'
        },
        {
            category:'compatibility',
            words:/совместим|compatib|поддерживает|support esim|iphone|samsung|pixel/i,
            ru:'Совместимость зависит от точной модели, региона устройства и блокировки оператора. Откройте раздел проверки совместимости.',
            en:'Compatibility depends on the exact model, device region and carrier lock. Open the compatibility checker.'
        },
        {
            category:'refund',
            words:/возврат|refund|cancel|отмен/i,
            ru:'Создайте обращение и укажите номер заказа. Специалист проверит возможность возврата по условиям тарифа.',
            en:'Create a support ticket with your order number. A specialist will review refund eligibility.'
        },
        {
            category:'payment',
            words:/оплат|payment|paid|платёж|платеж/i,
            ru:'Если возникла проблема с оплатой, обратитесь в поддержку. Не отправляйте банковские данные.',
            en:'If you have a payment issue, contact support. Do not share banking details.'
        },
        {
            category:'order',
            words:/заказ|order|покупк|purchase/i,
            ru:'Откройте историю заказов. Если нужна помощь, создайте обращение с привязкой к заказу.',
            en:'Open your order history. If you need help, create a ticket linked to your order.'
        }
    ];

    function answer(question){
        const matches = knowledge.filter(
            item => item.words.test(question)
        );

        if(matches.length === 1){
            return {
                category:matches[0].category,
                text:t(matches[0].ru,matches[0].en)
            };
        }

        return {
            category:'other',
            text:t(
                'Не удалось однозначно определить проблему. Уточните вопрос или обратитесь к специалисту.',
                'I could not identify the issue. Please clarify your question or contact support.'
            )
        };
    }

    function open(createTicket){
        const root = $('otherText');

        root.replaceChildren();

        $('otherTitle').textContent = 'Smart Assistant';

        const box = element('div',undefined,'care-panel');

        const back = element(
            'button',
            t('← Центр поддержки','← Support center'),
            'care-button'
        );

        back.onclick = () => renderSupport();

        const chat = element('div',undefined,'care-panel');

        function bubble(text,role){
            const message = element(
                'div',text,'care-message '+role
            );

            chat.append(message);
        }

        bubble(t(
            'Здравствуйте! Я автоматический помощник eSIMur. Чем могу помочь?',
            'Hello! I am the eSIMur automated assistant. How can I help?'
        ),'assistant');

        const input = document.createElement('textarea');

        input.maxLength = 500;
        input.placeholder = t(
            'Напишите ваш вопрос...',
            'Enter your question...'
        );

        let category = 'other';

        async function ask(question){
            question = question.trim();

            if(!question) return;

            bubble(question,'customer');

            const result = await CareEngine.answer(question);

            category = result.category;

            bubble(result.text,'assistant');

            input.value = '';
        }

        const send = element(
            'button',
            t('Получить ответ','Get answer'),
            'care-button'
        );

        send.onclick = () => ask(input.value);

        const suggestions = element(
            'div',undefined,'care-grid'
        );

        for(const question of [
            t('Нет интернета','No internet'),
            t('Как установить eSIM?','How to install eSIM?'),
            t('Нет сети','No network'),
            t('Совместимость','Compatibility')
        ]){
            const b = element(
                'button',question,'care-button'
            );

            b.onclick = () => ask(question);

            suggestions.append(b);
        }

        const contact = element(
            'button',
            t('🎧 Обратиться к специалисту',
              '🎧 Contact support'),
            'care-button'
        );

        contact.onclick = () => createTicket(category);

        box.append(
            element('small','ESIMUR SMART ASSISTANT'),
            element('p',t(
                'Автоматические ответы на основе базы знаний.',
                'Automated knowledge-based answers.'
            )),
            suggestions,
            chat,
            input,
            send,
            contact,
            element('small',t(
                'Не вводите пароли, QR-коды и банковские данные.',
                'Do not enter passwords, QR codes or banking details.'
            ))
        );

        root.append(back,box);
    }

    return {open,answer};
})();
