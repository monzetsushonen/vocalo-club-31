// A letter is a shortcut to a profile wherever it refers to a person.
const person=(id,kind='chip')=>'<button type="button" class="person '+kind+'" data-person="'+id+'" title="'+id+' · '+byId[id].name+'" aria-label="'+tr("查看")+' '+id+' '+byId[id].name+'" style="'+tint(byId[id])+'">'+(kind==='inlineID'?id:badge(id))+'</button>';
const historyStack=[];
let posterURL;
function releasePoster(){
  if(posterURL){URL.revokeObjectURL(posterURL);posterURL=null}
}
function wireNames(root) {
  root.querySelectorAll('.prologue b,.who .mark,.bubble>.mark,.cardHead>.mark,.headLeft>.mark').forEach(el=>{
    if(!el.closest('button')&&byId[el.textContent])el.outerHTML=person(el.textContent);
  });
  const matcher=/\[\[(A[A-F]|[A-Z])\]\]/g;
  root.querySelectorAll('.description,.aside,.moreText p,.sayings p,.profileintro,.saying,.lineText,.chatEnd,.groupnote,.finish,.chit p,.mineText,.episode p,.resultLine span,.quip,.event>span:not(.who),.closing').forEach(el=>{
    if(el.dataset.linked)return;
    el.dataset.linked='1';
    for(const node of [...el.childNodes]){
      if(node.nodeType!==3)continue;
      const s=node.textContent, parts=document.createDocumentFragment();let start=0;
      for(const m of s.matchAll(el.matches(".mineText")?/(A[A-F]|[A-Z])/g:matcher)){
        const id=m[1],i=m.index;
        const wrap=document.createElement('span');wrap.innerHTML=person(id,'inlineID');
        parts.append(s.slice(start,i),wrap.firstElementChild);start=i+m[0].length;
      }
      if(start){parts.append(s.slice(start));node.replaceWith(parts)}
    }
  });
}
function reference(id,trigger){
  if(!panel.open){
    historyStack.length=0;detail(id,visible.some(p=>p.id===id)?'browse':'all');return;
  }
  if(mode==='detail'&&id===current){panel.scrollTop=0;return}
  historyStack.push({html:inner.innerHTML,position:panel.scrollTop,mode,current,order,origin,active: [...inner.querySelectorAll('[data-person]')].indexOf(trigger)});
  detail(id,'all');
  const stepper=inner.querySelector('.step');
  if(stepper)stepper.innerHTML='<button class="secondary" data-do="backtrack">'+tr("返回上文")+'</button>';
}
function goBack(){
  const h=historyStack.pop(); if(!h)return;
  mode=h.mode;current=h.current;order=h.order;origin=h.origin;
  panel.dataset.page=mode;inner.innerHTML=h.html;
  if(mode==='detail'){
    const b=inner.querySelector('[data-do="heart"]');
    if(b){const yes=saved.has(current);b.className=yes?'secondary chosen':'primary';b.setAttribute('aria-pressed',yes);b.innerHTML=ic('heart')+(yes?tr("已加入成分"):tr("这不就是我"))}
  }
  if(mode==='mine'){myList();wireNames(inner)}
  const before=inner.querySelectorAll('[data-person]')[h.active];
  (before||inner.querySelector('.dismiss')).focus({preventScroll:true});panel.scrollTop=h.position;if(h.volumePage)openBook(h.volumePage);
}
function linkAll(){
  wireNames(document);const active=inner.querySelector('.headLeft .person');if(mode==='detail'&&active)active.title=tr("查看")+' '+current+' · '+byId[current].name;
}
panel.addEventListener('close',()=>{historyStack.length=0;releasePoster()});
panel.addEventListener('cancel',e=>{if(historyStack.length){e.preventDefault();goBack()}});
document.addEventListener('keydown',e=>{if(!volume.open&&historyStack.length&&['ArrowLeft','ArrowRight'].includes(e.key))e.stopImmediatePropagation()},true);
document.addEventListener('click',e=>{
 const ref=e.target.closest('button[data-person]');if(ref){e.stopImmediatePropagation();reference(ref.dataset.person,ref);return}
 const a=e.target.closest('button[data-do]')?.dataset.do;
 if(a==='backtrack'){e.stopImmediatePropagation();goBack()}
 else if(a&&!['heart','copy','reveal','remove','save-poster','select-quiz','save-mix'].includes(a))historyStack.length=0;
},true);
const attach=new MutationObserver(()=>{wireNames(grid);wireNames(inner)});
attach.observe(grid,{childList:true});
attach.observe(inner,{childList:true,subtree:true});
linkAll();

// Independent saves let visitors try both modes without losing a result.
const quizStorage='vclub.play.v2.';
const quizText=quizCopy[lang], qt=i=>quizText[i-1];
const quizMode=n=>qt(n===12?1:2), padQuiz=n=>String(n).padStart(2,'0');
const plays={};
let play=null,leaders=[],editingAnswer=false,showTie=false;
for(const n of [12,24]){
  try{
    const state=JSON.parse(localStorage.getItem(quizStorage+n));
    if(validQuiz(state,n))plays[n]=state
  }catch{}
}
function keepTest(){
  const n=play.ids.length;
  plays[n]=play;
  try{localStorage.setItem(quizStorage+n,JSON.stringify(play))}catch{}
}
function quizBtn(action,label,css='secondary',attrs=''){
  return '<button type="button" class="'+css+'" data-do="'+action+'" '+attrs+'>'+label+'</button>'
}
function startTest(){
  mode='pickQuiz';editingAnswer=false;
  const body=[12,24].map(n=>{
    const prev=plays[n],isQuick=n===12;
    const resume=prev?(prev.finished?qt(34):qt(10)+' · '+(prev.at+1)+' / '+n):qt(isQuick?3:4);
    const attr='data-count="'+n+'"';
    return '<section class="quizOption">'+quizBtn('open-quiz',
      '<span class="quizCount">'+n+'</span><span><b>'+quizMode(n)+'</b><small>'+resume+
      '</small></span><span aria-hidden="true">↗</span>','modeTile',attr)+
      (prev?quizBtn('redo-quiz',isQuick?ic('dice')+qt(33):qt(13),'bare startOver',attr):'')+'</section>'
  }).join('');
  modal(tr('成分测试'),ic('wave'),'<div class="quizIntro">'+body+'</div><div class="quizNote">'+qt(5)+'</div>','')
}
function beginQuiz(n,fromShort=false){
  play=fromShort?extendQuiz(plays[12]):{ids:drawQuiz(n),answers:[],at:0,finished:false,tie:null};
  editingAnswer=false;
  keepTest();quizScreen()
}
function confirmQuiz(n,fromShort=false){
  mode='resetQuiz';
  const ctx=fromShort?qt(29):'';
  modal(quizMode(n),ic('wave'),'<p>'+qt(25)+'</p><p>'+ctx+'</p>',
    quizBtn(fromShort?'results':'test',qt(26),'bare')+
    quizBtn('confirm-quiz',fromShort?qt(11):qt(13),'primary','data-count="'+n+'" data-extend="'+Number(fromShort)+'"'))
}
function resumeQuiz(n){
  play=plays[n];editingAnswer=false;
  if(!play)return beginQuiz(n);
  if(play.finished)return finishQuiz();
  quizScreen()
}
function quizScreen(){
  mode='quiz';
  const {at,ids,answers}=play,total=ids.length,item=testQuestions[ids[at]],picks=answers[at]||[];
  const choices=item.options.map((o,i)=>quizBtn('select-quiz',
    '<span class="choiceIndex">'+padQuiz(i+1)+'</span><span class="choiceText">'+o.text+'</span>'+
    '<span class="choiceCheck" aria-hidden="true">'+ic('tick')+'</span>','choice',
    'data-choice="'+i+'" aria-pressed="'+picks.includes(i)+'"')).join('');
  const html='<div class="progress"><i style="width:'+100*(at+1)/total+'%"></i></div>'+
    '<div class="quizInfo"><span>'+qt(5)+'</span><strong id="chosenCount" aria-live="polite">'+picks.length+' / 2</strong></div>'+
    '<h3 class="qt" id="questionTitle" tabindex="-1">'+item.title+'</h3>'+
    '<div class="choices" role="group" aria-labelledby="questionTitle">'+choices+'</div>'+
    quizBtn('skip-q','<span>'+item.pass+'</span><b>'+qt(6)+' ↗</b>','quizSkip')+
    '<div class="qSmallNav">'+quizBtn('test',qt(12),'bare')+
    (answers.length===total?quizBtn('review-quiz',qt(15),'bare'):'')+'</div>';
  const finish=editingAnswer||at===total-1;
  modal(quizMode(total)+' · '+(at+1)+' / '+total,ic('wave'),html,
    '<div id="quizNotice" role="status" aria-live="polite" hidden></div>'+
    (editingAnswer?quizBtn('review-quiz',qt(15),'bare'):quizBtn('last-q',tr('上一题'),'bare',at?'':'disabled'))+
    quizBtn('skip-q',qt(6),'secondary')+
    quizBtn('next-q',qt(finish?8:7),'primary',picks.length?'':'disabled'));
  $('#questionTitle').focus({preventScroll:true})
}
function toggleChoice(b){
  const i=play.at,j=Number(b.dataset.choice),row=play.answers[i]||[];
  const found=row.indexOf(j),tip=$('#quizNotice');
  if(found<0&&row.length===2){tip.textContent=qt(9);tip.hidden=false;return}
  if(found<0)row.push(j);else row.splice(found,1);
  tip.hidden=true;play.answers[i]=row;play.finished=false;play.tie=null;keepTest();
  b.setAttribute('aria-pressed',row.includes(j));
  $('#chosenCount').textContent=row.length+' / 2';
  inner.querySelector('[data-do="next-q"]').disabled=!row.length;
}
function advanceQuiz(skip){
  if(skip){play.answers[play.at]=[];play.tie=null}
  else if(!play.answers[play.at]?.length)return;
  if(editingAnswer||play.at===play.ids.length-1)return finishQuiz();
  play.at++;keepTest();quizScreen()
}
function reviewQuiz(){
  mode='quizReview';
  const rows=play.ids.map((id,i)=>{
    const q=testQuestions[id],picks=play.answers[i];
    const words=picks.length?picks.map(n=>q.options[n].text).join(' · '):qt(27)+' · '+q.pass;
    return quizBtn('edit-q','<span>'+padQuiz(i+1)+'</span><span><b>'+q.title+'</b><small>'+words+'</small></span>',
      'reviewRow'+(picks.length?'':' passed'),'data-at="'+i+'"')
  }).join('');
  modal(qt(15),ic('wave'),'<p class="faint">'+qt(14)+'</p>'+rows,
    quizBtn('test',qt(12),'bare')+quizBtn('finish-quiz',qt(8),'primary'))
}
function finishQuiz(){
  editingAnswer=false;play.finished=true;keepTest();
  const {tied}=scoreTest(play);
  if(tied.length>1&&play.tie===null){
    mode='quizTie';
    const body='<h3 class="qt">'+qt(17)+'</h3><div class="choices">'+tied.map(({id})=>
      quizBtn('break-tie',quoted(plain(byId[id].quotes[0])),'choice','data-id="'+id+'"')).join('')+'</div>';
    modal(quizMode(play.ids.length),ic('wave'),body,quizBtn('review-quiz',qt(15),'bare')+quizBtn('keep-tie',qt(18),'primary'));
    return
  }
  report()
}
function tieLabel(){return qt(19)+' · '+scoreTest(play).tied.map(x=>x.id).join(' / ')}
function quizTop(){
  return qt(35)+' · TOP '+leaders.length
}
function report(){
  releasePoster();editingAnswer=false;
  const total=play.ids.length,{rows,tied}=scoreTest(play);
  const skipCount=play.answers.filter(x=>!x.length).length;
  const continueBtn=total===12?quizBtn('extend-quiz',qt(11)+' →','primary carryQuiz'):'';
  const review=quizBtn('review-quiz',qt(15),'secondary');
  if(!rows.length){
    leaders=[];mode='quizEmpty';
    modal(qt(23),ic('wave'),'<p>'+qt(16)+'</p>'+continueBtn,quizBtn('test',qt(12),'bare')+review);return
  }
  mode='report';showTie=tied.length>1&&!play.tie;
  leaders=rows.slice(0,total===12?3:5);
  const lead=byId[leaders[0].id];
  const winner=showTie?tied.map(r=>person(r.id,'inlineID')).join(' '):person(lead.id,'inlineID')+' '+lead.name;
  const list=leaders.map(({id,points})=>'<div class="resultLine" style="'+tint(byId[id])+'">'+person(id)+'<div><b>'+byId[id].name+'</b><span>'+resultPuns[id]+'</span></div><strong>'+points+' '+tr("分")+'</strong></div>').join('');
  const body='<div class="reportTag">'+quizMode(total)+' · '+qt(31)+' '+(total-skipCount)+' / '+total+
    (skipCount?' · '+qt(27)+' '+skipCount:'')+'</div><div class="resultHero"><img src="'+$('.art img').getAttribute('src')+'" alt=""><span>'+
    (showTie?qt(19):tr("最像你的群友"))+'</span><h3>'+winner+'</h3></div>'+list+
    '<details class="rules"><summary>'+qt(20)+'</summary><p>'+qt(21)+' '+qt(30)+'</p></details>'+
    continueBtn+'<div class="reportBtns">'+quizBtn('save-mix',ic('heart')+tr("加入我的成分"))+
    (leaders.length>=3?quizBtn('result-room',ic('chat')+qt(22)):'')+'</div>'+
    '<div class="qSmallNav">'+review+quizBtn('test',qt(12),'bare')+'</div>';
  modal(qt(23),ic('wave'),body,quizBtn('again',total===12?qt(33):tr('重新测'),'bare')+
    quizBtn('save-poster',tr('保存结果卡'),'primary'))
}

// Speaker codes describe each scene. A shared line has one link per speaker.
const [stageWords,...skits]=stageTranslations[lang];
const [stageName,stagePrev,stageNext,stageRandom,stageList,stageHint,stageReplay,stageLineMode,stageFull,stageMore,stageAll]=stageWords;
const stageCast=cueSheets.map(row=>[...new Set(row.filter(id=>id!=='-').flatMap(id=>id.split('+')))]);
const stageCastLinks=ids=>ids.map(id=>person(id)).join('');
const stageFor=id=>Array.from(skits.keys()).filter(i=>!id||stageCast[i].includes(id));
let stageIndex=-1,stageFilter='',stageByLine=false;
function nextStage(dir){
  const available=stageFor(stageFilter),i=available.indexOf(stageIndex);
  return available[(i+dir+available.length)%available.length]
}
function randomStage(){
  const available=stageFor(stageFilter).filter(i=>i!==stageIndex);
  return available.length?available[Math.floor(Math.random()*available.length)]:stageIndex
}
function stageMenu(filter='',resume=false){
  mode='stageMenu';stageFilter=filter;
  const available=stageFor(filter);
  const choices=['',...data.map(p=>p.id)].map(id=>{
    const count=stageFor(id).length;
    if(!count)return '';
    return '<option value="'+id+'"'+(id===filter?' selected':'')+'>'+
      (id?id+' · '+byId[id].name:stageAll)+' ('+count+')</option>'
  }).join('');
  const select='<select id="stageCast" aria-label="'+stageList+' · '+stageAll+'">'+choices+'</select>';
  const items=available.slice().reverse().map(i=>{
    const tags=stageCastLinks(stageCast[i]);
    return '<div class="stageRow">'+quizBtn('show-stage','<small>#'+padQuiz(i+1)+
      '</small><b>'+skits[i][0]+'</b>','episodeLink','data-scene="'+i+'"')+'<div class="cast">'+tags+'</div></div>'
  }).join('');
  const toggle=quizBtn('stage-toggle','<i aria-hidden="true"></i>'+stageLineMode,'stageToggle','aria-pressed="'+stageByLine+'"');
  modal(stageName,ic('stage'),'<div class="stageControl">'+select+toggle+'</div><p class="stageNote">'+stageHint+'</p>'+items,
    '<span class="faint">'+padQuiz(available.length)+' / '+padQuiz(skits.length)+'</span>'+
    (available.length>1?quizBtn('random-stage',ic('dice')+stageRandom,'primary'):quizBtn('show-stage',stageName+' ›','primary','data-scene="'+available[0]+'"')));
  if(resume){
    const b=inner.querySelector('[data-scene="'+stageIndex+'"]');
    if(b){b.focus({preventScroll:true});b.scrollIntoView({block:'center'})}
  }
}
panel.addEventListener('change',e=>{
  if(mode==='stageMenu'&&e.target.id==='stageCast'){
    stageMenu(e.target.value);
    $('#stageCast').focus({preventScroll:true})
  }
});
function runStage(index,stepwise=stageByLine){
  mode='stage';stageIndex=index;
  const [title,...lines]=skits[index],cues=cueSheets[index];
  const body='<div class="sceneCover"><small>#'+padQuiz(index+1)+'</small><h3>'+title+
    '</h3><div class="cast">'+stageCastLinks(stageCast[index])+'</div></div>'+
    '<p class="stageNote">'+stageHint+'</p><div class="stageReader" aria-live="polite" aria-relevant="additions text">'+
    lines.map((line,i)=>{
      const cue=cues[i],attr=' data-cue="'+i+'"'+(stepwise&&i>0?' hidden':'');
      if(cue==='-')return '<p class="stageAside"'+attr+'>'+line+'</p>';
      const speakers=cue.split('+');
      return '<div class="skitLine" style="'+tint(byId[speakers[0]])+'"'+attr+'><div class="speakers">'+
        stageCastLinks(speakers)+'</div><p>'+line+'</p></div>'
    }).join('')+'</div><div class="stageRead"></div>';
  const list=quizBtn('stage-index',stageList,'secondary');
  const foot=stageFor(stageFilter).length>1?quizBtn('prev-stage','‹ '+stagePrev,'bare')+list+
    quizBtn('next-stage',stageNext+' ›','primary'):'<div class="stageSolo">'+list+'</div>';
  modal(stageName,ic('stage'),body,foot);
  stageReadBar(stepwise,false)
}
function stageReadBar(stepwise,replay){
  const bar=inner.querySelector('.stageRead');
  bar.innerHTML=stepwise?quizBtn('stage-all',stageFull,'bare')+quizBtn('stage-more',stageMore+' ↓','secondary'):
    quizBtn('stage-start',replay?stageReplay:stageLineMode,'secondary')+(stageFor(stageFilter).length>1?quizBtn('random-stage',ic('dice')+stageRandom,'bare'):'')
}

function revealScene(all){
  const remaining=inner.querySelectorAll('[data-cue][hidden]');
  if(!remaining.length)return;
  (all?[...remaining]:[remaining[0]]).forEach(row=>row.hidden=false);
  if(all||remaining.length===1){
    stageReadBar(false,true);
    inner.querySelector('[data-do="stage-start"]').focus({preventScroll:true})
  }
  if(!all)panel.scrollTop=panel.scrollHeight
}

function addMix(b){
  leaders.forEach(x=>saved.add(x.id));persistPicks();filterCards();
  b.textContent=tr("已加入我的成分");
}
const posterHeight=()=>1440+222*(leaders.length-3);
function drawPoster(){
  const height=posterHeight();
  const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=height;
  const c=canvas.getContext('2d'),paint=(s,x,y,size,color='#fafaff',w=600,max=930)=>{
    c.font=w+' '+size+'px Arial,"PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif';
    c.fillStyle=color;c.fillText(s,x,y,max)
  };
  const box=(x,y,w,h,r,fill)=>{c.fillStyle=fill;c.beginPath();if(c.roundRect)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h);c.fill()};
  const g=c.createLinearGradient(0,0,900,height);g.addColorStop(0,'#172f35');g.addColorStop(.52,'#191b25');g.addColorStop(1,'#272036');box(0,0,1080,height,0,g);
  for(let i=0;i<1080;i+=25)for(let j=0;j<605;j+=25)box(i,j,3,3,1,'#ffffff16');
  paint(tr("我们都是V家厨"),65,108,61,'#59ebd3',900,655);
  paint(quizTop(),760,98,30,'#e4ebfd',650,260);
  c.drawImage($('.art img'),64,124,952,476);
  if(showTie){
    box(64,535,952,65,16,'#191b25ee');
    paint(tieLabel(),90,579,31,'#ffdd84',700,898)
  }
  const palette=['#61ebd0','#ff9ec4','#ffd681','#b5a9ff','#93caff'];
  leaders.forEach(({id,points},i)=>{
    const y=642+i*222;box(60,y,960,200,28,'#30333f');box(90,y+36,105,118,21,palette[i]);
    c.textAlign='center';paint(id,142,y+116,id.length===1?62:45,'#20212b',900);c.textAlign='left';
    paint(byId[id].name,226,y+78,42,'#fafafe',800,608);paint(points+' '+tr("分"),874,y+77,32,palette[i],700,105);
    const text=plain(resultPuns[id]),unit=/^(zh|ko|ja)/.test(lang)?'':' ';
    let lines=[];
    for(let size=30;size>=18;size-=2){
      c.font='500 '+size+'px sans-serif';
      lines=[''];
      for(const word of (unit?text.split(' '):Array.from(text))){
        const next=lines.at(-1)+(lines.at(-1)?unit:'')+word;
        if(c.measureText(next).width>728)lines.push(word);
        else lines[lines.length-1]=next;
      }
      if(lines.length<=2||size===18){
        lines.slice(0,2).forEach((line,j)=>paint(j?lines.slice(1).join(unit):line,226,y+(lines.length>1?122+j*39:142),size,'#e1e2ea',500,740));
        break
      }
    }

  });
  paint(tr("V家图鉴    /    12 道题  ·  32 种群友").replace("12",play.ids.length),64,height-66,29,'#c4c6d9',500,785);
  paint(tr("仅供娱乐"),875,height-66,28,'#c4c6d9',500,155);
  return canvas;
}
async function poster(){
  mode='poster';
  const fail=()=>modal(tr("我的成分"),ic('wave'),'<p class="small">'+tr("图片还没加载好，请返回结果页再试。")+'</p>','<button class="secondary" data-do="results">'+tr("返回结果")+'</button>');
  const photo=$('.art img');
  modal(tr("结果卡"),ic('wave'),'<p class="small" role="status">'+tr("正在生成图片…")+'</p>','<button class="bare" data-do="results">'+tr("返回结果")+'</button>');
  let blob;
  try{
    if(!photo.complete)await photo.decode();
    blob=await new Promise(resolve=>drawPoster().toBlob(resolve,'image/png'));
  }catch{}
  if(!panel.open||mode!=='poster')return;
  if(!blob){fail();return}
  releasePoster();
  posterURL=URL.createObjectURL(blob);
  const links=leaders.map(({id},i)=>'<button type="button" class="posterID" data-person="'+id+'" style="top:'+100*(665+i*222)/posterHeight()+'%;height:'+100*150/posterHeight()+'%" title="'+id+' · '+byId[id].name+'" aria-label="'+tr("查看")+' '+id+' '+byId[id].name+'"></button>').join('');
  modal(tr("结果卡"),ic('wave'),'<div class="posterWrap" style="aspect-ratio:1080/'+posterHeight()+';width:min(100%,'+56*1080/posterHeight()+'vh)"><img class="poster" src="'+posterURL+'" alt="'+qt(23)+'">'+links+'</div><p class="small centered">'+tr("点字母看介绍，手机上可长按图片保存。")+'</p>','<button class="bare" data-do="results">'+tr("返回结果")+'</button><a class="primary save" href="'+posterURL+'" download="'+tr("我的V家厨成分")+'.png">'+tr("下载 PNG")+'</a>');
}
let team=['A','B','F','Z','AE'],topic=0;
function shufflePeople(amount=5,from=[]){
  const pool=data.map(p=>p.id).filter(id=>!from.includes(id));
  const list=from.slice(0,amount);while(list.length<amount)list.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0]);return list
}
function setupRoom(){
  mode='setup';
  const body='<div class="rooms">'+chatTopics.map((t,i)=>'<button class="roomTab" data-do="topic" data-topic="'+i+'" aria-pressed="'+(topic===i)+'">'+t.title+'</button>').join('')+'</div><p id="topicPrompt">'+chatTopics[topic].prompt+'</p>'+
  '<div class="flexRow"><span>'+tr("选 3–5 位，点字母看介绍")+'</span><button class="bare" data-do="clear-team">'+tr("清空")+'</button></div>'+
  '<div class="pickers">'+data.map(a=>'<div class="pickPerson" style="'+tint(a)+'">'+person(a.id)+'<button class="addMember" aria-pressed="'+team.includes(a.id)+'" data-do="invite" data-id="'+a.id+'" title="'+a.name+'">'+a.name+'</button></div>').join('')+'</div>';
  modal(tr("拉个群试试"),ic('group'),body,'<button data-do="roll" class="secondary">'+ic('dice')+tr("随机组局")+'</button><button class="primary" data-do="run-room"></button>');
  refreshTeam();
}
function refreshTeam(){
  const go=inner.querySelector('[data-do="run-room"]');if(!go)return;inner.querySelector('.flexRow span').textContent=tr("选 3–5 位，点字母看介绍");
  go.disabled=team.length<3;
  go.textContent=team.length<3?tr("还差 {n} 位",3-team.length):tr("开聊 · {n} 人",team.length);
  inner.querySelectorAll('.addMember').forEach(b=>{b.setAttribute('aria-pressed',team.includes(b.dataset.id))});
  inner.querySelectorAll('.roomTab').forEach((b,i)=>b.setAttribute('aria-pressed',topic===i));
  $('#topicPrompt').textContent=chatTopics[topic].prompt;
}
function conversation(){
  mode='room';const t=chatTopics[topic];
  const body='<div class="rooms">'+chatTopics.map((item,i)=>'<button class="roomTab" data-do="new-topic" data-topic="'+i+'" aria-pressed="'+(i===topic)+'">'+item.title+'</button>').join('')+'</div><div class="opener">'+t.prompt+'</div>'+
    team.map(id=>'<div class="chit" style="'+tint(byId[id])+'">'+person(id)+'<div><b>'+byId[id].name+'</b><p>'+t.lines[id]+'</p></div></div>').join('')+
    (team.includes('H')&&team.includes('J')?'<p class="closing mixEvent">'+locales[lang].pair+'</p>':'')+
    '<p class="closing">'+t.ending+'</p>';
  modal(tr("临时群聊 · {n} 人",team.length),ic('chat'),body,'<button class="secondary" data-do="game">'+tr("换群友")+'</button><button class="primary" data-do="shuffle-room">'+ic('dice')+tr("随机换一桌")+'</button>');
}
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-do]');if(!b)return;
  switch(b.dataset.do){
    case 'test':startTest();break;
    case 'open-quiz':resumeQuiz(+b.dataset.count);break;
    case 'redo-quiz':confirmQuiz(+b.dataset.count);break;
    case 'confirm-quiz':beginQuiz(+b.dataset.count,b.dataset.extend==='1');break;
    case 'extend-quiz':{
      if(!plays[24])beginQuiz(24,true);
      else if(plays[12].ids.every((id,i)=>id===plays[24].ids[i]&&
        JSON.stringify(plays[12].answers[i])===JSON.stringify(plays[24].answers[i])))resumeQuiz(24);
      else confirmQuiz(24,true);
      break
    }
    case 'last-q':if(play.at>0){play.at--;play.finished=false;keepTest();quizScreen()}break;
    case 'select-quiz':toggleChoice(b);break;
    case 'next-q':advanceQuiz(false);break;
    case 'skip-q':advanceQuiz(true);break;
    case 'review-quiz':reviewQuiz();break;
    case 'edit-q':play.at=+b.dataset.at;editingAnswer=true;quizScreen();break;
    case 'finish-quiz':finishQuiz();break;
    case 'break-tie':case 'keep-tie':play.tie=b.dataset.id||'';keepTest();report();break;
    case 'results':report();break;
    case 'again':confirmQuiz(play.ids.length);break;
    case 'theatre':stageMenu();break;
    case 'stage-toggle':stageByLine=!stageByLine;b.setAttribute('aria-pressed',stageByLine);break;
    case 'show-stage':runStage(+b.dataset.scene);break;
    case 'random-stage':runStage(randomStage());break;
    case 'prev-stage':runStage(nextStage(-1));break;
    case 'next-stage':runStage(nextStage(1));break;
    case 'stage-index':stageMenu(stageFilter,true);break;
    case 'stage-all':revealScene(true);break;
    case 'stage-more':revealScene(false);break;
    case 'stage-start':runStage(stageIndex,true);break;

    case 'save-mix':addMix(b);break;
    case 'save-poster':poster();break;
    case 'game':setupRoom();break;
    case 'my-room':team=picked().slice(0,5).map(p=>p.id);setupRoom();break;
    case 'result-room':team=leaders.map(p=>p.id);conversation();break;
    case 'topic':topic=Number(b.dataset.topic);refreshTeam();break;
    case 'clear-team':team=[];refreshTeam();break;
    case 'invite':{
      const id=b.dataset.id;
      if(team.includes(id))team=team.filter(i=>i!==id);
      else if(team.length<5)team.push(id);
      else {
        const tip=inner.querySelector('.flexRow span');tip.textContent=tr("已满 5 位，先取消一位。");
        $('#topicPrompt').textContent=tr("已满 5 位。点亮着的名字可以取消选择。");
        const go=inner.querySelector('[data-do="run-room"]');go.textContent=tr("已满 5 位 · 开聊");break
      }
      refreshTeam();break
    }
    case 'roll':team=shufflePeople();refreshTeam();break;
    case 'run-room':if(team.length>=3)conversation();break;
    case 'shuffle-room':team=shufflePeople(team.length);conversation();break;
    case 'new-topic':topic=Number(b.dataset.topic);conversation();break;
  }
});
