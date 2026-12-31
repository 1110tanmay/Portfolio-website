// First screen, chat with Martha, and the contact letter
{
// Web3Forms access key. This kind of key is meant to be public.
const FORM_KEY='9bbc4db8-fcab-4219-8a1d-88fd764f0d29';
const $=s=>document.querySelector(s);
// Tanmay's own snippets, taken from the current site
const CODE=`@app.post("/summaries/{role}")
<b>async def</b> summarize(note_id: str, role: Role):
    chunks = <b>await</b> retrieve(note_id, k=12)
    ranked = rerank(chunks, role=role)
    <b>return await</b> llm.complete(
        prompt_for(role), ranked)

<b>SELECT</b> provider_id, COUNT(*) <b>AS</b> failed_syncs
<b>FROM</b> appointment_sync
<b>WHERE</b> status = 'FAILED'
  <b>AND</b> synced_at > now() - interval '1 day'
<b>GROUP BY</b> provider_id;

<b>func</b> estimateCoreTemp(hr: Double) -> Double {
    kalman.predict()
    <b>return</b> kalman.update(with: hr)
}

<b>export const</b> validateEntry = (text: string) =>
  text.trim().length > 0
  && text.length <= MAX_ENTRY;

`;
$('#code').innerHTML=CODE.repeat(4);
// Martha's ready-made questions, one per section. These answers are instant and free. Typed questions go to /api/martha.
const QA={
 clinavis:["How does the AI know who's reading?","Each reader has a role: physician, nurse, patient or admin. It finds the parts of the note that matter to that role, writes the summary, then critiques its own work. I admire that in an AI."],
 heat:['How does a watch know my temperature?',"It doesn't measure it. It estimates it from your live heart rate, then smooths out the noisy readings, and alerts you if you leave the safe range. The clever part has a name, a Kalman filter, but you needn't bring that up at dinner."],
 atlas:['What did he do on Elder Abuse Atlas?',"He linked the research notes to the 3D viewer, so a note opens at the exact spot on the bone. He also built bookmarks, tagging and version tracking for notes, a Python script that detects anomalies, and 100+ automated tests."],
 zocdoc:['Why was calendar sync hard?',"Every clinic runs its own system, and he had 30+ of them to keep in step in real time. He wrote the sync logic, held it at 99% uptime, and traced why appointments were failing. I would have taken a nap."],
 how:["What's he like to work with?","A colleague at Zocdoc wrote that his collaboration helped cut appointment failures and downtime for many clients. He won the N'Sync MVP award twice. He also once spent three days on a single timezone bug. I nap in all of them."],
 news:["How did Clinavis start?","In a hospital bed. Tanmay was a patient for almost four months, and saw how much gets lost between a chart and the person it describes. Clinavis is his answer to that."],
 inside:["Why does Clinavis check itself?","Because first drafts miss things. It critiques its own answer, and if the wrong parts of the note came back, it goes and looks again. I approve. I also check the same cupboard twice."],
 role:['What role does he want?',"Full-time software or AI engineering, in any field, and he can start on January 11, 2027. He's OPT and STEM extension eligible. Write to tshelar@asu.edu or call 602-796-9188."]};
Martha.mount($('#orb'));
const chat=$('#chat'),log=$('#log');
const add=(t,c)=>{const e=document.createElement(c==='ask'?'button':'div');e.className=c;e.textContent=t;log.append(e);return e};
const talk=[];                            // what was said, sent along so she can follow the conversation
const left=new Set(Object.keys(QA));
let pending=null,busy=false;            // the question in her speech bubble
const ask=id=>{if(busy)return;busy=true;left.delete(id);talk.push({role:'user',content:QA[id][0]},{role:'assistant',content:QA[id][1]});log.querySelectorAll('.ask').forEach(e=>e.remove());add(QA[id][0],'me');log.scrollTop=log.scrollHeight;$('#x').focus({preventScroll:true});
  Martha.reply(QA[id][1]).then(()=>{const a=add(QA[id][1],'bot');offer();busy=false;log.scrollTop=a.offsetTop-log.offsetTop-60})};
const offer=()=>[...left].slice(0,3).forEach(id=>{const b=add(QA[id][0],'ask');b.type='button';b.onclick=()=>ask(id)});
// A question they typed themselves
$('#type').onsubmit=async e=>{e.preventDefault();const box=e.target.elements.q,q=box.value.trim();if(!q||busy)return;busy=true;box.value='';log.querySelectorAll('.ask').forEach(e=>e.remove());add(q,'me');log.scrollTop=log.scrollHeight;talk.push({role:'user',content:q});
  const wait=add('Let me think.','bot');log.scrollTop=log.scrollHeight;Martha.mood('think',true);let a='';
  try{const r=await fetch('/api/martha',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:talk.slice(-8)})});a=(await r.json()).reply||''}catch{}
  if(a)talk.push({role:'assistant',content:a});else{talk.pop();a="I've lost my train of thought. Try again in a minute, or write to tshelar@asu.edu."}
  wait.textContent=a;Martha.mood('talk');setTimeout(()=>Martha.mood('idle'),Math.min(3200,a.length*22));busy=false;log.scrollTop=wait.offsetTop-log.offsetTop-60};
const show=(o,id)=>{chat.hidden=!o;Martha.hush();$('#orb').setAttribute('aria-expanded',o);
  if(o&&!log.children.length){add("Good day. I'm Martha. I know Tanmay's work rather well. Where shall we start?",'bot');if(!id)offer()}
  (o?$('#x'):$('#orb')).focus({preventScroll:true});if(o&&id&&left.has(id))ask(id)};
$('#orb').onclick=()=>show(chat.hidden,pending);$('#ask').onclick=()=>show(true);$('#x').onclick=()=>show(false);
setTimeout(()=>chat.hidden&&!pending&&Martha.hello(),900);
addEventListener('stop',e=>{const id=e.detail;pending=id&&left.has(id)?id:null;Martha.say(pending?QA[id][0]:null)});
// She speaks up once she has stopped walking, one time per project
let offered=null;addEventListener('rest',()=>{if(pending&&pending!==offered&&chat.hidden){offered=pending;Martha.hello(7000)}});
$('#note').addEventListener('focusin',()=>Martha.hush());
// The pen follows the last letter written. A hidden copy of the field tells it where that is.
{const f=$('#note'),pen=f.querySelector('.pen'),copy=document.createElement('div');copy.className='copy';copy.setAttribute('aria-hidden','true');f.append(copy);let still;
 const follow=e=>{const t=document.activeElement;if(!f.contains(t)||!t.matches('input,textarea'))return pen.classList.remove('on');
  const c=getComputedStyle(t),area=t.tagName==='TEXTAREA';for(const k of ['font','letterSpacing','lineHeight','padding'])copy.style[k]=c[k];copy.style.width=area?t.clientWidth+'px':'max-content';copy.style.whiteSpace=area?'pre-wrap':'pre';
  let n=t.value.length;try{n=t.selectionEnd??n}catch{}copy.textContent=t.value.slice(0,n);const dot=document.createElement('span');dot.textContent='\u200b';copy.append(dot);
  let x=0,y=0;for(let o=t;o&&o!==f;o=o.offsetParent){x+=o.offsetLeft;y+=o.offsetTop}
  const left=Math.min(dot.offsetLeft-(area?0:t.scrollLeft),t.clientWidth),top=area?Math.min(Math.max(dot.offsetTop+30-t.scrollTop,20),t.clientHeight):t.clientHeight-10;
  pen.style.translate=`${x+left+3}px ${y+top}px`;pen.classList.add('on');
  if(e&&e.type==='input'){pen.classList.add('writing');clearTimeout(still);still=setTimeout(()=>pen.classList.remove('writing'),260)}};
 for(const k of ['input','focusin','focusout','keyup','pointerup'])f.addEventListener(k,e=>k==='focusout'?setTimeout(follow):follow(e));f.elements.message.addEventListener('scroll',follow)}
// Contact: send through Web3Forms, then the letter folds up and goes to Martha
$('#note').onsubmit=async e=>{e.preventDefault();const f=e.target,v=f.elements,go=f.querySelector('[type=submit]'),err=f.querySelector('.err'),desk=f.parentElement,out=desk.querySelector('.sent'),who=v.name.value.trim().split(' ')[0];
  if(v.botcheck.checked)return;go.disabled=true;go.textContent='Sending';err.hidden=true;let ok=false;
  try{const r=await fetch('https://api.web3forms.com/submit',{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({access_key:FORM_KEY,subject:`Portfolio: ${v.name.value} reached out`,from_name:'Tanmay Shelar portfolio',name:v.name.value,email:v.email.value,message:v.message.value})});ok=r.ok&&(await r.json()).success}catch{}
  go.disabled=false;go.textContent='Send message';if(!ok){err.hidden=false;return}
  const a=f.getBoundingClientRect(),b=$('#orb').getBoundingClientRect();f.style.setProperty('--x',b.left+b.width/2-a.left-a.width/2+'px');f.style.setProperty('--y',b.top+b.height/2-a.top-a.height/2+'px');desk.classList.add('gone');f.inert=true;
  setTimeout(()=>{out.innerHTML='<h3></h3><p>It\'s in my inbox. I\'ll reply within a day.</p><button type="button" class="b">Write another</button>';out.firstChild.textContent=`Thanks, ${who}.`;out.focus({preventScroll:true});
    out.lastChild.onclick=()=>{f.reset();f.inert=false;desk.classList.remove('gone');out.innerHTML='';v.message.focus()};
    if(chat.hidden){pending=null;Martha.mood('happy');Martha.say("I'll make sure he reads it.");Martha.hello(6000);setTimeout(()=>Martha.mood('idle'),2600)}},matchMedia('(prefers-reduced-motion: reduce)').matches?0:900)};
addEventListener('keydown',e=>{if(e.key==='Escape'&&!chat.hidden)show(false)});
}
