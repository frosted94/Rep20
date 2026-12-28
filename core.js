/* Shared app logic; dependency-free and testable in Node. */
(function(root){'use strict';
const ex=(id,name,low,high,unit,tip)=>({id,name,low,high,unit,tip});
const DB='kg / dumbbell', BB='kg total (bar + plates)';
const E={
 goblet:ex('goblet','Goblet squat',8,12,'kg (one dumbbell)','Sit between your hips, keep your chest tall and knees tracking over toes.'),
 bench:ex('bench','Dumbbell bench press',8,12,DB,'Keep feet planted, shoulder blades gently back; stop before grinding.'),
 rdl:ex('rdl','Barbell Romanian deadlift',8,10,BB,'Lift a light bar safely from the floor; hinge with a neutral back and bar close.'),
 row:ex('row','Two-dumbbell bent-over row',8,12,DB,'Brace your torso; pull elbows toward hips without jerking.'),
 calf:ex('calf','Standing dumbbell calf raise',12,15,DB,'Rise slowly onto your toes and lower with control.'),
 deadbug:ex('deadbug','Dead bug',6,10,'bodyweight','Alternate sides; keep your lower back gently against the floor. Reps per side.'),
 reverse:ex('reverse','Dumbbell reverse lunge',6,10,DB,'Step back gently; keep front knee aligned. Reps per leg.'),
 floor:ex('floor','Dumbbell floor press',8,12,DB,'Lower until upper arms lightly touch the floor; press smoothly.'),
 bridge:ex('bridge','Dumbbell glute bridge',10,15,'kg (one dumbbell)','Hold the weight at your hips; squeeze glutes without arching your back.'),
 supported:ex('supported','Bench-supported one-arm dumbbell row',8,12,DB,'Support one hand on the bench; keep hips square. Reps per arm.'),
 curl:ex('curl','Standing dumbbell curl',10,12,DB,'Keep elbows near your ribs and avoid swinging.'),
 lateral:ex('lateral','Dumbbell lateral raise',10,15,DB,'Lift to shoulder height with soft elbows and controlled motion.'),
 sumo:ex('sumo','Dumbbell sumo squat',8,12,'kg (one dumbbell)','Hold the dumbbell low, knees tracking toes; keep back neutral.'),
 incline:ex('pushup','Bench incline push-up',6,12,'bodyweight','Use a stable bench against a wall; keep body straight as you lower.'),
 deadlift:ex('deadlift','Dumbbell deadlift',8,10,DB,'Hinge and bend knees; keep weights close and stand without leaning back.'),
 rear:ex('rear','Dumbbell reverse fly',10,15,DB,'Hinge with a braced back; lift lightly with soft elbows.'),
 hammer:ex('hammer','Dumbbell hammer curl',10,12,DB,'Keep palms facing inward and elbows still.'),
 march:ex('march','Suitcase march',8,12,'kg (one dumbbell)','Hold one dumbbell at your side; march without leaning. Reps per side.')
};
// Each session includes a squat pattern, hinge, push and pull; later pair is accessory/core.
const PLANS=[{id:'A',name:'Foundation',pairs:[[E.goblet,E.bench],[E.rdl,E.row],[E.calf,E.deadbug]]},{id:'B',name:'Balance',pairs:[[E.reverse,E.floor],[E.bridge,E.supported],[E.curl,E.lateral]]},{id:'C',name:'Build',pairs:[[E.sumo,E.incline],[E.deadlift,E.row],[E.rear,E.march]]}];
const WARM=180000,LIMIT=1200000,REST=45000; const WARMUP=['March in place + shoulder circles','Bodyweight squats + hip hinges','Easy practice reps of the first pair'];
const localDay=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
function ordinal(day){if(typeof day!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(day))return NaN;const ms=Date.parse(day+'T00:00:00Z');return Number.isFinite(ms)&&new Date(ms).toISOString().slice(0,10)===day?ms/86400000:NaN;}
function streak(history,today=localDay()){let best=0,run=0,last=null;const day=ordinal(today);for(const s of history.filter(x=>x.complete&&ordinal(x.day)<=day).sort((a,b)=>ordinal(a.day)-ordinal(b.day)||a.ended-b.ended)){const n=ordinal(s.day);if(last===null||n-last>3)run=0;run++;best=Math.max(best,run);last=n;}return {current:last!==null&&day-last<=3?run:0,best};}
function nextPlan(history){const done=history.filter(x=>x.complete).sort((a,b)=>b.ended-a.ended);return PLANS[done.length?(PLANS.findIndex(p=>p.id===done[0].plan)+1)%3:0];}
function weekCount(history,today=localDay()){const n=ordinal(today),m=n-((new Date(n*86400000).getUTCDay()+6)%7);return history.filter(s=>s.complete&&ordinal(s.day)>=m&&ordinal(s.day)<=n).length;}
function previous(history,id){for(const s of [...history].sort((a,b)=>b.ended-a.ended)){const sets=s.sets.filter(x=>x.id===id&&x.done);if(sets.length)return sets;}return [];}
function suggestion(history,e){const p=previous(history,e.id);if(e.unit==='bodyweight'||p.length!==2||!p.every(s=>s.reps>=e.high&&s.weight===p[0].weight))return null;return e.unit===BB?'Try +2.5 kg total if available; otherwise repeat.':'Try the smallest dumbbell increase available; otherwise repeat.';}
function makeDraft(plan,history,now=Date.now()){const sets=[];for(let p=0;p<3;p++)for(let r=0;r<2;r++)for(const e of plan.pairs[p]){const prev=previous(history,e.id);sets.push({id:e.id,pair:p,round:r,weight:e.unit==='bodyweight'?0:(prev.find(s=>s.round===r)?.weight??prev.at(-1)?.weight??null),reps:null,done:false});}return {id:globalThis.crypto?.randomUUID?.()||`${now}-${Math.random().toString(36).slice(2)}`,plan:plan.id,started:now,pair:0,round:0,restUntil:0,sets};}
function phase(d,now=Date.now()){if(now>=d.started+LIMIT)return 'expired';if(now<d.started+WARM)return 'warmup';if(d.sets.every(s=>s.done))return 'complete';if(now<d.restUntil)return 'rest';return 'work';}
function remaining(deadline,now=Date.now()){return Math.max(0,Math.ceil((deadline-now)/1000));}
function finishSet(d,index,now=Date.now()){if(phase(d,now)!=='work')return false;const s=d.sets[index];if(!s||s.pair!==d.pair||s.round!==d.round||s.done||!Number.isInteger(s.reps)||s.reps<1||s.reps>100||!Number.isFinite(s.weight)||s.weight<0||s.weight>1000)return false;s.done=true;if(d.sets.filter(x=>x.pair===d.pair&&x.round===d.round).every(x=>x.done)&&!d.sets.every(x=>x.done)){if(d.round===0)d.round=1;else{d.round=0;d.pair++;}d.restUntil=Math.min(now+REST,d.started+LIMIT);}return true;}
function record(d,now=Date.now()){const ended=Math.min(now,d.started+LIMIT);return {id:d.id,plan:d.plan,day:localDay(new Date(ended)),started:d.started,ended,complete:d.sets.every(s=>s.done),sets:d.sets.filter(s=>s.done).map(s=>({...s}))};}
function validSet(s,plan,allowDraft=false){if(!s||!Number.isInteger(s.pair)||s.pair<0||s.pair>2||![0,1].includes(s.round)||!plan.pairs[s.pair].some(e=>e.id===s.id)||typeof s.done!=='boolean')return false;if(s.done||!allowDraft){if(!s.done||!Number.isInteger(s.reps)||s.reps<1||s.reps>100||!Number.isFinite(s.weight)||s.weight<0||s.weight>1000)return false;}else if((s.reps!==null&&(!Number.isInteger(s.reps)||s.reps<1||s.reps>100))||(s.weight!==null&&(!Number.isFinite(s.weight)||s.weight<0||s.weight>1000)))return false;return true;}
function validRecord(s){const p=PLANS.find(p=>p.id===s?.plan);return !!p&&typeof s.id==='string'&&s.id.length>0&&s.id.length<=150&&Number.isFinite(s.started)&&Number.isFinite(s.ended)&&s.ended>=s.started&&s.ended-s.started<=LIMIT&&Number.isFinite(ordinal(s.day))&&typeof s.complete==='boolean'&&Array.isArray(s.sets)&&s.sets.length<=12&&s.sets.every(x=>validSet(x,p))&&new Set(s.sets.map(x=>`${x.pair}/${x.round}/${x.id}`)).size===s.sets.length&&s.complete===(s.sets.length===12);}
function validDraft(d){const p=PLANS.find(p=>p.id===d?.plan);return !!p&&typeof d.id==='string'&&d.id.length>0&&Number.isFinite(d.started)&&Number.isInteger(d.pair)&&d.pair>=0&&d.pair<=2&&[0,1].includes(d.round)&&Number.isFinite(d.restUntil)&&Array.isArray(d.sets)&&d.sets.length===12&&d.sets.every(x=>validSet(x,p,true))&&new Set(d.sets.map(x=>`${x.pair}/${x.round}/${x.id}`)).size===12;}
function validateBackup(x){if(!x||x.version!==1||!Array.isArray(x.history)||x.history.length>20000||!x.history.every(validRecord)||new Set(x.history.map(s=>s.id)).size!==x.history.length||(x.draft!=null&&!validDraft(x.draft)))throw Error('Invalid or unsupported Rep20 backup.');return {version:1,history:x.history,draft:x.draft||null};}
const api={PLANS,E,WARM,LIMIT,REST,WARMUP,localDay,ordinal,streak,nextPlan,weekCount,previous,suggestion,makeDraft,phase,remaining,finishSet,record,validateBackup};if(typeof module==='object')module.exports=api;else root.Rep20=api;
})(globalThis);
