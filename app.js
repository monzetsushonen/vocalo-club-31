const $=s=>document.querySelector(s);
const grid=$('#grid'), cats=$('#cats'), q=$('#q'), panel=$('#panel'), inner=$('#inner'),results=$('#results'), tally=$('#num');
const categories=['全部','入坑方式','音游玩家','单推与声库','音乐与创作','同人与线下','圈内生态','隐藏角色'];
const colors=['green','pink','yellow','violet','blue','orange'];
const data=profiles.map(([id,name,body,quotes,after,keywords,pick=0],n)=>({
  id,name,body,quotes,after,keywords,pick,t:colors[n%colors.length],cat:[6,10,14,19,24,26,31].findIndex(k=>n<k)+1
}));
const byId=Object.fromEntries(data.map(a=>[a.id,a]));
const ic=id=>'<svg class="ic" aria-hidden="true"><use href="#i-'+id+'"/></svg>';
const tint=p=>'--t:var(--'+p.t+')';
const badge=id=>'<b class="mark '+(id.length>1?'long':'')+'" style="'+tint(byId[id])+'">'+id+'</b>';
const norm=s=>s.normalize('NFKC').toLowerCase().replace(/[\s.·*’'“”‐–—-]/g,'');
const key='vclub.ids.v1';
let cat=0,visible=[],mode='',current='',saved=new Set(),persist=true;
try{saved=new Set(JSON.parse(localStorage.getItem(key)||'[]').filter(k=>byId[k]));}catch{persist=false}
const picked=()=>data.filter(p=>saved.has(p.id));
const colorBtn=a=>'<button class="heart" data-do="heart" data-id="'+a.id+'" aria-label="我的成分 '+a.id+' '+a.name+'" aria-pressed="'+saved.has(a.id)+'" title="这不就是我吗">'+ic('heart')+'</button>';
const openChat='<button class="primary" data-do="chat">'+ic('chat')+'围观群聊</button>';
let timer;
function notice(s){
  const el=$('#toast');el.textContent=s;el.classList.add('on');clearTimeout(timer);timer=setTimeout(()=>el.classList.remove('on'),1900);
}
function persistPicks(){
  try{localStorage.setItem(key,JSON.stringify([...saved]));persist=true}catch{persist=false}
  updateCount();
}
function updateCount(){tally.textContent=saved.size;$('.mine').classList.toggle('has',!!saved.size)}
function filterCards(){
  const val=q.value.trim(),term=norm(val)||val, id=val.toUpperCase();
  const exact=Object.hasOwn(byId,id);
  visible=data.filter(p=>(!cat||cat===p.cat)&&(!val||(exact?p.id===id:norm([p.name,p.body,...extra[p.id],...p.quotes,p.after,p.keywords,categories[p.cat]].join(' ')).includes(term))));
  document.querySelector('[data-do="clear"]').hidden=!val;
  for(const b of cats.children)b.setAttribute('aria-pressed',+b.dataset.cat===cat);
  results.hidden=!val;
  if(val){
    results.innerHTML='<span></span><button data-do="reset">查看全部</button>';
    results.firstChild.textContent=(cat?categories[cat]+' · ':'')+'找到 '+visible.length+' 位群友';
  }
  const note='<p class="groupnote"><strong>隐藏角色</strong>26个字母用完了，但是还有几种特殊人物值得单独列出来。</p>';
  grid.innerHTML=visible.map(p=>(p.id==='AA'&&!val?note:'')+
    '<article class="item" id="profile-'+p.id+'" style="'+tint(p)+'"><button class="coverBtn" data-do="read" data-id="'+p.id+'" aria-label="查看 '+p.id+' '+p.name+' 的完整发言"></button>'+
    '<div class="cardHead">'+badge(p.id)+'<h2>'+p.name+'</h2>'+colorBtn(p)+'</div>'+
    '<p class="description">'+p.body+'</p><div class="line"><p class="saying">“'+p.quotes[p.pick]+'”</p><span class="count">读全文</span></div></article>'
  ).join('')||'<div class="empty"><strong>这个群里暂时没找到。</strong><p>'+(cat?'试试在全部群友里找找。':'换个关键词，也可以输入群友的字母。')+'</p><button data-do="'+(cat?'all':'reset')+'" class="secondary">'+(cat?'搜索全部分类':'回到全部群友')+'</button></div>';
  $('#finale').hidden=!visible.length;
}
function chooseCat(i){
  cat=i;
  if($('.tools').getBoundingClientRect().top<=0)$('#catalogue').scrollIntoView({block:'start'});
  filterCards();
  const b=cats.children[cat];cats.scrollLeft=b.offsetLeft-cats.clientWidth/2+b.clientWidth/2;
}
function modal(title,mark,body,foot){panel.dataset.page=mode;
  inner.innerHTML='<div class="dialogTitle"><div class="headLeft">'+mark+'<h2 id="panelTitle">'+title+'</h2></div><button class="dismiss" data-do="close" aria-label="关闭" autofocus>'+ic('close')+'</button></div>'+
    '<div class="dialogBody">'+body+'</div>'+(foot?'<div class="footbar">'+foot+'</div>':'');
  if(!panel.open)panel.showModal();panel.scrollTop=0;$('.dismiss').focus({preventScroll:true});
}
let order=[],origin='';
function detail(id,from='browse',preserve=false){
  if(!preserve){
    origin=from;
    order=(from==='mine'?picked():from==='browse'?visible:data).map(p=>p.id);
    if(!order.includes(id))order=data.map(p=>p.id);
  }
  current=id;mode='detail';
  const a=byId[id],yes=saved.has(id);
  const body='<div style="'+tint(a)+'"><p class="profileintro">'+a.body+'</p><div class="moreText">'+extra[id].map(s=>'<p>'+s+'</p>').join('')+'</div><div class="sayings">'+a.quotes.map(s=>'<p>“'+s+'”</p>').join('')+
    '</div>'+(a.after?'<p class="aside">'+a.after+'</p>':'')+(id==='AE'?'<div style="margin-top:16px">'+openChat+'</div>':'')+'</div>';
  const nav=origin==='result'?'<button class="secondary" data-do="results">回到结果</button>':origin==='room'?'<button class="secondary" data-do="run-room">回到群聊</button>':origin==='dice'?'<button data-do="dice" class="secondary">'+ic('dice')+'再抽一位</button>':
    origin==='mine'?'<button class="secondary" data-do="mine">回到成分</button>':order.length>1?'<button data-do="prev" class="bare">上一位</button><button data-do="next" class="secondary">下一位</button>':'';
  modal(a.name,badge(a.id),body,'<button class="'+(yes?'secondary chosen':'primary')+'" data-do="heart" data-id="'+id+'" aria-pressed="'+yes+'">'+ic('heart')+(yes?'已加入成分':'这不就是我')+'</button><div class="step">'+nav+'</div>');
}
function step(dir){
  if(order.length>1)detail(order[(order.indexOf(current)+order.length+dir)%order.length],origin,true);
}
function toggle(id){
  const yes=!saved.has(id);
  if(yes)saved.add(id);else saved.delete(id);
  persistPicks();
  const btn=$('#profile-'+id+' .heart');
  if(btn)btn.setAttribute('aria-pressed',yes);
  if(panel.open&&mode==='detail'){
    const b=$('.footbar [data-do="heart"]');b.className=yes?'secondary chosen':'primary';b.setAttribute('aria-pressed',yes);b.innerHTML=ic('heart')+(yes?'已加入成分':'这不就是我');
  }else if(panel.open&&mode==='mine'){const top=panel.scrollTop;myList();panel.scrollTop=top}
  else notice(yes?'已加入我的成分 · '+id:'已移除 '+id);
}
function myList(){
  mode='mine';
  if(!saved.size){
    modal('我的成分',ic('heart'),'<div class="empty"><strong>你是哪种V家厨？</strong><p>点一下卡片右上角的爱心。<br>可以多选，成分复杂很正常。</p><button class="primary" data-do="test">先测一测</button></div>','');return;
  }
  const list=picked();
  const rows=list.map(a=>'<div class="row"><button data-person="'+a.id+'">'+badge(a.id)+a.name+'</button><button class="remove" data-do="remove" data-id="'+a.id+'" aria-label="移除'+a.id+'">'+ic('close')+'</button></div>').join('');
  modal('我的成分 · '+list.length,ic('heart'),'<p class="mineText">'+list.map(a=>a.id).join(' + ')+'</p><p class="small">'+(persist?'仅保存在当前浏览器。':'当前浏览器未开启本地保存，刷新后选择将清空。')+'</p><div class="mineList">'+rows+'</div>',
   '<button class="secondary" data-do="my-room">拉个群试试</button><button class="primary" data-do="copy">'+ic('copy')+'复制成分</button>');
}
async function copyList(b){
  const list=picked(),txt='我的V家厨成分：'+list.map(a=>a.id).join(' + ')+'\n'+list.map(a=>a.id+' · '+a.name+'\n“'+a.quotes[a.pick]+'”').join('\n\n');
  try{await navigator.clipboard.writeText(txt);b.innerHTML=ic('tick')+'已复制';setTimeout(()=>b.innerHTML=ic('copy')+'复制成分',1600)}
  catch{let t=$('.manual');if(!t){t=document.createElement('textarea');t.className='manual';t.readOnly=true;t.rows=5;t.setAttribute('aria-label','选中文字手动复制');$('.dialogBody').append(t)}t.value=txt;t.focus();t.select();t.scrollIntoView({block:'center'});b.textContent='请长按复制'}
}
function chat(){
  mode='chat';
  const log=ending.map(([who,msg])=>'<div class="event"><span class="who">'+who.split(' ').map(badge).join('')+'</span><span>'+msg+'</span></div>').join('');
  modal('V家同好群（31）',ic('chat'),'<div class="bubble">'+badge('AE')+'<p>'+data.at(-1).quotes[0]+'</p></div><div class="stamp">三小时后 · 729 条新消息</div><div class="chatLog">'+log+'</div><p class="chatEnd">依然没有人告诉AE这首歌叫什么名字。</p><button class="primary chatBtn" data-do="reveal">'+ic('note')+'最后谁找到了？</button>','');
}
cats.innerHTML=categories.map((c,i)=>'<button data-do="cat" data-cat="'+i+'" aria-pressed="false">'+c+(i?'':'<small>31</small>')+'</button>').join('');
document.addEventListener('click',e=>{
  const b=e.target.closest('button[data-do]');if(!b)return;
  const a=b.dataset.do,id=b.dataset.id;
  switch(a){
    case 'cat':chooseCat(+b.dataset.cat);break;
    case 'clear':q.value='';filterCards();q.focus();break;
    case 'all':chooseCat(0);break;
    case 'reset':q.value='';chooseCat(0);break;
    case 'read':detail(id);break;
    case 'inspect':detail(id,'mine');break;
    case 'dice':{const list=data.filter(p=>p.id!==current);detail(list[Math.floor(Math.random()*list.length)].id,'dice');break}
    case 'mine':myList();break;
    case 'copy':copyList(b);break;
    case 'heart':case 'remove':toggle(id);break;
    case 'close':panel.close();break;
    case 'prev':step(-1);break;
    case 'next':step(1);break;
    case 'chat':chat();break;
    case 'reveal':b.outerHTML='<p class="finish" role="status">最后，F通过听歌识曲找到了答案。</p><button class="secondary chatBtn" data-person="F">F是谁来着？</button>';panel.scrollTop=panel.scrollHeight;break;
    case 'who':detail('F','all');break;
  }
});
panel.addEventListener('click',e=>{if(e.target===panel){const r=panel.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)panel.close()}});
document.addEventListener('keydown',e=>{
 if(panel.open&&mode==='detail'&&!['mine','dice','result','room'].includes(origin)){
   if(e.key==='ArrowRight')step(1);if(e.key==='ArrowLeft')step(-1);
 }
});
q.addEventListener('input',()=>{if($('.tools').getBoundingClientRect().top<=0)$('#catalogue').scrollIntoView();filterCards()});
q.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing&&visible.length===1){q.blur();detail(visible[0].id)}});
updateCount();filterCards();