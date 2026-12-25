
const route=[
['找材料','BM25 + 向量','哪些段落值得读？','词面检索找到相同字句，向量检索补充相近表达。两路并行工作。','两张候选表，都可能含有无关段落。','bm25.html','BM25','dpr.html','DPR'],
['合名单','RRF','同一段出现两次，怎么算？','按原文 ID 合并两张表，再把两个名次换成倒数贡献相加。','一份有顺序的候选列表，每个 ID 只出现一次。','rrf.html','RRF'],
['排先后','重排','先细读哪一段？','让模型把问题和每段候选放在一起读，按相关性重新排序。','“君子和而不同”所在的 D3 排在前面。','reranker.html#6','重排回放'],
['看单段','片段判断 P','这段能支持哪一点？','对每段标注可以支撑的要点，筛掉没有用的材料。','D3 能定位出处，找不到日期。','filco.html#7','比较过滤与判断'],
['看整包','集合判断 S','留下的材料够回答吗？','只检查预算内真正送给生成器的材料。逐项看证据是否齐全。','缺日期时明确保留这个缺口。','sufficient.html#6','集合判断实验'],
['回答与核验','LLM + 数字人','实际说出的每句话有依据吗？','生成器依据材料作答，程序核对编号和引文，再检查解释是否受支持。数字人共用核验后的回答。','只说证据支持的内容。','rag.html','RAG 原理']]
let routeNo=0,needDate=false
function routeStep(j){routeNo=j;$('trail').innerHTML=trail()}
function trail(){
const [title,tag,q,body,result,url,label,url2,label2]=route[routeNo]
const state=needDate?['多了“何时说”这个要求，检索仍可能找到同一段。','D3 仍在候选里。融合没有给原文增加日期。',result,'D3 支持出处，不支持确切日期。','只够回答出处。缺少日期，不能完整作答。','出自《论语·子路》13.23。现有材料没有记载确切日期。'][routeNo]:[result,result,result,'D3 中有原句，元数据指向《论语·子路》13.23。','只问出处，现有证据足够。','出自《论语·子路》13.23。'][routeNo]
return `<div class="spread"><b>“君子和而不同”出自哪里？${needDate?'具体是哪天说的？':''}</b>${btn(needDate?'只问出处':'再追问日期','needDate=!needDate;routeStep(routeNo)')}</div>
<div class="trailsteps">${route.map(([t,n],j)=>btn('<small>0'+(j+1)+'　'+n+'</small>'+t,'routeStep('+j+')',j===routeNo)).join('')}</div>
<div class="trailbody"><div><small>第 ${routeNo+1} 步 · ${tag}</small><h2>${q}</h2>${body}<p><a href="${url}">${label} ↗</a> ${url2?'<a href="'+url2+'">'+label2+' ↗</a>':''}</p></div>
<div><small>D3 · 《论语·子路》13.23</small><blockquote>子曰：「君子和而不同，小人同而不和。」</blockquote><b>${state}</b></div></div>
<div class="spread">${routeNo?btn('← 上一步','routeStep(routeNo-1)'):'<small>教学示例 · 可点选任一步</small>'}${routeNo<5?btn('下一步 · '+route[routeNo+1][0]+' →','routeStep(routeNo+1)',true):btn('试试双层判断 →','reset(2);jump(5)',true)}</div>`}
function guide(){
return `<article><small>学习地图　/　先走完一道题</small><h1>找得到，排得前，就能回答吗？</h1><p>先找书里的材料，再判断材料能回答多少，最后核对说出口的话。点击「再追问日期」，观察哪一步会改变。</p><div id="trail">${trail()}</div></article>
<article><h2>第一次学，按这个顺序走</h2>先读 RAG 的全流程，再把检索部分拆开学。BM25 和 DPR 并行找材料，RRF 合并后再重排。FILCO 用来理解过滤，毕设暂不额外串联句级过滤器。
<div class="coursegrid">${[['rag','RAG','看全局','问题怎样变成有出处的回答？'],['bm25','BM25','按字找','相同字词怎样得分？'],['dpr','Embedding 与 DPR','按意思找','求快怎样找到欲速？'],['rrf','RRF','合并排名','两路分数不同怎么办？'],['reranker','Cross-Encoder','重读候选','相关与可作证有何区别？'],['filco','FILCO','选材料','删掉哪些句子会丢证据？'],['sufficient','Sufficient Context','查缺项','何时补检、部分回答或拒答？']].map(([id,n,v,t],i)=>`<a href="${id}.html"><small>0${i+1} · ${v}</small><b>${n}</b>${t}</a>`).join('')}</div>
<h3>论文要验证什么？</h3>固定候选、排序、模型和预算后，增加片段判断与集合判断，能否让更多答案既正确又有依据？也要检查是否误删证据、过度拒答或增加等待时间。
<div class="row">${btn('操作完整检索实验','reset(0);jump(0)')}${btn('比较四组消融','go(1)')}${btn('读充分性论文','openPaper(6)')}${btn('读引用核验论文','openPaper(8)')}${btn('答辩自测','go(3)')}</div></article>`}

