const sources = [
 [
  [
   "RADIO MIKU EX · 2022",
   "https://radichubu.jp/radio_miku/contents/id=41625"
  ],
  [
   "北大「総長が訊く」· 2025",
   "https://www.hokudai.ac.jp/bureau/populi/edition75/taidan.html"
  ]
 ],
 [
  [
   "北大「総長が訊く」· 2025",
   "https://www.hokudai.ac.jp/bureau/populi/edition75/taidan.html"
  ],
  [
   "INTERNET Watch · 2008",
   "https://internet.watch.impress.co.jp/cda/president/2008/05/12/19477.html"
  ]
 ],
 [
  [
   "ICC Sapporo",
   "https://www.icc-jp.com/archive/feature/special/001726.html"
  ]
 ],
 [
  [
   "INTERNET Watch · 2008",
   "https://internet.watch.impress.co.jp/cda/president/2008/05/12/19477.html"
  ]
 ],
 [
  [
   "ASCII.jp · 1999",
   "https://ascii.jp/elem/000/000/304/304135/"
  ]
 ],
 [
  [
   "ICC Sapporo",
   "https://www.icc-jp.com/archive/feature/special/001726.html"
  ]
 ],
 [
  [
   "INTERNET Watch · 2008",
   "https://internet.watch.impress.co.jp/cda/president/2008/05/12/19477.html"
  ],
  [
   "RADIO MIKU · 2022",
   "https://radichubu.jp/radio_miku/contents/id=41625"
  ]
 ],
 [
  [
   "文春オンライン · 2017",
   "https://bunshun.jp/articles/-/5254?page=2"
  ],
  [
   "Crypton · 2024",
   "https://www.wantedly.com/companies/crypton/post_articles/929518"
  ]
 ],
 [
  [
   "INTERNET Watch · 2008",
   "https://internet.watch.impress.co.jp/cda/president/2008/05/12/19477.html"
  ],
  [
   "BCN＋R · 2009",
   "https://www.bcnretail.com/market/detail/090701_14505p1.html"
  ]
 ],
 [
  [
   "INTERNET Watch · 2008",
   "https://internet.watch.impress.co.jp/cda/president/2008/05/13/19478.html"
  ]
 ],
 [
  [
   "gamebiz · 2022",
   "https://gamebiz.jp/news/358696"
  ],
  [
   "RADIO MIKU · 2022",
   "https://radichubu.jp/radio_miku/contents/id=41745"
  ]
 ],
 [
  [
   "piapro · 10th",
   "https://piapro.jp/piapro10th/interview_staff"
  ],
  [
   "KCG · 2024",
   "https://www.kcg.ac.jp/news/2024/12/49249/"
  ]
 ],
 [
  [
   "4Gamer · 2012",
   "https://m2.4gamer.net/games/140/G014039/20120310001/"
  ]
 ],
 [
  [
   "ITmedia NEWS · 2012",
   "https://www.itmedia.co.jp/news/article/1208/31/1120831066/"
  ]
 ],
 [
  [
   "MIKU EXPO 10th · 2024",
   "https://en-jp.wantedly.com/companies/crypton/post_articles/906084"
  ]
 ],
 [
  [
   "北海道大学 · #75",
   "https://www.hokudai.ac.jp/bureau/populi/edition75/taidan.html"
  ]
 ],
 [
  [
   "CINRA · 2016",
   "https://www.cinra.net/article/interview-201609-nomaps?page=2"
  ]
 ],
 [
  [
   "i4U · 2025",
   "https://i4u.gmo/CgEXy"
  ]
 ]
];
const volume=document.getElementById('volume');
const shelf=locales[lang].shelf;
const bookmarkKey='vclub.ito.vol1';
const folio=n=>String(n).padStart(2,'0');
let page=0,bookmark=0;
try{
  const n=Number(localStorage.getItem(bookmarkKey));
  if(Number.isInteger(n)&&n>0&&n<=sources.length)bookmark=n;
}catch{}
function bonusPanel(id){
  const extra=stories[id]?'<details class="episode fanStory"><summary>'+tr('群聊番外')+'</summary><p>'+stories[id]+'</p></details>':'';
  if(id==='Y')return '<button type="button" class="bookPromo" data-book="open"><span class="miniVolume" aria-hidden="true">★</span><span><small>'+B[1]+' · '+B[2]+' · '+shelf[3]+'</small><strong>'+B[0]+'</strong><span>'+B[4]+' ↗</span></span></button>'+extra;
  if(id==='E')return extra+'<details class="episode"><summary>'+tr('空耳揭晓')+'</summary><p>'+misheard+' → <span lang="ja">知らない</span><br>kemu · '+tr('《六兆年与一夜物语》')+'</p></details>';
  return extra
}
function openBook(target=0){
  changePage(target);
  if(!volume.open)volume.showModal();
  volume.querySelector('#bookTitle').focus({preventScroll:true})
}
const jump=(n,label,cl='')=>'<button type="button" data-book="'+n+'" class="'+cl+'">'+label+'</button>';
const heading=s=>'<h2 id="bookTitle" tabindex="-1">'+s+'</h2>';
const lastPage=sources.length+1;
function changePage(number){
  const from=page;
  page=Math.min(lastPage,Math.max(0,number));
  const top='<div class="bookTools">'+jump('close','‹ '+B[7])+(typeof ClubShare==='object'?ClubShare.trigger(lang):'<span aria-hidden="true">✦</span>')+jump(page===1?0:1,page===1?B[5]:B[6])+'</div>';
  let content;
  if(!page){
    const resume=bookmark?jump(bookmark+1,shelf[4]+' · '+folio(bookmark)+'　'+B[13+(bookmark-1)*4],'resume'):'';
    content='<div class="cloth"><div class="gilt"><span class="star" aria-hidden="true">★</span>'+heading(B[0])+'<p>'+B[2]+' · '+shelf[3]+'</p>'+jump(1,B[4]+' →','turn')+resume+'<small>'+B[3]+'</small></div></div>'
  }else if(page===1){
    const list=sources.map((_,i)=>{
      const group=i%6?'':'<h3><i>'+['I','II','III'][i/6]+'</i> '+shelf[i/6]+'</h3>';
      return group+jump(i+2,'<em>'+folio(i+1)+'</em><span>'+B[13+4*i]+'</span>'+(bookmark===i+1?'<b title="'+shelf[4]+'">◆</b>':'›'),bookmark===i+1?'marked':'')
    }).join('');
    content='<div class="leaf"><div class="runningTitle">'+B[0]+' · '+shelf[3]+'</div>'+heading(B[6])+'<div class="contents">'+list+'</div><p class="publication">'+B[12]+'</p></div>'
  }else{
    bookmark=page-1;
    try{localStorage.setItem(bookmarkKey,String(bookmark))}catch{}
    const i=page-2,k=13+i*4;
    const note=B[k+3].replace(/\[\[(A[A-F]|[A-Z])\]\]/g,(_,id)=>'<button class="editorLink" data-book-person="'+id+'" title="'+byId[id].name+'" aria-label="'+id+' · '+byId[id].name+'">'+id+'</button>');
    const links=sources[i].map(([title,href])=>'<a href="'+href+'" target="_blank" rel="noopener noreferrer">'+title+' ↗</a>').join('　');
    content='<article class="leaf"><div class="runningTitle">'+B[0]+' · '+B[2]+'</div><div class="rubric">'+shelf[Math.floor(i/6)]+'　/　'+folio(i+1)+'</div>'+heading(B[k])+
      '<p>'+B[k+1]+'</p><blockquote><p lang="ja">'+locales.ja.book[k+2]+'</p>'+(lang==='ja'?'':'<p>'+B[k+2]+'</p>')+'</blockquote>'+
      '<div class="source"><b>'+B[10]+'</b> '+links+'</div><div class="marginal"><b>'+B[11]+'</b><p>'+note+'</p></div>'+
      '<div class="chapterShare">'+jump('share',shelf[5])+'</div></article>'
  }
  volume.dataset.cover=page===0?'yes':'no';
  const foot=page?'<div class="bookTools bottom">'+jump(page-1,'‹ '+(page===1?B[5]:page===2?B[6]:B[8]))+'<span>'+(page===1?'◆':folio(page-1)+' / '+sources.length)+'</span>'+jump(page===lastPage?1:page+1,(page===lastPage?B[6]:B[9])+' ›')+'</div>':'';
  volume.innerHTML=top+content+foot;
  volume.scrollTop=0;
  if(volume.open)volume.querySelector('#bookTitle').focus({preventScroll:true});
  if(page===1&&from>2){
    const marked=volume.querySelector('.marked');
    if(marked)volume.scrollTop=marked.offsetTop-volume.clientHeight/2
  }
}
async function shareChapter(btn){
  const href='https://monzetsushonen.github.io/vocalo-club-31/?fan=Y&book=1&chapter='+(page-1)+'&lang='+encodeURIComponent(lang);
  try{
    await navigator.clipboard.writeText(href);
    btn.textContent=shelf[6];
    setTimeout(()=>btn.textContent=shelf[5],1800)
  }catch{
    if(!btn.isConnected)return;
    const field=document.createElement('input');
    field.readOnly=true;field.value=href;field.setAttribute('aria-label',shelf[5]);
    btn.replaceWith(field);field.focus();field.select()
  }
}
document.addEventListener('click',e=>{
  const ref=e.target.closest('[data-book-person]');
  if(ref){
    const restore=page,depth=historyStack.length;
    volume.close();
    reference(ref.dataset.bookPerson,document.querySelector('.bookPromo'));
    if(historyStack.length>depth)historyStack.at(-1).volumePage=restore;
    return
  }
  const btn=e.target.closest('[data-book]');
  if(!btn){
    if(e.target===volume){
      const r=volume.getBoundingClientRect();
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)volume.close()
    }
    return
  }
  const to=btn.dataset.book;
  if(to==='open')openBook();
  else if(to==='close')volume.close();
  else if(to==='share')shareChapter(btn);
  else changePage(Number(to))
});
volume.addEventListener('keydown',e=>{
  if(e.target.tagName==='INPUT'||!['ArrowLeft','ArrowRight'].includes(e.key))return;
  e.preventDefault();e.stopPropagation();
  changePage(page+(e.key==='ArrowLeft'?-1:1))
});
function showEpisode(){
  const episode=inner.querySelector('.fanStory');
  if(!episode)return;
  episode.open=true;
  episode.querySelector('summary').focus({preventScroll:true});
  episode.scrollIntoView({block:'center',behavior:'instant'})
}
