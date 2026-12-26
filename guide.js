
const route=[
['找材料','BM25 + 向量','哪些段落值得读？','词面检索找到相同字句，向量检索补充相近表达。两路并行工作。','两张候选表，都可能含有无关段落。','bm25.html','BM25','dpr.html','DPR'],
['合名单','RRF','同一段出现两次，怎么算？','按原文 ID 合并两张表，再把两个名次换成倒数贡献相加。','一份有顺序的候选列表，每个 ID 只出现一次。','rrf.html','RRF'],
['排先后','重排','先细读哪一段？','让模型把问题和每段候选放在一起读，按相关性重新排序。','“君子和而不同”所在的 D3 排在前面。','reranker.html#6','重排回放'],
['看单段','片段判断 P','这段能支持哪一点？','对每段标注可以支撑的要点，筛掉没有用的材料。','D3 能定位出处，找不到日期。','filco.html#7','比较过滤与判断'],
['查缺项','集合判断 S','留下的材料够回答吗？','只看最后交给模型的几段原文。逐项看证据是否齐全。','缺日期时明确保留这个缺口。','sufficient.html#6','集合判断实验'],
['回答与核验','LLM + 数字人','实际说出的每句话有依据吗？','生成器依据材料作答，程序核对编号和引文，实验时再由人工核对解释。数字人共用核验后的回答。','只说证据支持的内容。','rag.html','RAG 原理']]
let routeNo=0,needDate=false
function routeStep(j){routeNo=j;$('trail').innerHTML=trail()}
function trail(){
const [title,tag,q,body,result,url,label,url2,label2]=route[routeNo]
const state=needDate?['多了“何时说”这个要求，检索仍可能找到同一段。','D3 仍在候选里。融合没有给原文增加日期。',result,'D3 支持出处，不支持确切日期。','只够回答出处。缺少日期，不能完整作答。','出自《论语·子路》13.23。现有材料没有记载确切日期。'][routeNo]:[result,result,result,'D3 中有原句，元数据指向《论语·子路》13.23。','只问出处，现有证据足够。','出自《论语·子路》13.23。'][routeNo]
return `<div class="spread"><b>“君子和而不同”出自哪里？${needDate?'具体是哪天说的？':''}</b>${btn(needDate?'只问出处':'再追问日期','needDate=!needDate;routeStep(4)')}</div>
<div class="trailsteps">${route.map(([t,n],j)=>btn('<small>0'+(j+1)+'　'+n+'</small>'+t,'routeStep('+j+')',j===routeNo)).join('')}</div>
<div class="trailbody"><div><small>第 ${routeNo+1} 步 · ${tag}</small><h2>${q}</h2>${body}<p><a href="${url}">${label} ↗</a> ${url2?'<a href="'+url2+'">'+label2+' ↗</a>':''}</p></div>
<div><small>D3 · 《论语·子路》13.23</small><blockquote>子曰：「君子和而不同，小人同而不和。」</blockquote><b>${state}</b></div></div>
<div class="spread">${routeNo?btn('← 上一步','routeStep(routeNo-1)'):'<small>教学示例 · 可点选任一步</small>'}${routeNo<5?btn('下一步 · '+route[routeNo+1][0]+' →','routeStep(routeNo+1)',true):btn('试试双层判断 →','reset(2);jump(5)',true)}</div>`}
// Opening exercise uses the same Analects extracts as the retrieval lab.
let extraSource = 0
function chooseSource(id) {
  extraSource = extraSource === id ? 0 : id
  document.querySelectorAll('[data-source]').forEach(b =>
    b.setAttribute('aria-pressed', String(+b.dataset.source === extraSource)))
  $('proof-result').innerHTML = proofResult()
}
function proofResult() {
  const both = extraSource === 1
  const why = [
    '只读到子贡一段。把“不辱君命”也说成对子路的要求，就把话说错了人。',
    '新段落写明“子路问曰”。现在能把两段答语分别归给两位提问者。',
    '虽然同在《子路》篇，但篇名不能证明这句话是回答子路的。多了一段，仍然缺一方。'
  ][extraSource]
  return `<div class="coverage"><b>✓ 子贡有出处</b><b class="${both?'':'missing'}">${both?'✓ 子路有出处':'？ 子路缺依据'}</b></div>
  <p>${why}</p><div class="answer"><b>${both?'现在可以比较':'目前只能答一半'}</b><br>孔子对子贡先谈知耻和出使责任 [13.20]。${both?'对子路则谈朋友相勉、兄弟和睦 [13.28]。':'仅凭当前材料，还不能说明他怎样回答子路。'}</div>`
}
function opening() {
  const options = [[2,'君子和而不同，小人同而不和。'],[1,'子路问曰……朋友切切偲偲，兄弟怡怡。']]
  return `<article class="opening">
  <small>第一课　/　用《论语》做一次证据判断</small>
  <h1>两个人都问怎样才算“士”，孔子的回答有何不同？</h1>
  <div class="proof-grid"><div>
  <blockquote>子贡问曰……子曰：“行己有耻，使于四方，不辱君命，可谓士矣。”<small>《论语·子路》13.20　首段节选</small></blockquote>
  <b>还缺子路的答语。你会补哪一段？</b>
  ${options.map(([id,text])=>`<button data-source="${id}" aria-pressed="${extraSource===id}" onclick="chooseSource(${id})">${text}</button>`).join('')}
  </div><div id="proof-result" aria-live="polite">${proofResult()}</div></div>
  <details><summary>核对三段原文，看看提问者是谁</summary>${[0,2,1].map(i=>`<p>13.${docs[i][0]}　${docs[i][1]}</p>`).join('')}${link('查看维基文库底本',src)}</details>
  <p><strong>片段判断</strong>看这一段能证明什么。<strong>集合判断</strong>看留下的段落合起来够不够。换一段试试，观察上方两项是否都打勾。</p>
  <div class="row">${btn('下一步：看系统怎么找原文 ↓',"document.getElementById('walk').scrollIntoView()",true)}${btn('进入双层判断实验','reset(0);jump(5);scrollTo(0,0)')}</div>
  </article>`
}
function rankExample() {
  return `<details class="rank-demo"><summary>跟着算：两份排名怎么合成一个分数？</summary>
  假设同一段在字词检索排第 1，语义检索排第 2。下面只改第二个名次，看看总分往哪边走。
  <label>语义名次 <input type="range" value="2" min="1" max="8" oninput="this.nextElementSibling.innerHTML=rankSteps(+this.value)"><output>${rankSteps(2)}</output></label>
  <small>这是倒数排名融合（RRF）。60 是本例的固定参数。两路排名为教学设定。</small></details>`
}
function rankSteps(r) {
  const a=1/61,b=1/(60+r)
  return `<b>第 ${r} 名</b><br>① 字词贡献不变　1 ÷ (60 + 1) ≈ ${a.toFixed(5)}<br>② 语义贡献　1 ÷ (60 + ${r}) ≈ ${b.toFixed(5)}<br>③ 相加后约为 <b>${(a+b).toFixed(5)}</b><br>名次数越大，分母越大，这一路加的分就越少。`
}

function guide(){
return `<a class="practice-entry" href="practice.html"><b>工程实践与实验复盘 →</b>《论语》24 道开发题 · 对比 10 种检索组合</a><wd-studio></wd-studio>${opening()}<article id="walk"><small>第二课　/　跟着一个问题走完六步</small><h1>找得到，排得前，就能回答吗？</h1><p>先找书里的材料，再判断材料能回答多少，最后核对说出口的话。点击「再追问日期」，观察哪一步会改变。</p><div id="trail">${trail()}</div>${rankExample()}</article>
<article><h2>第三课　/　挑一个问题深入学</h2>先读 RAG 的全流程，再把检索部分拆开学。BM25 和 DPR 并行找材料，RRF 合并后再重排。FILCO 用来理解过滤，毕设暂不额外串联句级过滤器。
<div class="coursegrid">${[['rag','RAG','看全局','问题怎样变成有出处的回答？'],['bm25','BM25','按字找','相同字词怎样得分？'],['dpr','Embedding 与 DPR','按意思找','求快怎样找到欲速？'],['rrf','RRF','合并排名','两路分数不同怎么办？'],['reranker','Cross-Encoder','重读候选','相关与可作证有何区别？'],['filco','FILCO','选材料','删掉哪些句子会丢证据？'],['sufficient','Sufficient Context','查缺项','何时补检、部分回答或拒答？']].map(([id,n,v,t],i)=>`<a href="${id}.html"><small>0${i+1} · ${v}</small><b>${n}</b>${t}</a>`).join('')}</div>
<h3>论文要验证什么？</h3>固定候选、排序、模型和预算后，增加片段判断与集合判断，能否让更多答案既正确又有依据？也要检查是否误删证据、过度拒答或增加等待时间。
<div class="row">${btn('操作完整检索实验','reset(0);jump(0)')}${btn('比较四组消融','go(1)')}${btn('读充分性论文','openPaper(6)')}${btn('读引用核验论文','openPaper(8)')}${btn('答辩自测','go(3)')}</div></article>`}

