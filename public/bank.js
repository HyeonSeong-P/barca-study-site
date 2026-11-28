/* Static problem-bank screens. Recommendations never mutate solve records. */
(function(){
 'use strict';
 const $=id=>document.getElementById(id);
 const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const data=problemBank,core=BarcaBankCore,all=Object.values(data.problems);
 const platformName={BOJ:'백준',PG:'프로그래머스',LC:'LeetCode'};
 const options=(values,first)=>`<option value="">${first}</option>`+values.map(v=>`<option value="${esc(v)}">${esc(v)}</option>`).join('');
 const topics=[...new Set(all.flatMap(p=>p.topics))].sort((a,b)=>a.localeCompare(b,'ko'));
 const difficultyOrder=d=>{
  if(['Easy','Medium','Hard'].includes(d))return ['Easy','Medium','Hard'].indexOf(d);
  if(d.startsWith('Level '))return 10+Number(d.slice(6));
  const [tier,level]=d.split(' ');return 100+['Bronze','Silver','Gold','Platinum','Diamond','Ruby'].indexOf(tier)*5+(5-Number(level));
 };
 const difficulties=[...new Set(all.map(p=>p.difficulty).filter(Boolean))].sort((a,b)=>difficultyOrder(a)-difficultyOrder(b));
 let member='',page=1,picks=[],animation=null,drawVersion=0;
 try{const saved=localStorage.getItem('barca-bank-member');if(data.users[saved])member=saved}catch{}
 const memberOptions=`<option value="">사용자를 선택하세요</option><option value="ggamong">ggamong · hyeongseong-p</option><option value="chaemong">chaemong · blurrrr77</option>`;
 const memberControl=prefix=>`<div class="bank-member"><label for="${prefix}-member">누구의 풀이 기록을 볼까요?</label><select id="${prefix}-member">${memberOptions}</select><span id="${prefix}-member-summary">등록된 풀이 기록을 기준으로 추천합니다.</span></div>`;
 const filters=prefix=>`<label>플랫폼<select id="${prefix}-platform"><option value="">모든 플랫폼</option><option value="BOJ">백준</option><option value="PG">프로그래머스</option><option value="LC">LeetCode</option></select></label><label>난이도<select id="${prefix}-difficulty">${options(difficulties,'모든 난이도')}</select></label><label>유형<select id="${prefix}-topic">${options(topics,'모든 유형')}</select></label>`;
 const highControl=prefix=>`<label class="bank-check bank-wide"><input type="checkbox" id="${prefix}-high"> 고난이도만 <small>(백준 Gold+ · PG Lv.3+ · LC Hard)</small></label>`;
 const frequency=f=>`<span class="bank-frequency ${f.score===3?'high':''}">${esc(f.label)}</span>`;
 const note=`<details class="bank-note"><summary>출제 빈도와 풀이 기록은 어떻게 정했나요?</summary><p>빈도는 <a href="https://school.programmers.co.kr/learn/challenges?tab=algorithm_practice_kit" target="_blank" rel="noopener">프로그래머스 고득점 Kit</a>의 유형별 높음·보통·낮음 등급을 문제에 적용한 추정치입니다. 특정 문제나 회사의 출제 확률이 아닙니다. 복수 유형은 가장 높은 등급을 적용하고, 대응 유형이 없으면 중립값 ‘보통’을 사용합니다.</p><p>풀이 파일이 있는 문제는 최소 1회로 기록했고, 이후 명시적으로 기록한 재풀이를 더합니다. 수정·추천 횟수는 포함하지 않습니다. 기록은 저장소에 등록한 내용이며 온라인 채점 통과 여부를 뜻하지 않습니다. 백준 난이도는 solved.ac 티어 기준입니다. 직접 조회 제한으로 웹 자료에 명시된 티어를 대조했으며, 문제별 출처와 확인일을 보존합니다. 최신 티어와 차이가 있을 수 있습니다. 고난이도는 백준 Gold 이상 · 프로그래머스 Level 3 이상 · LeetCode Hard입니다. 문제 정보 조사일: ${esc(data.research_date)}.</p></details>`;
 $('workbook').innerHTML=`<div class="bank-page"><div class="lesson-meta">알고리즘 노트 <span> / </span> 문제집</div><h1>다음 도전을 골라보세요.</h1><p class="bank-intro">우리의 풀이와 새로 도전할 문제를 한곳에 모았습니다. 난이도와 유형을 살펴보고, 각자의 기록에 맞는 다음 문제를 찾아보세요.</p><div class="bank-stats">${['BOJ','PG','LC'].map(p=>`<div class="bank-stat"><b>${all.filter(q=>q.platform===p).length}<small>문제</small></b><span>${platformName[p]}</span></div>`).join('')}</div>${memberControl('book')}<form class="bank-form" id="book-filters"><label class="bank-wide">문제 검색<input type="search" id="book-search" placeholder="제목 또는 문제 번호" autocomplete="off"></label>${filters('book')}<label>풀이 횟수<select id="book-status"><option value="">모든 문제</option><option value="new">아직 안 푼 문제</option><option value="solved">1회 이상 푼 문제</option></select></label>${highControl('book')}</form><div class="bank-toolbar"><p id="book-result-count" role="status"></p><div><button type="button" class="btn" id="book-clear">필터 초기화</button> <a class="btn" href="#recommend">개인별 추천 받기 →</a></div></div><div class="bank-table-wrap" tabindex="0" role="region" aria-label="문제 목록 · 가로로 스크롤할 수 있습니다"><table class="bank-table"><thead><tr><th scope="col">문제</th><th scope="col">난이도</th><th scope="col">유형</th><th scope="col">빈도 추정</th><th scope="col">ggamong</th><th scope="col">chaemong</th></tr></thead><tbody id="book-rows"></tbody></table></div><nav class="bank-pagination" aria-label="문제 목록 페이지"><button class="btn" id="book-prev" type="button">← 이전</button><span id="book-page" aria-live="polite"></span><button class="btn" id="book-next" type="button">다음 →</button></nav>${note}</div>`;
 const ball='<img src="assets/football.svg" width="54" height="54" alt="" draggable="false">';
 $('recommend').innerHTML=`<div class="bank-page"><div class="lesson-meta">알고리즘 노트 <span> / </span> 오늘의 추천</div><h1>오늘의 상대는 어떤 문제일까요?</h1><p class="bank-intro">아직 만나지 않은 문제부터, 자주 나오는 유형과 덜 연습한 유형을 살펴 골라드릴게요. 준비됐다면 슛을 날려보세요.</p>${memberControl('pick')}<ol class="bank-priority" id="pick-priority" aria-label="추천 기준"><li>1. 적게 푼 문제</li><li>2. 빈도에 따른 확률 가중</li><li>3. 덜 연습한 유형에 가중</li><li>4. 무작위</li></ol><form class="bank-form" id="pick-filters"><label class="bank-wide">추첨 방식<select id="pick-mode"><option value="weighted">가중 추천</option><option value="uniform">완전 랜덤 · 풀이 횟수 우선</option></select></label><p id="pick-mode-help" class="bank-mode-help bank-wide">빈도와 덜 연습한 유형에 가중치를 주고, 직전 추천은 가능한 한 피합니다.</p>${filters('pick')}<label>추천 개수<select id="pick-count"><option value="1" selected>1문제</option><option value="3">3문제</option><option value="5">5문제</option><option value="8">8문제</option></select></label><label class="bank-check bank-wide"><input type="checkbox" id="pick-balance" checked> 덜 연습한 유형도 우선 추천</label><label class="bank-check bank-wide"><input type="checkbox" id="pick-verified"> 난이도가 확인된 문제만</label>${highControl('pick')}</form><div class="bank-pitch" id="bank-pitch"><div class="bank-impact" aria-hidden="true"></div><div class="bank-ball" id="bank-ball" aria-hidden="true">${ball}</div><div class="bank-pitch-caption"><span>NEXT CHALLENGE</span><b id="bank-pitch-message">사용자를 선택하고, 오늘의 도전에 슛!</b></div></div><div class="bank-draw-toolbar"><button type="button" class="btn primary" id="pick-draw" disabled>⚽ 슛! 추천 받기</button><p>추천만 받아서는 풀이 횟수가 바뀌지 않아요.</p></div><div class="bank-results-toolbar"><p id="pick-announcement" class="bank-notice" role="status" aria-live="polite"></p><label class="bank-show-toggle"><input type="checkbox" id="pick-show-topics"> 유형 표시</label></div><div id="pick-results" class="bank-results"><div class="bank-empty">사용자를 선택하면 개인 기록에 맞춰 추천할 수 있어요.</div></div>${note}<p class="bank-note">축구공 아이콘: <a href="https://github.com/twitter/twemoji/blob/master/assets/svg/26bd.svg" target="_blank" rel="noopener">Twemoji</a> · Twitter, Inc. 및 기여자 · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a> · 원본 사용</p></div>`;
 function changeMember(value){
  cancelDraw();member=data.users[value]?value:'';
  try{if(member)localStorage.setItem('barca-bank-member',member);else localStorage.removeItem('barca-bank-member')}catch{}
  for(const prefix of ['book','pick']){
   $(prefix+'-member').value=member;
   $(prefix+'-member-summary').textContent=member?`${member} · 등록 ${Object.keys(data.users[member].problems).length}문제 · 총 ${Object.values(data.users[member].problems).reduce((n,r)=>n+r.solve_count,0)}회 풀이`:'등록된 풀이 기록을 기준으로 추천합니다.';
  }
  $('book-status').disabled=!member;if(!member)$('book-status').value='';
  $('pick-draw').disabled=!member;page=1;renderBook();resetPicks();
 }
 function renderBook(){
  const q=$('book-search').value.trim().toLowerCase(),platform=$('book-platform').value,diff=$('book-difficulty').value,topic=$('book-topic').value,status=$('book-status').value;
  const filtered=all.filter(p=>(!q||`${p.id} ${p.number} ${p.title}`.toLowerCase().includes(q))&&(!platform||p.platform===platform)&&(!diff||p.difficulty===diff)&&(!topic||p.topics.includes(topic))&&(!$('book-high').checked||core.isHigh(p))&&(!status||!member||(status==='new'?core.count(data.users[member],p.id)===0:core.count(data.users[member],p.id)>0))).sort((a,b)=>a.platform.localeCompare(b.platform)||a.number-b.number);
  const pages=Math.max(1,Math.ceil(filtered.length/25));page=Math.min(page,pages);
  $('book-result-count').textContent=`전체 ${all.length}문제 중 ${filtered.length}문제${member?' · '+member+' 기록 기준':''}`;
  $('book-rows').innerHTML=filtered.length?filtered.slice((page-1)*25,page*25).map(p=>`<tr><td>${p.url?`<a class="bank-problem-title" href="${esc(p.url)}" target="_blank" rel="noopener">${esc(p.title)} ↗</a>`:esc(p.title)}<span class="bank-problem-id">${platformName[p.platform]} ${p.number}</span></td><td>${esc(p.difficulty||'미확인')}</td><td>${esc(p.topics.join(' · '))}</td><td>${frequency(p.frequency)}</td>${['ggamong','chaemong'].map(u=>`<td class="bank-count ${core.count(data.users[u],p.id)?'bank-solved':''}">${core.count(data.users[u],p.id)}회</td>`).join('')}</tr>`).join(''):'<tr><td colspan="6">조건에 맞는 문제가 없습니다. 필터를 바꿔보세요.</td></tr>';
  $('book-page').textContent=`${page} / ${pages}`;$('book-prev').disabled=page===1;$('book-next').disabled=page===pages;
 }
 function archiveLinks(p){
  return (data.users[member]?.problems[p.id]?.source_paths||[]).filter(path=>problems.some(q=>q.path===path)).map(path=>`<a href="#problem=${encodeURIComponent(path)}">내 풀이 다시 보기 →</a>`).join('');
 }
 function renderPicks(){
  $('pick-results').classList.toggle('bank-show-topics',$('pick-show-topics').checked);
  $('pick-results').innerHTML=picks.length?picks.map(({problem:p,solve_count:n},i)=>`<article class="bank-pick"><div class="bank-pick-rank" aria-label="추천 ${i+1}순위">${String(i+1).padStart(2,'0')}</div><div><h2><a href="${esc(p.url)}" target="_blank" rel="noopener">${esc(p.title)} ↗</a></h2><div class="bank-pick-meta"><span>${platformName[p.platform]} ${p.number}</span><span>${esc(p.difficulty||'난이도 미확인')}</span><span>${n===0?'첫 도전':n+'회 풀이'}</span><span>빈도 추정 ${frequency(p.frequency)}</span></div><div class="bank-inline-topics">${esc(p.topics.join(' · '))}</div><div class="bank-pick-links">${archiveLinks(p)}</div></div></article>`).join(''):'<div class="bank-empty">조건에 맞는 문제가 없어요. 플랫폼이나 난이도 조건을 바꿔보세요.</div>';
 }
 function cancelDraw(){
  drawVersion++;if(animation){animation.cancel();animation=null}
  $('bank-pitch').classList.remove('is-shooting','is-ready');$('bank-ball').removeAttribute('style');document.querySelectorAll('.bank-extra-ball').forEach(e=>e.remove());$('pick-results').removeAttribute('aria-busy');
  $('pick-draw').textContent='⚽ 슛! 추천 받기';$('pick-draw').disabled=!member;
 }
 function resetPicks(){
  picks=[];$('pick-announcement').textContent='';$('pick-results').innerHTML=`<div class="bank-empty">${member?'조건을 골랐다면, 슛으로 오늘의 문제를 만나보세요.':'사용자를 선택하면 개인 기록에 맞춰 추천할 수 있어요.'}</div>`;
  $('bank-pitch-message').textContent=member?`${member}, 오늘의 도전을 향해 슛!`:'사용자를 선택하고, 오늘의 도전에 슛!';
 }
 async function draw(){
  if(!member||animation)return;
  cancelDraw();const current=++drawVersion;
  let previousIds=[];try{previousIds=JSON.parse(localStorage.getItem('barca-bank-last:'+member)||'[]');if(!Array.isArray(previousIds))previousIds=[]}catch{}
  const selected=core.recommend(data.problems,data.users[member],{randomMode:$('pick-mode').value,previousIds,limit:Number($('pick-count').value),platform:$('pick-platform').value,topic:$('pick-topic').value,difficulty:$('pick-difficulty').value,verifiedOnly:$('pick-verified').checked,highOnly:$('pick-high').checked,balance:$('pick-balance').checked});
  $('pick-draw').disabled=true;$('pick-draw').textContent='추천이 날아오는 중…';$('pick-results').setAttribute('aria-busy','true');$('pick-announcement').textContent='오늘의 도전을 고르는 중입니다.';
  const pitch=$('bank-pitch');pitch.classList.remove('is-ready');
  const balls=[];
  const size=Math.min(54,(pitch.clientWidth-40-(selected.length-1)*10)/Math.max(1,selected.length));
  for(let i=0;i<selected.length;i++){
   const ball=i===0?$('bank-ball'):$('bank-ball').cloneNode(true);
   if(i){ball.removeAttribute('id');ball.classList.add('bank-extra-ball');pitch.append(ball)}
   ball.style.width=ball.style.height=size+'px';
   ball.style.left=`calc(50% + ${(i-(selected.length-1)/2)*(size+10)-size/2}px)`;
   ball.style.top=(23+(54-size)/2)+'px';balls.push(ball);
  }
  if(selected.length&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&$('bank-ball').animate){
   pitch.classList.add('is-shooting');$('bank-pitch-message').textContent='다음 도전이 날아옵니다.';
   const distance=pitch.clientWidth/2+75;
   const shots=balls.map((ball,i)=>ball.animate([
    {transform:`translate(${-distance}px,20px) rotate(-280deg) scale(.65)`,opacity:0,offset:0},
    {transform:`translate(${-distance*.8}px,12px) rotate(-220deg) scale(.8)`,opacity:1,offset:.12},
    {transform:'translate(10px,-3px) rotate(12deg) scale(1.12)',opacity:1,offset:.74},
    {transform:'translate(-3px,1px) rotate(-3deg) scale(.97)',opacity:1,offset:.88},
    {transform:'translate(0,0) rotate(0deg) scale(1)',opacity:1,offset:1}
   ],{duration:720,delay:i*90,easing:'cubic-bezier(.16,.75,.25,1)',fill:'both'}));
   animation={cancel:()=>shots.forEach(shot=>shot.cancel())};
   try{await Promise.all(shots.map(shot=>shot.finished))}catch{return}
  }
  if(current!==drawVersion)return;
  picks=selected;try{if(picks.length&&$('pick-mode').value==='weighted')localStorage.setItem('barca-bank-last:'+member,JSON.stringify(picks.map(r=>r.problem.id)))}catch{}renderPicks();pitch.classList.remove('is-shooting');pitch.classList.toggle('is-ready',picks.length>0);
  $('bank-pitch-message').textContent=picks.length?`${member}의 다음 도전 ${picks.length}문제, 도착!`:'조건을 바꾸고 다시 도전해보세요.';
  $('pick-announcement').textContent=picks.length?`${member}에게 ${picks.length}문제를 추천했습니다.${picks.length<Number($('pick-count').value)?' 조건에 맞는 후보가 부족해 가능한 문제만 골랐습니다.':''}`:'조건에 맞는 문제가 없습니다.';
  $('pick-results').removeAttribute('aria-busy');$('pick-draw').disabled=false;$('pick-draw').textContent='⚽ 한 번 더 슛!';
  if(animation){animation.cancel();animation=null}
 }
 for(const prefix of ['book','pick'])$(prefix+'-member').onchange=e=>changeMember(e.target.value);
 $('book-filters').onsubmit=e=>e.preventDefault();$('pick-filters').onsubmit=e=>e.preventDefault();
 $('book-filters').oninput=()=>{page=1;renderBook()};$('book-filters').onchange=()=>{page=1;renderBook()};
 $('book-prev').onclick=()=>{page--;renderBook()};$('book-next').onclick=()=>{page++;renderBook()};
 $('book-clear').onclick=()=>{$('book-filters').reset();page=1;renderBook()};
 function updateMode(){
  const uniform=$('pick-mode').value==='uniform';
  $('pick-balance').disabled=uniform;
  $('pick-mode-help').textContent=uniform?'필터를 통과한 문제 중 가장 적게 푼 문제들을 균등 추첨합니다. 빈도·유형·직전 추천은 반영하지 않아 같은 문제가 다시 나올 수 있습니다.':'빈도와 덜 연습한 유형에 가중치를 주고, 직전 추천은 가능한 한 피합니다.';
  $('pick-priority').innerHTML=uniform?'<li>1. 필터 적용</li><li>2. 가장 적게 푼 문제</li><li>3. 동일한 확률로 추첨</li>':'<li>1. 적게 푼 문제</li><li>2. 빈도에 따른 확률 가중</li><li>3. 덜 연습한 유형에 가중</li><li>4. 직전 추천 피하기</li>';
 }
 $('pick-filters').onchange=()=>{cancelDraw();updateMode();resetPicks()};$('pick-show-topics').onchange=()=>$('pick-results').classList.toggle('bank-show-topics',$('pick-show-topics').checked);
 $('pick-draw').onclick=draw;
 $('nav-workbook').onclick=()=>{location.hash='workbook'};$('nav-recommend').onclick=()=>{location.hash='recommend'};
 window.BarcaBank={leave:cancelDraw};
 updateMode();changeMember(member);
})();
