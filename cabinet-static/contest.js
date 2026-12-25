(async () => {
    if (!tg?.initData) return;
    const nav = document.getElementById('nav');
    const gift = document.createElement('button');
    gift.id = 'contestGift';
    gift.innerHTML = '<svg viewBox="0 0 24 24"><path d="M3 8h18v4H3z M5 12v9h14v-9 M12 8v13 M12 8C1 8 6 -3 12 8C18 -3 23 8 12 8"/></svg><span>Участвую</span>';
    const style = document.createElement('style');
    style.textContent = `
      #nav.contestOpen button{width:20%;max-width:145px;min-width:0;padding-inline:0;font-size:clamp(9px,2.65vw,12px)}
      #nav #contestGift{color:#39c4ff;font-weight:750}
      html[data-theme=light] #nav #contestGift{color:#006da4}
      #contestGift svg{animation:giftPulse 2.4s ease-in-out infinite}
      @keyframes giftPulse{50%{transform:translateY(-2px) scale(1.09);filter:drop-shadow(0 0 6px #29baff)}}
      @media(prefers-reduced-motion:reduce){#contestGift svg{animation:none}}
      #contestDialog{width:min(78vw,360px);padding:24px;color:#eef8ff;background:#11243b;border:1px solid #269acc;border-radius:22px;text-align:center}
      #contestDialog::backdrop{background:#020a17ac}
      html[data-theme=light] #contestDialog{background:white;color:#10243a}
      #contestDialog p{white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.55}
      #contestDialog button{border:0;border-radius:14px;background:#39c4ff;color:#061928;padding:12px 32px}
    `;
    document.head.append(style);
    const dialog = document.createElement('dialog');
    dialog.id='contestDialog';
    dialog.innerHTML='<strong></strong><p></p><button>Понятно</button>';
    dialog.lastChild.onclick=()=>dialog.close();
    document.body.append(dialog);
    let timer, current, version=0;
    function display(id) {
        current=id;
        nav.classList.toggle('contestOpen',!!id);
        if(id) nav.querySelector('[data-tab=help]').before(gift);
        else gift.remove();
    }
    async function refresh(){
        clearTimeout(timer);
        const v=++version;
        let delay=15000;
        try {
            const {now,event:e}=await api('/contest/status','GET',false);
            if(v!==version)return;
            const active=e && e.start<=now && now<e.end;
            display(active?e.id:null);
            if(e) delay=Math.min(delay,Math.max(300,1000*((active?e.end:e.start)-now)));
            if(active && e.end-now<=15) {
                timer=setTimeout(()=>{display(null);refresh()},delay);
                return;
            }
        } catch { if(v===version)display(null); }
        if(v===version) timer=setTimeout(refresh,delay);
    }
    gift.onclick=async()=>{
        if(gift.disabled||!current)return;
        gift.disabled=true;
        try {
            const result=await api('/contest/'+current+'/join','POST');
            dialog.firstChild.textContent=result.title;
            dialog.children[1].textContent=result.message;
        } catch(err) {
            dialog.firstChild.textContent='Розыгрыш eSIMur';
            dialog.children[1].textContent=err.detail || err.message || 'Откройте приложение заново';
            refresh();
        } finally { gift.disabled=false; }
        dialog.showModal();
    };
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
    refresh();
})();
