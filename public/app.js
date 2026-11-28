const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let previous='concept',returnScroll=0,currentLesson='dp',category='전체',tocObserver;
let routeInProgress=false,lastRoute='',returnUrl='#lesson=dp';
const routeScrolls=new Map();
const categoryNames=['전체','DP','그래프·탐색','정렬·탐색','자료구조','그리디','기타'];
function view(name){document.body.dataset.view=name;for(const id of ['concept','library','detail','workbook','recommend'])$(id).classList.toggle('hidden',id!==name);$('nav-concept').classList.toggle('active',name==='concept');$('nav-problems').classList.toggle('active',name==='library'||name==='detail');for(const section of ['workbook','recommend'])$('nav-'+section).classList.toggle('active',name===section);if(name!=='recommend')window.BarcaBank?.leave();if(['concept','library'].includes(name))previous=name;document.body.classList.remove('menu-open');$('menu-toggle').setAttribute('aria-expanded','false')}
$('nav-concept').onclick=()=>{navigateView('concept');window.scrollTo(0,0)};
$('nav-problems').onclick=()=>{navigateView('library');window.scrollTo(0,0)};
$('menu-toggle').onclick=()=>{const on=document.body.classList.toggle('menu-open');$('menu-toggle').setAttribute('aria-expanded',String(on))};
$('count').textContent=problems.length;$('total').textContent=problems.length;const distinctCount=new Set(problems.map(p=>p.problemId)).size;$('archive-summary').textContent=`서로 다른 ${distinctCount}문제 · ${problems.length}개 풀이 파일 · ${problems.reduce((n,p)=>n+p.versions.length,0)}개 코드 변형. 해설 완성과 실행 검증은 별도로 표시합니다.`;
function explanation(p,v=p.versions[0]){return problemNotes.find(n=>n.path===p.path&&n.sha256===v.sha256)}
function hasExplanation(p){return p.versions.some(v=>(!$('branch').value||v.branches.includes($('branch').value))&&explanation(p,v)?.status==='complete')}
function editorialLabel(p){const vs=p.versions.filter(v=>!$('branch').value||v.branches.includes($('branch').value));const done=vs.filter(v=>explanation(p,v)?.status==='complete').length;return done===vs.length?'해설 완성':done?'일부 버전 해설':vs.some(v=>explanation(p,v))?'검토 필요':'코드 열람'}
function row(p){const b=document.createElement('button');b.className='problem';b.innerHTML=`<b>${esc(p.title)} <span class="tag">${editorialLabel(p)}</span></b><span class="small muted">${esc(p.path.split('/').pop().replace('.kt',''))} · ${esc(p.category)} · ${esc(p.author)}</span>`;b.onclick=()=>openProblem(p);return b;}
function render(){const q=$('search').value.toLowerCase();const list=problems.filter(p=>(p.title+' '+p.path+' '+p.category).toLowerCase().includes(q)&&(category==='전체'||group(p)===category)&&(!$('explained-only').checked||!!hasExplanation(p))&&(!$('author').value||p.author===$('author').value)&&(!$('branch').value||p.versions.some(v=>v.branches.includes($('branch').value))));$('problem-list').replaceChildren(...list.map(row));$('result-count').textContent=`${list.length}개 풀이${list.length?'':' · 검색 조건을 바꿔보세요.'}`;}
function chips(){$('category-chips').replaceChildren(...categoryNames.map(name=>{const b=document.createElement('button');b.className='chip'+(name===category?' active':'');b.textContent=name;b.setAttribute('aria-pressed',name===category);b.onclick=()=>{category=name;chips();render()};return b}))}
for(const id of ['search','author','branch','explained-only'])$(id).addEventListener('input',render);
$('clear-filters').onclick=()=>{category='전체';$('search').value='';$('author').value='';$('branch').value='';$('explained-only').checked=false;chips();render()};
$('browse-all').onclick=()=>{category=currentLesson==='dp'?'DP':'전체';chips();render();navigateView('library');window.scrollTo(0,0);$('search').focus()};
$('related-list').replaceChildren(...problems.filter(p=>hasExplanation(p)&&p.category==='DP').slice(0,6).map(row));
function readStatus(path){try{return localStorage.getItem('barca-review:'+path)||'다시 풀기'}catch{return '다시 풀기'}}
let step=1,limit=10;let dp=[],parents=[];
function calculate(){dp=Array(limit+1).fill(0);parents=Array(limit+1).fill(0);for(let i=2;i<=limit;i++){let prev=i-1;for(const d of [2,3])if(i%d===0&&dp[i/d]<dp[prev])prev=i/d;parents[i]=prev;dp[i]=dp[prev]+1}}
function trace(){const deps=step===1?[]:[step-1,...[2,3].filter(d=>step%d===0).map(d=>step/d)];$('cells').innerHTML=dp.slice(1).map((v,i)=>`<div class="cell ${i+1===step?'current':''} ${deps.includes(i+1)?'dependency':''} ${i+1>step?'pending':''}"><label>${i+1}</label><div>${i+1<=step?v:'·'}</div></div>`).join('');$('candidates').innerHTML=step===1?'':[{label:'1 빼기',prev:step-1},... [2,3].map(d=>({label:d+'로 나누기',prev:step%d===0?step/d:null}))].map(c=>`<div class="candidate ${c.prev===null?'inactive':dp[c.prev]+1===dp[step]?'best':''}">${c.label}: ${c.prev===null?'나누어떨어지지 않아 제외':`dp[${c.prev}] + 1 = ${dp[c.prev]} + 1 = ${dp[c.prev]+1}`}</div>`).join('');$('trace-text').textContent=step===1?'dp[1] = 0. 1은 이미 목표이므로 연산이 필요 없습니다.':`후보의 최솟값을 택하면 dp[${step}] = ${dp[step]}입니다. ${step}을 1로 바꾸는 데 필요한 최소 연산은 ${dp[step]}회입니다.`;$('step-label').textContent=`${step} / ${limit} 상태`;$('prev').disabled=step===1;$('next').disabled=step===limit;let path=[limit];while(path.at(-1)>1)path.push(parents[path.at(-1)]);$('optimal-path').textContent=step===limit?`최적 경로 하나: ${path.join(' → ')} · 총 ${dp[limit]}회`:'';}
$('prev').onclick=()=>{step--;trace()};$('next').onclick=()=>{step++;trace()};$('reset').onclick=()=>{step=1;trace()};$('apply-input').onclick=()=>{const n=Number($('trace-input').value);if(!Number.isInteger(n)||n<2||n>30){$('trace-input').setCustomValidity('2부터 30까지의 정수를 입력하세요.');$('trace-input').reportValidity();return}limit=n;step=1;calculate();trace()};$('trace-input').oninput=()=>$('trace-input').setCustomValidity('');
function addCopyButtons(root){root.querySelectorAll('pre').forEach(pre=>{if(pre.querySelector('button'))return;const btn=document.createElement('button');btn.className='copy-code';btn.textContent='복사';btn.onclick=async()=>{try{await navigator.clipboard.writeText(pre.querySelector('code').textContent);btn.textContent='복사됨'}catch{btn.textContent='복사 실패'}};pre.append(btn)})}
function loadLesson(id,updateHash=true){
 const lesson=lessons.find(l=>l.id===id)||lessons.find(l=>l.id==='dp');currentLesson=lesson.id;
 for(const widget of ['trace','related'])$('widget-storage').append($(widget));
 $('lesson-body').innerHTML=`<div class="lesson-meta">알고리즘 노트 <span> / </span> ${esc(lesson.title)} <span class="tag">학습 가이드 · 실습</span></div>`+lesson.html;
 if(lesson.id==='dp'){$('trace-slot').append($('trace'));$('related-slot').append($('related'));}
 $('lesson-nav').querySelectorAll('button').forEach(b=>{const active=b.dataset.lesson===lesson.id;b.classList.toggle('active',active);if(active)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
 const headings=[...$('lesson-body').querySelectorAll('h2')];headings.forEach((h,i)=>{h.id=lesson.id+'-section-'+i});
 $('toc-links').innerHTML=headings.map(h=>`<a href="#lesson=${lesson.id}&section=${h.id}">${esc(h.textContent)}</a>`).join('');
 if(tocObserver)tocObserver.disconnect();tocObserver=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){$('toc-links').querySelectorAll('a').forEach(a=>a.classList.toggle('active',a.getAttribute('href').endsWith('section='+e.target.id)))}},{rootMargin:'-90px 0px -65% 0px'});headings.forEach(h=>tocObserver.observe(h));
 addCopyButtons($('lesson-body'));renderLabs($('lesson-body'));
 $('lesson-body').querySelectorAll('.quiz-answer').forEach(b=>b.onclick=()=>{$('quiz-feedback').textContent=b.dataset.correct==='true'?'맞습니다. 10에서는 9와 5의 답만 직접 참조합니다.':'10은 3으로 나누어떨어지지 않습니다. 나눗셈의 조건을 다시 확인해 보세요.'});
 view('concept');if(updateHash){history.pushState(null,'','#lesson='+lesson.id);lastRoute=location.hash;}window.scrollTo(0,0);document.title=lesson.title+' — Barca';
}
$('lesson-nav').replaceChildren(...lessons.map(l=>{const b=document.createElement('button');b.dataset.lesson=l.id;b.textContent=l.title;b.onclick=()=>loadLesson(l.id);return b}));
window.addEventListener('hashchange',routeLocation);
window.addEventListener('popstate',routeLocation);
render();chips();calculate();trace();loadLesson('dp',false);routeLocation();

function openProblem(p){
 if(!routeInProgress){if(document.body.dataset.view!=='detail'){returnUrl=location.hash||'#lesson='+currentLesson;returnScroll=window.scrollY}routeScrolls.set(location.hash,window.scrollY);history.pushState({barcaProblem:true,fromProblem:document.body.dataset.view==='detail'},'','#problem='+encodeURIComponent(p.path));lastRoute=location.hash;}
 view('detail');document.title=p.title+' — Barca';
 const initial=p.versions.findIndex(v=>$('branch').value?v.branches.includes($('branch').value):v.refs.includes('WORKTREE'));let selected=initial<0?0:initial;
 $('detail').innerHTML=`<button class="btn back" id="back">${history.state?.fromProblem?'이전 풀이로 돌아가기':returnUrl==='#recommend'?'추천 목록으로 돌아가기':returnUrl==='#workbook'?'문제집으로 돌아가기':previous==='concept'?'개념 학습으로 돌아가기':'검색 결과로 돌아가기'}</button><article class="problem-reading prose"><div class="lesson-meta">${esc(p.author)} / ${esc(p.category)}</div><h1 id="problem-title">${esc(p.title)}</h1><div class="toolbar">${p.url?`<a id="problem-original" class="btn" href="${esc(p.url)}" target="_blank" rel="noopener">문제 원문</a>`:''}<label for="review-status">복습 상태</label><select id="review-status"><option>다시 풀기</option><option>복습 중</option><option>이해함</option></select></div><label for="version">원본 브랜치 · 같은 코드는 함께 표시</label><select id="version" class="problem-version">${p.versions.map((v,i)=>`<option value="${i}">${esc(v.refs.join(' · '))}</option>`).join('')}</select><div id="problem-article"></div></article>`;
 $('back').onclick=returnFromProblem;$('version').value=selected;
 function display(){const v=p.versions[selected],n=explanation(p,v),others=problems.filter(o=>o.path!==p.path&&o.problemId===p.problemId);
 $('problem-title').textContent=v.title||p.title;document.title=(v.title||p.title)+' — Barca';if($('problem-original')){$('problem-original').href=v.url||p.url;$('problem-original').classList.toggle('hidden',!v.url&&!p.url)}
 const status=n?(n.status==='complete'?'해설 완성':'검토 필요 · 원본 주의점 확인'):(problemNotes.some(n=>n.path===p.path)?'코드 변경 · 해설 갱신 필요':'코드만 열람 가능');
 $('problem-article').innerHTML=`<p class="small muted">${esc(p.path)}<br>원본 SHA-256 ${esc(v.sha256.slice(0,16))} · <strong>${status}</strong></p><h2>문제 이해하기</h2>${n?n.understanding:'<p>이 구현의 학습 해설은 아직 준비되지 않았습니다. 원문 문제와 아래 원본 코드를 확인해 주세요.</p>'}<div class="solution-start"><b>먼저 생각하고, 다시 풀 때 확인하기</b><p>${n?esc(n.question):'어떤 정보를 저장하며, 한 번의 반복 후 무엇이 보장되는지 설명할 수 있나요?'}</p><button class="btn primary" id="reveal-solution" aria-expanded="false" aria-controls="solution-body">풀이 읽기</button></div><div id="solution-body" class="hidden"><h2>풀이 떠올리기</h2>${n?n.idea:'<p>해설 미작성 상태입니다.</p>'}<h2>풀이 따라가기</h2>${n?n.walkthrough:''}${n?.trace?.length?traceMarkup(n.trace):''}<h3>이 버전의 실제 Kotlin 코드</h3><pre><code id="problem-code"></code></pre><h2>돌아보기</h2>${n?n.reflection:'<p>정당성과 복잡도를 별도로 검토해야 합니다.</p>'}${n?.concepts?.length?`<p>관련 개념: ${n.concepts.map(id=>{const l=lessons.find(l=>l.id===id);return l?`<a href="#lesson=${esc(id)}">${esc(l.title)}</a>`:''}).join(' · ')}</p>`:''}${others.length?`<h3>같은 문제의 다른 구현</h3>${others.map(o=>`<p><a href="#problem=${encodeURIComponent(o.path)}">${esc(o.author+' / '+o.path)}</a></p>`).join('')}`:''}${n?.sources?.length?`<h3>근거와 확인 범위</h3><ul>${n.sources.map(s=>`<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.url)}</a> — ${esc(s.note)}</li>`).join('')}</ul>`:''}<p class="source-note">교육용 첫 접근은 이 사이트에서 구성한 설명이며 작성자의 사고 기록이 아닙니다. 해설은 위 원본 해시에 연결됩니다. 개선안은 원본과 구분해 읽어 주세요. ${n?'검토: '+esc(n.review?.method||'구현 대조 · 전체 입력 정답 보증 아님'):''}<br>${verificationMarkup(p,v)}</p></div>`;
 $('problem-code').textContent=v.code;if(!n)$('reveal-solution').textContent='원본 코드 보기';
 $('reveal-solution').onclick=()=>{const expanded=$('reveal-solution').getAttribute('aria-expanded')!=='true';$('solution-body').classList.toggle('hidden',!expanded);$('reveal-solution').setAttribute('aria-expanded',String(expanded));$('reveal-solution').textContent=expanded?(n?'풀이 접기':'원본 코드 접기'):(n?'풀이 읽기':'원본 코드 보기')};
 if(n?.trace?.length)wireTrace(n.trace);addCopyButtons($('problem-article'));
 }
 $('version').onchange=e=>{selected=Number(e.target.value);display()};
 $('review-status').value=readStatus(p.path);$('review-status').onchange=e=>{try{localStorage.setItem('barca-review:'+p.path,e.target.value)}catch{}};
 display();window.scrollTo(0,0);
}
function traceMarkup(rows){return `<section class="learning-lab" aria-label="원본 상태 추적"><h3>작은 입력 따라가기</h3><p>다음 단계에서 바뀔 값을 먼저 예상하세요. 저장된 예시 상태를 이동하며 살펴봅니다.</p><div class="table-scroll"><table><thead><tr><th>단계</th><th>실제 구현의 상태</th></tr></thead><tbody>${rows.map((r,i)=>`<tr data-trace-row="${i}"><th>${esc(r.label)}</th><td>${esc(typeof r.state==='string'?r.state:JSON.stringify(r.state))}</td></tr>`).join('')}</tbody></table></div><p id="problem-trace-state" aria-live="polite"></p><div class="toolbar"><button class="btn" id="problem-trace-reset">처음부터</button><button class="btn" id="problem-trace-prev">이전 상태</button><button class="btn primary" id="problem-trace-next">다음 상태</button></div></section>`}
function wireTrace(rows){let i=0;function draw(){$('detail').querySelectorAll('[data-trace-row]').forEach((r,j)=>{r.hidden=j>i;r.classList.toggle('trace-current',j===i)});$('problem-trace-state').textContent=`${i+1} / ${rows.length} · ${rows[i].label}`;$('problem-trace-prev').disabled=i===0;$('problem-trace-next').disabled=i===rows.length-1}for(const [id,delta] of [['prev',-1],['next',1]])$('problem-trace-'+id).onclick=()=>{i+=delta;draw()};$('problem-trace-reset').onclick=()=>{i=0;draw()};draw()}
function verificationMarkup(p,v){const records=typeof kotlinVerification==='undefined'?[]:kotlinVerification;const results=records.filter(r=>r.path===p.path&&r.sha256===v.sha256);return results.length?results.map(r=>`<span><strong>${esc(({pass:'선택 사례 통과',passed:'선택 사례 통과',failed:'기대값 불일치', 'known-failure':'원본 오류 재현', 'scope-limited':'검증 범위 제한'})[r.status]||'실행 기록')}</strong> · ${esc(r.summary||'')}</span>${r.cases?.length?`<span class="verification-cases">${r.cases.map(c=>`<span>입력 ${esc(typeof c.input==='string'?c.input:JSON.stringify(c.input))} · 기대 ${esc(typeof c.expected==='string'?c.expected:JSON.stringify(c.expected))} · 실제 ${esc(typeof c.actual==='string'?c.actual:JSON.stringify(c.actual))}${c.kind?' · '+esc(c.kind):''}</span>`).join('')}</span>`:''}`).join('<br>'):'이 원본 버전의 Kotlin 실행 검증 기록 없음 · 상태표는 학습용 추적입니다.'}

function group(p){
 const c=p.category.toLowerCase();
 if(/dp|동적|다이나믹|메모|미니맥스/.test(c))return 'DP';
 if(/다익스트라|플로이드|그래프|dfs|bfs|유니온|최단|백트래킹|위상|크루스칼|탐색/.test(c)&&!/이진|이분|완전|순차/.test(c))return '그래프·탐색';
 if(/정렬|이진|이분|투.?포인터|슬라이딩/.test(c))return '정렬·탐색';
 if(/해시|hash|스택|stack|큐|queue|배열|리스트|덱/.test(c))return '자료구조';
 if(/그리디|탐욕/.test(c))return '그리디';
 return '기타';
}
function navigateView(name){view(name);history.pushState(null,'',name==='concept'?'#lesson='+currentLesson:'#library');lastRoute=location.hash;document.title=name==='library'?'문제 아카이브 — Barca':lessons.find(l=>l.id===currentLesson).title+' — Barca';}
function returnFromProblem(){if(history.state?.barcaProblem){history.back();return}const scroll=returnScroll;lastRoute='';history.replaceState(null,'',returnUrl);routeLocation();window.scrollTo(0,scroll);}
function routeLocation(){
 if(lastRoute===location.hash)return;lastRoute=location.hash;routeInProgress=true;
 try{
 const params=new URLSearchParams(location.hash.slice(1));
 if(params.has('problem')){const p=problems.find(p=>p.path===params.get('problem'));if(p){if(document.body.dataset.view!=='detail')returnUrl=previous==='concept'?'#lesson='+currentLesson:'#library';openProblem(p)}return;}
 if(location.hash==='#workbook'||location.hash==='#recommend'){const name=location.hash.slice(1);view(name);document.title=(name==='workbook'?'문제집':'오늘의 추천')+' — Barca';window.scrollTo(0,0);return;}
 if(location.hash==='#library'){view('library');document.title='문제 아카이브 — Barca';window.scrollTo(0,routeScrolls.get(location.hash)||0);return;}
 if(params.has('lesson')){const id=params.get('lesson');if(currentLesson!==id||document.body.dataset.view!=='concept')loadLesson(id,false);const section=params.get('section');if(section){const target=document.getElementById(section);if(target)target.scrollIntoView({block:'start'})}else if(routeScrolls.has(location.hash))window.scrollTo(0,routeScrolls.get(location.hash))}
 }finally{routeInProgress=false;}
}
document.addEventListener('click',event=>{const a=event.target.closest('a[href^="#problem="]');if(!a)return;const path=decodeURIComponent(a.getAttribute('href').slice(9));const p=problems.find(p=>p.path===path);if(!p)return;event.preventDefault();openProblem(p)});
