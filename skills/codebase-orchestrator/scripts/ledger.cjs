#!/usr/bin/env node
// Run in the selected project root. This helper never launches agents or executes project code.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const root = fs.realpathSync(process.cwd());
const names = ['OVERVIEW','COVERAGE','FINDINGS','FIX-PLAN','VERIFICATION'];
const states = new Set('OPEN CONFIRMED IN_PROGRESS FIXED VERIFIED REOPENED FALSE_POSITIVE DEFERRED'.split(' '));
const [cmd,...args] = process.argv.slice(2);
const rand = () => crypto.randomBytes(8).toString('hex');
const hash = x => crypto.createHash('sha256').update(x).digest('hex');
const now = () => new Date().toISOString();
function ensure(ok, msg) { if (!ok) throw Error(msg); }
function stat(f) {try{return fs.lstatSync(f)}catch(e){if(e.code==='ENOENT')return null;throw e}}
function folder(parent, part, create=true) {
  ensure(/^[a-zA-Z0-9_.-]+$/.test(part) && !/^\.{1,2}$/.test(part),'Bad directory component');
  const f=path.join(parent,part);
  if(create&&!stat(f)) fs.mkdirSync(f,{mode:0o700});
  const s=stat(f);
  ensure(s && s.isDirectory() && !s.isSymbolicLink(),'Missing or unsafe directory: '+part);
  return f;
}
function read(f) {
  const s=stat(f);
  ensure(s && s.isFile() && !s.isSymbolicLink() && s.nlink===1,'Unsafe or missing file: '+path.basename(f));
  return fs.readFileSync(f,'utf8');
}
function put(f,text) {fs.writeFileSync(f,text,{flag:'wx',mode:0o600});}
function once(f,text) {
  if(stat(f)) ensure(read(f)===text,'Snapshot conflict. Prior files were preserved.');
  else put(f,text);
}
function replace(f,value) {
  if(stat(f))read(f);
  const tmp=f+'.'+rand()+'.tmp';
  put(tmp,JSON.stringify(value,null,2)+'\n');
  fs.renameSync(tmp,f);
}
function records(base,init=false) {
  const files=names.map(n=>path.join(base,n+'.md'));
  const bodies=files.map((f,i)=>{
    if(init&&!stat(f))return null;
    const t=read(f);
    ensure(t.includes('codebase-v1'),'Incompatible record: '+names[i]);
    return t;
  });
  for(let i=0;i<files.length;i++) if(bodies[i]===null) {
    bodies[i]='# '+names[i]+'\n\n<!-- codebase-v1 -->\n';put(files[i],bodies[i]);
  }
  const contents=bodies[2].replace(/\r\n/g,'\n').replace(/^```[^\n]*\n[\s\S]*?^```[ \t]*$/gm,'');
  const issues={};
  for(const section of contents.split(/^##[ \t]+/m)){
    const m=/^(BUG-\d{3,})[ \t]*\|/.exec(section);
    if(!m)continue;
    const rows=[...section.matchAll(/^- Status:[ \t]*([A-Z_]+)[ \t]*$/gm)];
    ensure(rows.length===1 && states.has(rows[0][1]) && !(m[1] in issues),'Invalid ID or status: '+m[1]);
    issues[m[1]]=rows[0][1];
  }
  const count=Object.keys(issues).length;
  ensure((contents.match(/^\s*[-*]\s*\**Status\**:/gmi)||[]).length===count &&
    (contents.match(/^#{1,4}\s+\**BUG-\d+/gmi)||[]).length===count,'Malformed FINDINGS.md');
  return {bodies,issues, fingerprint:hash(JSON.stringify(bodies)),evidence:hash(bodies[4])};
}
function archive(base,s,stage,d) {
  const slot=folder(base,stage);
  names.forEach((n,i)=>once(path.join(slot,n+'.md'),d.bodies[i]));
  once(path.join(slot,'stage.json'),JSON.stringify({run:s.run,stage,round:s.round,issues:d.issues,hash:d.fingerprint},null,2)+'\n');
}
function display(s) {
  const {run,phase,cap,round,targets,token,child,roles,reason,issues,version,attempt}=s;
  const state=token?'IN_FLIGHT':phase==='end'?'ENDED':'READY';
  console.log(JSON.stringify({version,run,state,phase,cap,round,targets,token,attempt,child,roles,reason,issues},null,2));
}
function plan(n) {
  const [instance,model,effort]=args.slice(n,n+3);
  for(const x of [instance,model,effort])ensure(x && /^[a-zA-Z0-9][a-zA-Z0-9._:/+~-]{0,199}$/.test(x),'Expected public T3 model, instance and effort IDs');
  return {instance,model,effort};
}
function main(){
  ensure(['start','status','claim','sent','pause','finish','end'].includes(cmd),'Expected start, status, claim, sent, pause, finish or end');
  ensure(root!==path.parse(root).root && root!==fs.realpathSync(require('node:os').homedir()),'Choose the actual project folder');
  if(cmd==='status'&&!stat(path.join(root,'.code-review')))return console.log('No orchestrator run.');
  const base=folder(root,'.code-review',cmd==='start');
  const current=path.join(base,'orchestrator.json');
  const lock=path.join(base,'.orchestrator-write.lock');
  if(cmd==='status'){
    if(!stat(current))return console.log('No orchestrator run.');
    return display(JSON.parse(read(current)));
  }
  put(lock,JSON.stringify({pid:process.pid,time:now()}));
  try {
    let s=stat(current)?JSON.parse(read(current)):null;
    if(s)ensure(s.version===1&&s.project===hash(root)&&/^\d{4}-\d\d-\d\d\/\d\d-\d\d-\d\d-[a-f0-9]{16}$/.test(s.run),'Unknown checkpoint or project mismatch');
    let dir;
    if(cmd==='start'){
      ensure(!s||s.phase==='end','An unfinished run exists. Inspect status before resuming.');
      ensure(args.length===10 && /^[1-6]$/.test(args[0]),'Use cap 1..6 then three sets of instance, model, effort');
      const roles={review:plan(1),fix:plan(4),verify:plan(7)};
      const data=records(base,true);
      const dt=new Intl.DateTimeFormat('en-GB',{timeZone:'Africa/Cairo',year:'numeric',month:'2-digit',day:'2-digit',hourCycle:'h23',hour:'2-digit',minute:'2-digit',second:'2-digit'}).formatToParts(new Date());
      const part=k=>dt.find(x=>x.type===k).value;
      const day=['year','month','day'].map(part).join('-');
      const key=['hour','minute','second'].map(part).join('-')+'-'+rand();
      const parent=folder(folder(base,'runs'),day);
      dir=folder(parent,key);
      s={version:1,project:hash(root),run:day+'/'+key,started:now(),roles,cap:Number(args[0]),round:0,
        phase:'review',targets:[],issues:data.issues,fingerprint:data.fingerprint,evidence:data.evidence,
        attempt:0,token:null,child:null,previous:'',reason:'',history:[]};
      archive(dir,s,'00-before',data);
    } else {
      ensure(s&&s.phase!=='end'&&args[0]===s.run,'No matching active run');
      dir=s.run.split('/').reduce((a,b)=>folder(a,b,false),folder(base,'runs',false));
      const end=reason=>{s.phase='end';s.reason=reason;s.child=null;s.token=null;};
      if(cmd==='end'){
        ensure(args.length===2 && ['cancelled','conflict','blocked'].includes(args[1]),'Use cancelled, conflict or blocked after checking child status');
        s.history.push({phase:s.phase,token:s.token,child:s.child,event:args[1],at:now()});
        end(args[1]);
      } else if(cmd==='claim'){
        ensure(!s.token && args.length===2 && args[1]===s.phase,'Phase already claimed or stale command');
        ensure(records(base).fingerprint===s.fingerprint,'Records changed outside the run. Check for concurrent work.');
        if(s.phase==='fix'){ensure(s.round<s.cap,'Round limit reached');s.round++;}
        s.attempt++; s.token=String(s.attempt).padStart(2,'0')+'-'+s.phase+'-'+rand();
        s.child=null;s.reason='';s.claimedAt=now();
      } else {
        ensure(s.token && args[1]===s.token,'Wrong or already completed phase token');
        if(cmd==='sent'){
          ensure(args.length===3 && !s.child && /^[a-zA-Z0-9_.:/~-]{1,256}$/.test(args[2]),'Expected one child task ID');
          s.child=args[2];
        } else if(cmd==='pause'){
          s.reason='paused: reconcile the same phase and child before continuing';
        } else {
          ensure(cmd==='finish'&&args.length===3&&['pass','issues','blocked'].includes(args[2])&&s.child,'Missing child or outcome');
          const d=records(base), phase=s.phase, result=args[2];
          const list=(...spec)=>Object.keys(d.issues).filter(id=>spec.includes(d.issues[id])).sort();
          const find=list('CONFIRMED','REOPENED'), check=list('FIXED'), pending=list('OPEN','DEFERRED','IN_PROGRESS');
          const same=Object.keys(s.issues).every(id=>id in d.issues);
          const forged=phase!=='verify' && list('VERIFIED').some(id=>s.issues[id]!=='VERIFIED');
          const label=s.token.split('-').slice(0,2).join('-');
          archive(dir,s,label,d);
          s.history.push({stage:label,round:s.round,token:s.token,child:s.child,role:s.roles[phase],targets:s.targets,
            result,at:now(),hash:d.fingerprint,issues:d.issues});
          const evidenceOk=d.evidence!==s.evidence&&d.bodies[4].includes(s.token);
          const invalid=phase==='verify'&&s.targets.some(id=>!['VERIFIED','REOPENED'].includes(d.issues[id]));
          s.token=null;s.child=null;s.issues=d.issues;s.evidence=d.evidence;s.fingerprint=d.fingerprint;
          const next=(phase,ids)=>{s.phase=phase;s.targets=ids;s.reason='';};
          const failures=list('REOPENED').join(',');
          if(!same||forged||!evidenceOk)end('invalid or missing evidence');
          else if(result==='blocked')end('blocked');
          else if(phase==='verify'&&(check.length||invalid))end('inconclusive verification');
          else if(phase==='verify'&&failures&&failures===s.previous)end('same failures twice');
          else if(check.length)next('verify',check);
          else if(phase==='fix')end('no independent verification target');
          else if(find.length && s.round>=s.cap)end('round limit');
          else if(find.length)next('fix',find);
          else if(pending.length||result!=='pass')end('unresolved checks or decisions');
          else end('checks passed in scope');
          if(phase==='verify')s.previous=failures;
        }
      }
    }
    s.updated=now();
    replace(path.join(dir,'summary.json'),s);
    replace(current,s);
    display(s);
  }finally{fs.unlinkSync(lock);}
}
try{main()}catch(e){console.error('Orchestrator: '+e.message);process.exitCode=1;}
