const volume=document.getElementById('volume');
const interview=['ICC Sapporo','https://www.icc-jp.com/archive/feature/special/001726.html'];
const sources=[
  [interview],[interview],
  [['INTERNET Watch · 2008','https://internet.watch.impress.co.jp/cda/president/2008/05/13/19478.html']],
  [['piapro · 10th','https://piapro.jp/piapro10th/interview_staff'],['KCG · 2024','https://www.kcg.ac.jp/news/2024/12/49249/']]
];
let page=0;
function bonusPanel(id){
  if(id==='Y')return '<button type="button" class="bookPromo" data-book="open"><span class="miniVolume" aria-hidden="true">★</span><span><small>'+B[1]+' · '+B[2]+'</small><strong>'+B[0]+'</strong><span>'+B[4]+' ↗</span></span></button>';
  if(id==='E')return '<details class="episode"><summary>'+tr('空耳揭晓')+'</summary><p>'+misheard+' → <span lang="ja">知らない</span><br>kemu · '+tr('《六兆年与一夜物语》')+'</p></details>';
  if(stories[id])return '<details class="episode"><summary>'+tr('群聊番外')+'</summary><p>'+stories[id]+'</p></details>';
  return ''
}
function openBook(target=0){
  changePage(target);
  if(!volume.open)volume.showModal();
  volume.querySelector('#bookTitle').focus({preventScroll:true})
}
function changePage(number){
  page=Math.min(5,Math.max(0,number));
  const jump=(n,label,cl='')=>'<button data-book="'+n+'" class="'+cl+'">'+label+'</button>';
  const heading=s=>'<h2 id="bookTitle" tabindex="-1">'+s+'</h2>';
  const top='<div class="bookTools">'+jump('close','‹ '+B[7])+'<span aria-hidden="true">✦</span>'+jump(page===1?0:1,page===1?B[5]:B[6])+'</div>';
  let content;
  if(!page){
    content='<div class="cloth"><div class="gilt"><span class="star" aria-hidden="true">★</span>'+heading(B[0])+'<p>'+B[2]+'</p>'+jump(1,B[4]+' →','turn')+'<small>'+B[3]+'</small></div></div>'
  }else if(page===1){
    content='<div class="leaf"><div class="runningTitle">'+B[0]+'</div>'+heading(B[6])+'<div class="contents">'+sources.map((_,i)=>jump(i+2,'<em>0'+(i+1)+'</em><span>'+B[13+4*i]+'</span> ›')).join('')+'</div><p class="publication">'+B[12]+'</p></div>'
  }else{
    const i=page-2,k=13+i*4;
    const note=B[k+3].replace(/AB|Z/,id=>'<button class="editorLink" data-book-person="'+id+'" title="'+byId[id].name+'">'+id+'</button>');
    const links=sources[i].map(([title,href])=>'<a href="'+href+'" target="_blank" rel="noopener noreferrer">'+title+' ↗</a>').join('　');
    content='<article class="leaf"><div class="runningTitle">'+B[0]+'　/　0'+(i+1)+'</div>'+heading(B[k])+
      '<p>'+B[k+1]+'</p><blockquote><p lang="ja">'+locales.ja.book[k+2]+'</p>'+(lang==='ja'?'':'<p>'+B[k+2]+'</p>')+'</blockquote>'+
      '<div class="source"><b>'+B[10]+'</b> '+links+'</div><div class="marginal"><b>'+B[11]+'</b><p>'+note+'</p></div></article>'
  }
  volume.dataset.cover=page===0?'yes':'no';
  const foot=page?'<div class="bookTools bottom">'+jump(page-1,'‹ '+B[8])+'<span>'+(page===1?'◆':(page-1)+' / 4')+'</span>'+jump(page===5?1:page+1,(page===5?B[6]:B[9])+' ›')+'</div>':'';
  volume.innerHTML=top+content+foot;volume.scrollTop=0;
  if(volume.open)volume.querySelector('#bookTitle').focus({preventScroll:true})
}
document.addEventListener('click',e=>{
  const ref=e.target.closest('[data-book-person]');
  if(ref){
    const restore=page;
    volume.close();
    reference(ref.dataset.bookPerson,document.querySelector('.bookPromo'));
    historyStack.at(-1).volumePage=restore;return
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
  else changePage(Number(to))
});
volume.addEventListener('keydown',e=>{
  if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
  e.preventDefault();e.stopPropagation();
  changePage(page+(e.key==='ArrowLeft'?-1:1))
});

function showEpisode(){
  const episode=inner.querySelector('.episode');
  if(!episode)return;
  episode.open=true;
  episode.querySelector('summary').focus({preventScroll:true});
  panel.scrollTop=panel.scrollHeight;
}
