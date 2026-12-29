// Trainingsregeln von Coach Carl: Übungen, Standardwerte, Planerstellung, Progression.
'use strict';

const MUSCLES = {brust:'Brust',ruecken:'Rücken',schulter:'Schultern',bizeps:'Bizeps',trizeps:'Trizeps',quads:'Oberschenkel vorn',hams:'Oberschenkel hinten',po:'Gesäß',waden:'Waden',core:'Core'};
const JOINTS = {schulter:'Schulter',ellbogen:'Ellenbogen',handgelenk:'Handgelenk',ruecken:'Unterer Rücken',huefte:'Hüfte',knie:'Knie'};
const EQUIP = {studio:'Fitnessstudio',kurzhantel:'Kurzhanteln zu Hause',koerper:'Nur Körpergewicht'};
const GOALS = {muskel:'Muskelaufbau',kraft:'Maximalkraft',fett:'Fettabbau',fit:'Allgemeine Fitness'};
const LEVELS = {neu:'Einsteiger (unter 1 Jahr)',mittel:'Fortgeschritten (1–3 Jahre)',profi:'Erfahren (über 3 Jahre)'};
const DAYS = ['Mo','Di','Mi','Do','Fr','Sa','So'];

// id, Name, Muskel, Muster, Equipment (s=Studio, h=Kurzhantel, k=Körper), belastete Gelenke, Art
// Art: g = Grundübung, i = Isolation, z = Zeit (Sekunden)
const EXERCISES = [
 ['bench','Bankdrücken (Langhantel)','brust','druck_h','s',['schulter','handgelenk','ellbogen'],'g'],
 ['dbbench','Kurzhantel-Bankdrücken','brust','druck_h','sh',['schulter'],'g'],
 ['machpress','Brustpresse (Maschine)','brust','druck_h','s',[],'g'],
 ['pushup','Liegestütze','brust','druck_h','shk',['handgelenk'],'g'],
 ['fly','Kabel-Flys','brust','fly','s',[],'i'],
 ['dbfly','Kurzhantel-Flys','brust','fly','h',['schulter'],'i'],
 ['ohp','Schulterdrücken (Langhantel)','schulter','druck_v','s',['schulter','ruecken','handgelenk'],'g'],
 ['dbohp','Kurzhantel-Schulterdrücken','schulter','druck_v','sh',['schulter'],'g'],
 ['pike','Pike Push-ups','schulter','druck_v','k',['schulter','handgelenk'],'g'],
 ['lateral','Seitheben','schulter','seit','sh',[],'i'],
 ['yraise','Y-Raises in Bauchlage','schulter','seit','shk',[],'i'],
 ['facepull','Face Pulls','schulter','hinten','s',[],'i'],
 ['revfly','Reverse Flys vorgebeugt','schulter','hinten','h',[],'i'],
 ['pullup','Klimmzüge','ruecken','zug_v','sk',['schulter','ellbogen'],'g'],
 ['latpull','Latzug','ruecken','zug_v','s',[],'g'],
 ['dbpullover','Kurzhantel-Pullover','ruecken','zug_v','h',['schulter'],'i'],
 ['bbrow','Langhantelrudern','ruecken','zug_h','s',['ruecken'],'g'],
 ['cablerow','Kabelrudern sitzend','ruecken','zug_h','s',[],'g'],
 ['dbrow','Einarmiges Kurzhantelrudern','ruecken','zug_h','sh',[],'g'],
 ['invrow','Umgekehrtes Rudern (Tisch/Stange)','ruecken','zug_h','sk',[],'g'],
 ['towelrow','Handtuch-Rudern an der Tür','ruecken','zug_h','k',[],'g'],
 ['curl','Langhantel-Curls','bizeps','curl','s',['handgelenk','ellbogen'],'i'],
 ['dbcurl','Kurzhantel-Curls','bizeps','curl','sh',[],'i'],
 ['chinup','Chin-ups (Untergriff)','bizeps','curl','k',['ellbogen','schulter'],'g'],
 ['pushdown','Trizepsdrücken am Kabel','trizeps','strecken','s',[],'i'],
 ['dbext','Überkopf-Trizepsstrecken','trizeps','strecken','h',['ellbogen','schulter'],'i'],
 ['diamond','Enge Liegestütze','trizeps','strecken','shk',['handgelenk','ellbogen'],'i'],
 ['squat','Kniebeuge (Langhantel)','quads','beuge','s',['knie','ruecken','huefte'],'g'],
 ['legpress','Beinpresse','quads','beuge','s',['knie'],'g'],
 ['goblet','Goblet Squat','quads','beuge','sh',['knie'],'g'],
 ['bwsquat','Körpergewicht-Kniebeuge','quads','beuge','k',['knie'],'g'],
 ['split','Bulgarische Split Squats','quads','einbein','shk',['knie','huefte'],'g'],
 ['stepup','Step-ups','quads','einbein','shk',['knie'],'g'],
 ['legext','Beinstrecker','quads','strecker','s',['knie'],'i'],
 ['deadlift','Kreuzheben','hams','huefte','s',['ruecken','huefte'],'g'],
 ['rdl','Rumänisches Kreuzheben','hams','huefte','sh',['ruecken'],'g'],
 ['slrdl','Einbeiniges Kreuzheben','hams','huefte','k',[],'g'],
 ['legcurl','Beinbeuger (Maschine)','hams','beinbeuger','s',[],'i'],
 ['nordic','Nordic Curls (abgestützt)','hams','beinbeuger','k',['knie'],'i'],
 ['slide','Leg Curl mit Handtuch','hams','beinbeuger','hk',[],'i'],
 ['thrust','Hip Thrust','po','bruecke','sh',[],'g'],
 ['bridge','Glute Bridge einbeinig','po','bruecke','shk',[],'i'],
 ['calf','Wadenheben stehend','waden','wade','shk',[],'i'],
 ['plank','Plank','core','stabil','shk',['schulter'],'z'],
 ['deadbug','Dead Bug','core','stabil','shk',[],'i'],
 ['hangraise','Hängendes Beinheben','core','bauch','sk',['schulter','ruecken'],'i'],
 ['cablecrunch','Kabel-Crunch','core','bauch','s',[],'i'],
 ['crunch','Crunches','core','bauch','hk',[],'i'],
].map(([id,name,muscle,pattern,eq,joints,type])=>({id,name,muscle,pattern,eq,joints,type}));

const DEFAULT_RULES = {
 muskel:{gSets:3,gMin:6,gMax:10,iSets:3,iMin:10,iMax:15,rest:120},
 kraft: {gSets:4,gMin:3,gMax:6, iSets:3,iMin:8, iMax:12,rest:180},
 fett:  {gSets:3,gMin:8,gMax:12,iSets:2,iMin:12,iMax:20,rest:75},
 fit:   {gSets:3,gMin:8,gMax:12,iSets:2,iMin:10,iMax:15,rest:90},
 stepUpper:2.5, stepLower:5, deload:10, stallLimit:3,
};

// Tagesvorlagen: Reihenfolge = Priorität (bei wenig Zeit fällt Hinteres weg)
const TEMPLATES = {
 ganzA:['beuge','druck_h','zug_h','bruecke','seit','stabil','curl'],
 ganzB:['huefte','druck_v','zug_v','einbein','fly','bauch','strecken'],
 ganzC:['einbein','druck_h','zug_v','beinbeuger','hinten','wade','stabil'],
 ober:['druck_h','zug_h','druck_v','zug_v','seit','curl','strecken'],
 unter:['beuge','huefte','einbein','beinbeuger','wade','stabil','bruecke'],
 push:['druck_h','druck_v','fly','seit','strecken','stabil','strecken'],
 pull:['zug_v','zug_h','hinten','curl','bauch','zug_h','curl'],
 beine:['beuge','huefte','einbein','beinbeuger','strecker','wade','bauch'],
};
const TITLES = {ganzA:'Ganzkörper A',ganzB:'Ganzkörper B',ganzC:'Ganzkörper C',ober:'Oberkörper',unter:'Unterkörper',push:'Push',pull:'Pull',beine:'Beine'};
const SPLITS = {1:['ganzA'],2:['ganzA','ganzB'],3:['ganzA','ganzB','ganzC'],4:['ober','unter','ober','unter'],
 5:['ober','unter','push','pull','beine'],6:['push','pull','beine','push','pull','beine'],7:['push','pull','beine','push','pull','beine','ganzC']};

const SPORTS = {
 cardio:{name:'Cardio',joints:['knie','huefte'],items:[
  'Lockerer Dauerlauf oder Rad: 30–45 min, du kannst dabei noch in ganzen Sätzen sprechen',
  'Intervalle: 10 min einlaufen, 6 × 2 min zügig / 2 min locker, 5 min auslaufen',
  'Gelenkschonend: Rad, Rudergerät, Crosstrainer oder Schwimmen']},
 ball:{name:'Ballsport',joints:['knie','huefte','schulter'],items:[
  '10 min Aufwärmen: locker laufen, Skippings, Seitwärtsschritte, Armkreisen',
  'Verletzungsschutz: 2 × 8 Ausfallschritte je Seite, 2 × 30 s Einbeinstand',
  'Schweres Beintraining nicht am Tag davor']},
 hyrox:{name:'Hyrox',joints:['knie','ruecken','schulter'],items:[
  'Technik: 4 Runden 500 m Lauf + 250 m SkiErg oder Rudern',
  'Stationen: Sled Push, Sled Pull, Farmers Carry, Sandbag Lunges, Wall Balls (je 3 kurze Sätze)',
  'Simulation: 4 × (1 km Lauf + 1 Station), alle 2–3 Wochen']},
 cali:{name:'Calisthenics',joints:['schulter','handgelenk','ellbogen'],items:[
  'Zug: 4 Sätze Klimmzüge oder Negativ-Klimmzüge',
  'Druck: 4 Sätze Liegestütze oder Dips, 1–2 Wiederholungen Reserve',
  'Skill: 10 min Hollow Hold, L-Sit-Vorstufen, Handstand an der Wand']},
};

function allExercises(state){ return EXERCISES.concat(state.custom||[]); }
function findExercise(state,id){ return allExercises(state).find(e=>e.id===id); }

function allowed(ex,profile){
 const code={studio:'s',kurzhantel:'h',koerper:'k'}[profile.equipment];
 return ex.eq.includes(code) && !ex.joints.some(j=>profile.injuries.includes(j));
}

function scheme(ex,profile,rules){
 const r=rules[profile.goal];
 if(ex.type==='z') return {sets:3,min:20,max:60};
 const s=ex.type==='g' ? {sets:r.gSets,min:r.gMin,max:r.gMax} : {sets:r.iSets,min:r.iMin,max:r.iMax};
 if(profile.level==='neu') s.sets=Math.min(s.sets,3); // Einsteiger: Volumen deckeln
 return s;
}

function buildPlan(state){
 const p=state.profile, rules=state.rules;
 const days=[...p.days].sort((a,b)=>a-b);
 const split=SPLITS[days.length]||[];
 const perDay=Math.max(3,Math.min(8,Math.floor(p.minutes/10)));
 const priority=[...new Set([...p.focus,...p.weak])];
 const used={};
 const pool=allExercises(state).filter(e=>allowed(e,p));
 const pick=(filter,taken)=>{
  const c=pool.filter(e=>filter(e)&&!taken.has(e.id));
  c.sort((a,b)=>(used[a.id]||0)-(used[b.id]||0));
  return c[0];
 };
 const missing=new Set();
 const plan=split.map((key,i)=>{
  const taken=new Set(), items=[];
  const add=(ex,extra)=>{
   taken.add(ex.id); used[ex.id]=(used[ex.id]||0)+1;
   const s=scheme(ex,p,rules);
   items.push({ex:ex.id,sets:s.sets+(extra&&ex.type!=='z'&&p.level!=='neu'?1:0),min:s.min,max:s.max});
  };
  const lower=['unter','beine'].includes(key), upper=['ober','push','pull'].includes(key);
  const fits=m=>{const low=['quads','hams','po','waden'].includes(m); return m==='core'||(low?!upper:!lower);};
  const prio=priority.filter(fits);
  const reserve=prio.length?1:0;
  for(const pat of TEMPLATES[key]){
   if(items.length>=perDay-reserve) break;
   const ex=pick(e=>e.pattern===pat,taken);
   if(ex) add(ex,priority.includes(ex.muscle)); else missing.add(pat);
  }
  if(prio.length){
   const m=prio[i%prio.length];
   const ex=pick(e=>e.muscle===m,taken);
   if(ex) add(ex,false);
  }
  return {day:days[i],title:TITLES[key],items};
 });
 return {plan,missing:missing.size};
}

// Doppelte Progression: erst Wiederholungen bis zum oberen Ziel, dann Gewicht erhöhen.
function recommend(state,item){
 const ex=findExercise(state,item.ex);
 const hist=state.logs.map(l=>l.entries.find(e=>e.ex===item.ex)).filter(Boolean);
 const unit=ex.type==='z'?'s':'Wdh.', more=ex.type==='z'?'ein paar Sekunden':'1 Wdh.';
 if(!hist.length) return {weight:null,text:ex.type==='z'?`Start: ${item.min} s sauber halten.`:`Erstes Mal: Wähle ein Gewicht, mit dem du ${item.min}–${item.max} Wdh. schaffst und noch 2 im Tank hast.`};
 const sets=hist[hist.length-1].sets;
 const weight=Math.max(...sets.map(s=>s.kg));
 const top=sets.filter(s=>s.kg===weight);
 const lower=['quads','hams','po','waden'].includes(ex.muscle);
 const step=lower?state.rules.stepLower:state.rules.stepUpper;
 const hard=sets.some(s=>s.rir===0);
 if(top.length>=item.sets && top.every(s=>s.reps>=item.max)){
  if(ex.type==='z') return {weight,up:true,text:`Stark! Halte länger oder wähle eine schwerere Variante.`};
  if(weight===0) return {weight,up:true,text:`Ziel erreicht: Zusatzgewicht, langsameres Tempo oder schwerere Variante.`};
  return {weight:weight+step,up:true,text:`Steigern: ${fmt(weight+step)} kg, starte bei ${item.min} Wdh.`};
 }
 // Stillstand: n Einheiten in Folge ohne Fortschritt bei gleichem Gewicht
 const n=state.rules.stallLimit;
 if(weight>0 && hist.length>=n+1){
  const score=h=>{const w=Math.max(...h.sets.map(s=>s.kg));return [w,h.sets.filter(s=>s.kg===w).reduce((a,s)=>a+s.reps,0)];};
  const base=score(hist[hist.length-n-1]);
  if(hist.slice(-n).every(h=>{const [w,r]=score(h);return w===base[0]&&r<=base[1];})){
   const d=Math.round(weight*(1-state.rules.deload/100)*2)/2;
   return {weight:d,text:`Seit ${n} Einheiten kein Fortschritt: Entlaste auf ${fmt(d)} kg und baue neu auf.`};
  }
 }
 if(weight>0 && top.some(s=>s.reps<item.min) && hard) {
  const d=Math.max(0,weight-step);
  return {weight:d,text:`Zu schwer: Gehe auf ${fmt(d)} kg zurück.`};
 }
 return {weight,text:`${weight?fmt(weight)+' kg halten':'Gleiche Variante'}, Ziel: je Satz ${more} mehr (bis ${item.max} ${unit}).`};
}

function fmt(n){ return String(Math.round(n*100)/100).replace('.',','); }

if(typeof module!=='undefined') module.exports={EXERCISES,DEFAULT_RULES,buildPlan,recommend,allowed};
