const CareAttachments = (() => {
    const MAX = 5 * 1024 * 1024;

    function t(ru,en){
        return typeof appLanguage !== 'undefined'
            && appLanguage === 'en' ? en : ru;
    }

    async function request(path,method='GET',body){
        if(!tg?.initData){
            throw new Error(t(
                'Откройте приложение через Telegram.',
                'Open the app in Telegram.'
            ));
        }

        const response = await fetch(API+path,{
            method,
            body,
            cache:'no-store',
            headers:{
                'X-Telegram-Init-Data':tg.initData
            }
        });

        if(!response.ok){
            throw new Error(t('Ошибка: ','Error: ')+response.status);
        }

        return response;
    }

    function uploader(ticketId,admin,onSuccess){
        const root = document.createElement('div');
        root.className = 'care-panel';

        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'image/png,image/jpeg,image/webp';

        const hint = document.createElement('small');
        hint.textContent = t(
            'PNG, JPEG, WebP · до 5 МБ. Скройте QR-коды, пароли и личные данные.',
            'PNG, JPEG, WebP · up to 5 MB. Hide QR codes, passwords and personal data.'
        );

        const send = document.createElement('button');
        send.type = 'button';
        send.className = 'care-button';
        send.textContent = t(
            '📎 Отправить скриншот',
            '📎 Send screenshot'
        );

        const status = document.createElement('small');

        send.onclick = async()=>{
            const file = input.files[0];

            if(!file){
                status.textContent = t(
                    'Выберите изображение.',
                    'Select an image.'
                );
                return;
            }

            if(file.size > MAX){
                status.textContent = t(
                    'Файл превышает 5 МБ.',
                    'File exceeds 5 MB.'
                );
                return;
            }

            send.disabled = true;
            status.textContent = t(
                'Загрузка...','Uploading...'
            );

            try{
                const prefix = admin
                    ? '/admin/support' : '/support';

                await request(
                    prefix+'/tickets/'+ticketId+'/attachments',
                    'POST',file
                );

                if(root.isConnected) onSuccess();

            }catch(e){
                status.textContent = e.message;
            }finally{
                send.disabled = false;
            }
        };

        root.append(hint,input,send,status);
        return root;
    }

    function viewer(id,admin){
        const root = document.createElement('div');

        const open = document.createElement('button');
        open.type = 'button';
        open.className = 'care-button';
        open.textContent = t(
            '🖼 Показать скриншот',
            '🖼 View screenshot'
        );

        open.onclick = async()=>{
            open.disabled = true;

            try{
                const prefix = admin
                    ? '/admin/support' : '/support';

                const response = await request(
                    prefix+'/attachments/'+id
                );

                const blob = await response.blob();

                if(!root.isConnected) return;

                const url = URL.createObjectURL(blob);
                const image = document.createElement('img');

                image.className = 'care-attachment';
                image.alt = t('Скриншот','Screenshot');

                image.onload = image.onerror = ()=>{
                    URL.revokeObjectURL(url);
                };

                image.src = url;
                root.replaceChildren(image);

            }catch(e){
                open.textContent = e.message;
                open.disabled = false;
            }
        };

        root.append(open);
        return root;
    }

    return {uploader,viewer};
})();
