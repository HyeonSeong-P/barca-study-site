/* Pure ranking shared by the bank UI and its behavioral tests. Mirrors recommend.py. */
(function(root){
 'use strict';
 const eligible=p=>Boolean(p.url)&&!['attachment-only','unverified'].includes(p.verification.status);
 const count=(profile,id)=>profile.problems[id]?.solve_count||0;
 function isHigh(p){
  const d=p.difficulty||'';
  if(p.platform==='BOJ')return /^(Gold|Platinum|Diamond|Ruby) [1-5]$/.test(d);
  if(p.platform==='PG')return /^Level \d+$/.test(d)&&Number(d.slice(6))>=3;
  return p.platform==='LC'&&d==='Hard';
 }
 function recommend(catalog,profile,options={}){
  const {limit=1,platform='',topic='',difficulty='',verifiedOnly=false,highOnly=false,balance=true,randomMode='weighted',previousIds=[],random=Math.random}=options;
  if(!['weighted','uniform'].includes(randomMode))throw new Error('알 수 없는 추첨 방식입니다.');
  if(!Number.isInteger(limit)||limit<1)throw new Error('추천 개수는 1 이상이어야 합니다.');
  const exposure={};
  const add=(p,n)=>p.topics.forEach(t=>exposure[t]=(exposure[t]||0)+n);
  Object.entries(profile.problems).forEach(([id,r])=>{if(catalog[id])add(catalog[id],r.solve_count)});
  let candidates=Object.values(catalog).filter(p=>eligible(p)&&(!verifiedOnly||p.difficulty!==null)&&(!platform||p.platform===platform)&&(!topic||p.topics.includes(topic))&&(!difficulty||p.difficulty===difficulty)&&(!highOnly||isHigh(p)));
  const result=[];
  while(candidates.length&&result.length<limit){
   const minimum=Math.min(...candidates.map(p=>count(profile,p.id)));
   let pool=candidates.filter(p=>count(profile,p.id)===minimum);
   const fresh=pool.filter(p=>!previousIds.includes(p.id));if(randomMode==='weighted'&&fresh.length)pool=fresh;
   const weights=pool.map(p=>{
    if(randomMode==='uniform')return 1;
    const average=p.topics.reduce((n,t)=>n+(exposure[t]||0),0)/p.topics.length;
    return p.frequency.score**2*(balance?1+1/(1+average):1);
   });
   let draw=random()*weights.reduce((a,b)=>a+b,0),p=pool[pool.length-1];
   for(let i=0;i<pool.length;i++){draw-=weights[i];if(draw<0){p=pool[i];break}}
   result.push({problem:p,solve_count:count(profile,p.id),topic_exposure:p.topics.reduce((n,t)=>n+(exposure[t]||0),0)/p.topics.length});
   candidates=candidates.filter(item=>item.id!==p.id);
   if(balance)add(p,1);
  }
  return result;
 }
 const api={recommend,count,eligible,isHigh};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
 else root.BarcaBankCore=api;
})(typeof globalThis!=='undefined'?globalThis:this);
