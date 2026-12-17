// Explicit links and saved choices win. Browser preference order matters, including script tags.
const ClubLanguage=(()=>{
  const key='vclub.locale.v1';
  function match(tag){
    if(!tag)return;
    const [id,...parts]=String(tag).toLowerCase().replaceAll('_','-').split('-');
    const lang=id==='in'?'id':id;
    if(['zh','yue','cmn'].includes(lang)){
      for(const part of parts){
        if(part.length===1)break;
        if(part==='hant')return 'zh-Hant';
        if(part==='hans')return 'zh-CN';
        if(['hk','mo','tw','cht'].includes(part))return 'zh-Hant';
        if(['cn','sg','chs'].includes(part))return 'zh-CN';
      }
      return lang==='yue'?'zh-Hant':'zh-CN'
    }
    if(Object.hasOwn(locales,lang))return lang
  }
  function detect(browser=navigator){
    for(const tag of [...(browser.languages||[]),browser.language]){
      const code=match(tag);
      if(code)return code
    }
    return 'en'
  }
  function initial(url){
    const explicit=match(url.searchParams.get('lang'));
    if(explicit)return explicit;
    try{const saved=match(localStorage.getItem(key));if(saved)return saved}catch{}
    return detect()
  }
  function save(url,choice){
    if(choice==='auto'){
      url.searchParams.delete('lang');
      try{localStorage.removeItem(key)}catch{}
    }else{
      url.searchParams.set('lang',choice);
      try{localStorage.setItem(key,choice)}catch{}
    }
  }
  return {initial,detect,save}
})();

const ClubShare=(()=>{
  const strings={
    'zh-CN':'分享|复制链接|链接已复制|系统分享|用微信扫一扫，或长按保存二维码，在微信中从相册识别。|保留当前语言|请手动复制选中的链接|跟随浏览器',
    'zh-Hant':'分享|複製連結|已複製連結|系統分享|用微信掃描，或長按儲存行動條碼，再用微信從相簿開啟。|保留目前語言|請手動複製已選取的連結|依瀏覽器語言',
    en:'Share|Copy link|Link copied|More apps|Scan with WeChat, or press and hold to save the QR code and scan it from your photos in WeChat.|Keep this language|Copy the selected link manually|Use browser language',
    ja:'共有|リンクをコピー|コピーしました|他のアプリで共有|WeChat でスキャンするか、QR コードを長押しして保存し、WeChat のアルバムから読み取ってください。|今の言語で共有|選択したリンクをコピーしてください|ブラウザーの言語を使う',
    ko:'공유|링크 복사|링크를 복사했어요|다른 앱으로 공유|위챗으로 스캔하세요. QR 코드를 길게 눌러 저장한 다음 위챗에서 앨범을 열어도 돼요.|현재 언어로 공유|선택된 링크를 직접 복사해 주세요|브라우저 언어 사용',
    fr:'Partager|Copier le lien|Lien copié|Autres applications|Scannez le code avec WeChat ou maintenez le doigt dessus pour l’enregistrer, puis scannez-le depuis vos photos dans WeChat.|Conserver cette langue|Copiez le lien sélectionné manuellement|Langue du navigateur',
    es:'Compartir|Copiar enlace|Enlace copiado|Más aplicaciones|Escanea el código con WeChat o mantenlo presionado para guardarlo y escanearlo desde tu galería en WeChat.|Conservar este idioma|Copia el enlace seleccionado manualmente|Idioma del navegador',
    pt:'Compartilhar|Copiar link|Link copiado|Mais aplicativos|Escaneie com o WeChat ou pressione e segure o QR Code para salvá-lo. Depois, abra a galeria no WeChat para escanear a imagem.|Manter este idioma|Copie o link selecionado manualmente|Idioma do navegador',
    de:'Teilen|Link kopieren|Link kopiert|Weitere Apps|Mit WeChat scannen oder den QR-Code gedrückt halten, speichern und in WeChat aus der Galerie einlesen.|Diese Sprache beibehalten|Markierten Link bitte manuell kopieren|Browsersprache verwenden',
    it:'Condividi|Copia link|Link copiato|Altre app|Scansiona il codice con WeChat oppure tienilo premuto per salvarlo e poi leggilo dalla galleria in WeChat.|Mantieni questa lingua|Copia manualmente il link selezionato|Lingua del browser',
    ru:'Поделиться|Копировать ссылку|Ссылка скопирована|Другие приложения|Отсканируйте QR-код в WeChat или нажмите и удерживайте его, чтобы сохранить, а затем выберите изображение из галереи в WeChat.|Сохранить текущий язык|Скопируйте выделенную ссылку вручную|Язык браузера',
    ms:'Kongsi|Salin pautan|Pautan disalin|Aplikasi lain|Imbas dengan WeChat atau tekan lama untuk menyimpan kod QR, kemudian imbas imej daripada galeri dalam WeChat.|Kekalkan bahasa ini|Salin pautan yang dipilih secara manual|Bahasa pelayar',
    id:'Bagikan|Salin tautan|Tautan disalin|Aplikasi lain|Pindai dengan WeChat atau tekan lama untuk menyimpan kode QR, lalu pindai gambarnya dari galeri di WeChat.|Gunakan bahasa ini|Salin tautan yang dipilih secara manual|Bahasa browser',
    vi:'Chia sẻ|Sao chép liên kết|Đã sao chép liên kết|Ứng dụng khác|Quét bằng WeChat hoặc nhấn giữ để lưu mã QR, sau đó chọn ảnh trong thư viện để quét bằng WeChat.|Giữ nguyên ngôn ngữ này|Hãy sao chép thủ công liên kết đã chọn|Ngôn ngữ trình duyệt',
    th:'แชร์|คัดลอกลิงก์|คัดลอกลิงก์แล้ว|แอปอื่น ๆ|สแกนด้วย WeChat หรือแตะค้างเพื่อบันทึกคิวอาร์โค้ด แล้วเลือกภาพจากอัลบั้มใน WeChat เพื่อสแกน|ใช้ภาษาปัจจุบัน|โปรดคัดลอกลิงก์ที่เลือกไว้เอง|ใช้ภาษาของเบราว์เซอร์'
  };
  const words=code=>strings[code].split('|');
  const glyph='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="18" cy="19" r="3"/><circle cx="6" cy="12" r="3"/><path d="M8.6 10.5l6.8-4M8.6 13.5l6.8 4"/></svg>';
  function trigger(code,text=false){
    const title=words(code)[0];
    return '<button type="button" class="shareBtn" data-share="'+code+'" aria-label="'+title+'" title="'+title+'" aria-haspopup="dialog">'+glyph+(text?title:'')+'</button>'
  }
  // Reconstruct only public state. Never forward arbitrary query parameters, answers, or saved picks.
  function destination(code){
    const url=new URL('https://monzetsushonen.github.io/vocalo-club-31/');
    const params=url.searchParams;
    const title=locales[code].ui['我们都是V家厨'];
    const air=document.querySelector('#air[open]');
    let subtitle='';
    if(air){
      const track=air.querySelector('#trackDJ');
      params.set('radio',track.selectedIndex+1);
      subtitle='V-RADIO 39.0 FM · '+track.title
    }else if(document.querySelector('#volume[open]')){
      params.set('fan','Y');params.set('book','1');
      if(page)params.set('chapter',page===1?'toc':page-1);
      subtitle=document.getElementById('bookTitle')?.textContent
    }else if(document.querySelector('#panel[open]')){
      if(mode==='detail'){
        params.set('fan',current);
        subtitle=current+' · '+byId[current].name;
        if(inner.querySelector('.fanStory[open]')){
          params.set('story','1');
          subtitle+=' · '+tr('群聊番外')
        }
      }else if(mode==='room'){
        params.set('team',team.join('.'));params.set('topic',topic);
        subtitle=chatTopics[topic].title
      }else if(mode==='chat'){
        params.set('chat','1');subtitle=document.getElementById('panelTitle').textContent
      }
    }
    return {url,title:subtitle?subtitle+' — '+title:title}
  }
  function qrImage(url){
    const qr=new clubQR(-1,0);
    qr.addData(url);qr.make();
    const n=qr.getModuleCount(),scale=10;
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=(n+8)*scale;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.fillStyle='#11101b';
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){
      if(qr.isDark(y,x))ctx.fillRect((x+4)*scale,(y+4)*scale,scale,scale)
    }
    return canvas.toDataURL('image/png')
  }
  function links(url,title){
    const href=encodeURIComponent(url),caption=encodeURIComponent(title),post=caption+'%0A'+href;
    return {
      QQ:'https://connect.qq.com/widget/shareqq/index.html?url='+href+'&title='+caption,
      LINE:'https://social-plugins.line.me/lineit/share?url='+href+'&text='+caption,
      Facebook:'https://www.facebook.com/sharer/sharer.php?u='+href,
      X:'https://twitter.com/intent/tweet?url='+href+'&text='+caption,
      Threads:'https://www.threads.com/intent/post?text='+post,
      Reddit:'https://www.reddit.com/submit?url='+href+'&title='+caption,
      WhatsApp:'https://wa.me/?text='+post,
      Telegram:'https://t.me/share/url?url='+href+'&text='+caption,
      VK:'https://vk.com/share.php?url='+href+'&title='+caption
    }
  }
  // Use links, never third-party SDKs. No platform receives a URL when the dialog opens.
  const svg=parts=>'<svg viewBox="0 0 32 32" fill="currentColor">'+parts+'</svg>';
  const chatMark=svg('<path d="M17 6c-7-4-15 0-15 7 0 3 2 5 4 7l-1 4 5-3 2 .3C10 15 15 11 22 11q-1-4-5-5Z"/><path d="M21 12c-5 0-9 3-9 7.5s4 7.5 9 7.5l3-.5 4 2-1-3.5c7-5 2-13-6-13Z"/><g fill="var(--badge)"><circle cx="8" cy="11" r="1.4"/><circle cx="15" cy="11" r="1.4"/><circle cx="18" cy="18" r="1.2"/><circle cx="24" cy="18" r="1.2"/></g>');
  const phoneMark=svg('<path fill="none" stroke="currentColor" stroke-width="2" d="M6 22A12 12 0 1 1 10 26L4 28Z"/><path d="M11 9l2 0 2 5-2 2q1 3 5 4l2-2 4 2q0 5-6 3-7-3-9-9-1-3 2-5"/>');
  const plane=svg('<path d="M3 15 28 5q2-1 1 2l-4 20q-.5 2-3 0l-8-6q-1-1 1-3l9-9-13 9q-1 1-3 0l-5-1q-2-1 0-2"/>');
  const cross=svg('<path fill-rule="evenodd" d="M4 5h7l6 8 7-8h3l-9 10 10 12h-7l-7-9-8 9H3l10-11Zm4 2 14 18h2L10 7Z"/>');
  const alien=svg('<path d="m15 13 2-8 7 1" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="25" cy="6" r="2.8"/><circle cx="5" cy="17" r="3.5"/><circle cx="27" cy="17" r="3.5"/><ellipse cx="16" cy="20" rx="12" ry="8.5"/><g fill="var(--badge)"><circle cx="11" cy="19" r="2"/><circle cx="21" cy="19" r="2"/><path fill="none" stroke="var(--badge)" stroke-width="1.6" d="M11 23q5 4 10 0"/></g>');
  const badges=[
    ['QQ','QQ','#197ad7'],['WeChat',chatMark,'#008f55'],['LINE','LINE','#01863a'],
    ['Facebook','f','#1465e0'],['X',cross,'#08080c'],['Threads','@','#19181e'],
    ['Reddit',alien,'#d83900'],['WhatsApp',phoneMark,'#008459'],['Telegram',plane,'#097bad'],['VK','VK','#235fe6']
  ];
  function show(code){
    const [heading,copy,copied,more,instructions,pin,manual]=words(code);
    const {url,title}=destination(code);
    const dialog=document.createElement('dialog');
    dialog.id='clubShare';dialog.lang=code;dialog.setAttribute('aria-labelledby','shareHeading');
    const native=typeof navigator.share==='function';
    dialog.innerHTML='<div class="shareHead">'+glyph+'<h2 id="shareHeading">'+heading+'</h2>'+
      '<button class="shareClose" type="button" aria-label="'+locales[code].ui['关闭']+'">×</button></div>'+
      '<p class="shareSubject"></p>'+
      '<div class="shareCopy"><input readonly aria-label="URL"><button type="button">'+copy+'</button></div>'+
      '<label class="shareOption"><input type="checkbox">'+pin+'</label>'+
      '<div class="shareGrid"></div><div id="shareQR" hidden><img alt="WeChat QR"><p>'+instructions+'</p></div>'+
      (native?'<button class="shareNative" type="button">'+glyph+more+'</button>':'')+
      '<div role="status" aria-live="polite"></div>';
    const find=s=>dialog.querySelector(s);
    find('.shareSubject').textContent=title;
    const qr=find('#shareQR'),field=find('.shareCopy input'),lock=find('.shareOption input'),status=find('[role=status]');
    for(const [name,icon,color] of badges){
      const wechat=name==='WeChat',item=document.createElement(wechat?'button':'a');
      if(wechat){
        item.type='button';item.setAttribute('aria-controls','shareQR');item.setAttribute('aria-expanded','false');
        item.onclick=()=>{
          qr.hidden=!qr.hidden;
          item.setAttribute('aria-expanded',String(!qr.hidden));
          if(!qr.hidden){
            find('img').src=qrImage(field.value);
            qr.scrollIntoView({block:'nearest'})
          }
        }
      }else{
        item.target='_blank';item.rel='noopener noreferrer';item.dataset.network=name
      }
      const label=wechat&&code.startsWith('zh')?'微信':name;
      item.innerHTML='<i aria-hidden="true" style="--badge:'+color+'">'+icon+'</i>'+label;
      find('.shareGrid').append(item)
    }
    function update(){
      if(lock.checked)url.searchParams.set('lang',code);
      else url.searchParams.delete('lang');
      field.value=url.href;field.scrollLeft=0;status.textContent='';
      const routes=links(url.href,title);
      for(const item of dialog.querySelectorAll('[data-network]'))item.href=routes[item.dataset.network];
      if(!qr.hidden)find('img').src=qrImage(url.href)
    }
    lock.onchange=update;
    field.onclick=()=>field.select();
    find('.shareCopy button').onclick=async()=>{
      const value=field.value;
      try{
        await navigator.clipboard.writeText(value);
        if(value===field.value)status.textContent=copied
      }catch{
        field.focus();field.select();field.setSelectionRange(0,field.value.length);
        let ok=false;
        try{ok=document.execCommand('copy')}catch{}
        status.textContent=ok?copied:manual
      }
    };
    if(native)find('.shareNative').onclick=async()=>{
      try{await navigator.share({title,url:field.value})}
      catch(e){if(e.name!=='AbortError'){field.focus();field.select();status.textContent=manual}}
    };
    find('.shareClose').onclick=()=>dialog.close();
    dialog.onkeydown=e=>e.stopPropagation();
    dialog.onclick=e=>{
      if(e.target!==dialog)return;
      const r=dialog.getBoundingClientRect();
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()
    };
    dialog.onclose=()=>dialog.remove();
    update();document.body.append(dialog);dialog.showModal()
  }
  document.addEventListener('click',e=>{
    const button=e.target.closest('button[data-share]');
    if(!button)return;
    const prev=document.getElementById('clubShare');
    if(prev?.open)return;
    // The native close event can arrive after the next opener was clicked.
    prev?.remove();
    show(button.dataset.share)
  });
  return {trigger,autoLabel:code=>words(code)[7]}
})();
