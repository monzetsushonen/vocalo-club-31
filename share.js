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
      }else if(mode==='stage'){
        params.set('stage',String(stageIndex+1));
        subtitle=stageWords[0]+' · '+skits[stageIndex][0]
      }else if(mode==='report'||mode==='poster'){
        params.set('quiz',String(play.ids.length));
        subtitle=quizMode(play.ids.length)+' · '+tr('成分测试')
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
// A website cannot preselect a share target on the system sheet. Inside QQ,
  // use its friend picker only when the host actually exposes the bridge.
  const qqPoster='https://monzetsushonen.github.io/vocalo-club-31/v-radio-39-quiz.jpg';
  const qqHints={
    'zh-CN':'在系统分享菜单里选 QQ。没有 QQ？复制链接到聊天窗口，或长按上方图片保存后发送。',
    'zh-Hant':'在系統分享選單中選擇 QQ。找不到 QQ？可複製連結貼到對話中，或長按上方圖片儲存後傳送。',
    en:'Choose QQ in the share sheet. If it’s missing, paste the link into a QQ chat or press and hold the image above to save and send it.',
    ja:'共有先で QQ を選んでください。見つからない場合は、リンクをコピーしてトークに貼り付けるか、上の画像を長押しして保存し、送信してください。',
    ko:'공유 메뉴에서 QQ를 선택하세요. 보이지 않으면 링크를 복사해 채팅에 붙여넣거나 위 이미지를 길게 눌러 저장한 뒤 보내세요.',
    fr:'Choisissez QQ dans le menu de partage. Si QQ n’apparaît pas, collez le lien dans la discussion ou appuyez longuement sur l’image pour l’enregistrer et l’envoyer.',
    es:'Elige QQ en el menú para compartir. Si no aparece, pega el enlace en el chat o mantén pulsada la imagen de arriba para guardarla y enviarla.',
    vi:'Chọn QQ trong menu chia sẻ. Nếu không thấy QQ, hãy dán liên kết vào cuộc trò chuyện hoặc nhấn giữ ảnh phía trên để lưu rồi gửi.',
    th:'เลือก QQ ในเมนูแชร์ หากไม่พบ ให้วางลิงก์ในแชต QQ หรือแตะรูปด้านบนค้างไว้เพื่อบันทึกแล้วส่ง',
    ms:'Pilih QQ dalam menu perkongsian. Jika tiada, tampal pautan dalam sembang QQ atau tekan lama imej di atas untuk menyimpan dan menghantarnya.',
    id:'Pilih QQ di menu berbagi. Jika tidak ada, tempel tautan di obrolan QQ atau tekan lama gambar di atas untuk menyimpan lalu mengirimnya.',
    pt:'Escolha QQ no menu de compartilhamento. Se não aparecer, cole o link na conversa ou toque e segure a imagem acima para salvar e enviar.',
    ru:'Выберите QQ в меню «Поделиться». Если QQ нет в списке, вставьте ссылку в чат или нажмите и удерживайте картинку выше, чтобы сохранить и отправить её.',
    de:'Wähle QQ im Teilen-Menü. Fehlt QQ, füge den Link in den Chat ein oder halte das Bild oben gedrückt, um es zu speichern und zu verschicken.',
    it:'Scegli QQ nel menu di condivisione. Se non compare, incolla il link nella chat o tieni premuta l’immagine qui sopra per salvarla e inviarla.'
  };
  function phoneQQ(){
    const ua=navigator.userAgent;
    const inApp=/\bQQ\/\d/i.test(ua);
    return {inApp,mobile:inApp||navigator.userAgentData?.mobile===true||
      /Android|iPhone|iPad|iPod|Mobile|HarmonyOS|OpenHarmony|MQQBrowser/i.test(ua)||
      (navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)}
  }
  function bindQQ(dialog,button,inApp,field,title,code,copyLink){
    const help=dialog.querySelector('#qqHelp');
    const copy=help.querySelector('#qqCopy');
    help.querySelector('p').textContent=qqHints[code];
    copy.onclick=copyLink;
    const preview=help.querySelector('#qqPreview');
    preview.onclick=()=>{
      const frame=dialog.querySelector('.cardFrame');
      frame.scrollIntoView({block:'center'});
      const control=dialog.querySelector('#saveCard:not([hidden]),#retryCard:not([hidden])');
      control?.focus({preventScroll:true})
    };
    let timer,request=0;
    function reset(){
      request++;clearTimeout(timer);help.hidden=true;
      button.setAttribute('aria-expanded','false')
    }
    button.setAttribute('aria-controls','qqHelp');
    button.setAttribute('aria-expanded','false');
    dialog.addEventListener('close',reset);
    button.onclick=async()=>{
      reset();
      const id=request,url=field.value;
      const fallback=()=>{
        if(id!==request||!dialog.open)return;
        help.hidden=false;button.setAttribute('aria-expanded','true');
        help.scrollIntoView({block:'nearest'})
      };
      try{
        if(inApp&&typeof window.mqq?.ui?.shareMessage==='function'){
          // Missing callbacks are possible in restricted webviews. Offer a manual
          // alternative, never start a second send or write to the clipboard.
          timer=setTimeout(fallback,1800);
          window.mqq.ui.shareMessage({
            title,desc:locales[code].ui['我们都是V家厨'],share_url:url,image_url:qqPoster,
            share_type:0,shareElement:'news',back:true
          },result=>{
            if(id!==request)return;
            const ret=Number(result?.ret??result?.retCode);
            if(ret===0||ret===1)reset();
            else{clearTimeout(timer);fallback()}
          });
          return
        }
        // Keep the user gesture. A mixed PNG + URL can hide some share targets.
        const data={title,url};
        if(typeof navigator.share==='function'&&(!navigator.canShare||navigator.canShare(data))){
          await navigator.share(data);
          return
        }
      }catch{
        // Aborting may also mean there are no installed share targets.
        clearTimeout(timer)
      }
      fallback()
    };
    return reset
  }
  function links(url,title){
    const href=encodeURIComponent(url),caption=encodeURIComponent(title),post=caption+'%0A'+href;
    const image=encodeURIComponent(qqPoster);
    return {
      QQ:'https://connect.qq.com/widget/shareqq/index.html?url='+href+'&title='+caption+'&pics='+image,
      LINE:'https://social-plugins.line.me/lineit/share?url='+href+'&text='+caption,
      Facebook:'https://www.facebook.com/sharer/sharer.php?u='+href,
      X:'https://twitter.com/intent/tweet?url='+href+'&text='+caption,
      Threads:'https://www.threads.com/intent/post?text='+post,
      Reddit:'https://www.reddit.com/submit?url='+href+'&title='+caption,
      WhatsApp:'https://wa.me/?text='+post,
      Telegram:'https://t.me/share/url?url='+href+'&text='+caption,
      VK:'https://vk.com/share.php?url='+href+'&title='+caption+'&image='+image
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
  // Sharing APIs need a user gesture. Prepare the PNG before enabling any button.
  function prepareCard(dialog,code,url,title){
    const t=ClubCards.labels[code],find=s=>dialog.querySelector(s);
    const image=find('#shareCard'),save=find('#saveCard'),send=find('#sendCard'),copy=find('#copyCard');
    const frame=find('.cardFrame'),retry=find('#retryCard'),state=find('#cardState'),hint=find('.cardHint');
    let current=null,version=0;
    const card=ClubCards.capture(code,url);
    const canCopy=!!(navigator.clipboard?.write&&window.ClipboardItem&&
      (!ClipboardItem.supports||ClipboardItem.supports('image/png')));
    const message=s=>{state.textContent=s};
    const release=()=>{
      if(current)URL.revokeObjectURL(current.src);
      current=null
    };
    dialog.addEventListener('close',()=>{version++;release()});
    copy.onclick=async()=>{
      const item=current;
      if(!item)return;
      try{
        await navigator.clipboard.write([new ClipboardItem({'image/png':item.blob})]);
        if(current===item)message(t[3])
      }catch{if(current===item)message(t[8])}
    };
    send.onclick=async()=>{
      const item=current;
      if(!item?.payload)return;
      try{
        await navigator.share(item.payload)
      }catch(e){
        if(current!==item)return;
        if(e.name==='AbortError'){message(t[9]);return}
        // Some mobile targets accept an image alone but reject a URL alongside it.
        if(item.payload.url){
          item.payload={files:item.payload.files};
          try{await navigator.share(item.payload);return}
          catch(err){if(err.name==='AbortError')return}
        }
        send.hidden=true;hint.textContent=t[4];
        save.focus()
      }
    };
    async function render(){
      const id=++version,href=url.href;
      release();frame.setAttribute('aria-busy','true');
      image.hidden=true;save.hidden=copy.hidden=send.hidden=retry.hidden=true;
      save.removeAttribute('href');image.removeAttribute('src');hint.textContent='';
      message(t[5]);
      try{
        const canvas=await ClubCards.paint(card,href);
        if(id!==version||!dialog.open)return;
        const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
        if(id!==version||!dialog.open)return;
        if(!blob)throw Error('PNG export failed');
        const name='vocalo-'+card.id+'-'+code+'.png';
        const src=URL.createObjectURL(blob);
        current={blob,src};
        image.alt=t[12]+' · '+(card.scores?card.scores.map(row=>row.join(' ')).join(', '):title);
        image.src=src;
        save.download=name;save.href=src;
        image.hidden=save.hidden=false;
        copy.hidden=!canCopy;
        try{
          if(navigator.share&&navigator.canShare&&typeof File==='function'){
            const files=[new File([blob],name,{type:'image/png'})];
            if(navigator.canShare({files})){
              const mix={files,url:href,title};
              current.payload=navigator.canShare(mix)?mix:{files};
              send.hidden=false
            }
          }
        }catch{/* Download and clipboard do not require a system share sheet. */}
        hint.textContent=send.hidden?t[4]:t[13];
        message('')
      }catch{
        if(id!==version)return;
        retry.hidden=false;message(t[6])
      }finally{
        if(id===version)frame.setAttribute('aria-busy','false')
      }
    }
    retry.onclick=render;
    return render
  }

  const icon=path=>'<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.9"><path d="'+path+'"/></svg>';
  function show(code){
    const [heading,copy,copied,more,instructions,pin,manual]=words(code);
    const {url,title}=destination(code);
    const t=ClubCards.labels[code];
    const dialog=document.createElement('dialog');
    dialog.id='clubShare';dialog.lang=code;dialog.setAttribute('aria-labelledby','shareHeading');
    const native=typeof navigator.share==='function';
    const qq=phoneQQ();
    let resetQQ;
    dialog.innerHTML='<div class="shareHead">'+glyph+'<h2 id="shareHeading">'+heading+'</h2>'+
      '<button class="shareClose" type="button" aria-label="'+locales[code].ui['关闭']+'">×</button></div>'+
      '<p class="shareSubject"></p>'+
      '<figure class="cardFrame"><img hidden id="shareCard" alt=""></figure>'+
      '<div class="cardActions">'+
        '<button type="button" hidden id="sendCard">'+glyph+t[0]+'</button>'+
        '<a hidden id="saveCard">'+icon('M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5')+t[1]+'</a>'+
        '<button type="button" hidden id="copyCard">'+icon('M9 9h12v12H9zM5 15H3V3h12v2')+t[2]+'</button>'+
      '</div><p class="cardHint"></p>'+
      '<div role="status" aria-live="polite" id="cardState"></div><button hidden type="button" id="retryCard">'+t[15]+'</button>'+
      '<div class="shareRule">'+t[14]+'</div>'+
      '<div class="shareCopy"><input readonly aria-label="URL"><button type="button">'+copy+'</button></div>'+
      '<label class="shareOption"><input type="checkbox">'+pin+'</label>'+
      '<div class="shareGrid"></div><div id="shareQR" hidden><img alt="WeChat QR"><p>'+instructions+'</p></div>'+
      (qq.mobile?'<div id="qqHelp" hidden><p></p><div><button type="button" id="qqCopy">'+copy+
        '</button><button type="button" id="qqPreview">'+t[12]+'</button></div></div>':'')+
      (native?'<button class="shareNative" type="button">'+glyph+more+'</button>':'')+
      '<div role="status" aria-live="polite"></div>';
    const find=s=>dialog.querySelector(s);
    find('.shareSubject').textContent=title;
    const qr=find('#shareQR'),field=find('.shareCopy input'),lock=find('.shareOption input'),status=find('[role=status]:last-child');
    const renderCard=prepareCard(dialog,code,url,title);
    for(const [name,icon,color] of badges){
      const wechat=name==='WeChat',mobileQQ=name==='QQ'&&qq.mobile;
      const item=document.createElement(wechat||mobileQQ?'button':'a');
      if(wechat){
        item.type='button';item.setAttribute('aria-controls','shareQR');item.setAttribute('aria-expanded','false');
        item.onclick=()=>{
          qr.hidden=!qr.hidden;
          item.setAttribute('aria-expanded',String(!qr.hidden));
          if(!qr.hidden){
            find('#shareQR img').src=qrImage(field.value);
            qr.scrollIntoView({block:'nearest'})
          }
        }
      }else{
        item.dataset.network=name;
        if(mobileQQ){
          item.type='button';
          resetQQ=bindQQ(dialog,item,qq.inApp,field,title,code,copyLink)
        }else{
          item.target='_blank';item.rel='noopener noreferrer'
        }
      }
      const label=wechat&&code.startsWith('zh')?'微信':name;
      item.innerHTML='<i aria-hidden="true" style="--badge:'+color+'">'+icon+'</i>'+label;
      find('.shareGrid').append(item)
    }
    function update(){
      if(lock.checked)url.searchParams.set('lang',code);
      else url.searchParams.delete('lang');
      resetQQ?.();
      field.value=url.href;field.scrollLeft=0;status.textContent='';
      const routes=links(url.href,title);
      for(const item of dialog.querySelectorAll('a[data-network]'))item.href=routes[item.dataset.network];
      if(!qr.hidden)find('#shareQR img').src=qrImage(url.href);
      renderCard()
    }
    lock.onchange=update;
    field.onclick=()=>field.select();
    find('.shareCopy button').onclick=copyLink;
    async function copyLink(){
      const value=field.value;
      try{
        await navigator.clipboard.writeText(value);
        if(value===field.value)status.textContent=copied
      }catch{
        if(!dialog.open||field.value!==value)return;
        field.focus();field.select();field.setSelectionRange(0,field.value.length);
        let ok=false;
        try{ok=document.execCommand('copy')}catch{}
        status.textContent=ok?copied:manual
      }
      if(dialog.open&&value===field.value&&status.textContent===copied)status.scrollIntoView({block:'nearest'})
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
    document.body.append(dialog);dialog.showModal();update()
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
