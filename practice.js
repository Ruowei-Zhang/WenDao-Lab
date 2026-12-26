// All experiment views are local and read only. Simulations never change recorded ranks.
(()=>{
const {q,models,stages}=practiceData,keys=Object.keys(models)
const routes=['replay','compare','cases','metrics','gpu']
const tabs=['回放','对比','诊断','指标','硬件'], steps=['召回','融合','入围','重排','入选']
const emb={cpu:'BGE-small',v1:'BGE-small',q3:'Qwen3',m3:'BGE-M3'}
const rr={cpu:'BGE-base',v1:'BGE-base',q3:'Qwen3',m3:'BGE-v2-m3'}
const name=k=>emb[k.split('-')[0]]+' + '+rr[k.split('-')[1]]+(k==='cpu-cpu'?' · CPU':' · GPU')
const $=id=>document.getElementById(id)
const state={tab:0,id:'pa4',A:'cpu-cpu',B:'q3-m3',step:0,sort:'full',k:1,case:0,params:6,bits:16,mem:8,phase:0,percent:50,pool:20,smooth:60}
let timer
const question=()=>q.find(x=>x.id===state.id)
const btn=(cmd,text,on=false)=>`<button data-do="${cmd}" class="${on?'active':''}" aria-pressed="${on}">${text}</button>`
const select=(key,label,items)=>`<label>${label}<select data-key="${key}">${items.map(([v,t])=>`<option value="${v}" ${v==state[key]?'selected':''}>${t}</option>`).join('')}</select></label>`
const range=(key,label,min,max)=>`<label>${label}　<output id="out-${key}">${state[key]}</output><input data-key="${key}" type="range" min="${min}" max="${max}" value="${state[key]}"></label>`
const bar=(v,g=false)=>`<div class="track"><i class="${g?'green':''}" style="width:${Math.min(100,v*100)}%"></i></div>`
const modelSelect=key=>select(key,'方案 '+key,keys.map(k=>[k,name(k)]))
const choose=()=>`<div class="duo selectors">${modelSelect('A')}${modelSelect('B')}</div>`
const ask=()=>select('id','选择开发题',q.map(x=>[x.id,x.id+' · '+x.text]))
const intro=(label,title,hint,sim=false)=>`<div class="ink ${sim?'sim':''}">${label}</div><h1>${title}</h1><p>${hint}</p>`
const groupName=g=>g.join(' 或 ')
const targets=x=>x.groups.map(groupName).join(' 和 ')
const found=(x,list)=>x.groups.filter(g=>g.some(z=>list.includes(z))).length
const all=(x,list)=>found(x,list)===x.groups.length
const visible=(x,k)=>stages[x.id][k+'-visible']
const wins=k=>q.filter(x=>all(x,visible(x,k))).length
const pos=(list,g)=>list.findIndex(z=>g.includes(z))+1
const rankText=(list,g)=>pos(list,g)?'第 '+pos(list,g)+' 名':'未入榜'
const chips=(list,x)=>`<div class="chips">${list.map((z,i)=>`<span class="${x.groups.flat().includes(z)?'hit':''}">${i+1} · ${z}</span>`).join('')||'无命中'}</div>`
function lists(x,k){
 const s=stages[x.id],e=k.split('-')[0],m=s[e+'-merged']
 return [s[e+'-emb'],m,m.slice(0,20),s[k],visible(x,k)]
}
function diagnosis(x,k){
 const [vec,merged,pool,ranked,final]=lists(x,k)
 if(all(x,final))return '已找齐指定原文，解释和引用还要另行检查。'
 return x.groups.filter(g=>!pos(final,g)).map(g=>{
 const reason=!pos(merged,g)?'三路都未召回':!pos(pool,g)?'融合第 '+pos(merged,g)+'，未进前 20':!pos(ranked,g)?'未进入重排榜':'重排第 '+pos(ranked,g)+'，未装入上下文'
 return groupName(g)+' · '+reason
 }).join('；')
}
function column(x,key){
 const k=state[key],i=state.step,list=lists(x,k)[i],s=stages[x.id]
 return `<div><small>${key}　${name(k)}</small>${x.groups.map(g=>`<div class="pop"><span>${groupName(g)}</span><strong>${i===4?(pos(list,g)?'已保留':'缺失'):rankText(list,g)}</strong>${i===0?'↑ 向量名次<br>BM25 '+rankText(s.bm25,g)+'<br>原句 '+rankText(s.literal,g):''}</div>`).join('')}
 ${i===4?diagnosis(x,k):''}
 ${i>0?list.slice(0,3).map((v,j)=>`<div class="rankline ${x.groups.flat().includes(v)?'hit':''}">${j+1}　${v}</div>`).join(''):''}</div>`
}
function replay(){
 const x=question(),i=state.step
 const clue={pa4:'逝者如斯夫！不舍昼夜。',pa8:'求也退，故进之；由也兼人，故退之。',cp2:'子贡一方谈出使责任，子路一方谈朋友与兄弟。'}[x.id]
 const tips=['先看向量前 24。原句、BM25 和向量并行找书，某一路没找到，其他路仍可补上。','同章只保留一次。每路贡献 1 / (60 + 名次)，缺席贡献 0。下方可展开完整榜单。','只把融合前 20 送去重排。落在第 21 名之后，后面就没有重新打分的机会。','重排器把问题和每一段放在一起读。观察目标章号是否升到前 3。','最多 3 段，序列化后最多 1200 字符。看看最终给生成器的原文是否覆盖所有目标。']
 return intro('实测回放 · 24 道开发题','追踪一段原文，看看它在哪一步消失','先选一题，再按“播放”。章号 9.17 指第九篇第十七章；入选只表示材料可见。')+
 `<div class="row">${[['pa4','逝者如斯'],['pa8','闻斯行诸'],['cp2','两人问士']].map(([id,n])=>btn('id:'+id,n,x.id===id)).join('')}</div>${ask()}${choose()}
 <div class="deck" id="screen"><small>《论语》 · 目标 ${targets(x)}</small><h2>${x.text}</h2>${clue?`<div class="clue">核对线索　${clue}</div>`:""}
 <div class="steps">${steps.map((s,j)=>btn('step:'+j,s,j===i)).join('')}</div>
 <div class="ranks" aria-live="polite">${column(x,'A')}${column(x,'B')}</div><p>${tips[i]}</p></div>
 <div class="controls">${btn('prev','← 上一步')}${btn('play',timer?'暂停':'▶ 播放')}${btn('next',i===4?'从头看':'下一步 →')}</div>
 <details><summary>展开当前排名 · 序号与章号（绿色为目标）</summary>${['A','B'].map(key=>key+' · '+name(state[key])+chips(lists(x,state[key])[i],x)).join('')}</details>
 ${btn('tab:2','为什么会漏掉证据？')}`
}
function compare(){
 const {A,B,sort}=state
 const diff=(a,b)=>q.filter(x=>all(x,visible(x,a))&&!all(x,visible(x,b))).map(x=>btn('open:'+x.id,x.id+' '+targets(x))).join(' ')||'无'
 const order=keys.slice().sort((a,b)=>sort==='full'?wins(b)-wins(a)||models[a].p50-models[b].p50:models[a][sort]-models[b][sort])
 return intro('实测对照 · 同一批开发题','多找齐了哪些题？花了多少时间？','先把 A 换成 GPU 的 BGE-small + BGE-base，观察同设备的取舍。CPU 用量化 ONNX，GPU 用 BF16，跨设备比较还混合了精度与运行框架差异。')+
 choose()+`<div class="note">A 找齐 ${wins(A)}/24，B 找齐 ${wins(B)}/24。B 的中位耗时相差 ${(models[B].p50-models[A].p50).toFixed(1)} ms（B − A）。<br>仅 B 找齐　${diff(B,A)}<br>仅 A 找齐　${diff(A,B)}</div>
 ${select('sort','十种组合 · 向量模型在前，重排器在后',[['full','按找齐题数从高到低'],['p50','按中位耗时从低到高'],['p95','按 P95 从低到高']])}
 ${order.map(k=>{
 const m=models[k],n=wins(k)
 return `<div class="model"><b class="${[A,B].includes(k)?'chosen':''}">${name(k)}</b>
 <div class="duo"><div>找齐 ${n} / 24${bar(n/24,true)}</div><div>P50　${m.p50.toFixed(1)} ms${bar(m.p50/350)}</div></div>
 <div class="spread"><span>P95　${m.p95.toFixed(1)} ms　·　${m.peak_alloc_MiB?Math.round(m.peak_alloc_MiB)+' MiB 峰值分配':'CPU 推理'}</span><div>${btn('A:'+k,'设为 A',A===k)} ${btn('B:'+k,'设为 B',B===k)}</div></div></div>`
 }).join('')}
 <p>Qwen3 均为 0.6B。BGE-small 为 bge-small-zh-v1.5，BGE-base 为 bge-reranker-base，BGE-v2-m3 为 bge-reranker-v2-m3。显存按 PyTorch 分配峰值记录。</p>`+latency()
}
function percentileText(){
 const m=models[state.B],p=state.percent,z=p/100*(m.samples.length-1),lo=Math.floor(z),hi=Math.ceil(z)
 const v=m.samples[lo]+(z-lo)*(m.samples[hi]-m.samples[lo])
 return `P${p} ≈ ${v.toFixed(2)} ms ${bar(p/100)}从第 ${lo+1} 到第 ${hi+1} 个值之间线性插值。P50 看典型等待，P95 看较慢的请求。模型加载另用 ${(m.load_ms/1000).toFixed(1)} 秒。`
}
function latency(){
 return `<h2>把 B 的 72 次耗时从小到大排好</h2>${range("percent","百分位 P",1,100)}<div class="note" id="lat">${percentileText()}</div>`
}
function failures(){
 const cases=[
 ['闻斯行诸','pa8','m3-m3','为什么换重排器也没用？','十种组合都没找齐。BGE-M3 的向量榜已找到 11.21，但融合后落在前 20 之外。把候选数增至 44，看看能否获得重排资格。'],
 ['逝者如斯','pa4','q3-m3','先找到，再把它排到前面','Qwen3 向量排第 3，融合排第 10。固定这批候选，BGE-base 将它排第 15，v2-m3 排第 1。两步都值得检查。'],
 ['两人问士','cp2','cpu-cpu','换个说法，排名还一样吗？','下方是两种措辞的单独复核。第一句是补充调试，第二句来自开发题。只有第二句计入 24 题。']]
 const [title,id,k,hint,why]=cases[state.case],x=q.find(v=>v.id===id)
 return intro('实测诊断 · 点击切换案例',hint,x.text)+`<div class="row">${cases.map(([v],i)=>btn('case:'+i,v,i===state.case)).join('')}</div>
 <div class="note">${why}</div>
 ${id==='cp2'?['子贡与子路问怎样才算士，孔子分别如何回答？',x.text].map((v,i)=>`<h3>${v}</h3><div class="duo"><div>CPU 基线<br>子贡第 ${i?1:4}，子路第 ${i?3:2}<br>${i?'前三找齐':'前三缺子贡'}</div><div>Qwen3 + v2-m3<br>子贡第 2，子路第 1<br>前三找齐</div></div>`).join('')+'同一需求可能受措辞影响。两种问法不能证明普遍稳定性，也不应分到开发集和测试集两边。':
 `<p>${name(k)} · ${targets(x)}</p><div class="steps">${lists(x,k).map((l,j)=>`<div>${steps[j]}<br><b>${pos(l,x.groups[0])||'缺失'}</b></div>`).join('')}</div>
 <p>第一格为向量名次，最后一格为最终材料中的位置。</p>
 <h2 class="sim">教学重算 · 改变融合和截断</h2>${range('smooth','RRF 平滑参数 k',0,100)}${range('pool','允许多少条参加重排',1,50)}<div id="sandbox">${sandbox()}</div>`}
 ${btn('open:'+id,'回放此题')}`
}
function sandbox(){
 const s=stages[state.case===0?'pa8':'pa4'],target=state.case===0?'11.21':'9.17'
 const a=[s.literal,s.bm25,s[state.case===0?'m3-emb':'q3-emb']],v=new Map()
 const parts=a.map(l=>pos(l,[target]))
 for(const l of a)l.forEach((z,i)=>v.set(z,(v.get(z)||0)+1/(state.smooth+i+1)))
 const rank=pos([...v.keys()].sort((x,y)=>v.get(y)-v.get(x)),[target])
 return `<div class="note">原句 + BM25 + 向量贡献<br>${parts.map(i=>i?'1/('+state.smooth+'+'+i+')':'0').join(' + ')} = ${(v.get(target)||0).toFixed(5)}<br>融合第 ${rank} / ${v.size}　<strong>${rank&&rank<=state.pool?'可进入重排':'被截断'}</strong></div>只重算已记录的三路榜单。扩大候选池无法推断新增段落的模型打分或最终回答。`
}

function metrics(){
 return intro('教学重算 · 复用真实重排顺序','找对一段，就能回答比较题吗？','拖动 K，观察第一次命中和全部找齐发生在第几名。绿色为目标章号。')+
 ask()+modelSelect('B')+range('k','只看前 K 条',1,20)+'<div id="scores">'+scores()+'</div>'+
 '<p>24 道题重复 3 轮只能帮助观察耗时波动。即使算上 18 项作业共 1296 次计时，仍是同一批开发题。</p>'
}
function scores(){
 const x=question(),k=state.k,model=state.B
 function calc(v){
  const l=stages[v.id][model].slice(0,k),n=found(v,l),first=l.findIndex(z=>v.groups.flat().includes(z))+1
  return [+(n>0),n/v.groups.length,+all(v,l),first?1/first:0]
 }
 const data=calc(x),avg=data.map((_,j)=>q.reduce((sum,v)=>sum+calc(v)[j],0)/q.length)
 const boxes=values=>'<div class="measures">'+values.map((v,i)=>'<div>'+['Hit','Recall','找齐率','倒数排名'][i]+'@'+k+'<strong>'+v.toFixed(2)+'</strong>'+bar(v)+'</div>').join('')+'</div>'
 const l=stages[x.id][model].slice(0,k)
 return `<h3>${x.text}</h3>需要 ${targets(x)}${chips(l,x)}${boxes(data)}
 <div class="note">Hit 看是否命中任一组。Recall = 找到 ${found(x,l)} 组 ÷ 需要 ${x.groups.length} 组。找齐要求每组都有。倒数排名只看第一个命中，没命中记 0。</div>
 <h3>对 24 道题分别计算再平均</h3>${boxes(avg)}最后一项的均值就是 MRR@K。此处按排名截取，未重新执行字符预算检查。找齐原文也不保证回答正确。`
}
function hardware(){
 const path=['硬盘','内存','显存','计算','输出']
 return intro('基础知识 · 点击各阶段','一条问题怎样走进显卡？','CPU 负责组织输入和调度。GPU 适合并行执行大量乘加。CUDA 让 PyTorch 能调用 NVIDIA GPU。')+
 '<div class="steps">'+path.map((v,i)=>btn('phase:'+i,v,i===state.phase)).join('')+'</div><div class="note pop">'+[
 'SSD 保存权重和分词器。六个 GPU 模型文件合计约 8.21 GB，不需要同时装入显存。',
 '系统内存用于加载文件、整理文本和分词。例如“流水不停”先变成一串词元编号。',
 '显存存放当前模型权重、输入张量和计算中间量。选择方案 B 可看到实测的张量分配峰值。',
 '矩阵乘法并行计算表示。实验每批重排 4 对文本，批量越大可能占用更多显存。计时前后同步 CUDA，避免只测到提交任务的时间。',
 '向量与库存表示比较，重排器再对问题和每个候选打分。CPU 也可以独立完成推理，本次 CPU 走 ONNX 量化路径。'
 ][state.phase]+'</div>'+modelSelect('B')+'<p>实测 · '+(state.B==='cpu-cpu'?'该组合用 CPU，不统计 GPU 张量。':'单独运行此组合，峰值分配 '+models[state.B].peak_alloc_MiB+' MiB。未计驱动、缓存池和其他进程，未测与生成模型同驻。')+'</p>'+
 '<h2 class="sim">教学估算 · 权重能放下吗？</h2>'+range('params','参数量（亿）',1,140)+select('bits','存储精度',[[32,'FP32'],[16,'BF16 / FP16'],[8,'INT8'],[4,'INT4']])+range('mem','显存容量（GiB）',2,24)+'<div id="estimate">'+estimate()+'</div>'+
 '<p>FP16 与 BF16 都用 16 位，表示范围与精度分配不同。量化用更少的位表示权重，可能带来舍入误差。比如按 0.1 为单位，0.37 会取整为 4，再还原成 0.4。速度还取决于推理框架与硬件支持。</p>'
}
function estimate(){
 const bytes=state.params*1e8*state.bits/8,g=bytes/2**30
 return `<div class="note">${state.params/10}B × ${state.bits} 位 ÷ 8 = ${(bytes/1e9).toFixed(2)} GB ≈ ${g.toFixed(2)} GiB${bar(g/state.mem)}${g>=state.mem?'理论权重已占满或超过容量。':'理论权重占 '+(100*g/state.mem).toFixed(1)+'%。还要给中间结果、缓存和量化元数据留空间。'} 1 GiB = 2³⁰ 字节。</div>`
}
const quizzes=[
 ['某段没进融合前 20，重排器能把它提到第一吗？','能','不能',1,'重排器只能读取入围材料。'],
 ['140 ms 包含生成和播报吗？','包含','不包含',1,'这是预热后的检索链路耗时。'],
 ['把候选池扩大后能保证找到答案吗？','不能','能',0,'获得重排资格后，还要过排序、截取和生成。'],
 ['需要两段，只找到第一段，Recall 是多少？','0.5','1',0,'命中一组，除以需要的两组。'],
 ['0.6B 模型用 BF16，理论权重是多少？','0.6 GB','1.2 GB',1,'每个参数 2 字节，六亿个参数约 12 亿字节。']
]
function draw(){
 if(location.hash!=='#'+routes[state.tab]) history.replaceState(null,'','#'+routes[state.tab])
 $('tabs').innerHTML=tabs.map((s,i)=>btn('tab:'+i,s,i===state.tab)).join('')
 const test=quizzes[state.tab]
 $('panel').innerHTML='<article>'+[replay,compare,failures,metrics,hardware][state.tab]()+'</article><article><h3>随堂自测 · '+test[0]+'</h3>'+btn('quiz:0',test[1])+' '+btn('quiz:1',test[2])+'<div id="answer" role="status"></div></article>'
}
function stop(){clearInterval(timer);timer=null}
function showReplay(id){
 state.tab=0;state.id=id;state.step=0
}
document.addEventListener('click',e=>{
 const button=e.target.closest('[data-do]')
 if(!button)return
 const [key,v]=button.dataset.do.split(':')
 if(key==='quiz'){
  if(timer){stop();$('panel').querySelector('[data-do=play]').textContent='▶ 播放'}
  const q=quizzes[state.tab]
  $('answer').textContent=(+v===q[3]?'正确。':'再想想。')+q[4];return
 }
 if(key==='play'&&!timer){
  if(state.step===4)state.step=0
  timer=setInterval(()=>{
   if(document.hidden){stop();draw();return}
   if(++state.step===4)stop()
   draw()
  },4200)
 }else{
  stop()
  if(key==='tab'){
   state.tab=+v
   if(+v===3){state.id='cp2';state.k=1}
  }else if(key==='open'){
   if(state.tab===2){state.A='cpu-cpu';state.B=['m3-m3','q3-m3','q3-m3'][state.case]}
   showReplay(v)
  }else if(key==='next')state.step=(state.step+1)%5
  else if(key==='prev')state.step=Math.max(0,state.step-1)
  else if(key==='id')showReplay(v)
  else if(key==='case'){state.case=+v;state.pool=20;state.smooth=60}
  else if(key!=='play')state[key]=['A','B'].includes(key)?v:+v
 }
 draw()
 if(['tab','open','A','B'].includes(key))window.scrollTo(0,0)
 else if(['play','next','prev','step'].includes(key))$('screen').scrollIntoView({block:'start'})
 else document.querySelector('[data-do="'+button.dataset.do+'"]')?.focus({preventScroll:true})
})
document.addEventListener('change',e=>{
 if(!e.target.matches('select[data-key]'))return
 stop()
 const key=e.target.dataset.key
 state[key]=key==='bits'?+e.target.value:e.target.value
 state.step=0;draw()
 document.querySelector('select[data-key="'+key+'"]').focus({preventScroll:true})
})
document.addEventListener('input',e=>{
 if(e.target.type!=='range')return
 const key=e.target.dataset.key
 state[key]=+e.target.value
 $('out-'+key).textContent=state[key]
 if(key==='percent')$('lat').innerHTML=percentileText()
 else if(key==='k')$('scores').innerHTML=scores()
 else if(['pool','smooth'].includes(key))$('sandbox').innerHTML=sandbox()
 else $('estimate').innerHTML=estimate()
})
function readRoute(){
 stop()
 state.tab=Math.max(0,routes.indexOf(location.hash.slice(1)))
 if(state.tab===3){state.id='cp2';state.k=1}
 draw()
}
window.addEventListener('hashchange',readRoute)
readRoute()
})()
