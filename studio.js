// Shared, dependency-free walkthrough. Toy features and labels, live arithmetic.
(() => {
const files = ['rag','bm25','dpr','rrf','reranker','filco','sufficient']
const names = ['总览','查词','向量','融合','重排','选证','查缺']
const docs = ['子夏为莒父宰，问政。','欲速，则不达。','叶公问政。']
const refs = ['13.17 上文','13.17 下文','13.16']
const id = i => 'ABC'[i]
const defaults = {swap:false,prior:.6,b:.75,k1:1.2,s:1.3,k:60,temp:1,cut:3,threshold:.4,date:false,retry:false}
const initial = () => ({...defaults})
const fmt = (x,n=2) => x.toFixed(n)
const rank = scores => scores.map((_,i)=>i).filter(i=>scores[i]>0).sort((a,b)=>scores[b]-scores[a]||a-b)
const dot = (a,b) => a.reduce((v,x,i)=>v+x*b[i],0)
const soft = a => a.map(x=>Math.exp(x)/a.reduce((s,y)=>s+Math.exp(y),0))
const rows = [0,1,2]
function calculate(p){
  // Count Chinese characters in each excerpt, treating 问政 as the query term.
  const lengths = docs.map(d=>d.replace(/[，。]/g,'').length)
  const avg = lengths.reduce((a,b)=>a+b)/3
  const idf = Math.log(1+(3-2+.5)/(2+.5))
  const adjust = lengths.map(l=>1-p.b+p.b*l/avg)
  const bm = docs.map((d,i)=>d.includes('问政')?idf*(p.k1+1)/(1+p.k1*adjust[i]):0)
  const vectors = [[.9,.1],[.1,1],[.65,.05]]
  const q = [1,p.s]
  const dense = vectors.map(v=>dot(q,v))
  const lists = [rank(bm),rank(dense)]
  const parts = rows.map(i=>lists.map(l=>l.includes(i)?1/(p.k+l.indexOf(i)+1):0))
  const fused = parts.map(([a,b])=>a+b)
  const shortlist = rank(fused).slice(0,p.cut)
  // One illustrative attention head, scalar Q = 1 and three scalar keys.
  const weights = soft([0,2,0].map(k=>k/p.temp))
  const context = dot(weights,[0,1,.1])
  const logits = [1.2,4*context-1,-.6]
  const prob = logits.map(x=>1/(1+Math.exp(-x)))
  const order = rank(prob).filter(i=>shortlist.includes(i))
  const kept = order.filter(i=>[.55,.95,.1][i]>=p.threshold)
  return {lengths,avg,idf,adjust,bm,vectors,q,dense,lists,parts,fused,shortlist,weights,context,logits,prob,order,kept}
}
const flow = (...xs)=>'<div class="wd-path">'+xs.map(x=>'<span>'+x+'</span>').join('<i aria-hidden="true"></i>')+'</div>'
const math = (a,b)=>'<div class="wd-eq"><strong>'+a+'</strong><div>'+b+'</div></div>'
const strip = (i,extra='')=>`<div class="wd-doc"><b>${id(i)}</b><div>${docs[i]}<small>${refs[i]}　${extra}</small></div></div>`
const meter = (name,v,max,txt)=>`<div class="wd-bar"><span>${name}</span><em><i style="width:${100*v/max}%"></i></em><strong>${txt}</strong></div>`
const bars = (scores,max,n=2,indices=rank(scores))=>indices.map(i=>meter(id(i)+' '+['子夏','欲速','叶公'][i],scores[i],max,fmt(scores[i],n))).join('')
const chain = list=>list.map(id).join(' → ')||'空'

function plot(q,vectors){
  const line=([x,y],label,color)=>`<g stroke="${color}"><path class="wd-ray" d="M28 163 L${28+x*192} ${163-y*69}" stroke-width="2.5"/><circle cx="${28+x*192}" cy="${163-y*69}" r="4" fill="${color}"/></g><text x="${36+x*192}" y="${166-y*69}" fill="${color}">${label}</text>`
  return `<svg viewBox="0 0 300 194" role="img" aria-label="二维教学向量，横轴问政，纵轴求快"><path d="M28 9V163H286 M28 94H220V163" stroke="#b9cce1" fill="none"/><g font-size="13"><text x="35" y="16">求快 ↑</text><text x="211" y="185">问政 →</text>${vectors.map((v,i)=>line(v,id(i),'#08786f')).join('')}${line(q,'问题','#2257da')}</g></svg>`
}
const knobs = {
 swap:['把「欲速」换成「问政」'],
 prior:['检索器分给 A 的概率',0,1,.05],
 b:['长度修正 b',0,1,.05], k1:['词频饱和 k₁',.1,3,.1],s:['问题中「求快」的权重',.2,2,.1],
 k:['平滑常数 k',0,100,1],cut:['交给重排的前几段',1,3,1],temp:['注意力温度 T',.4,4,.1],
 threshold:['保留门槛',0,1,.05],date:['再问具体日期'],retry:['允许补检一次']
}
// Each frame carries a prompt, a live diagram, a takeaway, controls and a reading anchor.
function scenes(p,c){
 const {lengths,avg,idf,adjust,bm,vectors,q,dense,lists,parts,fused,shortlist,weights,context,logits,prob,order,kept}=c
 const listView=flow('入选 '+chain(shortlist),'逐段打分','细读 '+chain(order))
 const pair=kept.includes(0)&&kept.includes(1)
 const fetched=p.retry&&!pair&&kept.some(i=>i<2)
 const final=fetched?[...kept,kept.includes(0)?1:0]:kept
 const complete=final.includes(0)&&final.includes(1)
 const evidence=(set)=>['问政者 · A','告诫 · B',...(p.date?['具体日期']:[])].map((label,i)=>`<div class="wd-check" data-ok="${set.includes(i)&&i<2}">${set.includes(i)&&i<2?'✓ 有依据':'− 缺依据'}　${label}</div>`).join('')
 const matrix=rows.map(i=>`<div class="wd-doc"><b>${id(i)}</b><div>${docs[i]}<small>${['保留人物语境','支撑告诫内容','另一章的问政者'][i]} · ${[.55,.95,.1][i]} → ${!order.includes(i)?'未召入':kept.includes(i)?'保留':'过滤'}</small></div></div>`).join('')
 const missing=kept.includes(0)?'告诫':'人物'
 const decision=complete?(p.date?'部分回答':'完整回答'):final.includes(1)?'部分回答':'暂不判断人物'
 const answer=complete?'问政的是子夏 [A]。孔子以“欲速，则不达”告诫他，过于求快反而达不到目的 [B]。':final.includes(1)?'“欲速，则不达”说明急于求成可能适得其反 [B]。材料不足以确认问政者。':'现有片段不足以确定谁听到了这句告诫。'
 const term=a=>a.map(x=>fmt(x)).join(', ')
 return [
 [
 ['先猜一猜，叶公还是子夏？',strip(2)+strip(0)+strip(1),'两人都问过政。先看每条原文下方的章号，哪两条属于同一章？',[],1],
 ['把一句话拆成两件事',flow('谁问政？','A · 子夏')+flow('怎样劝诫？','B · 欲速则不达'),'A 和 B 来自同一问答。C 虽然也有“问政”，却在前一章，不能把两章拼接。',[],2],
 ['先查书，再组织回答',flow('问题','检索 A、B、C','选 A + B')+math('子夏 [A]','孔子告诫他，欲速则不达 [B]。'),'这是毕设预期的证据链。检索负责找材料，生成负责组织语言，引用让你能回到原文。',[],2],
 ['原论文怎样综合多段材料？',meter('A · 贡献',p.prior*.8,1,fmt(p.prior*.8,3))+meter('C · 贡献',(1-p.prior)*.1,1,fmt((1-p.prior)*.1,3))+math('Σ 检索概率 × 答案条件概率',fmt(p.prior)+' × 0.80 + '+fmt(1-p.prior)+' × 0.10 = '+fmt(.1+.7*p.prior,3)),'RAG-Sequence 的两段玩具例子。给定 A 时生成“子夏”的概率设为 0.8。毕设采用拼接证据后生成，不直接计算这个边缘概率。',['prior'],3]
 ],
 [
 ['先用原字查找',rows.map(i=>strip(i, bm[i]?'命中问政':'没有命中')).join('').replaceAll('问政。','<mark>问政</mark>。'),'只取“问政、求快”两个查询词。原文写“欲速”，所以 B 两个词都没命中。',[],1],
 ['常见词的一票值多少？',flow('共 3 段','2 段命中','权重 '+fmt(idf,3))+math('IDF = ln(1 + (N − df + 0.5) / (df + 0.5))','ln(1 + 1.5 / 2.5) = '+fmt(idf,3)),'N 是总段数，df 是含该词的段数。命中越普遍，越难区分段落。这里采用正值 IDF 变体。',[],3],
 ['同样命中一次，短段占优吗？',bars(bm,1,3,[0,2,1])+math('长度因子 L = 1 − b + b × 段长 / 平均长度','A 有 '+lengths[0]+' 字，平均 '+fmt(avg)+' 字，L = '+fmt(adjust[0])),'把 b 拉到 0，A 和 C 得分相同。往右拉，短段 C 受益。去掉标点后按字计长。',['b'],5],
 ['把权重和长度合在一起',bars(bm,1,3,lists[0])+math('得分 = IDF × f(k₁ + 1) / (f + k₁L)','A = '+fmt(idf,3)+' × '+fmt(p.k1+1)+' / (1 + '+p.k1+' × '+fmt(adjust[0])+') ≈ '+fmt(bm[0],3)),'f 是段内词频，这里都是 1。k₁ 控制重复命中的收益。B 得 0 分，下一路要靠意思找回它。',['b','k1'],6]
 ],
 [
 ['“求快”和“欲速”没有共同的字',flow('取词元','查表','比较坐标')+math('求快 → [0.10, 0.90]',p.swap?'问政 → [1.00, 0.00]':'欲速 → [0.15, 0.95]')+meter('第一维',p.swap ? .9 : .05,1,p.swap?'差 0.90':'差 0.05')+meter('第二维',p.swap ? .9 : .05,1,p.swap?'差 0.90':'差 0.05'),'Embedding 用一串数表示文本。条形越短，两词在这一维越接近。切换对照词试试。此处人为设置词表，真实模型会学习这些数字。',['swap'],2],
 ['两台编码器各读各的',flow('在线 · 问题','问题编码器','['+term(q)+']')+flow('离线 · 原文','段落编码器','存入索引')+vectors.map((v,i)=>strip(i,'['+term(v)+']')).join(''),'词元结合位置，经过多层上下文计算，DPR 取首位 [CLS] 的输出代表整段。调问题权重时，库存向量不动。这里直接模拟编码后的坐标。',['s'],3],
 ['问题换个侧重点，谁会排第一？',plot(q,vectors)+bars(dense,2.2),'横轴表示问政，纵轴表示求快。A 子夏偏横向，B 欲速偏纵向。把下方滑块从 0.2 拉到 2，看谁升到第一。真实维度通常没有这样的名字。',['s'],4],
 ['为什么 B 会超过 A？',bars(dense,2.2)+math('点积 = 对应位置相乘，再相加','B = 1 × 0.1 + '+p.s+' × 1 = '+fmt(dense[1]))+math('余弦 = 点积 ÷ 两个长度的乘积','B = '+fmt(dense[1])+' ÷ ('+fmt(Math.hypot(...q))+' × '+fmt(Math.hypot(...vectors[1]))+') ≈ '+fmt(dense[1]/Math.hypot(...q)/Math.hypot(...vectors[1]))),'DPR 用点积，向量变长也能提高分数。余弦只比较方向。训练时让正确段比负样本得分高，详见第 5 节。',['s'],4]
 ],
 [
 ['两张榜单，先看名次',flow('BM25',chain(lists[0]))+flow('向量',chain(lists[1])),'两种分数的量尺不同。只取每段在各自榜上的名次，未出现就不给票。动一下向量权重，观察第二张榜。',['s'],1],
 ['名次变成倒数票',rows.map(i=>math(id(i)+' · '+lists.map(l=>l.includes(i)?'第 '+(l.indexOf(i)+1):'缺席').join(' / '),parts[i].map(x=>fmt(x,5)).join(' + ')+' ≈ '+fmt(fused[i],5))).join(''),'每票 = 1 / (k + 名次)。k 越大，第一与第二名的票值越接近。60 是常用起点，仍需验证。',['k'],2],
 ['两路都出现的段更容易胜出',bars(fused,Math.max(...fused),5)+math('RRF = 两张榜的票数之和','只取前 '+p.cut+' 段 → '+chain(shortlist)),'试着只留两段。B 如果只在向量榜上出现一次，即使拿了第一也可能出局。等分按 A、B、C 排。',['k','cut'],3],
 ['截断会改变后面能看到什么',flow('全部 '+chain(rank(fused)),'入选 '+chain(shortlist))+shortlist.map(i=>strip(i)).join(''),shortlist.includes(1)?'B 仍在名单中，重排有机会提前它。':'B 已经丢了。下一步无论多聪明也读不到它。试着带着这个缺口继续。',['cut'],6]
 ],
 [
 ['把问题和候选放在一起读',flow('双编码 · 各读各的','比较向量')+math('交叉编码 · 每段重读一次','[CLS] 谁问政时被告诫不要求快？ [SEP] 欲速，则不达。 [SEP]')+flow('入选 '+chain(shortlist),'联合编码 × '+shortlist.length),'下面用 B 单独拆解一次计算。实际排序只使用入选段。问题一换，联合表示也要重算，所以只精读少量候选。',['cut'],2],
 ['“求快”会关注句中的哪个词？',flow('查询 Q · 求快','对照三个键 K')+['子曰','欲速','不达'].map((w,i)=>meter(w,weights[i],1,fmt(weights[i]*100,1)+'%')).join('')+math('权重 = softmax(QKᵀ / √d / T)','设 d = 1，Q = 1，K = [0, 2, 0]。欲速占 e^(2/'+p.temp+') / (2 + e^(2/'+p.temp+')) ≈ '+fmt(weights[1])),'把温度调低，权重集中到“欲速”。softmax 把指数值除以总和。这里只展示一行、一个头的简化片段，T 用于教学。',['temp'],3],
 ['注意力怎样影响表示？',weights.map((w,i)=>meter(['子曰','欲速','不达'][i],w,1,fmt(w)+' × '+[0,1,.1][i])).join('')+math('新特征 h = Σ 权重 × 值 V','V = [0, 1, 0.1]，加权和 ≈ '+fmt(context,3))+math('教学打分 z = 4h − 1','B 的 z ≈ '+fmt(logits[1])),'键决定从哪里取，值决定取什么。这里把单个特征接到分类器。真实 BERT 还经过多头、多层和残差等计算，最终使用联合 [CLS] 表示。',['temp'],3],
 ['相关分变了，名次会换吗？',listView+bars(prob,1,3,order)+math('σ(z) = 1 / (1 + e⁻ᶻ)','B 单独试算 σ('+fmt(logits[1])+') ≈ '+fmt(prob[1],3)),'A、C 的示例打分固定为 1.2、−0.6。先留三段，再提高温度看 B 与 A 换位。相关分高仍可能只说出了告诫。',['temp','cut'],4]
 ],
 [
 ['只摘一句会丢掉什么？',strip(1)+flow('知道告诫','谁听到的？')+strip(0),'B 可解释“不要急于求成”，但只读 B 看不到子夏。把紧邻的上文 A 一起保留才有归属。',[],1],
 ['过滤器按什么选句？',flow('训练样本','构造选句标签','学习过滤')+math('字串包含 · 假设训练答案为“子夏”','A 命中，B 和 C 不命中。')+math('词面重叠 · 查询词“问政、求快”','A 和 C 都有问政，B 没有。'),'FILCO 还研究了用答案条件概率变化构造监督。参考答案只在训练阶段可用。不同目标会遗漏不同的句子。',[],4],
 ['毕设第一层，逐段看用途',matrix,'手动设定每段有用性分数，达到门槛就保留。调到 0.6，人物语境也可能被删掉。这是毕设判断的示意，未运行 FILCO 模型。',['threshold','cut'],7],
 ['有用的片段合起来够吗？',flow('排序 '+chain(order),'保留 '+chain(kept))+evidence(kept),pair?'两项有依据。现在提高门槛，让其中一项消失。':'观察缺项。过滤只能删，无法补回上游截断的内容。需要集合判断决定下一步。',['threshold','cut'],7]
 ],
 [
 ['第一层 P，哪些段落有用？',matrix,'分数是手工设定的演示值。设门槛为 0.6，只剩告诫时，下一层会发现什么？',['threshold','cut'],6],
 ['第二层 S，逐项核对最终集合',flow('保留 '+chain(kept),'核对 13.17')+evidence(kept)+math('完整作答条件','人物 ∧ 告诫'+(p.date?' ∧ 日期':'')+' → '+(pair&&!p.date?'满足':'未满足')),'∧ 表示每项都要成立。点选日期，原文不变，充分性却可能变化。这里用人工标记模拟覆盖，真实判断还要核对指代与冲突。',['date','threshold'],2],
 ['只给一次补检机会',flow('初选 '+chain(kept),!p.retry?'补检关闭':pair&&!p.date?'已充分':fetched?'回查同章 · 找'+missing:pair?'查日期 · 无结果':'无有效定位','复核 '+chain(final))+evidence(final),'将门槛调到 0.6，再打开补检。沿 13.17 找相邻上下文，按缺项单独核对后合并，不重复套原阈值。日期在示例库中查不到。',['threshold','retry','date'],6],
 ['最后，系统应该说到哪里？',evidence(final)+math(decision,answer+(p.date?' 现有材料未注明具体日期。':'')),'试试门槛 0.6、1 和 0.4。核验时要分开检查编号存在、原文匹配、解释受支持。这里使用模板回答，未调用生成模型。',['threshold','retry','date'],6]
 ]]
}
const quizzes=[
 ['只凭 C 能确定听到告诫的人吗？','能，同样问政','不能，章号不同',1,'C 的回答是“近者说，远者来”。'],
 ['把 b 设为 0，A 和 C 会怎样？','同分','C 仍更高',0,'两段的问政词频都是 1，长度差异已失效。'],
 ['换个问题，哪些向量能复用？','原文向量','问题向量',0,'固定编码器和语料时，原文向量可以提前存好。'],
 ['某段缺席一张榜，该路贡献多少？','按末位算','零',1,'只有实际进入榜单的段才投票。'],
 ['候选里没有 B，重排能找回它吗？','能','不能',1,'重排只能在输入集合中改变次序。'],
 ['只保留“欲速，则不达”会丢什么？','问政者','告诫',0,'人物写在上文 A。'],
 ['追问确切日期，补检仍无结果时呢？','猜一个日期','回答有据部分并说明缺口',1,'可回答人物和告诫，日期应明确留空。']
]
const topics=['RAG · 带着出处回答','BM25 · 按字查找','Embedding 与 DPR · 按意思查找','RRF · 合并名单','Cross-Encoder · 联合阅读','FILCO 与片段判断','Sufficient Context · 集合判断']
class Studio extends HTMLElement {
 connectedCallback(){
  const file=this.getAttribute('course')
  this.lesson=+this.getAttribute('lesson')||0
  this.unit=Math.max(0,files.indexOf(file))
  this.frame=0
  this.p=initial()
  // Closest conceptual frame for each of the eight reading sections.
  this.start=[
   '01233322','01122332','00123313','01222322','00133233',
   '01111123','12013223'
  ][this.unit][this.lesson]
  this.onclick=e=>this.act(e)
  this.oninput=e=>{
   const key=e.target.dataset.param
   if(!key)return
   this.stop()
   this.p[key]=e.target.type==='checkbox'?e.target.checked:+e.target.value
   this.querySelector('[data-val="'+key+'"]').textContent=typeof this.p[key]==='number'?this.p[key]:''
   this.querySelector(".wd-board").classList.add("wd-live")
   this.preview()
  }
  if(this.lesson>0){
   this.innerHTML='<button data-action="open">▷ 分步图解 · '+scenes(this.p,calculate(this.p))[this.unit][+this.start][0]+'</button>'
  }else this.draw()
 }
 disconnectedCallback(){this.stop()}
 stop(){
  clearInterval(this.timer)
  this.timer=null
  const play=this.querySelector('[data-action=play]')
  if(play)play.textContent='▷ 播放'
 }
 act(e){
  if(e.target.closest('a') && this.getAttribute('course')===files[this.unit] && this.lesson+1===this.current()[4]){
   e.preventDefault(); this.stop(); this.nextElementSibling.scrollIntoView({block:'start'});return
  }
  const btn=e.target.closest('button')
  if(!btn)return
  const action=btn.dataset.action
  if(action==='play'){
   if(this.timer){this.stop();return}
   if(this.frame===3)this.frame=0
   this.timer=setInterval(()=>{
    if(document.hidden){this.stop();return}
    this.frame++
    if(this.frame===3)this.stop()
    this.draw()
   },6500)
  }else{
   this.stop()
   if(action==='open')this.frame=+this.start
   if(action==='unit'){this.unit=+btn.value;this.frame=0}
   if(action==='step')this.frame=+btn.value
   if(action==='next'){this.frame++;if(this.frame===4){this.unit++;this.frame=0}}
   if(action==='reset'){this.p=initial();this.frame=0}
   if(action==='quiz'){
    const q=quizzes[this.unit]
    this.querySelector('.wd-feedback').textContent=(+btn.value===q[3]?'答对了。':'再想一想。')+q[4]
    return
   }
  }
  this.draw()
  if(!this.timer){
   const target=this.querySelector('h2')
   target.focus({preventScroll:true})
   if(target.getBoundingClientRect().top<90||action==='next')target.scrollIntoView({block:'start'})
  }
 }
 current(){return scenes(this.p,calculate(this.p))[this.unit][this.frame]}
 preview(){
  const [,picture,tip]=this.current()
  this.querySelector('.wd-board').innerHTML=picture
  this.querySelector('.wd-hint').textContent=tip
  this.querySelector('.wd-question').textContent='谁问政时得到不要急于求成的告诫？'+(this.p.date?'具体是哪天？':'')
 }
 draw(){
  const u=this.unit,f=this.frame,q=quizzes[u]
  const [heading,,,keys,chapter]=this.current()
  const controls=keys.map(key=>{
   const [name,min,max,step]=knobs[key]
   return `<label><span>${name} <output data-val="${key}">${step?this.p[key]:''}</output></span><input data-param="${key}" ${step?`type="range" min="${min}" max="${max}" step="${step}" value="${this.p[key]}"`:'type="checkbox" '+(this.p[key]?'checked':'')}></label>`
  }).join('')
  const button=(action,label,value='',on=false)=>`<button data-action="${action}" value="${value}" ${on?'aria-current="step"':''}>${label}</button>`
  this.innerHTML=`<section class="wd-shell">
   <div class="wd-units">${names.map((n,i)=>button('unit',n,i,i===u)).join('')}</div>
   <div class="wd-body"><div class="wd-meta">0${u+1}　${topics[u]}</div>
   <h2 tabindex="-1">${heading}</h2><div class="wd-question"></div>
   <div class="wd-layout"><div class="wd-board"></div><div class="wd-side">
   <div class="wd-hint" aria-live="polite"></div>${controls}
   <div class="wd-actions">${button('play',this.timer?'Ⅱ 暂停':'▷ 播放')}${button('reset','重置')}${f===3&&u===6?button('unit','回到起点',0):button('next',f===3?'下一课 →':'下一步 →')}</div>
   <div class="wd-steps">${[0,1,2,3].map(i=>button('step','第 '+(i+1)+' 步',i,i===f)).join('')}</div>
   </div></div>
   ${f===3?`<div class="wd-quiz"><strong>小测　${q[0]}</strong><div>${button('quiz',q[1],0)} ${button('quiz',q[2],1)}</div><div class="wd-feedback" role="status"></div></div>`:''}
   <div class="wd-foot"><span>《论语·子路》节选 · 教学模拟，页内参数联动</span><a href="${files[u]}.html#${chapter}">精读第 ${chapter} 节 ↗</a></div>
   </div></section>`
  this.preview()
 }
}
customElements.define('wd-studio',Studio)
})()
