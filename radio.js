// Only the public radio is mounted until the visitor agrees.
(()=>{
 const $=id=>document.getElementById(id);
 const air=$('air'), pick=$('stationLang'), track=$('trackDJ'), shuffle=$('shuffleDJ');
 const copy=$('copyDJ'), accept=$('acceptDJ'), notice=$('noticeDJ');
 pick.append(...Array.from($('clubDJ').content.querySelector('#lang').options,option=>option.cloneNode(true)));
 const page=new URL(location.href);
 let language=ClubLanguage.initial(page), preference;
 const autoOption=new Option(ClubShare.autoLabel(language),'auto');
 pick.add(autoOption);
 const size=1+radioAds[language].spots.length+radioAds[language].features.length;
 // Track numbers are permanent because they are also share URLs.
 const seriesStart=20, seriesEnd=28;
 const seriesName='FAME OR SHAME';
 const rotationKey='vc31.radio.rotation.3';
 let state={last:-1,bag:[]}, number, active=false, savedTitle;
 // A shuffle bag gives every spot one turn before repeating, even on reload.
 function tune(request){
   try{
     const old=JSON.parse(localStorage.getItem(rotationKey));
     const valid=n=>Number.isInteger(n)&&n>=0&&n<size;
     if(old&&valid(old.last)&&Array.isArray(old.bag)&&old.bag.every(valid)&&
        old.bag.length===new Set(old.bag).size&&!old.bag.includes(old.last)){
       state=old;
       // Existing listeners should hear the new shows in their current round.
       const prior=state.size??seriesStart;
       if(Number.isInteger(prior)&&prior>=seriesStart&&prior<size){
         for(let i=prior;i<size;i++)if(i!==state.last&&!state.bag.includes(i))state.bag.push(i)
       }
     }
   }catch{}
   if(Number.isInteger(request)&&request>=0&&request<size){
     number=request;
     state.bag=state.bag.filter(i=>i!==number);
   }else{
     if(!state.bag.length)state.bag=Array.from({length:size},(_,i)=>i);
     const pool=state.bag.filter(i=>i!==state.last&&i!==number);
     const choices=pool.length?pool:Array.from({length:size},(_,i)=>i).filter(i=>i!==number&&i!==state.last);
     number=choices[Math.floor(Math.random()*choices.length)];
     state.bag=state.bag.filter(i=>i!==number);
   }
   state.last=number;state.size=size;
   try{localStorage.setItem(rotationKey,JSON.stringify(state))}catch{}
   draw();
 }
 function draw(){
   const code=pick.value, loc=locales[code];
   const {labels,original,spots,features,station}=radioAds[code];
   const [,full,select,random,back,agree,warning]=labels;
   const [on,,liberty,santos,vice,drive,miku]=station;
   $('tuner').querySelector('b').textContent=on;
   $('coverDJ').querySelector('img').alt=miku+' · V-RADIO';
   air.lang=code;
   autoOption.text=ClubShare.autoLabel(code);
   const old=air.querySelector('.shareBtn');
   if(!old)shuffle.insertAdjacentHTML('afterend',ClubShare.trigger(code));
   else if(old.dataset.share!==code)old.outerHTML=ClubShare.trigger(code);
   if(!active)document.documentElement.lang=code;
   pick.setAttribute('aria-label',loc.ui['语言']);
   track.setAttribute('aria-label',select);
   const special=number>=seriesStart&&number<seriesEnd;
   const group=document.createElement('optgroup');
   group.label=seriesName;
   const choices=[full,...spots.map(s=>s[0]),...features.map(s=>s[0])].map((name,i)=>
     new Option(String(i+1).padStart(2,'0')+'  ·  '+name,String(i)));
   group.append(...choices.splice(seriesStart,seriesEnd-seriesStart));
   choices.splice(seriesStart,0,group);
   track.replaceChildren(...choices);
   track.selectedIndex=number;
   track.title=(special?seriesName+' · ':'')+track.options[number].text;
   shuffle.title=random;
   shuffle.setAttribute('aria-label',random);
   $('nowDJ').textContent=track.title;
   $('tuner').style.setProperty('--needle', (5+number*90/(size-1))+'%');
   accept.textContent=active?back:agree;
   notice.textContent=active?'V-RADIO 39.0 FM':warning;
   const title=loc.ui['我们都是V家厨'];
   document.title='V-RADIO 39.0 FM · '+track.title+' · '+title;
   const index=number-spots.length-1;
   const feature=features[index];
   copy.toggleAttribute('data-feature',!!feature);
   let lines=original, headline=title, band=vice+'   /   '+drive+'     •     1986';
   if(feature){
     [headline,...lines]=feature;
     const city=index<2?liberty:(index<4||special)?santos:vice;
     band='V-RADIO 39.0 FM   /   '+city+'   •   '+(number+1)+' / '+size;
   }else if(number){
     const [name,sfx,intro,exchange,plug,tag]=spots[number-1];
     lines=['~♪ '+sfx.replace(/^[♪♫]\s*/,''),intro,'>'+exchange.replaceAll('／','\n'),plug,'!'+tag,
        '~V-RADIO 39.0 FM   •   '+name];
   }
   const fragment=document.createDocumentFragment();
   if(special){
     const mast=document.createElement('div');
     mast.className='showDJ';
     const logo=document.createElement('b');logo.lang='en';
     logo.textContent=seriesName;
     const issue=document.createElement('span');
     issue.textContent=String(number-seriesStart+1).padStart(2,'0')+' / '+String(seriesEnd-seriesStart).padStart(2,'0');
     mast.append(logo,issue);fragment.append(mast)
   }
   for(const text of ['~'+band,'#'+headline,...lines]){
     const tag=({'#':'h1','!':'strong','~':'aside','>':'blockquote'})[text[0]];
     const el=document.createElement(tag||'p');
     el.textContent=tag?text.slice(1):text;
     if(tag==='blockquote'&&!number)el.textContent=el.textContent.replaceAll('/','\n');
     if(tag==='blockquote'&&feature){
       el.replaceChildren(...el.textContent.split('／').map(turn=>{
         const span=document.createElement('span');
         span.textContent=turn;
         return span
       }))
     }
     if(text.startsWith('~>>'))el.className='legalDJ';
     if(tag==='h1')el.id='radioHeading';
     fragment.append(el)
   }
   if(special){
     const next=number+1===seriesEnd?seriesStart:number+1;
     const advance=document.createElement('button');
     advance.type='button';advance.className='nextDJ';
     advance.textContent=track.options[next].text;
     const arrow=document.createElement('span');
     arrow.textContent=next===seriesStart?'↻':'→';
     advance.append(arrow);
     advance.onclick=()=>{tune(next);copy.focus({preventScroll:true})};
     fragment.append(advance)
   }
   copy.replaceChildren(fragment);copy.scrollTop=0;
 }
 function show(request){
   savedTitle=document.title;
   pick.value=language;
   if(!air.isConnected)document.body.append(air);
   tune(request);
   air.showModal();
 }
 function leave(){
   air.close();
   air.remove();
   document.title=savedTitle;
 }
 air.addEventListener('cancel',event=>{event.preventDefault();if(active)leave()});
 track.onchange=()=>tune(track.selectedIndex);
 shuffle.onclick=()=>tune();
 pick.onchange=()=>{
   preference=pick.value;
   if(preference==='auto')pick.value=ClubLanguage.detect();
   draw()
 };
 accept.onclick=()=>{
   if(active){leave();return}
   if(preference){
     language=pick.value;
     ClubLanguage.save(page,preference);
     history.replaceState(null,'',page.href)
   }
   leave();
   enter()
 };
 async function enter(){
   air.remove();
   const tpl=$('clubDJ');
   tpl.replaceWith(tpl.content);
   document.querySelector('.actions').inert=true;
   const label=radioAds[language].labels[0];
   $('homeDJ').querySelector('span').textContent=label;
   $('homeDJ').insertAdjacentHTML('afterend',ClubShare.trigger(language,true));
   $('replayDJ').setAttribute('aria-label',label+' · V-RADIO 39.0 FM');
   $('homeDJ').onclick=$('replayDJ').onclick=()=>show();
   active=true;
   for(const file of ['i18n','book','app','activities']){
     const js=document.createElement('script');
     js.src='./'+file+'.js?v='+(file==='activities'?'53':'52');
     const loaded=await new Promise(resolve=>{
       js.onload=()=>resolve(true);
       js.onerror=()=>resolve(false);
       document.body.append(js)
     });
     if(!loaded){
       const retry=document.createElement('button');retry.textContent='↻ '+radioAds[language].station[1];retry.onclick=()=>location.reload();document.body.prepend(retry);return
     }
   }
   document.querySelector('.actions').inert=false;
   openRadioLink();
   if(!page.searchParams.has('fan')&&location.hash)document.getElementById(location.hash.slice(1))?.scrollIntoView()
 }
 // Only a language change inside the already open club can skip this one opening.
 let switching=false;
 try{
   switching=sessionStorage.getItem('vc31.radio.switch')===page.href;
   sessionStorage.removeItem('vc31.radio.switch')
 }catch{}
 const preset=Number(page.searchParams.get('radio'));
 if(page.searchParams.has('radio')){
   page.searchParams.delete('radio');
   history.replaceState(null,'',page.href)
 }
 if(switching)enter();else show(preset-1)
})();
