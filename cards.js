// 1200 × 630 PNGs rendered entirely on this device from the public artwork.
const ClubCards=(()=>{
  const labels={
  "zh-CN": [
    "分享图片",
    "保存图片",
    "复制图片",
    "图片已复制",
    "长按图片也能保存，发帖时可附上原链接。",
    "正在生成图片…",
    "图片生成失败，请重试。",
    "图片已准备好",
    "复制失败，请保存图片后发送。",
    "发送已取消",
    "打开原网页",
    "扫码查看",
    "分享卡片",
    "图片和链接是否一起发送取决于所选应用。",
    "链接分享",
    "重试"
  ],
  "zh-Hant": [
    "分享圖片",
    "儲存圖片",
    "複製圖片",
    "已複製圖片",
    "也可以長按圖片儲存，發文時可附上原始連結。",
    "正在製作圖片…",
    "無法製作圖片，請重試。",
    "圖片已準備好",
    "無法複製，請先儲存圖片再傳送。",
    "已取消傳送",
    "開啟原始網頁",
    "掃描查看",
    "分享卡片",
    "能否同時傳送圖片和連結，取決於所選的應用程式。",
    "分享連結",
    "重試"
  ],
  "en": [
    "Share image",
    "Save image",
    "Copy image",
    "Image copied",
    "You can also press and hold the image to save it. Add the original link when you post.",
    "Creating image…",
    "Couldn’t create the image. Try again.",
    "Image ready",
    "Couldn’t copy the image. Save it first, then send it.",
    "Sharing canceled",
    "Open original page",
    "Scan to view",
    "Share card",
    "Some apps send the image without the link.",
    "Share link",
    "Try again"
  ],
  "ja": [
    "画像を共有",
    "画像を保存",
    "画像をコピー",
    "画像をコピーしました",
    "画像は長押しでも保存できます。投稿時に元のページのリンクも添えられます。",
    "画像を作成中…",
    "画像を作成できませんでした。もう一度お試しください。",
    "画像ができました",
    "コピーできませんでした。画像を保存してから送信してください。",
    "共有をキャンセルしました",
    "元のページを開く",
    "スキャンして見る",
    "シェア用カード",
    "共有先のアプリによっては、画像と一緒にリンクを送れない場合があります。",
    "リンクを共有",
    "再試行"
  ],
  "ko": [
    "이미지 공유",
    "이미지 저장",
    "이미지 복사",
    "이미지를 복사했어요",
    "이미지를 길게 눌러 저장해도 돼요. 글을 올릴 때 원본 링크도 첨부할 수 있어요.",
    "이미지를 만드는 중…",
    "이미지를 만들지 못했어요. 다시 시도해 주세요.",
    "이미지가 준비됐어요",
    "복사하지 못했어요. 이미지를 저장한 다음 보내 주세요.",
    "공유를 취소했어요",
    "원본 페이지 열기",
    "스캔해서 보기",
    "공유용 카드",
    "선택한 앱에 따라 이미지와 링크를 함께 보낼 수 없을 수도 있어요.",
    "링크 공유",
    "다시 시도"
  ],
  "fr": [
    "Partager l’image",
    "Enregistrer l’image",
    "Copier l’image",
    "Image copiée",
    "Vous pouvez aussi appuyer longuement sur l’image pour l’enregistrer et joindre le lien d’origine à votre publication.",
    "Création de l’image…",
    "Impossible de créer l’image. Réessayez.",
    "Image prête",
    "Impossible de copier l’image. Enregistrez-la avant de l’envoyer.",
    "Partage annulé",
    "Ouvrir la page d’origine",
    "Scanner pour voir",
    "Carte à partager",
    "Selon l’application choisie, le lien peut ne pas être envoyé avec l’image.",
    "Partager le lien",
    "Réessayer"
  ],
  "es": [
    "Compartir imagen",
    "Guardar imagen",
    "Copiar imagen",
    "Imagen copiada",
    "También puedes mantener presionada la imagen para guardarla y agregar el enlace original a tu publicación.",
    "Creando imagen…",
    "No se pudo crear la imagen. Inténtalo de nuevo.",
    "Imagen lista",
    "No se pudo copiar la imagen. Guárdala antes de enviarla.",
    "Envío cancelado",
    "Abrir página original",
    "Escanea para ver",
    "Tarjeta para compartir",
    "Algunas apps envían la imagen sin el enlace.",
    "Compartir enlace",
    "Reintentar"
  ],
  "pt": [
    "Compartilhar imagem",
    "Salvar imagem",
    "Copiar imagem",
    "Imagem copiada",
    "Você também pode tocar na imagem e segurar para salvá-la. Se quiser, inclua o link original na publicação.",
    "Criando imagem…",
    "Não foi possível criar a imagem. Tente de novo.",
    "Imagem pronta",
    "Não foi possível copiar a imagem. Salve-a antes de enviar.",
    "Envio cancelado",
    "Abrir página original",
    "Escaneie para ver",
    "Cartão para compartilhar",
    "Alguns aplicativos enviam a imagem sem o link.",
    "Compartilhar link",
    "Tentar de novo"
  ],
  "de": [
    "Bild teilen",
    "Bild speichern",
    "Bild kopieren",
    "Bild kopiert",
    "Zum Speichern kannst du das Bild auch gedrückt halten. Den Originallink kannst du beim Posten hinzufügen.",
    "Bild wird erstellt…",
    "Bild konnte nicht erstellt werden. Bitte versuche es erneut.",
    "Bild ist fertig",
    "Kopieren fehlgeschlagen. Speichere das Bild vor dem Senden.",
    "Teilen abgebrochen",
    "Originalseite öffnen",
    "Zum Ansehen scannen",
    "Karte zum Teilen",
    "Ob der Link mit dem Bild verschickt wird, hängt von der gewählten App ab.",
    "Link teilen",
    "Erneut versuchen"
  ],
  "it": [
    "Condividi immagine",
    "Salva immagine",
    "Copia immagine",
    "Immagine copiata",
    "Puoi anche tenere premuta l’immagine per salvarla e aggiungere il link originale al post.",
    "Creazione dell’immagine…",
    "Impossibile creare l’immagine. Riprova.",
    "Immagine pronta",
    "Impossibile copiare l’immagine. Salvala prima di inviarla.",
    "Invio annullato",
    "Apri pagina originale",
    "Scansiona per vedere",
    "Scheda da condividere",
    "Alcune app inviano l’immagine senza il link.",
    "Condividi link",
    "Riprova"
  ],
  "ru": [
    "Поделиться картинкой",
    "Сохранить картинку",
    "Скопировать картинку",
    "Картинка скопирована",
    "Чтобы сохранить картинку, можно нажать на неё и удерживать. К публикации можно добавить ссылку на исходную страницу.",
    "Создаём картинку…",
    "Не удалось создать картинку. Попробуйте ещё раз.",
    "Картинка готова",
    "Не удалось скопировать картинку. Сохраните её перед отправкой.",
    "Отправка отменена",
    "Открыть исходную страницу",
    "Сканируйте для просмотра",
    "Карточка для публикации",
    "От выбранного приложения зависит, отправится ли ссылка вместе с картинкой.",
    "Поделиться ссылкой",
    "Повторить"
  ],
  "ms": [
    "Kongsi imej",
    "Simpan imej",
    "Salin imej",
    "Imej disalin",
    "Anda juga boleh menekan lama pada imej untuk menyimpannya. Pautan asal boleh disertakan dalam hantaran anda.",
    "Sedang menjana imej…",
    "Imej gagal dijana. Sila cuba lagi.",
    "Imej sudah siap",
    "Imej gagal disalin. Simpan imej dahulu sebelum menghantarnya.",
    "Perkongsian dibatalkan",
    "Buka halaman asal",
    "Imbas untuk lihat",
    "Kad untuk dikongsi",
    "Sesetengah aplikasi menghantar imej tanpa pautan.",
    "Kongsi pautan",
    "Cuba lagi"
  ],
  "id": [
    "Bagikan gambar",
    "Simpan gambar",
    "Salin gambar",
    "Gambar disalin",
    "Kamu juga bisa menekan lama gambar untuk menyimpannya. Tautan asli bisa kamu sertakan di postingan.",
    "Sedang membuat gambar…",
    "Gagal membuat gambar. Coba lagi.",
    "Gambar siap",
    "Gagal menyalin gambar. Simpan dulu gambarnya sebelum dikirim.",
    "Berbagi dibatalkan",
    "Buka halaman asli",
    "Pindai untuk melihat",
    "Kartu untuk dibagikan",
    "Beberapa aplikasi mengirim gambar tanpa tautan.",
    "Bagikan tautan",
    "Coba lagi"
  ],
  "vi": [
    "Chia sẻ ảnh",
    "Lưu ảnh",
    "Sao chép ảnh",
    "Đã sao chép ảnh",
    "Bạn cũng có thể nhấn giữ ảnh để lưu và đính kèm liên kết gốc khi đăng bài.",
    "Đang tạo ảnh…",
    "Không tạo được ảnh. Vui lòng thử lại.",
    "Ảnh đã sẵn sàng",
    "Không sao chép được ảnh. Hãy lưu ảnh trước khi gửi.",
    "Đã hủy chia sẻ",
    "Mở trang gốc",
    "Quét mã để xem",
    "Thẻ chia sẻ",
    "Một số ứng dụng chỉ gửi ảnh mà không kèm liên kết.",
    "Chia sẻ liên kết",
    "Thử lại"
  ],
  "th": [
    "แชร์รูปภาพ",
    "บันทึกรูปภาพ",
    "คัดลอกรูปภาพ",
    "คัดลอกรูปภาพแล้ว",
    "แตะรูปค้างไว้เพื่อบันทึกได้เช่นกัน ตอนโพสต์จะแนบลิงก์ต้นฉบับไปด้วยก็ได้",
    "กำลังสร้างรูปภาพ…",
    "สร้างรูปภาพไม่สำเร็จ โปรดลองอีกครั้ง",
    "รูปภาพพร้อมแล้ว",
    "คัดลอกไม่สำเร็จ โปรดบันทึกรูปภาพก่อนส่ง",
    "ยกเลิกการแชร์แล้ว",
    "เปิดหน้าเว็บต้นฉบับ",
    "สแกนเพื่อดู",
    "การ์ดสำหรับแชร์",
    "บางแอปจะส่งเฉพาะรูปภาพโดยไม่แนบลิงก์ไปด้วย",
    "แชร์ลิงก์",
    "ลองอีกครั้ง"
  ]
};
  const clean=text=>String(text||'').replace(/\[\[|\]\]/g,'').replace(/\s+/g,' ').trim();
  const num=n=>String(n).padStart(2,'0');
  const font='system-ui,"PingFang SC","Microsoft YaHei","Hiragino Sans","Noto Sans CJK SC","Noto Sans Thai",sans-serif';

  // Capture the visible context before asynchronous image decoding or navigation.
  function capture(code,url){
    const loc=locales[code],u=loc.ui,p=url.searchParams,fan=p.get('fan');
    const site=u['我们都是V家厨'];
    const layout={code,site,kind:'home',id:'club',heading:site,tag:u['V家图鉴'],
      teaser:u['然而，这五个人却']+u['无法成为朋友。'],
      bottom:u['V家图鉴    /    12 道题  ·  32 种群友'].split('/').pop().trim().replace('12','12 / 24')};
    if(p.has('stage')){
      const i=Number(p.get('stage'))-1;
      if(Number.isInteger(i)&&skits[i])return {...layout,kind:'stage',id:'stage-'+(i+1),tag:stageWords[0],
        issue:stageWords[actOf(i)]+' · '+num(i+1),heading:skits[i][0],teaser:skits[i][1]}
    }
    if(p.has('radio')){
      const n=Number(p.get('radio')), {original,spots,features,labels,station}=radioAds[code];
      const feature=features[n-spots.length-2];
      const line=feature?.slice(1).find(x=>/^[^~!>]/.test(x));
      const teaser=n===1?original[1]:feature?line||feature[1]:spots[n-2][2];
      return {...layout,kind:'radio',id:'radio-'+num(n),tag:station[0],issue:num(n)+' / '+num(1+spots.length+features.length),
        heading:n===1?site:feature?.[0]||spots[n-2][0],teaser,bottom:n===1?labels[1]:site}
    }
    if(p.has('book')){
      const b=loc.book,ch=p.get('chapter'),k=13+(Number(ch)-1)*4;
      return {...layout,kind:'book',id:'book'+(ch?'-'+ch:''),tag:b[2],issue:!ch?'I':ch==='toc'?b[6]:num(ch)+' / 18',
        heading:ch==='toc'?b[6]:ch?b[k]:b[0],teaser:ch&&ch!=='toc'?b[k+1]:b[3],
        bottom:ch?b[0]:site,book:b[0],byline:b[3]}
    }
    if(fan){
      const story=p.has('story');
      return {...layout,kind:'fan',id:'fan-'+fan+(story?'-story':''),tag:story?u['群聊番外']:u['V家图鉴'],
        issue:fan,heading:byId[fan].name,teaser:story?loc.stories[fan]:quoted(byId[fan].quotes[0]||byId[fan].body)}
    }
    if(p.has('team')){
      const topic=chatTopics[Number(p.get('topic'))];
      return {...layout,kind:'room',id:'chat-'+p.get('topic'),tag:u['群聊现场'],issue:p.get('team').split('.').join(' · '),
        heading:topic.title,teaser:topic.prompt}
    }
    if(p.has('chat'))return {...layout,kind:'chat',id:'chat',heading:u['V家同好群（32）'],
      tag:u['群聊现场'],teaser:u['三个小时后，群里多了729条消息。']+' '+u['所以那首歌到底叫什么？']};
    if(document.querySelector('#panel[open]')&&['report','poster'].includes(mode)){
      // The image shows the results. Neither the link nor the QR contains answers or scores.
      return {...layout,kind:'results',id:'top-'+leaders.length,tag:quizMode(play.ids.length),heading:showTie?tieLabel():quizTop(),
        scores:leaders.map(({id,points})=>[id,byId[id].name,points+' '+u['分']])}
    }
    return layout
  }
  function wrap(ctx,text,width,code){
    const chunks=typeof Intl.Segmenter==='function'
      ?Array.from(new Intl.Segmenter(code,{granularity:'word'}).segment(text),p=>p.segment)
      :text.split(/(\s+|[\u3000-\u9fff])/);
    let line='',lines=[];
    const push=s=>{
      if(!s)return;
      if(line&&ctx.measureText(line+s).width>width&&!/^[，。？！、：；）》」』….,!?]/.test(s)){
        lines.push(line.trimEnd());line=''
      }
      if(!line)s=s.trimStart();
      line+=s
    };
    for(const word of chunks){
      if(ctx.measureText(word).width>width)for(const c of word)push(c);
      else push(word)
    }
    if(line.trim())lines.push(line.trimEnd());
    return lines
  }
  function imageFor(kind){
    if(kind==='book')return Promise.resolve(null);
    const img=new Image();
    img.src=kind==='radio'||kind==='cover'?'./dj.webp':'./friends.png';
    return img.decode?img.decode().then(()=>img):new Promise((resolve,reject)=>{
      img.onload=()=>resolve(img);img.onerror=reject
    })
  }
  function drawQR(c,href,cx,cy){
    const qr=new clubQR(-1,0);qr.addData(href);qr.make();
    const n=qr.getModuleCount(),step=Math.floor(200/(n+8)),size=n*step;
    const x=Math.round(cx-size/2),y=Math.round(cy-size/2);
    c.fillStyle='#fff';c.fillRect(cx-100,cy-100,200,200);
    c.fillStyle='#130f23';
    for(let i=0;i<n;i++)for(let j=0;j<n;j++){
      if(qr.isDark(i,j))c.fillRect(x+j*step,y+i*step,step,step)
    }
  }
  async function paint(data,href){
    const {kind,code}=data,cover=kind==='cover',radio=kind==='radio'||cover,book=kind==='book',split=radio||book;
    const art=await imageFor(kind);
    const canvas=document.createElement('canvas');
    canvas.width=1200;canvas.height=630;canvas.lang=code;
    const c=canvas.getContext('2d',{alpha:false});
    c.imageSmoothingQuality='high';
    const mint=book?'#f4d78c':'#68f4d4', pink=book?'#d2e6be':'#ff83ba', paper='#fff6df';
    const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
    const circle=(x,y,r,color)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()};
    const set=(size,weight=750,family=font)=>{c.font=weight+' '+size+'px '+family};
    const text=(s,x,y,size,width,color=paper,weight=750,family=font)=>{
      set(size,weight,family);c.fillStyle=color;c.fillText(clean(s),x,y,width)
    };
    function lines(s,x,top,w,max,start,min,color,weight,full=false){
      let rows,size=start;
      for(;;size-=2){
        set(size,weight);rows=wrap(c,clean(s),w,code);
        if(rows.length<=max||size<=min)break
      }
      if(rows.length>max){
        if(full)rows=[...rows.slice(0,max-1),rows.slice(max-1).join(' ')];
        else{
          rows=rows.slice(0,max);
          let last=Array.from(rows.at(-1));
          while(c.measureText(last.join('')+'…').width>w&&last.length)last.pop();
          rows[max-1]=last.join('').trimEnd()+'…'
        }
      }
      const gap=Math.round(size*1.23);
      rows.forEach((row,i)=>text(row,x,top+size+i*gap,size,w,color,weight));
      return top+gap*rows.length
    }
    function wave(x,y,w){
      const count=Math.floor(w/9);
      for(let i=0;i<count;i++){
        const h=Math.round(5+Math.abs(31*Math.sin(i*.42)*Math.cos(i*.11)+10*Math.cos(i*.97)));
        rect(x+9*i,Math.round(y-h/2),5,h,i%14<9?mint:pink)
      }
    }
    function station(x,y,size){
      c.save();c.translate(x,y);c.rotate(-.075);
      text('V-RADIO',4,8,size,408,'#1d0b2c','italic 1000','Arial,sans-serif');
      text('V-RADIO',1,4,size,408,'#ff388e','italic 1000','Arial,sans-serif');
      text('V-RADIO',0,0,size,408,paper,'italic 1000','Arial,sans-serif');
      text('39.0 FM',size*2.1,size*.59,size*.52,202,mint,'italic 1000','Arial,sans-serif');
      c.restore()
    }
    const bg=c.createLinearGradient(0,640,1200,-30);
    bg.addColorStop(0,book?'#052d26':radio?'#100d24':'#10192a');
    bg.addColorStop(1,book?'#125844':radio?'#471639':'#3a1d40');
    rect(0,0,1200,630,bg);
    for(let i=0;i<1200;i+=18)for(let j=0;j<630;j+=18)rect(i,j,2,2,'#ffffff0e');
    if(radio){
      const w=526;
      c.drawImage(art,0,0,w,Math.round(w*art.naturalHeight/art.naturalWidth));
      const shade=c.createLinearGradient(0,365,0,630);
      shade.addColorStop(0,'#15082500');shade.addColorStop(1,'#150825e8');
      rect(0,365,w,265,shade);rect(w,0,6,630,'#ff5c9d');rect(w+6,0,3,630,'#ffcf8a');
      station(42,544,96)
    }else if(book){
      rect(0,0,510,630,'#073c30');
      rect(0,0,24,630,'#03291e');rect(30,0,3,630,'#957948');
      for(const inset of [57,64]){
        c.strokeStyle=inset===57?mint:'#bea46b';c.lineWidth=inset===57?3:1;
        c.strokeRect(inset,inset-12,536-2*inset,654-2*inset)
      }
      c.textAlign='center';
      text('★',268,190,91,125,mint);
      lines(data.book,268,232,352,3,58,32,paper,800,true);
      text(data.byline,268,528,24,340,mint,600);
      c.textAlign='left'
    }else{
      const halo=c.createRadialGradient(918,240,8,918,240,357);
      halo.addColorStop(0,'#ac69c055');halo.addColorStop(1,'#fd87bc00');rect(562,0,638,626,halo);
      circle(906,224,170,'#ff92b51b');
      c.drawImage(art,598,36,586,293);
      rect(0,0,1200,7,mint)
    }
    const x=split?574:49,w=split?577:537;
    if(cover){
      circle(x+8,77,8,pink);text('ON AIR',x+29,87,29,155,pink,850);wave(x+177,77,400);
      text('VOCALOID',x,246,108,w,paper,'italic 1000','Arial,sans-serif');
      text('FAN CLUB',x,357,108,w,mint,'italic 1000','Arial,sans-serif');
      rect(x,419,w,2,'#ffffff52');
      text('32 FAN TYPES',x,493,40,w,paper,850);
      text('12 / 24 QUESTIONS   ·   15 LANGUAGES',x,553,28,w,pink,750);
      return canvas
    }
    circle(x+8,63,8,pink);
    text(data.tag,x+29,74,29,w-(data.issue?225:38),pink,800);
    if(data.issue){
      c.textAlign='right';text(data.issue,x+w,74,kind==='fan'?52:28,192,mint,850);c.textAlign='left'
    }
    rect(x,97,w,2,'#ffffff36');
    if(kind==='results'){
      text(data.heading,x,160,43,w,paper,850);
      data.scores.forEach(([id,name,points],i)=>{
        const top=data.scores.length>3?178+i*55:191+i*84,accent=[mint,pink,'#ffdd84','#b5a9ff','#93caff'][i];
        text(id,x,top+40,39,58,accent,900);
        text(name,x+74,top+38,32,380,paper,720);
        text(points,x+477,top+38,25,79,accent,700)
      })
    }else{
      const end=lines(data.heading,x,119,w,2,kind==='home'?72:62,34,paper,850,true);
      const size=Math.max(24,Math.min(33,Math.floor(((split?374:430)-end-18)/3/1.23)));
      lines(data.teaser,x,end+16,w,3,size+4,size,'#eae3ef',530)
    }
    const footX=split?x:49,footW=split?340:845;
    if(split){
      wave(footX,438,footW);
      lines(data.bottom,footX,476,footW,2,30,20,mint,750,true)
    }else{
      rect(footX,465,853,2,'#ffffff3d');
      text(kind==='home'?data.bottom:data.site,footX,531,37,825,mint,800);
      wave(footX,578,495)
    }
    text(labels[code][11]+'  ↗',split?footX:627,589,24,split?330:275,book?paper:pink,680);
    drawQR(c,href,1050,482);
    return canvas
  }
  return {labels,capture,paint}
})();
