const CareOffline = (() => {
    const guides = {
        ru: [
            'eSIMur Care Pro',
            'Офлайн-инструкция',
            '',
            '1. Перед путешествием',
            'Проверьте совместимость телефона с eSIM.',
            'Сохраните инструкцию вашего тарифа.',
            '',
            '2. Установка eSIM',
            'Подключитесь к стабильному Wi-Fi.',
            'Откройте настройки SIM-карт.',
            'Выберите добавление eSIM.',
            'Следуйте инструкции вашего тарифа.',
            '',
            '3. Подключение интернета',
            'Выберите eSIM для мобильных данных.',
            'Проверьте настройки APN по инструкции.',
            'Настройте роуминг только для нужной eSIM.',
            '',
            '4. Если интернет не работает',
            'Проверьте покрытие и остаток трафика.',
            'Проверьте, включена ли линия eSIM.',
            'Не удаляйте профиль eSIM.',
            '',
            '5. Безопасность',
            'Не передавайте QR-коды и пароли.',
            '',
            'Поддержка: https://esimur.com'
        ],
        en: [
            'eSIMur Care Pro',
            'Offline guide',
            '',
            '1. Before traveling',
            'Check your device compatibility.',
            'Save your plan instructions.',
            '',
            '2. Install eSIM',
            'Connect to stable Wi-Fi.',
            'Open SIM settings.',
            'Select Add eSIM.',
            'Follow your plan instructions.',
            '',
            '3. Connect to the internet',
            'Select eSIM for mobile data.',
            'Check APN settings in your plan guide.',
            'Configure roaming only for the required eSIM.',
            '',
            '4. Troubleshooting',
            'Check coverage and remaining data.',
            'Make sure your eSIM line is enabled.',
            'Do not delete your eSIM profile.',
            '',
            '5. Security',
            'Never share QR codes or passwords.',
            '',
            'Support: https://esimur.com'
        ]
    };

    function download(){
        const language = appLanguage === 'en' ? 'en' : 'ru';

        const blob = new Blob(
            ['\uFEFF'+guides[language].join('\n')],
            {type:'text/plain;charset=utf-8'}
        );

        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');

        link.href = url;
        link.download = 'eSIMur-Guide-'+language+'.txt';

        document.body.append(link);
        link.click();
        link.remove();

        setTimeout(()=>URL.revokeObjectURL(url),30000);
    }

    return {download};
})();
