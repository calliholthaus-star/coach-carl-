// Coach Carl – Oberfläche und Speicherung. Alle Daten bleiben lokal auf dem Gerät.
'use strict';

// Speicherzugriff ist gekapselt: Für den Roll-out kann hier später ein Server andocken.
const Store = {
 key:'coachcarl.v1',
 load(){ try{ return JSON.parse(localStorage.getItem(this.key)); }catch(e){ return null; } },
 save(s){ try{ localStorage.setItem(this.key,JSON.stringify(s)); return true; }catch(e){ alert('Speichern fehlgeschlagen. Bitte Backup exportieren.'); return false; } },
};
const fresh=()=>({schema:1,profile:null,rules:JSON.parse(JSON.stringify(DEFAULT_RULES)),plan:[],logs:[],custom:[],draft:null});
let state=Object.assign(fresh(),Store.load()||{});
let view=state.profile?'week':'profile';
let editing=false, form=null, openDay=null;

const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=v=>{const n=parseFloat(String(v).replace(',','.'));return Number.isFinite(n)&&n>=0?n:null;};
const today=()=>(new Date().getDay()+6)%7;
const save=()=>Store.save(state);
const go=v=>{view=v;editing=false;form=null;openDay=null;render();window.scrollTo(0,0);};

const blankProfile=()=>({name:'',goal:'muskel',level:'neu',age:'',sex:'',height:'',weight:'',days:[0,2,4],minutes:60,equipment:'studio',injuries:[],focus:[],weak:[],notes:'',sports:[]});

function chips(name,options,selected){
 return `<div class="chips">${Object.entries(options).map(([k,v])=>`<button type="button" class="chip" aria-pressed="${selected.map(String).includes(k)}" data-act="chip" data-name="${name}" data-val="${k}">${v}</button>`).join('')}</div>`;
}
function select(name,options,val){
 return `<select data-field="${name}">${Object.entries(options).map(([k,v])=>`<option value="${k}" ${k===String(val)?'selected':''}>${v}</option>`).join('')}</select>`;
}
const input=(name,val,attr='')=>`<input data-field="${name}" value="${esc(val)}" ${attr}>`;
const label=(t,c)=>`<label class="field"><span>${t}</span>${c}</label>`;
const group=(t,c)=>`<div class="field"><span>${t}</span>${c}</div>`;

/* ---------- Ansichten ---------- */
const views={
profile(){
 form=form||JSON.parse(JSON.stringify(state.profile||blankProfile()));
 const p=form;
 return `<h1>Deine <mark>Anamnese</mark></h1>
 <p>Ehrliche Antworten, besserer Plan. Du kannst alles jederzeit ändern.</p>
 <section class="card">
 ${label('Name',input('name',p.name,'autocomplete="given-name"'))}
 ${label('Hauptziel',select('goal',GOALS,p.goal))}
 ${label('Erfahrung im Krafttraining',select('level',LEVELS,p.level))}
 <div class="row">${label('Alter',input('age',p.age,'inputmode="numeric"'))}${label('Größe (cm)',input('height',p.height,'inputmode="numeric"'))}${label('Gewicht (kg)',input('weight',p.weight,'inputmode="decimal"'))}</div>
 ${label('Geschlecht',select('sex',{'':'Keine Angabe',w:'Weiblich',m:'Männlich',d:'Divers'},p.sex))}
 </section>
 <section class="card">
 ${group('Krafttage',chips('days',Object.fromEntries(DAYS.map((d,i)=>[i,d])),p.days))}
 ${label('Zeit pro Einheit',select('minutes',{30:'30 min',45:'45 min',60:'60 min',75:'75 min',90:'90 min'},p.minutes))}
 ${label('Equipment',select('equipment',EQUIP,p.equipment))}
 </section>
 <section class="card">
 ${group('Verletzungen / Beschwerden',chips('injuries',JOINTS,p.injuries))}
 <small>Übungen, die diese Stellen belasten, werden ausgelassen. Das ersetzt keine ärztliche Abklärung.</small>
 ${group('Fokusbereiche',chips('focus',MUSCLES,p.focus))}
 ${group('Schwachstellen',chips('weak',MUSCLES,p.weak))}
 ${label('Notizen',`<textarea data-field="notes" rows="2">${esc(p.notes)}</textarea>`)}
 </section>
 <section class="card"><h2>Weitere Sportarten</h2>
 ${p.sports.map((s,i)=>`<div class="line"><span>${DAYS[s.day]} · ${SPORTS[s.type].name}</span><button class="link" data-act="delSport" data-i="${i}">Entfernen</button></div>`).join('')}
 <div class="row">${label('Sport',select('newSport',Object.fromEntries(Object.entries(SPORTS).map(([k,v])=>[k,v.name])),'cardio'))}${label('Tag',select('newDay',Object.fromEntries(DAYS.map((d,i)=>[i,d])),today()))}</div>
 <button class="key alt" data-act="addSport">Sport hinzufügen</button></section>
 <button class="key" data-act="saveProfile">Speichern und Plan erstellen</button>`;
},

week(){
 if(!state.profile) return `<h1>Los geht's</h1><p>Zuerst brauche ich deine Anamnese.</p><button class="key" data-act="go" data-v="profile">Anamnese starten</button>`;
 const p=state.profile;
 const cards=DAYS.map((d,i)=>{
  const s=state.plan.find(x=>x.day===i), sports=p.sports.filter(x=>x.day===i);
  if(!s&&!sports.length) return `<section class="card rest"><h2>${d} · Pause</h2></section>`;
  let h=`<section class="card ${i===today()?'today':''}">`;
  if(s){
   h+=`<h2>${d} · ${s.title}</h2>${s.items.map((it,k)=>planLine(s,it,k)).join('')}`;
   if(editing&&openDay===i) h+=addForm(s);
   else if(editing) h+=`<button class="link" data-act="openAdd" data-day="${i}">+ Übung hinzufügen</button>`;
   if(!editing) h+=`<button class="key" data-act="start" data-day="${i}">Training starten</button>`;
  }
  for(const sp of sports){
   const c=SPORTS[sp.type], hit=c.joints.filter(j=>p.injuries.includes(j));
   h+=`<details><summary>${d} · ${c.name}</summary><ul>${c.items.map(t=>`<li>${t}</li>`).join('')}</ul>${hit.length?`<p class="warn">Achtung ${hit.map(j=>JOINTS[j]).join(', ')}: nur schmerzfrei trainieren, im Zweifel ärztlich abklären.</p>`:''}</details>`;
  }
  return h+'</section>';
 }).join('');
 return `<h1>Deine <mark>Woche</mark></h1>
 ${state.draft?`<button class="key" data-act="go" data-v="train">Laufendes Training fortsetzen</button>`:''}
 <div class="row"><button class="key alt" data-act="edit">${editing?'Fertig':'Plan anpassen'}</button><button class="key alt" data-act="regen">Neu erstellen</button></div>${cards}`;
},

train(){
 const d=state.draft;
 if(!d) return `<h1>Training</h1><p>Starte eine Einheit in deiner Woche.</p><button class="key" data-act="go" data-v="week">Zur Woche</button>`;
 return `<h1>${esc(d.title)}</h1><p>Wärm dich 5–10 min auf und mach vor der ersten schweren Übung 2 leichte Sätze. Stechender Schmerz: Übung abbrechen.</p>
 ${d.entries.map((e,i)=>{
  const ex=findExercise(state,e.ex), r=recommend(state,e);
  return `<section class="card"><h2>${esc(ex.name)}</h2><p class="${r.up?'up':'tip'}">${r.text}</p>
  <div class="sets head"><span>Satz</span><span>kg</span><span>${ex.type==='z'?'Sek.':'Wdh.'}</span><span title="Wiederholungen in Reserve">Reserve</span></div>
  ${e.log.map((s,k)=>`<div class="sets"><span>${k+1}</span>${['kg','reps','rir'].map(f=>`<input inputmode="decimal" aria-label="${f} Satz ${k+1}" data-set="${i},${k},${f}" value="${esc(s[f])}" placeholder="${f==='kg'?(r.weight!=null?fmt(r.weight):'0'):f==='reps'?e.min+'–'+e.max:'–'}">`).join('')}</div>`).join('')}
  <button class="link" data-act="addSet" data-i="${i}">+ Satz</button></section>`;
 }).join('')}
 <button class="key alt" data-act="timer">Pause ${state.rules[state.profile.goal].rest} s starten</button>
 <button class="key" data-act="finish">Training speichern</button>
 <button class="link" data-act="abort">Verwerfen</button>`;
},

progress(){
 if(!state.logs.length) return `<h1>Deine <mark>Erfolge</mark></h1><p>Noch keine Einheit gespeichert. Dein erstes Training wartet.</p>`;
 const by={};
 for(const l of state.logs) for(const e of l.entries){
  const kg=Math.max(...e.sets.map(s=>s.kg));
  (by[e.ex]=by[e.ex]||[]).push({date:l.date,kg,reps:Math.max(...e.sets.filter(s=>s.kg===kg).map(s=>s.reps))});
 }
 const cards=Object.entries(by).map(([id,list])=>{
  const ex=findExercise(state,id); if(!ex) return '';
  const useKg=list.some(x=>x.kg>0), val=x=>useKg?x.kg:x.reps, unit=useKg?'kg':ex.type==='z'?'s':'Wdh.';
  const max=Math.max(...list.map(val))||1;
  return `<section class="card"><h2>${esc(ex.name)}</h2><p>Bestwert: <b>${fmt(Math.max(...list.map(val)))} ${unit}</b></p>
  <div class="bars">${list.slice(-10).map(x=>`<div><i style="height:${Math.max(4,val(x)/max*70)}px"></i><small>${fmt(val(x))}</small></div>`).join('')}</div></section>`;
 }).join('');
 const hist=state.logs.map((l,i)=>({l,i})).reverse().slice(0,20).map(({l,i})=>`<details><summary>${new Date(l.date).toLocaleDateString('de-DE')} · ${esc(l.title)}</summary>${l.entries.map(e=>`<p><b>${esc((findExercise(state,e.ex)||{name:e.ex}).name)}</b><br>${e.sets.map(s=>`${fmt(s.kg)} kg × ${s.reps}`).join(' · ')}</p>`).join('')}<button class="link" data-act="delLog" data-i="${i}">Einheit löschen</button></details>`).join('');
 return `<h1>Deine <mark>Erfolge</mark></h1><p>${state.logs.length} Einheiten gespeichert.</p>${cards}<section class="card"><h2>Verlauf</h2>${hist}</section>`;
},

settings(){
 const goal=(state.profile||blankProfile()).goal, r=state.rules;
 const f=(path,t)=>{const v=path.split('.').reduce((o,k)=>o[k],r);return label(t,`<input inputmode="decimal" data-rule="${path}" value="${fmt(v)}">`);};
 return `<h1>Deine <mark>Regeln</mark></h1>
 <section class="card"><h2>${GOALS[goal]}</h2>
 <p>Grundübungen</p><div class="row">${f(goal+'.gSets','Sätze')}${f(goal+'.gMin','Wdh. von')}${f(goal+'.gMax','Wdh. bis')}</div>
 <p>Isolationsübungen</p><div class="row">${f(goal+'.iSets','Sätze')}${f(goal+'.iMin','Wdh. von')}${f(goal+'.iMax','Wdh. bis')}</div>
 ${f(goal+'.rest','Satzpause (s)')}<small>Sätze und Wiederholungen gelten beim nächsten „Neu erstellen“.</small></section>
 <section class="card"><h2>Steigerung</h2><div class="row">${f('stepUpper','Oberkörper +kg')}${f('stepLower','Unterkörper +kg')}</div>
 <div class="row">${f('deload','Entlastung %')}${f('stallLimit','nach x Einheiten')}</div></section>
 <section class="card"><h2>Eigene Übung</h2>
 ${label('Name','<input id="cName">')}
 ${label('Muskelgruppe',`<select id="cMuscle">${Object.entries(MUSCLES).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select>`)}
 <button class="key alt" data-act="addCustom">Übung anlegen</button>
 ${state.custom.map(c=>`<div class="line"><span>${esc(c.name)}</span></div>`).join('')}</section>
 <section class="card"><h2>Backup</h2><p>Deine Daten liegen nur auf diesem Handy. Sichere sie regelmäßig.</p>
 <button class="key" data-act="export">Backup exportieren</button>
 <label class="key alt file">Backup laden<input type="file" id="import" accept=".json,application/json"></label>
 <button class="link" data-act="reset">Alle Daten löschen</button></section>
 <button class="key alt" data-act="go" data-v="profile">Anamnese ändern</button>`;
}
};

function planLine(s,it,k){
 const ex=findExercise(state,it.ex), d=s.day;
 if(!editing) return `<div class="line"><span>${esc(ex.name)}</span><b>${it.sets}×${it.min}–${it.max}${ex.type==='z'?' s':''}</b></div>`;
 const alts=allExercises(state).filter(e=>e.muscle===ex.muscle&&(e.id===it.ex||(allowed(e,state.profile)&&!s.items.some(x=>x.ex===e.id))));
 return `<div class="edit"><select data-swap="${d},${k}" aria-label="Übung tauschen">${alts.map(e=>`<option value="${e.id}" ${e.id===it.ex?'selected':''}>${esc(e.name)}</option>`).join('')}</select>
 <div class="row">${['sets','min','max'].map((f,n)=>label(['Sätze','von','bis'][n],`<input inputmode="numeric" data-plan="${d},${k},${f}" value="${it[f]}">`)).join('')}</div>
 <button class="link" data-act="delItem" data-day="${d}" data-i="${k}">Entfernen</button></div>`;
}
function addForm(s){
 const list=allExercises(state).filter(e=>allowed(e,state.profile)&&!s.items.some(x=>x.ex===e.id));
 return `<select data-add="${s.day}"><option value="">Übung wählen …</option>${list.map(e=>`<option value="${e.id}">${MUSCLES[e.muscle]}: ${esc(e.name)}</option>`).join('')}</select>`;
}

function render(){
 $('#app').innerHTML=views[view]();
 document.querySelectorAll('nav button').forEach(b=>b.setAttribute('aria-current',b.dataset.v===view?'page':'false'));
}

/* ---------- Aktionen ---------- */
function regenerate(){
 const {plan,missing}=buildPlan(state);
 state.plan=plan; save();
 if(missing) alert('Hinweis: Wegen Equipment oder Beschwerden fehlen einzelne Bewegungen. Prüfe deinen Plan.');
}
let timerId=null;
function startTimer(sec){
 clearInterval(timerId);
 const end=Date.now()+sec*1000, t=$('#timer'); t.hidden=false;
 const tick=()=>{const left=Math.max(0,Math.ceil((end-Date.now())/1000)); t.textContent=left?`Pause: ${left} s`:'Weiter geht\'s!'; if(!left){clearInterval(timerId); setTimeout(()=>{t.hidden=true},4000);}};
 tick(); timerId=setInterval(tick,250);
}

const actions={
 go:b=>go(b.dataset.v),
 chip:b=>{
  const {name,val}=b.dataset, v=name==='days'?Number(val):val, a=form[name], i=a.indexOf(v);
  i<0?a.push(v):a.splice(i,1); b.setAttribute('aria-pressed',i<0);
 },
 addSport:()=>{form.sports.push({type:$('[data-field=newSport]').value,day:Number($('[data-field=newDay]').value)});render();},
 delSport:b=>{form.sports.splice(Number(b.dataset.i),1);render();},
 saveProfile:()=>{
  if(!form.days.length&&!form.sports.length) return alert('Wähle mindestens einen Trainingstag.');
  if(state.plan.length&&!confirm('Plan neu erstellen? Manuelle Änderungen gehen verloren. Bei Abbrechen bleibt der alte Plan, auch mit Übungen, die zu neuen Beschwerden nicht passen.')){state.profile=form;save();return go('week');}
  state.profile=form; regenerate(); go('week');
 },
 regen:()=>{if(confirm('Plan neu erstellen? Manuelle Änderungen gehen verloren.')){regenerate();render();}},
 edit:()=>{editing=!editing;openDay=null;render();},
 openAdd:b=>{openDay=Number(b.dataset.day);render();},
 delItem:b=>{state.plan.find(s=>s.day===Number(b.dataset.day)).items.splice(Number(b.dataset.i),1);save();render();},
 start:b=>{
  if(state.draft&&!confirm('Laufendes Training verwerfen?')) return;
  const s=state.plan.find(x=>x.day===Number(b.dataset.day));
  if(!s.items.length) return alert('Dieser Tag hat keine Übungen.');
  state.draft={title:s.title,entries:s.items.map(it=>({...it,log:Array.from({length:it.sets},()=>({kg:'',reps:'',rir:''}))}))};
  save(); go('train');
 },
 addSet:b=>{state.draft.entries[b.dataset.i].log.push({kg:'',reps:'',rir:''});save();render();},
 timer:()=>startTimer(state.rules[state.profile.goal].rest),
 abort:()=>{if(confirm('Training verwerfen?')){state.draft=null;save();go('week');}},
 finish:()=>{
  const entries=state.draft.entries.map(e=>{
   const r=recommend(state,e);
   // Nur Sätze mit Wiederholungen zählen. Leeres Gewicht = angezeigter Vorschlag.
   const sets=e.log.filter(s=>num(s.reps)>0).map(s=>({kg:num(s.kg)??r.weight??0,reps:num(s.reps),rir:num(s.rir)}));
   return {ex:e.ex,sets};
  }).filter(e=>e.sets.length);
  if(!entries.length) return alert('Trag mindestens bei einem Satz die Wiederholungen ein.');
  state.logs.push({date:new Date().toISOString(),title:state.draft.title,entries});
  state.draft=null; save(); go('progress');
 },
 delLog:b=>{if(confirm('Einheit löschen?')){state.logs.splice(Number(b.dataset.i),1);save();render();}},
 addCustom:()=>{
  const name=$('#cName').value.trim(); if(!name) return alert('Gib der Übung einen Namen.');
  state.custom.push({id:'c'+Date.now(),name,muscle:$('#cMuscle').value,pattern:'eigen',eq:'shk',joints:[],type:'i'});
  save(); render(); alert('Angelegt. Du findest sie unter „Plan anpassen“.');
 },
 export:async()=>{
  const name=`coach-carl-backup-${new Date().toISOString().slice(0,10)}.json`;
  const file=new File([JSON.stringify(state)],name,{type:'application/json'});
  if(navigator.canShare&&navigator.canShare({files:[file]})){ try{await navigator.share({files:[file]});}catch(e){} return; }
  const a=document.createElement('a'); a.href=URL.createObjectURL(file); a.download=name; a.click();
 },
 reset:()=>{if(confirm('Wirklich ALLE Daten löschen?')){state=fresh();save();go('profile');}},
};

document.addEventListener('click',e=>{const b=e.target.closest('[data-act]'); if(b) actions[b.dataset.act](b);});
document.addEventListener('input',e=>{
 const t=e.target, d=t.dataset;
 if(d.field&&form&&!d.field.startsWith('new')) form[d.field]=d.field==='minutes'?Number(t.value):t.value;
 if(d.set){const [i,k,f]=d.set.split(',');state.draft.entries[i].log[k][f]=t.value;save();}
});
document.addEventListener('change',e=>{
 const t=e.target, d=t.dataset;
 if(d.swap){const [day,k]=d.swap.split(',').map(Number);state.plan.find(s=>s.day===day).items[k].ex=t.value;save();render();}
 if(d.plan){const [day,k,f]=d.plan.split(',');const v=Math.round(num(t.value));const it=state.plan.find(s=>s.day===Number(day)).items[k];if(v>0){it[f]=v;save();}t.value=it[f];}
 if(d.add&&t.value){const s=state.plan.find(x=>x.day===Number(d.add));const c=scheme(findExercise(state,t.value),state.profile,state.rules);s.items.push({ex:t.value,...c});openDay=null;save();render();}
 if(d.rule){const keys=d.rule.split('.'),last=keys.pop(),o=keys.reduce((a,k)=>a[k],state.rules),v=num(t.value);if(v>0){o[last]=v;save();}t.value=fmt(o[last]);}
 if(t.id==='import'&&t.files[0]) t.files[0].text().then(txt=>{
  let data; try{data=JSON.parse(txt);}catch(err){}
  if(!data||data.schema!==1||!Array.isArray(data.logs)||!Array.isArray(data.plan)) return alert('Das ist kein gültiges Coach-Carl-Backup.');
  if(!confirm('Aktuelle Daten durch das Backup ersetzen?')) return;
  state=Object.assign(fresh(),data);save();go('week');
 });
});

render();
if('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(()=>{});
if(navigator.storage&&navigator.storage.persist) navigator.storage.persist();
