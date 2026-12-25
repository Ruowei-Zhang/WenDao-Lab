const lessons=[
 [
  "重排的任务",
  "名单已经排过，为何要再读一次？",
  "把两路召回、融合、重排和证据判断分开看。各步改变的东西不同。",
  "如果正确证据在 RRF 第六名，交叉编码器只读前五，能把它提到第一吗？",
  "不能。先检查候选池和截断。只有进入重排器的片段才有机会被重新排序。",
  [
   [
    "1 摘要　先确定任务",
    "Nogueira 与 Cho 研究的是给定问题和已有候选，如何把相关段落排到前面。它不直接写答案，也不负责确定引文出处是否充分。本课使用 arXiv:1901.04085v5，初稿 2019，版本日期 2020 年 4 月。"
   ],
   [
    "1 §1　为何采用两阶段",
    "大库中每个问题与所有段落逐对运行 BERT 成本高。先让廉价检索尽量找齐，随后让更细的配对模型处理短名单。原论文使用 BM25 候选，下面把它换成 V2.1 拟采用的两路融合结果。"
   ],
   [
    "1 §2　分类与排序的连接",
    "每个问题与段落形成一个独立的二分类样本。相关分数从高到低排序即可得到新列表。模型没有同时看到另一条候选，无法仅凭这一步知道是否缺少第二个人的回答。"
   ],
   [
    "2 §3.1　结果受候选上限约束",
    "MS MARCO 开发集每题配 BM25 前 1000 条，存在没有相关段的候选集。遇到这种失败，应先追问召回阶段是否已经丢失目标。课堂用八段《论语》缩小展示。"
   ]
  ]
 ],
 [
  "两种编码器",
  "谁能提前读书，谁必须带着问题读？",
  "动态对照 DPR 的两个独立编码分支和 BERT 的联合序列。",
  "Cross-Encoder 必须使用两个 BERT 吗？",
  "不需要。这里每一对文本经过同一个 BERT。Cross 指问题与段落在编码内部可以交换信息。DPR 原文才使用独立的问题和段落编码器。",
  [
   [
    "1 §2 开头与 DPR §3.1",
    "双编码器先把问题和文档各压成向量，再计算点积。文档编码不需要当前问题，适合一次离线计算、多次复用。压缩过早可能丢失实体对应、否定范围等局部线索。"
   ],
   [
    "2 §2 续段　联合输入",
    "把问题作为句段 A、候选作为句段 B。常见布局为 [CLS] 问题 [SEP] 候选 [SEP]。一段在不同问题下得到的上下文表示可能不同，因而无法把完整配对结果预先存成通用段落向量。"
   ],
   [
    "2 截断与预算",
    "作者将查询限制在 64 个 token 内，含分隔符的整对序列最多 512 个 token。按上述布局，查询满 64 时段落最多剩 445。截断若删掉引文后半句，重排器看到的证据就不完整。真实长度以相应分词器为准。"
   ],
   [
    "2 工程迁移　算力怎么记",
    "对 M 段离线建库后，每题双编码器只需新编码一次问题，再做索引搜索。交叉编码器处理 C 个问题段落对，可批量推理。C 是样本对数，不表示必然调用 C 次网络。还要记录长度、批量、硬件和实测延迟。"
   ]
  ]
 ],
 [
  "注意力机制",
  "“子夏”怎样看到候选中的“子夏”？",
  "逐格查看自注意力矩阵，关闭跨段连接后比较同一行。",
  "相关词的注意力很高，能说明引文一定支持结论吗？",
  "不能。注意力只描述某层某头的值向量如何混合。还要看后续网络和主张与原文的真实关系。课堂权重为自定义算例。",
  [
   [
    "2 配读 BERT 输入表示",
    "词元、位置和句段向量相加形成 X。句段标记提示模型哪部分是问题、哪部分是候选。分隔符不会自动阻止跨段注意力。这个模型使用拼接序列上的双向自注意力，不需要另加解码器的交叉注意力模块。"
   ],
   [
    "2 配读 Transformer §3.2　投影",
    "每个位置分别产生查询 Q=XW_Q、键 K=XW_K 和值 V=XW_V。Q 表示要寻找的信息，K 用来匹配，V 携带被混合的信息。这三者是网络内部角色，不能把每一行 Q 都理解成用户问题。"
   ],
   [
    "2 缩放和归一化",
    "第 i 行第 j 列的原始得分为 qᵢ·kⱼ/√dₖ。若各维近似独立且尺度相当，点积方差随维数增大。除以根号维度可缓和 softmax 过于尖锐。逐行指数化并除以该行指数和，得到权重。"
   ],
   [
    "2 上下文与分类位置",
    "输出 hᵢ=Σⱼαᵢⱼvⱼ。多层网络可让 CLS 汇集实体与答语关系。下方省去分隔符、位置、残差、归一化与前馈层，取二维恒等投影演示一头。关闭跨段连接只是观察信息流的对照，不能当成真实 DPR。"
   ]
  ]
 ],
 [
  "相关性打分",
  "从 CLS 到重新排序",
  "手算分类头，让你看到分数、概率与名次之间的关系。",
  "为什么所有分数都超过 0.9 仍可能没有足够证据？",
  "每段的相关性是独立事件，分数没有跨段归一化，也没有直接编码所有必答项。高分可能全指向同一条线索。",
  [
   [
    "2 §2　分类头的输入",
    "BERT 输出一串上下文表示，取首个 CLS 位置作为整对文本的特征 h。原文接一层神经网络得到相关概率。教学中用二维 h，让每个乘法都可查。真实维度的坐标通常没有这样清楚的名字。"
   ],
   [
    "2 从两个类别化为一个数",
    "若分类层给出相关和无关两个 logit a、b，相关概率为 exp(a)/(exp(a)+exp(b))。分子分母同除 exp(a)，得到 1/(1+exp(−(a−b)))。因此可用一个差值 z=wᵀh+c 表示。"
   ],
   [
    "2 为什么可以直接按 logit 排",
    "σ′(z)=σ(z)(1−σ(z))>0，所以按 logit 与按其 sigmoid 排序等价。所有候选同时加同一偏置不改变顺序，却会改变过阈值数量。先用未舍入分排序，展示时再四舍五入。"
   ],
   [
    "2 与 DPR 训练概率的区别",
    "这里每个问题与段落独立做相关和无关的二分类。DPR 课程中的 softmax 则让同一题下的候选竞争正例位置。加入一个干扰候选会改变后者的分母，独立二分类的原有分数保持不变。模型输出也未必经过现实数据校准。"
   ]
  ]
 ],
 [
  "训练原理",
  "错把叶公当子夏，模型怎么纠正？",
  "从原文二元交叉熵出发，逐步计算梯度并更新一个可手算的分类头。",
  "排序任务为什么可以用分类损失？",
  "标注告诉每个配对是否相关。学习使正例分高、负例分低后可据此排序。但逐点损失不直接优化 MRR，也没有显式比较两个候选的顺序。",
  [
   [
    "2 §2 损失式　正例与负例",
    "正例损失为 −ln p，负例为 −ln(1−p)。两者合成 ℓ=−y ln p−(1−y)ln(1−p)。原文分别对正负集合求和。练习取批内均值，梯度会多一个 1/N 缩放。"
   ],
   [
    "2 梯度推演　为什么是 p−y",
    "先得 ∂ℓ/∂p=−y/p+(1−y)/(1−p)，再乘 ∂p/∂z=p(1−p)，两项约简得到 p−y。当负例得分很高时，这个值接近 1，梯度下降倾向于压低它。"
   ],
   [
    "2 继续求导到参数",
    "由 z=wᵀh+c 得 ∂ℓ/∂w=(p−y)h，∂ℓ/∂c=p−y，∂ℓ/∂h=(p−y)w。真实微调会把信号继续传给编码器。课堂固定 h，只用普通梯度下降更新 w 和 c，便于检查每一步。"
   ],
   [
    "2 §3.1　原文训练设置",
    "MS MARCO 上作者采用预训练 BERT 微调，批量 128、10 万步，共处理约 1280 万个配对。使用 Adam、初始学习率 3×10⁻⁶、预热和衰减。不能把课堂中更新三项参数的步长用于全模型微调。"
   ],
   [
    "2 监督信号的边界",
    "BM25 靠前但人物错误的段落能提供难负例。若问题改为比较子夏和叶公，两段都可能是正例。遗漏标注会把真实有用的材料压低。下方切换错误标签，比较训练损失与实际排序。"
   ]
  ]
 ],
 [
  "RRF 后重排",
  "哪条材料被提上来了？",
  "沿用上一套课程的八段古籍与五道题。先按 RRF 算出候选，再做独立配对评分。",
  "把候选数量从 2 增大到 6 后效果变好，是重排器的贡献吗？",
  "还可能因为第 3 至 6 名才包含正确段。先固定候选集合比较是否重排，再单独改变候选池大小。",
  [
   [
    "1 §1 与 V2.1 的连接",
    "原论文前端召回为 BM25。这里改为 BM25 单字检索和手设向量内积，各路截断后按 k=60 做 RRF。按 ID 合并，用融合次序取前 C 作为唯一可重排集合。"
   ],
   [
    "2 §2　逐点打分",
    "对同一问题和每个候选独立计算分数，降序取前 M。原文没有要求把 RRF 分与分类概率再按比例相加。本节采取纯重排，主页原检索实验另提供混分旋钮，比较时要统一定义。"
   ],
   [
    "2 课堂实现　看清模拟边界",
    "候选配对使用手工构造的两个特征和一个固定分类头。标签只用于评估。它与第三课注意力算例各自独立，不能解释成从真实 BERT 权重读出的预测。向量坐标沿用 RRF 课程。"
   ],
   [
    "2 迁移检查　按层定位错误",
    "若目标未进并集，要排查切分和召回。若在并集但不在前 C，检查融合和候选池。若已进池才被排到 M 外，检查重排器。若材料都在包里却回答错，再看判断、生成和引文验证。"
   ]
  ]
 ],
 [
  "原表与实验",
  "MRR 上升，是否代表回答更完整？",
  "先读表 1，再亲手改变两条证据的位置。这两个问题可以有不同答案。",
  "两段问士题的第一条始终在榜首，第二段从第 2 掉到第 11。MRR@10 会怎样？",
  "该题的 RR@10 仍为 1，但前十完整覆盖由是变成否。评估比较题必须另记完整证据覆盖。",
  [
   [
    "2 §3.1 MS MARCO",
    "约 6900 道开发题，评估集约 6800 道，指标 MRR@10 取每题首个相关段的倒数排名，十名外记零，再跨题平均。单题是 RR，只有跨题才是 MRR。"
   ],
   [
    "2 §3.2 TREC-CAR",
    "用文章标题与小节标题构造检索问题。人工标注覆盖有限，作者使用自动相关标注。此任务允许多段相关，表 1 用 MAP。两种任务的数字不能横向比较大小。"
   ],
   [
    "3 §3.2 续段　泄漏控制",
    "作者担心完整维基预训练接触测试文章，所以 TREC-CAR 另用训练部分的维基材料预训练。你的古籍题需要控制同章改写与重复题跨集合，无法核实外部模型预训练范围时要披露这一限制。"
   ],
   [
    "3 §3.3 表 1　区分绝对和相对差",
    "MS MARCO Eval 上 IRNet 28.1、BERT Large 35.8，差 7.7 个表中分数点，相对提升约 27.4%。这正是摘要中相对提升的比较对象。不要换成 Dev 或未调参 BM25 作为分母。"
   ],
   [
    "3 图 1 与第 4 页结论",
    "图 1 是见过的训练样本数量与 MRR@10 的关系，不是架构图。作者报告在 10 万个配对时已超过 IRNet 约 1.4 点。此处是配对数，不等于 10 万次参数更新，也不是古籍模型的训练门槛。"
   ]
  ]
 ],
 [
  "证据与消融",
  "排第一，能证明哪一句话？",
  "切换出处、日期和比较题，分清相关性、单段支持与整包充分性。",
  "如果一个重排器已经能筛掉无用材料，还有必要单独做 P 吗？",
  "未必。用同一候选比较只重排、分数阈值和结构化 P。若有用性判断没有带来稳定收益或新增成本过高，应该如实报告。职责可以区分，模型可以复用。",
  [
   [
    "2 §2 的输出边界",
    "本文的分类标签是配对相关性。交叉编码器是一种联合编码结构，重排是一种对候选重新排序的任务。同样的结构也能按其他监督目标训练，例如支持性判断。不能说交叉编码器天生无法判断证据。"
   ],
   [
    "2 应用练习　片段判断 P",
    "对稳定证据 ID 输出是否有用和覆盖要点。若只问确切日期，一段只含名句的材料即使主题高度相关，也不足以提供日期。若同时问出处，它又能支持其中一个要点。"
   ],
   [
    "2 应用练习　集合判断 S",
    "P 筛选后先做预算打包。S 只能判断实际入包的材料，不得把被截断的段落也算进去。两人比较题中每段都可能有用，但只有一段时仍然不够。课堂用人工支持表演示，真实评测不能给模型看测试标注。"
   ],
   [
    "2 应用练习　如何排除变量混杂",
    "B0 与 B1 的差别是有无常规重排。B1、E1、E2、E3 固定重排后候选，分别切换 P 和 S。S 不补检时只改变回答策略，不能拿入包召回率单独证明它有效。各组均允许生成器自行拒答。"
   ],
   [
    "2 应用练习　避免重复建设",
    "先给重排设强基线，另在开发集调分数阈值。若 P 只重复一个“相关或不相关”的标签，检查是否真正增加人物、归属或覆盖判断。独立记录关键证据误删、误留、有据正确率、无依据作答及耗时。"
   ]
  ]
 ]
]
const docs=[
[20,'子貢問曰：「何如斯可謂之『士』矣？」子曰：「行己有恥，使於四方，不辱君命，可謂士矣。」','子贡问曰何如斯可谓之士矣子曰行己有耻使于四方不辱君命可谓士矣',[10,2,0],'子贡问士，孔子先谈行己知耻、出使不辱君命。'],
[28,'子路問曰：「何如斯可謂之『士』矣？」子曰：「切切偲偲、怡怡如也，可謂『士』矣。朋友切切偲偲，兄弟怡怡。」','子路问曰何如斯可谓之士矣子曰切切偲偲怡怡如也可谓士矣朋友切切偲偲兄弟怡怡',[10,4,0],'子路问士，孔子谈朋友相互勉励、兄弟相处和睦。'],
[23,'子曰：「君子和而不同，小人同而不和。」','子曰君子和而不同小人同而不和',[1,10,0],'《论语·子路》第二十三章记载了这句话，“子曰”指向孔子。'],
[26,'子曰：「君子泰而不驕，小人驕而不泰。」','子曰君子泰而不骄小人骄而不泰',[2,9,0],'这段对比泰与骄。'],
[17,'子夏爲莒父宰，問政。子曰：「無欲速，無見小利。欲速，則不達；見小利，則大事不成。」','子夏为莒父宰问政子曰无欲速无见小利欲速则不达见小利则大事不成',[0,1,10],'孔子告诫子夏，急于求成反而难以达到目的。'],
[16,'葉公問政。子曰：「近者說，遠者來。」','叶公问政子曰近者说远者来',[0,3,10],'叶公问政，回答谈到近悦远来。'],
[6,'子曰：「其身正，不令而行；其身不正，雖令不從。」','子曰其身正不令而行其身不正虽令不从',[1,4,9],'这段谈自身端正与政令。'],
[13,'子曰：「苟正其身矣，於從政乎何有？不能正其身，如正人何？」','子曰苟正其身矣于从政乎何有不能正其身如正人何',[2,3,9],'这段谈正己与正人。']
]
// pair estimates are separate from the reference requirements
const $=id=>document.getElementById(id), fmt=n=>n.toFixed(4)
const pair=(a,b)=>`<div class="pair"><div>${a}</div><div>${b}</div></div>`
const detail=(t,s)=>`<details><summary>${t}</summary><p>${s}</p></details>`
const bar=(label,n,max=1,val=fmt(n))=>`<div class="result"><span>${label}</span><div><i style="width:${n/max*100}%"></i></div><b>${val}</b></div>`
const pdf=n=>`<a target="_blank" rel="noopener" href="https://arxiv.org/pdf/1901.04085#page=${n}">原文 p.${n} ↗</a>`
const options=(list,cmd)=>`<div class="row">${list.map((x,i)=>`<button onclick="${cmd}(${i})">${x}</button>`).join('')}</div>`
let page=0,done={},notes={},persist=true
try{let state=JSON.parse(localStorage.getItem('rerankerCourse1')||'{}');done=state.done||{};notes=state.notes||{}}catch{persist=false}
function save(){try{localStorage.setItem('rerankerCourse1',JSON.stringify({done,notes}))}catch{persist=false} $('msg').textContent=persist?'已保存到当前浏览器':'仅本次会话有效，请复制笔记'}
function menu(){$('menu').innerHTML=`<div><b>重排精读　${Object.keys(done).length} / 8</b><progress max="8" value="${Object.keys(done).length}"></progress></div>`+lessons.map(([name],i)=>`<button class="${page===i?'active':''}" onclick="location.hash='${i+1}';if(page===${i})focusLesson()">${done[i]?'✓ ':'0'+(i+1)+'　'}${name}</button>`).join('')}
function focusLesson(){window.scrollTo(0,Math.max(0,$('content').getBoundingClientRect().top+scrollY-95))}
function toggle(){if(done[page])delete done[page];else done[page]=1;save();menu();$('mark').textContent=done[page]?'✓ 已学完 · 撤销':'标记学完'}
function show(){
page=Math.max(0,Math.min(7,Math.floor(+location.hash.slice(1)||1)-1));menu()
let [name,title,lead,q,a,ps]=lessons[page]
$('content').innerHTML=`<wd-studio course="reranker" lesson="${page}"></wd-studio><article><small>PASSAGE RE-RANKING WITH BERT　 /　0${page+1}</small><h1>${title}</h1>${lead}
<details><summary>查看八段原文与检索副本 · 《论语 · 子路》</summary>${docs.map(([n,t,d],i)=>'<p><b>D'+(i+1)+'　13.'+n+'</b>　'+t+'<br><small>'+d+'</small></p>').join('')}<a target="_blank" rel="noopener" href="https://zh.wikisource.org/w/index.php?title=論語/子路第十三&oldid=11118102">维基文库底本 · CC BY-SA 4.0 ↗</a></details>
<div class="spread"><h2>随文精读</h2><button onclick="let ds=[...document.querySelectorAll('.para')];let v=ds.some(e=>!e.open);ds.forEach(e=>e.open=v)">展开 / 收起全部段落</button></div>
${ps.map(([loc,body],j)=>`<details class="para" ${j===0?'open':''}><summary>${loc.slice(loc.indexOf(' ')+1)}</summary><p>${body}</p>${loc.includes('应用练习')?'项目设计练习':pdf(parseInt(loc))}</details>`).join('')}</article>
<article class="lesson"><small>动手验证　/　${page===6?'表 1 选列与手算':'教学模拟 · 未调用预训练模型'}</small><div id="lab"></div></article>
<article><h2>合上论文，试着回答</h2>${detail(q,a)}
<label>我的复述　<small id="msg">${persist?'自动保存到当前浏览器':'仅本次会话有效'}</small><textarea rows="4" placeholder="作者做了什么？哪些数字能支持？在我的项目中要改哪里？" oninput="notes[page]=this.value;save()" id="note"></textarea></label>
<div class="spread">${page?`<a href="#${page}">← 上一课</a>`:''}<button id="mark" onclick="toggle()">${done[page]?'✓ 已学完 · 撤销':'标记学完'}</button>${page<7?`<a href="#${page+2}">下一课 →</a>`:'<a href="filco.html">下一套 · FILCO →</a>'}</div></article>`
$('note').value=notes[page]||''
initLab()
if(location.hash)focusLesson()
}

const sum=a=>a.reduce((s,x)=>s+x,0), clean=t=>t.replace(/[^一-龥]/g,''),N=docs.length
function tok(t,g){const a=[...clean(t)],bi=a.slice(1).map((v,i)=>a[i]+v);return g===1?a:g===2?bi:a.concat(bi)}
function score(q,g=1,k=1.2,b=.75,classic=false,scale=true){
 const ds=docs.map(d=>tok(d[2],g)),avg=sum(ds.map(a=>a.length))/N
 const terms=[...new Set(tok(q,g))].map(t=>{
 const df=ds.filter(a=>a.includes(t)).length,odds=(N-df+.5)/(df+.5)
 return {t,df,linear:df?Math.log(N/df):0,idf:Math.log(odds+(classic?0:1)),odds}})
 const rows=ds.map((a,i)=>{
 const L=a.length,B=1-b+b*L/avg,K=k*B
 const parts=terms.map(term=>{const f=a.filter(t=>t===term.t).length,sat=(scale?k+1:1)*f/(f+K)
 return {...term,f,sat,v:sat*term.idf,tfidf:f*term.linear}})
 return {i,L,B,K,parts,total:sum(parts.map(p=>p.v)),base:sum(parts.map(p=>p.tfidf))}})
 return {terms,rows,avg,rank:[...rows].sort((a,b)=>b.total-a.total||a.i-b.i)}
}
const table=(heads,rows)=>'<div class="scroll"><table><thead><tr>'+heads.split('|').map(t=>'<th>'+t+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
const range=(id,name,min,max,step,v)=>`<label>${name}　<output id="${id}v"></output><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${v}" oninput="run()"></label>`
const select=(id,label,opts,idx)=>`<label>${label}　<select id="${id}" onchange="run()">${opts.map((v,i)=>`<option value="${i}" ${i===idx?'selected':''}>${v}</option>`).join('')}</select></label>`

const dot=(x,y)=>sum(x.map((v,i)=>v*y[i])),norm=x=>Math.hypot(...x),mul=(v,k)=>v.map(x=>x*k),add=(a,b)=>a.map((x,i)=>x+b[i]),unit=x=>mul(x,1/norm(x)),vec=v=>'['+v.map(x=>x.toFixed(3)).join(', ')+']'
function soft(a){let e=a.map(x=>Math.exp(x-Math.max(...a)));return e.map(x=>x/sum(e))}
const get=id=>+$(id).value,flag=id=>$(id).checked,box=(id,t,on=false)=>`<label><input type="checkbox" id="${id}" ${on?'checked':''} onchange="run()"> ${t}</label>`
const tasks=[['一味求快反而失败',[.12,1],[4]],['子夏问政',[.06,.8],[4]],['欲速则不达',[.08,1],[4]],['子贡子路问士',[1,.08],[0,1]],['君子和而不同',[.35,.22],[2]]]
const P=[[1,.08],[.92,.12],[.3,.23],[.32,.2],[.12,1],[.36,.92],[.25,.43],[.22,.47]]

const f=x=>x.toFixed(6),ids=a=>a.map(i=>'D'+(i+1)).join(' → ')||'空',rank=(list,fn)=>[...list].sort((a,b)=>fn(b)-fn(a)||a-b)
const val=(id,d)=>$(id)?get(id):d,checked=id=>!!$(id)?.checked
function make(j,opt={}){
const [q,x,g]=tasks[j],k=opt.k??val('k',60),L=val('L',4),M=val('M',3),m=score(q),b=m.rows.map(z=>z.total),v=P.map(p=>dot(x,p)*val('zoom',1)),all=P.map((_,i)=>i)
const a=rank(all,i=>b[i]).filter(i=>b[i]>0).slice(0,L),d=rank(all,i=>v[i]).slice(0,L),union=[...new Set([...a,...d])]
const rr=(l,i)=>l.includes(i)?1/(k+l.indexOf(i)+1):0
const raw=(l,s,i)=>checked('zero')&&!l.includes(i)?0:s[i]
const normed=s=>{const t=union.map(i=>s[i]),lo=Math.min(...t),hi=Math.max(...t);return i=>hi===lo?0:(s[i]-lo)/(hi-lo)}
const B=b.map((z,i)=>raw(a,b,i)),V=v.map((z,i)=>raw(d,v,i)),bn=normed(B),vn=normed(V)
const rows=all.map(i=>{let u=rr(a,i),w=rr(d,i),alpha=val('alpha',.5);return {i,u,w,r:u*(checked('copy')?2:1)+w,t:B[i]+val('lambda',1.1)*V[i],n:(1-alpha)*bn(i)+alpha*vn(i),b:B[i],v:V[i]}})
const order=key=>rank(union,i=>rows[i][key]),R=order('r'),lists=[a,d,order('t'),order('n'),R]
return {j,q,x,g,a,d,b,v,m,rows,R,union,lists,L,M,k}
}

const sigmoid=z=>1/(1+Math.exp(-z)),softmax=a=>{const t=a.map(v=>Math.exp(v-Math.max(...a)));return t.map(v=>v/sum(t))}
const ask=i=>select('task','选择古籍题',tasks.map(t=>t[0]),i)
const ex=i=>'<blockquote>D'+(i+1)+' · 《论语·子路》13.'+docs[i][0]+'　'+docs[i][1]+'</blockquote>'
let focusRow=1,steps=[],params=[0,1,0],mode=''
function initLab(){
focusRow=1;mode=''
let tools=[
range('phase','流程',1,4,1,1),
select('person','问题',['子夏问政','叶公问政'],0)+range('pool','待精读候选对数 C',1,32,1,5)+range('qlen','原查询长度（token）',1,100,1,40)+range('plen','原段落长度（token）',1,600,1,480),
select('person','问题人物',['子夏','叶公'],0)+select('pass','候选节选',['子夏问政','叶公问政'],0)+box('mask','阻断两个句段间的注意力')+box('scaleAtt','除以 √2',true),
range('entity','人物匹配权重',-3,4,.1,2)+range('topic','主题匹配权重',-3,4,.1,1)+range('bias','全局偏置',-5,5,.1,-1)+range('cut','观察阈值',.1,.95,.05,.7),
select('trainMode','训练数据',['正例＋普通负例','再加同主题难负例','错把正例标成负例'],1)+range('eta','课堂学习率',.05,1,.05,.5),
ask(0)+range('C','RRF 后取前 C 段重排',1,8,1,5)+range('keep','最终保留 M 段',1,5,1,2)+box('flip','模拟一次人物或主题误判'),
select('col','原文表 1',['MS MARCO 开发 · MRR@10','MS MARCO 评估 · MRR@10','TREC-CAR 测试 · MAP'],0)+range('pos','第一条相关段名次',1,12,1,1)+range('second','第二条比第一条落后几名',1,12,1,10),
select('caseId','改变回答要求',['只问“和而不同”出处','再追问确切日期','只问确切日期','子贡与子路分别问士'],1)+range('pack','证据包最多几段',1,3,1,2)+box('pOn','P · 筛选支持要点的片段',true)+box('sOn','S · 检查实际入包后的覆盖',true)+box('drop','模拟 P 误删一条关键证据')
]
$('lab').innerHTML=`<div class="spread"><h2>${['先看全流程','两条编码路径','可点击的注意力矩阵','分类头计算器','一次反向传播','重排前后对照','读表与手算','相关、有用、充分'][page]}</h2><button onclick="initLab()">复位</button></div><div class="tools">${tools[page]}</div><div id="live"></div>`;run()}
function run(){document.querySelectorAll('.tools input[type=range]').forEach(e=>$(e.id+'v').value=e.value);$('live').innerHTML=[intro,encoders,attention,head,train,reorder,report,gate][page]()}
function phaseTo(i){$('phase').value=i+1;run()}
const flags=['① 找候选','② 合并','③ 重排','④ 判断']
function intro(){
let z=make(0),n=get('phase'),pool=z.R.slice(0,5),ord=reranked(0,pool)
return `<h3>一味求快反而失败，孔子怎样说？</h3>${options(flags,'phaseTo')}
<div class="flowline">① BM25　${ids(z.a)}<br>　 向量　${ids(z.d)}</div>
${n>=2?'<div class="flowline">② RRF 取前五　'+ids(pool)+'</div>':''}
${n>=3?'<div class="flowline">③ 逐对重排　<strong>'+ids(ord)+'</strong></div>':''}
${n>=4?'<div class="flowline">④ D5 含“欲速，則不達”，能支持所问后果。只问这一项时证据充分。</div>'+ex(4):'<button onclick="phaseTo('+n+')">继续 →</button>'}
<aside>${['先看 D5 有没有进入候选。这里的向量为手设值。','名次融合只看两张榜，没有重新读原文。','候选 ID 不变，次序可以改变。第六课可修改候选数量。','仍需核对实际答复，避免把“子夏问政”误说成叶公。'][n-1]}</aside>`}
function encoders(){
let q=get('person')?'叶公问政':'子夏问政',m=get('pool'),ql=Math.min(get('qlen'),64),pl=Math.min(512-ql-3,get('plen'))
return `<h3>同一段 D5，换一个问题再看</h3>${ex(4)}
<svg viewBox="0 0 480 246" role="img" aria-label="双编码先分开编码再点积，联合编码先拼接再分类">
<g stroke="#6382ae" fill="none" stroke-width="2"><path d="M59 58V144H114V178 M170 58V144H114 M362 58V178"/></g>
${[[8,8,213,'双编码器 · 找候选'],[250,8,222,'交叉编码器 · 读候选'],[8,46,102,q],[119,46,102,'原文 D5'],[8,95,102,'问题编码'],[119,95,102,'缓存向量'],[250,46,222,q+' ＋ 原文 D5'],[250,95,222,'联合自注意力'],[250,139,222,'[CLS] 的上下文表示'],[8,177,213,'向量点积'],[250,184,222,'分类头 → 相关分']].map(([x,y,w,t])=>`<rect x="${x}" y="${y}" rx="7" width="${w}" height="32" fill="${y>170?'#13796c':y===8?'#143668':'#e1edff'}"/><text x="${x+w/2}" y="${y+21}" text-anchor="middle" font-size="14" fill="${y>170||y===8?'white':'#18375a'}">${t}</text>`).join('')}</svg>
${pair('问题新编码 1 次。D5 向量可沿用。','变化的问题与 '+m+' 段组成 '+m+' 个新配对，可分批运行。')}
<h3>展开联合输入</h3><div class="tokens"><span>CLS</span><span>${q}</span><span>SEP</span><span class="passage">子夏为莒父宰问政…</span><span class="passage">SEP</span></div>
<h3>另算一组假设长度</h3><div class="mathbox">查询保留 ${ql}，截掉 ${get('qlen')-ql}<br>段落保留 ${pl}，截掉 ${get('plen')-pl}<br>总长度 = ${ql} + ${pl} + 3 = ${ql+pl+3}</div>特殊位置按三个计。这里没有运行真实分词器。`}
function rowTo(i){focusRow=i;run()}
function attention(){
let q=get('person'),p=get('pass'),names=['CLS',q?'叶公':'子夏','问政',p?'叶公':'子夏','问政',p?'近者说':'无欲速'],v=[[.5,.5],q?[-1,0]:[1,0],[0,1],p?[-1,0]:[1,0],[0,1],p?[-.6,.7]:[.6,.7]],scale=flag('scaleAtt')?Math.sqrt(2):1
let logits=v.map((a,i)=>v.map((b,j)=>flag('mask')&&((i<3)!==(j<3))?-Infinity:dot(a,b)/scale)),att=logits.map(softmax),i=focusRow,out=att[i].reduce((s,w,j)=>add(s,mul(v[j],w)),[0,0])
return `<p>前 3 行含 CLS 与问题，后 3 行是候选。点左侧词元，查看该位置向各处取了多少信息。深色代表权重大。</p>
<div class="scroll"><table class="heat"><tr><th>读出位置 ↓</th>${names.map((n,j)=>'<th>'+(j<3?'问':'段')+'·'+n+'</th>').join('')}</tr>
${att.map((a,j)=>`<tr><td><button class="${i===j?'active':''}" onclick="rowTo(${j})">${j+1} · ${names[j]}</button></td>${a.map(w=>`<td style="background:rgba(32,91,201,${Math.min(.78,w*1.65)});color:${w>.32?'white':'#102746'}">${w?w.toFixed(3):'遮蔽'}</td>`).join('')}</tr>`).join('')}</table></div>
<div class="mathbox">Q = K = V = X　（教学假设）<br>第 ${i+1} 行 q = ${vec(v[i])}<br>得分ⱼ = q·kⱼ / ${scale===1?'1':'√2'}，再逐行 softmax</div>
${table('位置|键与值|得分|权重 × 值',names.map((n,j)=>[(j+1)+' '+n,vec(v[j]),att[i][j]?fmt(logits[i][j]):'−∞',vec(mul(v[j],att[i][j]))]))}
<b>行权重合计 ${fmt(sum(att[i]))}，输出 ${vec(out)}</b>
<aside>跨段权重合计 ${fmt(sum(att[i].slice(i<3?3:0,i<3?6:3)))}。先点第 2 行再换候选人物。关闭跨段后，问题行看不到任何候选词。本例 CLS 单层只读原始输入，不能据此直接判断两人是否匹配。</aside>
<a href="https://arxiv.org/pdf/1706.03762#page=4" target="_blank" rel="noopener">注意力原式 ↗</a> <a href="https://aclanthology.org/N19-1423.pdf#page=4" target="_blank" rel="noopener">BERT 输入表示 ↗</a>`}
const hdata=[[4,[1,1],1],[5,[-.5,1],0],[0,[0,-.8],0]]
function head(){
let w=[get('entity'),get('topic')],c=get('bias'),rows=hdata.map(([i,h])=>({i,h,z:dot(w,h)+c})).sort((a,b)=>b.z-a.z)
return `问题“子夏问政得到什么答复？”手设两维分别代表人物与主题匹配。D6 也在问政，提问者却是叶公。
<div class="mathbox">z = ${w[0]} h₁ + ${w[1]} h₂ + (${c})<br>p = 1 / (1+exp(−z))</div>
${table('段|模拟 CLS|logit|相关概率|过阈值',rows.map(r=>['D'+(r.i+1),vec(r.h),fmt(r.z),fmt(sigmoid(r.z)),sigmoid(r.z)>=get('cut')?'是':'否']))}
${rows.map(r=>bar('D'+(r.i+1),sigmoid(r.z))).join('')}
<aside>三项概率和 ${fmt(sum(rows.map(r=>sigmoid(r.z))))}。调大偏置可让更多段过线，却不会交换名次。把人物权重改为负数，观察同主题错误人物怎样跑到前面。</aside>${ex(5)}`}
function lossAt(w){
let rows=hdata.filter((_,i)=>get('trainMode')!==0||i!==1).map(([i,h,y])=>{
if(get('trainMode')===2&&i===4)y=0
let x=[...h,1],p=sigmoid(dot(x,w)),loss=-Math.log(y?p:1-p);return {i,x,y,p,loss}})
let grad=[0,1,2].map(j=>sum(rows.map(r=>(r.p-r.y)*r.x[j]))/rows.length)
return {rows,grad,loss:sum(rows.map(r=>r.loss))/rows.length}}
function learn(n){for(let j=0;j<n&&steps.length<40;j++){let d=lossAt(params);steps.push(d.loss);params=add(params,mul(d.grad,-get('eta')))}run()}
function train(){
let key=get('trainMode')+'-'+get('eta');if(mode!==key){steps=[];params=[0,1,0];mode=key}
let d=lossAt(params),hist=steps.concat(d.loss)
return `<p>问题仍然是子夏问政。初始权重只看主题，D5 和 D6 同分。更换条件会重置训练。</p>
${table('段|特征|标签 y|概率 p|损失|p−y',d.rows.map(r=>['D'+(r.i+1),vec(r.x.slice(0,2)),r.y,fmt(r.p),fmt(r.loss),fmt(r.p-r.y)]))}
<div class="mathbox">当前 [w₁,w₂,c] = ${vec(params)}<br>平均梯度 = ${vec(d.grad)}<br>下一步 = 当前 − η × 梯度 = ${vec(add(params,mul(d.grad,-get('eta'))))}</div>
<div class="row"><button onclick="learn(1)">走一步</button><button onclick="learn(5)">走五步</button><button onclick="mode='';run()">回到起点</button></div>
<svg viewBox="0 0 430 125" role="img" aria-label="平均交叉熵随更新步数变化"><path d="M30 5V100H420" fill="none" stroke="#9aadc7"/><polyline points="${hist.map((v,i)=>[30+9.5*i,100-85*v].join(' ')).join(' ')}" fill="none" stroke="#1956c1" stroke-width="2"/><circle cx="${30+9.5*steps.length}" cy="${100-85*d.loss}" r="4" fill="#13796c"/><text x="5" y="18">1</text><text x="20" y="119">0</text><text x="370" y="119">40 步</text></svg>
<b>第 ${steps.length} 步 · 平均损失 ${fmt(hist[0])} → ${fmt(d.loss)}</b>
${hdata.map(([i,h])=>bar('D'+(i+1),sigmoid(dot([...h,1],params)))).join('')}
<aside>${['D6 只作观察，不进损失。没有同主题负例时，模型可能继续依赖主题。','重点比较 D5 与 D6 的分差。两段共享主题，人物特征能帮助区分。','本批把唯一正例也标为负。损失可能下降，真正需要的 D5 却被压低。'][get('trainMode')]}</aside>`}

const features=[
[[0,.1],[0,.1],[.1,.2],[.1,.2],[1,.9],[.15,.8],[.1,.35],[0,.45]],
[[.1,.25],[.1,.25],[0,.1],[0,.1],[1,1],[-.5,1],[0,.35],[0,.4]],
[[0,0],[0,.1],[.2,.25],[0,.1],[1,1],[.1,.6],[.1,.2],[0,.4]],
[[1,.9],[.95,.95],[.2,.5],[.1,.45],[0,.3],[0,.1],[0,.1],[0,.1]],
[[.1,.3],[0,.3],[1,1],[.3,.95],[0,.1],[0,.1],[0,.2],[0,.2]]]
function logits(j,i){let h=features[j][i];return (checked('flip')?-3:3)*h[0]+h[1]-1}
function reranked(j,pool){return rank(pool,i=>logits(j,i))}
function reorder(){
let z=make(get('task')),pool=z.R.slice(0,get('C')),a=reranked(z.j,pool),m=get('keep'),kept=a.slice(0,m)
let count=l=>l.slice(0,m).filter(i=>z.g.includes(i)).length+'/'+z.g.length
return `<p>每路最多 4 段，k=60。目标 ${ids(z.g)}。只有前 C 段进入配对，按未舍入的分数排序，同分按 ID。C 和 M 都是上限。</p>
${pair('BM25　'+ids(z.a),'向量　'+ids(z.d))}
<div class="flowline">RRF 全部　${ids(z.R)}<br>交叉编码器可见　<strong>${ids(pool)}</strong></div>
<svg viewBox="0 0 380 ${50+pool.length*36}" role="img" aria-label="候选在重排前后的位置变化"><text x="15" y="16" font-size="13">RRF 名次</text><text x="270" y="16" font-size="13">重排后 · 相关分</text>
${pool.map((i,r)=>{let n=a.indexOf(i),c=z.g.includes(i)?'#06765f':'#516a96',y=40+r*36,t=40+n*36;return `<path d="M75 ${y} C160 ${y} 190 ${t} 260 ${t}" stroke="${c}" fill="none" stroke-width="${z.g.includes(i)?4:1.5}"/><g fill="${c}" font-size="14"><text x="15" y="${y+5}">${r+1} · D${i+1}</text><text x="270" y="${t+5}">${n+1} · D${i+1}　${fmt(sigmoid(logits(z.j,i)))}</text></g>`}).join('')}</svg>
绿色为课堂目标，连线只表示名次变化。相同预算内的目标覆盖　<b>${count(pool)} → ${count(a)}</b>。
<div class="mathbox">模拟 logit = ${flag('flip')?'−3':'3'} × 关键线索 + 主题匹配 − 1</div>
${table('段|RRF|手设特征|logit|名次变化|入包',a.map((i,n)=>['D'+(i+1),f(z.rows[i].r),vec(features[z.j][i]),fmt(logits(z.j,i)),(pool.indexOf(i)+1)+' → '+(n+1),kept.includes(i)?'是':'否']))}
${z.g.map(i=>'<aside>D'+(i+1)+'　'+(!z.R.includes(i)?'两路未召回':!pool.includes(i)?'在 RRF 榜内，但被候选池截掉':!kept.includes(i)?'已打分，但未进入最终预算':'进入最终预算，仍要核对能支持什么')+'</aside>').join('')}
${kept.map(ex).join('')}
${detail('练习　如何区分重排与召回？','复位后把 C 降到 2，看 D5 是否仍可见。恢复到 5，再勾选模拟误判，这时 D5 已经进池，但分类头权重方向弄反。两次失败需要不同的修正。')}<a href="rrf.html#2">回看融合公式</a>`}
function report(){
let j=get('col'),rows=[['BM25 未调参',16.7,16.5,12.3],['BM25 调参',null,null,15.3],['IRNet',27.8,28.1,null],['BERT Base',34.7,null,31],['BERT Large',36.5,35.8,33.5]],r=get('pos'),s=r+get('second'),rr=r<=10?1/r:0
return `<p>表 1 选行 · ${['开发 MRR@10','评估 MRR@10','测试 MAP'][j]}，原表放大 100 倍。未报告的单元格不画。</p>
${rows.filter(a=>a[j+1]!=null).map(a=>bar(a[0],a[j+1],100,a[j+1].toFixed(1))).join('')}
${pdf(3)}　${detail('复算摘要的相对提升','只看 Eval 列。35.8−28.1=7.7，7.7÷28.1≈27.4%。分母是 IRNet 在同一评估集上的结果。')}
<h3>两人问士 · 另设 24 段教学排序</h3>假设只有 D1 与 D2 相关，分别在第 ${r} 与第 ${s} 位。
<div class="mathbox">单题 RR@10 = ${fmt(rr)}<br>前十完整覆盖 = ${s<=10?'是':'否'}<br>全榜 AP = (1/${r} + 2/${s}) / 2 ≈ ${fmt((1/r+2/s)/2)}</div>
<aside>保持第一条在第 1 名，只调第二条的距离。观察 RR 不变而 AP 与覆盖发生变化。此示例旨在说明指标的盲点。</aside>`}
function gate(){
let j=get('caseId'),p=flag('pOn'),s=flag('sOn'),keys=[['出处'],['出处','日期'],['日期'],['子贡','子路']][j]
let rows=j===3?[[0,.96,['子贡']],[2,.88,[]],[1,.82,['子路']]]:[[2,.98,j===2?[]:['出处']],[3,.85,[]],[0,.31,[]]]
let filtered=rows.filter(([i,v,k])=>!p||k.length&&!(flag('drop')&&i===(j===3?1:2))),pack=filtered.slice(0,get('pack')),missing=keys.filter(k=>!pack.some(r=>r[2].includes(k)))
return `<h3>同一批候选，三种问题</h3>固定手设相关分，人工支持表随问题改变。P 关闭时不做筛选。S 不改变入包内容。
${table('段|重排相关分|人工支持项|P 决策|实际入包',rows.map(r=>['D'+(r[0]+1),r[1],r[2].join('、')||'无',p?filtered.includes(r)?'保留':'移除':'关闭',pack.includes(r)?'是':'否']))}
${ex(rows[0][0])}
<div class="flowline">重排顺序　${ids(rows.map(r=>r[0]))}<br>实际证据包　${ids(pack.map(r=>r[0]))}<br>缺少　${missing.join('、')||'无'}</div>
<aside>${s?missing.length===0?'S 充分。可以按覆盖项回答。':missing.length===keys.length?'S 不足。当前证据无法支持所问内容。':'S 部分充分。只答已有依据的部分，并说明缺项。':'S 未启用。上方仍显示人工核对结果；生成器也可能自行拒答。'}</aside>
${detail('判断是否值得新增 P','切到两人问士，预算设 2。只重排时 D3 占位，P 可释放位置给 D2。若开启误删，P 又会损失证据。再尝试用单一相关分下限保留 D2 并丢弃分更高的 D3，这个例子里做不到。是否普遍存在需正式实验验证。')}
<div class="row"><a href="index.html#guide">回学习地图</a><a href="index.html#compare">查看消融实验</a></div>`}
window.addEventListener('hashchange',show);show()

