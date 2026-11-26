/* Small deterministic teaching models. These visualize algorithms; they do not execute Kotlin. */
const LABS = {
  'stack': {title:'괄호를 읽으며 스택 따라가기',question:'닫는 괄호를 만날 때 가장 최근의 여는 괄호가 필요한 이유는?',options:[['(())()','올바른 괄호'],['())(','중간에 짝이 없는 괄호']],build:stackFrames},
  'binary-search': {title:'Lower Bound의 경계 좁히기',question:'target 이상인 첫 위치는 어느 쪽 반구간에 남아 있을까요?',options:[['6','target = 6 · 중복 포함'],['12','target = 12 · 끝 다음 위치']],build:binaryFrames},
  'two-pointer': {title:'두 포인터와 슬라이딩 윈도우',question:'어느 끝을 움직여야 후보를 안전하게 줄일 수 있을까요?',options:[['pair','정렬 배열에서 합 10 찾기'],['window','길이 3인 연속 구간의 최대 합']],build:pointerFrames},
  'greedy': {title:'끝나는 시간이 빠른 구간부터 선택하기',question:'다음 선택의 공간을 많이 남기는 구간은 무엇일까요?',options:[['normal','겹치는 다섯 구간'],['touch','끝점이 맞닿는 구간']],build:greedyFrames},
  'dfs': {title:'DFS의 내려가기와 돌아오기',question:'4의 탐색이 끝나면 어디로 돌아가고, 어떤 이웃을 이어서 확인할까요?',options:[['tree','위 트리 · 왼쪽 이웃 먼저'],['reverse','위 트리 · 오른쪽 이웃 먼저'],['cycle','사이클이 있는 그래프']],build:dfsFrames},
  'bfs': {title:'BFS의 거리와 큐',question:'큐에 들어가는 순서와 처음 정해지는 거리는 어떻게 연결될까요?',options:[['tree','위 트리 · 1에서 출발'],['0','교차 간선 그래프 · A에서 출발'],['2','교차 간선 그래프 · C에서 출발']],build:bfsFrames},
  'dijkstra': {title:'다익스트라의 완화 과정',question:'간선 하나가 짧은 것과 출발점부터의 거리가 짧은 것은 같을까요?',options:[['normal','우회 경로가 더 싼 그래프'],['direct','직접 경로가 더 싼 그래프']],build:dijkstraFrames},
  'union-find': {title:'간선을 추가하며 연결 집합 합치기',question:'새 간선 양 끝이 이미 같은 집합이라면 무엇을 알 수 있을까요?',options:[['cycle','마지막 간선이 사이클 생성'],['connect','떨어진 두 집합 연결']],build:unionFrames},
  'backtracking': {title:'선택하고 되돌아오는 부분집합 탐색',question:'선택을 복원하고, 가지치기를 켜고 껐을 때 방문 상태 수를 비교해 보세요.',options:[['3','합 3 · 가지치기 ON'],['3-off','합 3 · 가지치기 OFF'],['4','합 4 · 가지치기 ON'],['4-off','합 4 · 가지치기 OFF'],['2','비교용 합 2 · 가지치기 ON'],['2-off','비교용 합 2 · 가지치기 OFF']],build:backtrackFrames},
  'complexity': {title:'입력 크기와 연산 수 비교',question:'N이 커지면 어떤 증가율에서 후보를 먼저 줄여야 할까요?',options:[['10','N = 10'],['1000','N = 1,000'],['100000','N = 100,000']],build:complexityFrames}
};
function labCell(label,value,state=''){return {label,value,state}}
function stackFrames(input){
 const frames=[],stack=[];
 frames.push({description:'여는 괄호의 위치를 저장합니다. 스택의 오른쪽이 top입니다.',cells:[...input].map((c,i)=>labCell(i,c)),extra:'스택: 비어 있음'});
 let bad=false;
 for(let i=0;i<input.length;i++){
  let note;
  if(input[i]==='('){stack.push(i);note=`${i}번 여는 괄호를 push합니다.`}
  else if(stack.length){const j=stack.pop();note=`닫는 괄호의 짝은 가장 최근 ${j}번입니다. top을 pop합니다.`}
  else{bad=true;note=`${i}번 닫는 괄호와 짝지을 여는 괄호가 없습니다. 여기서 실패합니다.`}
  frames.push({description:note,cells:[...input].map((c,j)=>labCell(j,c,j===i?'current':stack.includes(j)?'reference':j<i?'done':'')),extra:'스택: '+(stack.map(j=>j+'번 (').join(' | ')||'비어 있음')});
  if(bad)break;
 }
 frames.push({description:bad?'올바르지 않은 괄호입니다.':stack.length?'입력을 다 읽었지만 여는 괄호가 남아 있으므로 올바르지 않습니다.':'입력을 끝까지 읽었고 스택도 비어 있으므로 올바른 괄호입니다.',cells:stack.map(j=>labCell('남은 위치',j,'current')),extra:'각 문자를 한 번씩 처리: O(N) 시간, 최악 O(N) 공간.'});return frames;
}
function binaryFrames(raw){
 const target=Number(raw),arr=[1,3,6,6,8,11],frames=[];let lo=0,hi=arr.length;
 const cells=(mid)=>[...arr,'끝'].map((v,i)=>labCell(i,v,i===mid?'current':i>=lo&&i<hi?'reference':'done'));
 while(lo<hi){const mid=lo+Math.floor((hi-lo)/2);frames.push({description:`구간 [${lo}, ${hi})에서 mid = ${mid}. a[mid] = ${arr[mid]} ${arr[mid]>=target?'>=':'<'} ${target}. ${arr[mid]>=target?'첫 후보가 mid 또는 그 왼쪽에 있으므로 right = mid.':'mid까지는 답이 아니므로 left = mid + 1.'}`,cells:cells(mid),extra:`left = ${lo}, right = ${hi}. 닫힌 구간 탐색과 경계 규칙을 섞지 않습니다.`});if(arr[mid]>=target)hi=mid;else lo=mid+1}
 frames.push({description:`left == right == ${lo}. ${lo===arr.length?'모든 원소가 target보다 작아서 끝 다음 위치를 반환합니다.':`target 이상인 첫 값은 a[${lo}] = ${arr[lo]}입니다.`}`,cells:[...arr,'끝'].map((v,i)=>labCell(i,v,i===lo?'current':'done')),extra:`찾는 값의 존재 여부는 ${lo<arr.length?`a[${lo}] == ${target}인지`:'반환 인덱스가 배열 범위 안인지 먼저'} 추가 확인합니다.`});return frames;
}
function pointerFrames(mode){
 const frames=[];
 if(mode==='window'){
  const arr=[2,1,5,1,3,2],k=3;let sum=arr.slice(0,k).reduce((a,b)=>a+b,0),best=sum;
  for(let r=k-1;r<arr.length;r++){const l=r-k+1;if(r>=k){sum+=arr[r]-arr[l-1];best=Math.max(best,sum)}frames.push({description:r===k-1?`처음 ${k}개를 더해 초기 합 ${sum}을 만듭니다.`:`이전 왼쪽 값 ${arr[l-1]}을 빼고 새 오른쪽 값 ${arr[r]}을 더합니다. 합을 처음부터 다시 구하지 않습니다.`,cells:arr.map((v,i)=>labCell(i,v,i===r?'current':i>=l&&i<=r?'reference':'done')),extra:`현재 구간 [${l}, ${r}], 합 = ${sum}, 지금까지 최대 = ${best}`})}frames.push({description:`길이 3인 모든 구간을 확인했습니다. 최대 합은 ${best}입니다.`,cells:[],extra:'고정 길이 윈도우의 합 갱신은 O(1), 전체는 O(N). 음수가 있어도 이 갱신은 가능합니다.'});return frames;
 }
 const arr=[1,2,4,6,8,11],target=10;let l=0,r=arr.length-1;
 while(l<r){const sum=arr[l]+arr[r];frames.push({description:`${arr[l]} + ${arr[r]} = ${sum}. ${sum===target?'목표 합을 찾았습니다.':sum<target?'합이 작으므로 왼쪽 포인터를 올려 더 큰 값을 선택합니다.':'합이 크므로 오른쪽 포인터를 내려 더 작은 값을 선택합니다.'}`,cells:arr.map((v,i)=>labCell(i,v,i===l?'current':i===r?'reference':i<l||i>r?'done':'')),extra:`left = ${l}, right = ${r}, target = ${target}. 배열이 정렬되어 있다는 조건이 이동의 근거입니다.`});if(sum===target)break;if(sum<target)l++;else r--}return frames;
}
function greedyFrames(mode){
 const arr=(mode==='touch'?[[0,2],[2,3],[0,4],[3,5],[4,6]]:[[0,3],[1,2],[2,4],[3,5],[4,6]]).map((v,i)=>({s:v[0],e:v[1],name:String.fromCharCode(65+i)})).sort((a,b)=>a.e-b.e||a.s-b.s),frames=[];
 const accepted=[];let end=-Infinity;
 frames.push({description:'구간의 끝 시각으로 정렬합니다. 이 예제는 가중치 없이 선택하는 구간 개수의 최댓값을 구합니다.',cells:arr.map(v=>labCell(v.name,`[${v.s}, ${v.e})`)),extra:'끝 시각과 다음 시작 시각이 같으면 함께 선택할 수 있는 규칙입니다.'});
 arr.forEach((v,i)=>{const okay=v.s>=end;if(okay){accepted.push(v.name);end=v.e}frames.push({description:`${v.name}: 시작 ${v.s}. ${okay?'앞선 끝 시각과 겹치지 않아 선택합니다.':'이미 선택한 구간과 겹쳐 건너뜁니다.'}`,cells:arr.map((x,j)=>labCell(x.name,`[${x.s}, ${x.e})`,j===i?'current':accepted.includes(x.name)?'reference':j<i?'done':'')),extra:`선택한 구간: ${accepted.join(', ')}. 개수 ${accepted.length}, 마지막 끝 시각 ${end}.`})});frames.push({description:`${accepted.length}개 구간을 선택했습니다. 가장 일찍 끝내는 선택은 나머지 구간을 선택할 기회를 줄이지 않습니다.`,cells:[],extra:'구간마다 보상이 다르면 이 규칙이 최적을 보장하지 않습니다. 정렬 O(N log N) + 순회 O(N).'});return frames;
}
const LAB_GRAPH={nodes:['A','B','C','D','E','F'],edges:[[0,1],[0,2],[1,3],[2,3],[2,4],[3,5],[4,5]]};
const LAB_TREE={nodes:['1','2','3','4','5','6'],edges:[[0,1],[0,2],[1,3],[1,4],[2,5]],tree:true};
function graphNeighbors(graph,u){return graph.edges.flatMap(([a,b])=>a===u?[b]:b===u?[a]:[])}
function dfsFrames(mode){
 const graph=mode==='cycle'?LAB_GRAPH:LAB_TREE,visited=new Set(),finished=new Set(),stack=[],order=[],frames=[];
 function snapshot(description,event,u=-1){frames.push({description,event,current:u,stack:stack.slice(),order:order.slice(),graph,cells:graph.nodes.map((v,i)=>labCell(v,finished.has(i)?'완료':stack.includes(i)?'호출 중':'미방문',i===u?'current':stack.includes(i)?'reference':finished.has(i)?'done':'')),extra:'호출 스택 (오른쪽이 현재 호출): '+(stack.map(i=>graph.nodes[i]).join(' → ')||'비어 있음')+'\n처음 방문한 순서: '+(order.map(i=>graph.nodes[i]).join(' → ')||'아직 없음')})}
 snapshot('아직 호출한 함수가 없습니다. 시작 정점에서 visit을 호출할 준비를 합니다.','init');
 function visit(u){visited.add(u);stack.push(u);order.push(u);snapshot(graph.nodes[u]+'에 진입해 visited를 표시합니다. 이 호출은 아직 확인하지 않은 이웃을 기억합니다.','enter',u);
 const neighbors=graphNeighbors(graph,u);if(mode==='reverse')neighbors.reverse();
 for(const v of neighbors){if(visited.has(v)){snapshot(graph.nodes[v]+'은 이미 방문했습니다. 다시 호출하지 않고 다음 이웃으로 넘어갑니다.','skip',u);continue}snapshot(graph.nodes[u]+'에서 '+graph.nodes[v]+'로 내려갑니다. 현재 호출은 스택에 남아 기다립니다.','descend',u);visit(v);snapshot(graph.nodes[v]+'의 호출이 끝나 '+graph.nodes[u]+'로 돌아왔습니다. 다음 이웃을 이어서 확인합니다.','resume',u)}
 finished.add(u);stack.pop();snapshot(graph.nodes[u]+'의 모든 이웃을 확인했습니다. 이 호출을 스택에서 꺼내 반환합니다. 방문 표시는 지우지 않습니다.','return',u)}
 visit(0);snapshot('탐색 완료. 돌아오기는 호출을 마치는 것이며, 이미 방문한 정점을 미방문으로 되돌리는 동작이 아닙니다.','complete');return frames;
}
function bfsFrames(raw){
 const graph=raw==='tree'?LAB_TREE:LAB_GRAPH,start=raw==='tree'?0:Number(raw),dist=Array(graph.nodes.length).fill(null),q=[start],frames=[],order=[];dist[start]=0;
 const f=(description,current)=>({description,queue:q.slice(),order:order.slice(),cells:dist.map((d,i)=>labCell(graph.nodes[i],d===null?'·':d,i===current?'current':q.includes(i)?'reference':d!==null?'done':'')),graph,extra:'큐 (왼쪽에서 꺼냄): '+(q.map(i=>graph.nodes[i]).join(' , ')||'비어 있음')+'\n꺼낸 순서: '+(order.map(i=>graph.nodes[i]).join(' → ')||'아직 없음')});
 frames.push(f(`${graph.nodes[start]}를 발견한 즉시 방문 표시하고 거리 0으로 큐에 넣습니다.`,start));
 while(q.length){const u=q.shift();order.push(u);const discovered=[];for(const v of graphNeighbors(graph,u)){if(dist[v]===null){dist[v]=dist[u]+1;q.push(v);discovered.push(graph.nodes[v])}}frames.push(f(`${graph.nodes[u]}를 꺼내 이웃을 확인합니다. ${discovered.length?discovered.join(', ')+'를 처음 발견하여 거리 '+(dist[u]+1)+'로 큐에 넣습니다.':'새로 발견한 정점은 없습니다.'}`,u))}
 frames.push(f('큐가 비었습니다. 각 정점의 값은 출발점에서의 최소 간선 수입니다. 모든 간선의 이동 비용이 같기 때문에 최소 횟수와 연결됩니다.',-1));return frames;
}
function dijkstraFrames(mode){
 const graph={nodes:['A','B','C','D'],edges:[[0,1,mode==='normal'?7:1],[0,2,2],[2,1,1],[1,3,2],[2,3,8]],directed:true},dist=[0,Infinity,Infinity,Infinity],done=new Set(),frames=[],queue=[{vertex:0,cost:0}];
 const orderedQueue=()=>queue.slice().sort((a,b)=>a.cost-b.cost||a.vertex-b.vertex);
 const f=(description,u,event,currentCost=null)=>{
  const snapshot=orderedQueue().map(item=>({...item}));
  return {description,event,currentCost,queue:snapshot,cells:dist.map((v,i)=>labCell(graph.nodes[i],v===Infinity?'∞':v,i===u?'current':done.has(i)?'done':snapshot.some(item=>item.vertex===i)?'reference':'')),graph,extra:'꺼낸 후보 비용: '+(currentCost===null?'아직 없음':currentCost)+'\n우선순위 큐 (작은 비용부터): '+(snapshot.map(item=>`(${graph.nodes[item.vertex]}, ${item.cost})`).join(' , ')||'비어 있음')+'\n확정한 정점: '+([...done].map(i=>graph.nodes[i]).join(', ')||'없음')+'\n이 실습은 배열 정렬로 우선순위 큐의 선택 동작을 모델링합니다. 본문 Kotlin은 힙을 사용합니다.'};
 };
 frames.push(f('A의 거리만 0, 나머지는 ∞입니다. 후보 (A, 0)을 큐에 넣었습니다. 간선 비용은 모두 음수가 아닙니다.',0,'init'));
 while(queue.length){
  queue.sort((a,b)=>a.cost-b.cost||a.vertex-b.vertex);
  const current=queue.shift(),u=current.vertex;
  if(current.cost!==dist[u]){
   frames.push(f(`후보 (${graph.nodes[u]}, ${current.cost})를 꺼냈지만 최신 dist[${graph.nodes[u]}] = ${dist[u]}입니다. 낡은 후보이므로 이웃을 다시 확장하지 않고 건너뜁니다.`,u,'stale',current.cost));
   continue;
  }
  done.add(u);const changes=[];
  for(const [a,b,w]of graph.edges)if(a===u&&current.cost+w<dist[b]){
   const old=dist[b];dist[b]=current.cost+w;queue.push({vertex:b,cost:dist[b]});
   changes.push(`${graph.nodes[b]}: ${old===Infinity?'∞':old} → ${dist[b]} (새 후보 추가)`);
  }
  frames.push(f(`최소 비용 후보 (${graph.nodes[u]}, ${current.cost})가 최신 거리와 일치합니다. 이 정점을 확정하고 나가는 간선을 완화합니다. ${changes.length?changes.join(', '):'더 짧아지는 거리는 없습니다.'}`,u,'settle',current.cost));
 }
 frames.push(f(`큐가 비었습니다. A에서 D까지 최소 비용은 ${dist[3]}입니다. 더 좋은 거리를 발견해도 과거 후보는 큐에 남을 수 있고, 꺼낼 때 최신 거리와 비교해 제외합니다.`,-1,'complete'));return frames;
}
function unionFrames(mode){
 const nodes=['A','B','C','D'],edges=mode==='cycle'?[[0,1],[1,2],[0,2]]:[[0,1],[2,3],[1,3]],p=[0,1,2,3],frames=[];const find=x=>p[x]===x?x:find(p[x]);
 const f=(note,current,processed)=>({description:note,cells:p.map((_,i)=>labCell(nodes[i],'대표 '+nodes[find(i)],current.includes(i)?'current':'reference')),graph:{nodes,edges:processed},extra:'parent = ['+p.map(i=>nodes[i]).join(', ')+']. 화면은 대표를 표시합니다.'});
 frames.push(f('처음에는 각 정점이 별도 집합입니다.',[],[]));const processed=[];
 for(const [a,b]of edges){const ra=find(a),rb=find(b);if(ra===rb){frames.push(f(`${nodes[a]}와 ${nodes[b]}의 대표가 같습니다. 무방향 그래프에 이 간선을 추가하면 사이클이 생깁니다.`,[a,b],[...processed,[a,b]]))}else{p[rb]=ra;processed.push([a,b]);frames.push(f(`${nodes[a]}와 ${nodes[b]}는 다른 집합입니다. 대표를 연결해 하나의 집합으로 합칩니다.`,[a,b],[...processed]))}}
 return frames;
}
function backtrackFrames(raw){
 const target=Number(String(raw).split('-')[0]),pruningEnabled=!String(raw).endsWith('-off'),arr=[1,2,3],chosen=[],frames=[],answers=[];
 let visitedStates=0,prunedBranches=0;
 const fullTreeStates=2**(arr.length+1)-1;
 function frame(note,index,sum){frames.push({description:note,visitedStates,prunedBranches,pruningEnabled,answers:answers.slice(),cells:arr.map((v,i)=>labCell(i,v,i===index?'current':chosen.includes(i)?'reference':'done')),extra:`입력: [${arr.join(', ')}], 가지치기 ${pruningEnabled?'ON':'OFF'}\n선택: [${chosen.map(i=>arr[i]).join(', ')}], 합 = ${sum} / 목표 ${target}\n방문 상태 수 (재귀 진입): ${visitedStates} · 합 초과 제외: ${prunedBranches}\n찾은 답: ${answers.join(' ; ')||'아직 없음'}`})}
 function dfs(index,sum){
  visitedStates++;
  frame(index===arr.length?'모든 원소의 선택을 결정했습니다.':'다음 원소를 고르거나 건너뛰는 두 가지를 탐색합니다.',index,sum);
  if(pruningEnabled&&sum>target){
   prunedBranches++;
   frame(index<arr.length?'현재 합이 목표를 넘었습니다. 남은 원소가 모두 양수이므로 이 가지의 후속 선택은 탐색하지 않습니다.':'합이 목표를 넘는 마지막 상태입니다. 제외하지만 이미 리프이므로 방문 상태 수를 더 줄이지는 못합니다.',index,sum);
   return;
  }
  if(index===arr.length){if(sum===target){answers.push('['+chosen.map(i=>arr[i]).join(', ')+']');frame('목표 합인 부분집합을 찾았습니다.',index,sum)}return}
  chosen.push(index);frame(`${arr[index]}을 선택합니다.`,index,sum+arr[index]);dfs(index+1,sum+arr[index]);
  chosen.pop();frame(`${arr[index]} 선택을 취소해 원래 상태로 돌아옵니다. 이제 건너뛰는 가지를 탐색합니다.`,index,sum);dfs(index+1,sum);
 }
 dfs(0,0);
 const saved=fullTreeStates-visitedStates;
 frame(`탐색 완료. 답: ${answers.join(' ; ')||'없음'}. 방문 상태 ${visitedStates}개 (가지치기 없는 전체 ${fullTreeStates}개, ${saved}개 절약). ${saved===0&&pruningEnabled?'이 입력은 초과 판정이 리프에서 발생해 방문 수가 같습니다. 합 2의 ON/OFF를 비교하면 중간 가지치기의 효과를 볼 수 있습니다. ':''}음수가 섞이면 합 초과 가지치기를 그대로 사용할 수 없습니다.`,-1,0);
 return frames;
}
function complexityFrames(raw){
 const n=Number(raw),rows=[['log₂N',Math.log2(n)],['N',n],['N log₂N',n*Math.log2(n)],['N²',n*n],['2^N',n>100?'너무 커서 수치 표시 생략':Math.pow(2,n)]];
 return rows.map(([name,count],i)=>({description:`N = ${n.toLocaleString()}에서 ${name} 증가율의 대략적 크기입니다. 실제 실행 시간은 상수 비용, 언어, 환경과 구현에 따라 달라집니다.`,cells:rows.map(([label,value],j)=>labCell(label,typeof value==='number'?(Number.isInteger(value)?value.toLocaleString():value.toFixed(1)):value,j===i?'current':'')),extra:'이 수치는 초 단위 성능 예측이나 절대 통과 기준이 아닙니다. 실제 문제의 전이 수와 연산 비용을 함께 확인하세요.'}));
}
function labGraphMarkup(graph,cells){
 if(graph.tree)return treeMarkup(graph,cells);
 const n=graph.nodes.length;
 // Four-node diamond and six-node circle keep A–C from crossing node B.
 const positions=graph.positions|| (n===4?[{x:45,y:105},{x:180,y:30},{x:180,y:180},{x:315,y:105}]:graph.nodes.map((_,i)=>{const angle=-Math.PI/2+2*Math.PI*i/n;return {x:180+135*Math.cos(angle),y:105+76*Math.sin(angle)}}));
 const links=graph.edges.map(([a,b,w])=>{const p=positions[a],q=positions[b];const dx=q.x-p.x,dy=q.y-p.y,len=Math.hypot(dx,dy),ux=dx/len,uy=dy/len,ex=q.x-ux*20,ey=q.y-uy*20;const arrow=graph.directed?`<polygon points="${ex},${ey} ${ex-ux*9-uy*4},${ey-uy*9+ux*4} ${ex-ux*9+uy*4},${ey-uy*9-ux*4}" fill="#8f9eb6"/>`:'';const labelX=(p.x+q.x)/2-uy*13,labelY=(p.y+q.y)/2+ux*13;return `<line x1="${p.x+ux*19}" y1="${p.y+uy*19}" x2="${ex}" y2="${ey}" stroke="#c0cadb" stroke-width="2"/>${arrow}${w!==undefined?`<g><rect x="${labelX-12}" y="${labelY-10}" width="24" height="18" rx="3" fill="#fafbfe"/><text x="${labelX}" y="${labelY+3}" text-anchor="middle" class="lab-edge-label">${w}</text></g>`:''}`}).join('');
 const nodes=positions.map((p,i)=>{const state=cells[i]?.state||'';return `<g><circle cx="${p.x}" cy="${p.y}" r="18" class="graph-node ${state}"/><text x="${p.x}" y="${p.y+5}" text-anchor="middle" class="graph-node-label ${state}">${graph.nodes[i]}</text></g>`}).join('');
 return `<svg class="lab-graph" viewBox="0 0 360 210" role="img" aria-label="${graph.directed?'방향':'무방향'} 그래프. 간선 ${graph.edges.map(([a,b,w])=>graph.nodes[a]+(graph.directed?'에서 ':'와 ')+graph.nodes[b]+(w!==undefined?' 비용 '+w:'')).join(', ')}">${links}${nodes}</svg>`;
}
function treeLayout(graph){
 const positions=[],childNodes=new Set(graph.edges.map(e=>e[1]));let leaf=0,maxDepth=0;
 function place(i,depth){const children=graph.edges.filter(e=>e[0]===i).map(e=>e[1]);for(const c of children)place(c,depth+1);positions[i]={x:children.length?(positions[children[0]].x+positions[children.at(-1)].x)/2:55+leaf++*110,y:35+depth*85};maxDepth=Math.max(maxDepth,depth)}
 graph.nodes.forEach((_,i)=>{if(!childNodes.has(i))place(i,0)});return {positions,width:Math.max(330,leaf*110),height:80+maxDepth*85};
}
function treeMarkup(graph,cells=[]){
 const {positions,width,height}=treeLayout(graph);
 const safe=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const edges=graph.edges.map(([a,b])=>{const p=positions[a],q=positions[b];const dx=q.x-p.x,dy=q.y-p.y,length=Math.hypot(dx,dy),r1=graph.nodes[a].length>2?28:18,r2=graph.nodes[b].length>2?28:18;return `<line x1="${p.x+dx/length*r1}" y1="${p.y+dy/length*r1}" x2="${q.x-dx/length*r2}" y2="${q.y-dy/length*r2}" stroke="#c0cadb" stroke-width="2"/>`}).join('');
 const nodes=graph.nodes.map((label,i)=>{const p=positions[i],repeated=graph.repeated?.includes(i);return `<g class="tree-node ${repeated?'repeated':''} ${cells[i]?.state||''}"><circle cx="${p.x}" cy="${p.y}" r="${label.length>2?28:18}"/><text x="${p.x}" y="${p.y+5}" text-anchor="middle">${safe(label)}</text>${repeated?`<text class="repeat-label" x="${p.x}" y="${p.y+44}" text-anchor="middle">중복 계산</text>`:''}</g>`}).join('');
 return `<div class="tree-diagram" style="--tree-width:${Math.max(380,width)}px"><svg viewBox="0 0 ${width} ${height}" style="min-width:${width>380?width:0}px" role="img" aria-label="${safe(graph.caption||'트리')}. ${graph.edges.map(([a,b])=>safe(graph.nodes[a]+'에서 '+graph.nodes[b])).join(', ')}">${edges}${nodes}</svg></div>`;
}
function renderConceptTrees(root){
 root.querySelectorAll('.concept-tree').forEach(figure=>{
  if(figure.querySelector('.tree-diagram'))return;
  const list=figure.querySelector(':scope > ul');if(!list)return;
  const graph={nodes:[],edges:[],repeated:[],tree:true,caption:figure.querySelector('figcaption').textContent};
  function collect(li){const i=graph.nodes.length,label=li.querySelector(':scope > span');graph.nodes.push(label.textContent.split(' · ')[0]);if(label.classList.contains('repeated-state'))graph.repeated.push(i);for(const child of li.querySelectorAll(':scope > ul > li'))graph.edges.push([i,collect(child)]);return i}
  for(const li of list.children)collect(li);
  list.insertAdjacentHTML('beforebegin',treeMarkup(graph));list.classList.add('tree-text-alternative');
 });
}
function renderLabs(root){
 renderConceptTrees(root);
 root.querySelectorAll('[data-lab]').forEach(slot=>{
  const key=slot.dataset.lab,config=LABS[key];if(!config)return;
  slot.className='learning-lab';let frames=[],index=0;
  slot.innerHTML=`<div class="lab-header"><span>직접 확인하기</span><h4>${config.title}</h4></div><p class="lab-question">${config.question}</p><label class="lab-scenario">실습 예시 <select aria-label="${config.title} 예시">${config.options.map(([v,label])=>`<option value="${v}">${label}</option>`).join('')}</select></label><div class="lab-legend"><span>버건디: 현재 상태</span><span>블루: 참조·대기·선택 상태</span></div><div class="lab-visual"></div><div class="lab-description" aria-live="polite"></div><div class="lab-extra"></div><div class="lab-controls"><button class="btn" data-control="reset">처음부터</button><button class="btn" data-control="prev">이전 단계</button><button class="btn primary" data-control="next">다음 단계</button><span class="lab-step"></span></div>`;
  const q=s=>slot.querySelector(s);
  function draw(){const f=frames[index];q('.lab-visual').innerHTML=(f.graph?labGraphMarkup(f.graph,f.cells):'')+`<div class="lab-cells">${f.cells.map(c=>`<div class="lab-cell ${c.state}"><span>${c.label}</span><b>${c.value}</b></div>`).join('')}</div>`;q('.lab-description').textContent=f.description;q('.lab-extra').textContent=f.extra||'';q('.lab-step').textContent=`${index+1} / ${frames.length}`;q('[data-control="prev"]').disabled=index===0;q('[data-control="next"]').disabled=index===frames.length-1;}
  function reset(){frames=config.build(q('select').value);index=0;draw()}
  q('select').onchange=reset;q('[data-control="reset"]').onclick=()=>{index=0;draw()};q('[data-control="prev"]').onclick=()=>{index--;draw()};q('[data-control="next"]').onclick=()=>{index++;draw()};reset();
 });
}
