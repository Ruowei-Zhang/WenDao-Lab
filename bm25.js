const lessons=[
 [
  "词项与倒排索引",
  "“子夏问政”怎样命中原文？",
  "先看《论语·子路》13.17 和 13.16。两段都出现问政，但只有一段提到子夏。",
  "一段出现两次“欲速”，df 会增加几次？",
  "只增加一次。词频统计段内出现次数，文档频率统计包含它的不同片段数。",
  [
   [
    "6 §2.1　信息需求与查询",
    "用户想找的是孔子对子夏的告诫，输入的却可能只有“欲速”。原文把人的需求和交给系统的表达分开。词面方法直接处理后者，命中只是可能满足前者的线索。"
   ],
   [
    "7 §2.2–2.3　相关性与排序",
    "把每个问题与片段配对，先设相关和不相关两类，再考虑按什么顺序展示。概率排序原则在相应效用假设下鼓励优先看更可能相关的材料。比较题需要互补证据，两条重复的高相关材料未必是最好的组合。"
   ],
   [
    "8 §2.4　表示决定统计对象",
    "本课把每条节选视为一个文档。N 是片段数，L 是某段产生的词项数，avgdl 是所有 L 的算术平均。改变切分后连语料统计也要重算。原文和检索副本分开保存。"
   ],
   [
    "17 §3.1　从出现与否出发",
    "先用 0 或 1 记录片段含不含某个词。倒排表把“片段有哪些词”反过来存成“这个词在哪些片段”。检索时取查询项对应列表，在共享片段上累加贡献。下方用遍历小语料构造等价的展示，真实索引可提前建好。"
   ]
  ]
 ],
 [
  "TF-IDF",
  "为什么常见字应该少投一票？",
  "先把词频和稀有程度拆开，再试一次不做饱和的线性排序。",
  "“子”每段都有，为什么经典 IDF 为零？",
  "df=N 时 ln(N/df)=ln 1=0。它无法区分这八段，但在另一部书中未必如此。",
  [
   [
    "5 §1　先辨认两条历史线索",
    "TF-IDF 是一族词项加权方案，BM25 来自概率相关框架。这里按学习难度从线性权重逐步过渡，不把 BM25 描述成从某个唯一 TF-IDF 公式严格推出来的定理。综述也明确以模型发展为主。"
   ],
   [
    "19 §3.1　从集合频率理解 IDF",
    "设在本库均匀抽取一段，命中某词的比例为 df/N。对它取负对数得到 ln(N/df)。出现越普遍，单次命中的区分力越低。这是直观解释，下一课另从相关与非相关的几率推导。"
   ],
   [
    "30 §3.5　建立能公平替换的基线",
    "选用原始 TF×经典 IDF，查询每种词只计一次，按命中求和。省略向量余弦归一化，便于只替换一个部件。实际 TF-IDF 还可以取对数词频、做向量归一化。不同实现不能共用同一阈值。"
   ],
   [
    "28 图 3.3 前的思考题",
    "若相同句子被误复制，线性词频每增加一次都获得同样分数。重复不一定带来等量的新信息。先固定 IDF 比较线性、对数与饱和曲线，避免同时改 IDF 造成误判。"
   ]
  ]
 ],
 [
  "概率与 RSJ",
  "怎样从相关概率得到一个权重？",
  "先有已标注的相关片段，再推到完全没有人工标注时的 IDF。",
  "经典 RSJ 为什么可能产生负权重？",
  "无标注式在 df>N/2 时分子小于分母。加 0.5 防止零计数，不保证对数结果为正。",
  [
   [
    "10 §2.4　把概率变成几率",
    "令 R 表示相关事件。给定问题，比较 P(R∣d) 等同于比较它的几率 P/(1−P)，再取自然对数仍保持次序。贝叶斯公式将后验几率写成先验几率乘以两类下看到这组词的似然比。"
   ],
   [
    "14 §2.4–2.5　为什么可以相加",
    "在相关类和非相关类内分别假设各词出现事件条件独立。乘积取对数变求和。若某词在两类中出现的概率分别是 p、u，出现给 ln(p/u)，缺席给 ln((1−p)/(1−u))。先把所有词缺席当公共起点，出现时只加两者的差。"
   ],
   [
    "17 §3.1　消去共同项",
    "相减后得到 ln[p(1−u)/(u(1−p))]。这一步扔掉了同一查询下不影响文档次序的常量，因此得分没有校准成概率。把“君”和“君子”同时当词项还会引入相关性，条件独立只是建模假设。"
   ],
   [
    "18 式 3.2　有标注时如何算",
    "设已知相关片段有 R 篇，命中词的相关片段有 r 篇，命中总数为 df。四格计数依次为 r、R−r、df−r、N−df−R+r。每格加 0.5 平滑，再把两行的出现几率相除、取对数。"
   ],
   [
    "19 式 3.3　没有相关标注时",
    "把 R 与 r 置零作为无反馈近似。第一行平滑几率为 1，另一行用整个集合估计，于是得到 ln((N−df+0.5)/(df+0.5))。这是一种先验假设，不是观察到所有片段都不相关。"
   ],
   [
    "31 §3.5.1 与 Lucene 实现对照",
    "研习室在对数内部额外加 1，得到 ln((N+1)/(df+0.5))。这会改变不同词之间的相对贡献。分数缩放则是另一件事，后面单独验证。这里只对照 Lucene 的 IDF，不模拟索引长度压缩等全部细节。"
   ]
  ]
 ],
 [
  "词频饱和 k₁",
  "第十次命中，值多少？",
  "固定文长，从主题词假设走到图 3.3 左图。",
  "k₁ 越大，越容易饱和吗？",
  "相反。在平均文长处，未缩放权重达到自身极限一半需要 f=k₁。k₁ 越大，达到同一比例需要更多重复。",
  [
   [
    "22 §3.4　隐藏的主题属性",
    "一个词可能是这段的核心话题，也可能只是顺带提到。作者用隐藏的主题属性解释词频。看到“问政”多次会增强主题判断，但已经很确定之后再重复，增加的信息有限。"
   ],
   [
    "24 式 3.6–3.7　两个词频分布",
    "可以把主题词和非主题词的出现次数分别用不同均值的泊松分布描述，再按隐藏状态概率混合。观察词频后更新对隐藏状态的判断。真实古文未必满足这些分布，不能把每段重复都当独立证据。"
   ],
   [
    "26 式 3.8–3.9　为什么会有上限",
    "如果频次足够大，模型会越来越确信该词具有主题属性。继续增加词频的贡献有上界，极限与直接知道主题属性时的二元权重相连。上界约束不能唯一确定具体曲线。"
   ],
   [
    "27 §3.4.4 式 3.10　选一个简单近似",
    "用 g(f)=f/(k₁+f) 描述从零趋近 1 的过程。它满足需要的形状且便于计算。它是对上述机制的简化近似，不能把两泊松混合直接化简成这个分式。"
   ],
   [
    "28 图 3.3　读曲线斜率",
    "设 K>0，则 g′(f)=K/(f+K)²，g″(f)=−2K/(f+K)³。函数递增而斜率递减。离散地看，下一次增益是 K/[(f+K)(f+1+K)]。乘 k₁+1 后极限变为 k₁+1，半饱和点不变。"
   ]
  ]
 ],
 [
  "长度修正 b",
  "同样命中一次，长段该扣多少？",
  "让“问政”同时命中长短两段，隔离长度对词频的影响。",
  "b=1 是否等于把最终分数直接除以文长？",
  "不是。除以相对长度的是进入饱和函数之前的词频，分母中的 f 仍然存在。",
  [
   [
    "29 §3.4　冗长与范围",
    "长段可能只是用更多字说同一件事，也可能包含更多独立内容。前者适合强校正，后者过度校正会压低真正完整的证据。古籍里重复修辞和多轮问答尤其值得区分。"
   ],
   [
    "29 式 3.12　构造相对长度",
    "ρ=L/avgdl。B=(1−b)×1+b×ρ，在不修正与完全按相对长度修正之间插值。平均长度时无论 b 取多少，B 都等于 1。"
   ],
   [
    "30 式 3.13–3.15　代入与约分",
    "先算 f′=f/B，再代入 f′/(k₁+f′)。分子分母同乘 B 得 f/(k₁B+f)。令 K=k₁B，就能复用上一课的饱和公式。K 是片段相关的半饱和点，不是取前几条的 Top-K。"
   ],
   [
    "28 图 3.3 右图　预测方向",
    "固定平均长度与 f>0，增大 b 会提高短段得分、降低长段得分。对因子 f/(f+k₁B) 求 b 的导数为 −fk₁(ρ−1)/(f+k₁B)²。此结论对正 IDF 成立，负权重需反向理解。"
   ]
  ]
 ],
 [
  "完整公式",
  "从一个字算到整段排名",
  "用当前八段语料复算每个加数，再单独切换实现约定。",
  "为什么不同库的 BM25 分数不能直接相加？",
  "分词、文档频率、平均长度与缩放规则都会改变绝对值。跨库合并可先按统一语料重建统计，或验证基于排名的融合。",
  [
   [
    "30 式 3.15　求和的单位",
    "逐个处理查询词，先取全库权重，再取该词在当前片段的饱和因子，二者相乘后累加。同一段的 K 可复用，而同一词在不同段的 IDF 相同。没有命中的项贡献为零。"
   ],
   [
    "31 §3.5.1　常见缩放",
    "用 k₁+1 乘整个词频因子后，平均长度文档命中一次的因子正好是 1。固定 k₁、词项和 IDF 时这是统一正数，排序不变。跨参数比较原始分数大小没有意义。"
   ],
   [
    "31 §3.5.1　长查询的 qtf",
    "原始变体还可让查询词频 qtf 进入类似的因子 (k₃+1)qtf/(k₃+qtf)。k₃=0 时对出现的词只算一次，增大到极限接近线性。本站默认查询去重，文档重复仍然计数。"
   ],
   [
    "30 单步核对　与研习室主实验一致",
    "默认单字、k₁=1.2、b=0.75、正值 IDF、开启缩放。可用同一问题复核首页检索实验。仅得分大于零的片段进入该实验的 BM25 路，本课为了观察负值和漏召，保留全部行。"
   ]
  ]
 ],
 [
  "古籍切分",
  "为什么“欲速”找不到“求快”？",
  "切换单字、相邻双字、混合模式，观察命中和误召。",
  "双字一定比单字更懂古文吗？",
  "双字要求局部顺序，却可能错过异体、插字和白话同义词。要按题型分别测召回与噪声。",
  [
   [
    "20 §3.2–3.3　扩展查询",
    "相关反馈利用已知相关文档寻找新词。盲反馈把首批结果暂当相关，有漂移风险。把“求快”扩成“欲速”是手工同义扩展，不能拿测试题答案当扩展词典。"
   ],
   [
    "32 §3.6　多字段与 BM25F",
    "可以为书名、篇名和正文分别做长度校正与加权，合成词频后再饱和。先各算 BM25 再加分一般不等价。V2.1 可先用元数据限定范围，字段权重有开发集收益再加。"
   ],
   [
    "37 §3.8　词序与位置",
    "单字词袋无法区分“和而不同”和相同字的乱序。双字保留部分相邻关系，仍不保证整句连续。先去标点会跨句生成双字，例如“政子”。精确引文需保留原文位置映射。"
   ],
   [
    "39 §3.9　实现检查",
    "展示的检索副本是人工简化的。自由输入只清理非汉字，不自动繁简转换。对照“問政”和“问政”，同样的规整策略应在索引端和查询端执行，底本原字另存。"
   ]
  ]
 ],
 [
  "毕设应用",
  "怎样证明词法检索有用？",
  "从 V2.1 的词法候选出发，用一组可见答案的课堂题演练开发集选型。",
  "如果某一配置在这几道题上全对，能直接定稿吗？",
  "不能。这些题参与设计，属于课堂练习。需要独立开发集、冻结配置和未见测试集，再按题型报告完整召回及耗时。",
  [
   [
    "47 §5　优化目标",
    "把参数组 θ 映射到一项开发集指标 M(θ)。BM25 得分本身随缩放改变，不能当成选型目标。比较题尤其要关心两个章节是否都进入有限预算。"
   ],
   [
    "49 §5.1–5.2　怎样搜参数",
    "书中讨论一维与多维优化。课堂用小型穷举网格直观看到并列最优，不复现作者的搜索算法。先固定语料、问题集与候选上限，再比较不同切分和参数。不要对测试集反复调参。"
   ],
   [
    "50 图 5.1 与项目对照",
    "开发时先排查缺段、简繁和切分问题，再搜索 k₁ 与 b。现代中文分词需要真实分词器及古文样例核验，本课仅演示单字、双字、二者混合。三者不是全部正式候选。"
   ],
   [
    "54 §6 与 V2.1　从排名到证据",
    "离线保存片段 ID、版本、词元统计和两路排名。BM25 与向量各取候选，经 RRF、重排后才进入片段与集合判断。检索分数不表示回答概率，数字人仍只播报通过核验的回答。"
   ],
   [
    "8 应用练习　分离实验变量",
    "先冻结词法方案，再测 BM25 单路、向量单路与融合。B0 和 B1 的区别只留重排，B1、E1、E2、E3 的候选和排序保持一致。另记词法漏证、预算截断、片段误删与生成错误。"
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
const pdf=n=>`<a target="_blank" rel="noopener" href="https://www.khoury.northeastern.edu/home/vip/teach/IRcourse/IR_surveys/robertson_foundations.pdf#page=${n}">原文 p.${n} ↗</a>`
const options=(list,cmd)=>`<div class="row">${list.map((x,i)=>`<button onclick="${cmd}(${i})">${x}</button>`).join('')}</div>`
let page=0,done={},notes={},persist=true
try{let state=JSON.parse(localStorage.getItem('bm25Course1')||'{}');done=state.done||{};notes=state.notes||{}}catch{persist=false}
function save(){try{localStorage.setItem('bm25Course1',JSON.stringify({done,notes}))}catch{persist=false} $('msg').textContent=persist?'已保存到当前浏览器':'仅本次会话有效，请复制笔记'}
function menu(){$('menu').innerHTML=`<div><b>BM25 精读　${Object.keys(done).length} / 8</b><progress max="8" value="${Object.keys(done).length}"></progress></div>`+lessons.map(([name],i)=>`<button class="${page===i?'active':''}" onclick="location.hash='${i+1}';if(page===${i})focusLesson()">${done[i]?'✓ ':'0'+(i+1)+'　'}${name}</button>`).join('')}
function focusLesson(){window.scrollTo(0,Math.max(0,$('content').getBoundingClientRect().top+scrollY-95))}
function toggle(){if(done[page])delete done[page];else done[page]=1;save();menu();$('mark').textContent=done[page]?'✓ 已学完 · 撤销':'标记学完'}
function show(){
page=Math.max(0,Math.min(7,Math.floor(+location.hash.slice(1)||1)-1));menu()
let [name,title,lead,q,a,ps]=lessons[page]
$('content').innerHTML=`<wd-studio course="bm25" lesson="${page}"></wd-studio><article><small>PROBABILISTIC RETRIEVAL　 /　0${page+1}</small><h1>${title}</h1>${lead}
<details><summary>查看八段原文与检索副本 · 《论语 · 子路》</summary>${docs.map(([n,t,d],i)=>'<p><b>D'+(i+1)+'　13.'+n+'</b>　'+t+'<br><small>'+d+'</small></p>').join('')}<a target="_blank" rel="noopener" href="https://zh.wikisource.org/w/index.php?title=論語/子路第十三&oldid=11118102">维基文库底本 · CC BY-SA 4.0 ↗</a></details>
<div class="spread"><h2>随文精读</h2><button onclick="let ds=[...document.querySelectorAll('.para')];let v=ds.some(e=>!e.open);ds.forEach(e=>e.open=v)">展开 / 收起全部段落</button></div>
${ps.map(([loc,body],j)=>`<details class="para" ${j===0?'open':''}><summary>${loc.slice(loc.indexOf(' ')+1)}</summary><p>${body}</p>${loc.includes('应用练习')?'项目设计练习':pdf(parseInt(loc))}</details>`).join('')}</article>
<article class="lesson"><small>动手验证　/　八段节选现场计算 · 非毕设评测</small><div id="lab"></div></article>
<article><h2>合上论文，试着回答</h2>${detail(q,a)}
<label>我的复述　<small id="msg">${persist?'自动保存到当前浏览器':'仅本次会话有效'}</small><textarea rows="4" placeholder="作者做了什么？哪些数字能支持？在我的项目中要改哪里？" oninput="notes[page]=this.value;save()" id="note"></textarea></label>
<div class="spread">${page?`<a href="#${page}">← 上一课</a>`:''}<button id="mark" onclick="toggle()">${done[page]?'✓ 已学完 · 撤销':'标记学完'}</button>${page<7?`<a href="#${page+2}">下一课 →</a>`:'<a href="dpr.html">下一套 · Embedding 与 DPR →</a>'}</div></article>`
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
const names=['单字','相邻双字','单字＋双字'],qs=['子夏问政','子夏问政','问','欲速','问政','子夏问政','求快','']
const drills=[['子夏问政',[4]],['叶公问政',[5]],['子贡子路问士',[0,1]],['君子和而不同',[2]],['一味求快反而失败',[4]],['其身正',[6]],['問政',[4,5]]]
function initLab(){
const query=[0,1,5,6].includes(page),pick=[0,1,5,6].includes(page)
$('lab').innerHTML=`<div class="spread"><h2>${['看一条倒排记录','从 TF 到整段分数','四格表与无反馈近似','重绘图 3.3 · 词频','重绘图 3.3 · 长度','逐项复算器','切分对照台','开发集网格演练'][page]}</h2><button onclick="initLab()">复位</button></div>
<div class="tools">
${query?`<label>简体查询 · 仅保留汉字，最多 40 字<input id="q" type="text" maxlength="40" value="${qs[page]}" oninput="run()"></label><div class="row">${['子夏问政','欲速则不达','君子和而不同','子贡子路问士','求快','欲速','問政'].map(t=>`<button onclick="$('q').value='${t}';run()">${t}</button>`).join('')}</div>`:''}
${pick?pair(select('g','词项',names,0),select('doc','查看片段',docs.map((d,i)=>'D'+(i+1)+' · 13.'+d[0]),4)):''}
${page===2?select('term','固定相关集 D5、D6 · 试选词',['问','政','夏','子','君','速'],1):''}
${[3,4,5].includes(page)?range('k','k₁ · 饱和曲线',.1,4,.1,1.2):''}
${[4,5].includes(page)?range('b','b · 文长校正',0,1,.05,.75):''}
${page===3?range('f','假设平均长度下的命中次数',0,12,1,2):''}
${page===5?select('idf','IDF',['正值 · 研习室','无反馈 RSJ · 式 3.3'],0)+select('scale','缩放',['乘 k₁+1','原式 · 不乘'],0):''}
${page===7?range('top','每题词法候选上限',1,5,1,2)+select('mode','下方逐题复查',names,0):''}
</div><div id="out"></div>`;run()}
function run(){
const value=(id,d)=>$(id)?+$(id).value:d
document.querySelectorAll('#lab input[type=range]').forEach(e=>$(e.id+'v').value=e.value)
let q=$('q')?clean($('q').value):qs[page],g=value('g',0)+1,k=value('k',1.2),b=value('b',.75),i=value('doc',4)
const m=score(q,g,k,b,value('idf',0),!value('scale',0)),d=m.rows[i]
if($('q')&&!m.terms.length){$('out').innerHTML='<aside>请至少输入'+(g===2?'两个':'一个')+'汉字。</aside>';return}
const terms=m.terms.map(t=>t.t),text=docs[i][2]
const selected=`<h3>D${i+1} · 《论语·子路》13.${docs[i][0]}</h3><blockquote>${docs[i][1]}</blockquote>${[...text].map((v,j)=>terms.includes(v)||terms.includes(text.slice(j,j+2))||(j&&terms.includes(text.slice(j-1,j+1)))?'<mark>'+v+'</mark>':v).join('')}<p>查询词项（去重）　${terms.join(' · ')}</p>${pair('N = '+N+'　平均长度 = '+fmt(m.avg),'本段长度 L = '+d.L+'　命中 '+d.parts.filter(p=>p.f).length+' 项')}`
let out=''
if(page===0)out=selected+'<h3>① 分解所选片段</h3>'+tok(text,g).join(' / ')+'<h3>② 按查询项查倒排表</h3>'+table('词项|df|片段 × 次数|所选段 tf',m.terms.map(({t,df},j)=>[t,df,m.rows.filter(r=>r.parts[j].f).map(r=>'D'+(r.i+1)+' × '+r.parts[j].f).join('，')||'未入库',d.parts[j].f]))+'<aside>词项命中并集有 '+m.rows.filter(r=>r.parts.some(p=>p.f)).length+' 段。试切换双字。“夏问”在提问中连续，在原文中却被“为莒父宰”隔开。</aside>'
if(page===1){
let r=[...m.rows].sort((a,b)=>b.base-a.base),max=Math.max(.001,r[0].base)
out=selected+'<div class="mathbox">TF-IDF = Σ f × ln(N/df)</div>'+table('词项|f|df|ln(N/df)|贡献',d.parts.map(p=>[p.t,p.f,p.df,p.df?fmt(p.linear):'未入库',fmt(p.tfidf)]))+'<b>合计 '+d.parts.map(p=>fmt(p.tfidf)).join(' + ')+' ≈ '+fmt(d.base)+'</b><p>未入库词不参与求和。条长按本次最高分归一，仅显示相对大小。</p>'+r.map(x=>bar('D'+(x.i+1),x.base,max)).join('')+detail('把“欲速”重复输入三次会怎样？','单字模式对查询去重，结果不变。双字可能新增跨边界的“速欲”。文档重复则真正增加 f。')}
if(page===2){
let t=['问','政','夏','子','君','速'][value('term',1)],df=docs.filter(d=>d[2].includes(t)).length,r=docs.slice(4,6).filter(d=>d[2].includes(t)).length
let a=(r+.5)/(2-r+.5),u=(df-r+.5)/(6-df+r+.5),o=(N-df+.5)/(df+.5)
out='假设只问“谁问政”，课堂把子夏和叶公两段标为相关。只有本题使用该标注。'+table('词项 '+t+'|出现|未出现|合计',[['相关',r,2-r,2],['非相关',df-r,6-df+r,6],['总数',df,N-df,N]])+`<div class="mathbox">相关组出现几率 = (${r}+0.5)/(${2-r}+0.5) = ${fmt(a)}<br>非相关组出现几率 = (${df-r}+0.5)/(${6-df+r}+0.5) = ${fmt(u)}<br>RSJ = ln(${fmt(a)} / ${fmt(u)}) ≈ ${fmt(Math.log(a/u))}</div>${table('撤去标注 · df='+df+'|权重',[['经典 ln(N/df)',fmt(Math.log(N/df))],['式 3.3　ln('+fmt(o)+')',fmt(Math.log(o))],['正值 ln(1+'+fmt(o)+')',fmt(Math.log1p(o))]])}<aside>比较“问”和“政”，再试“子”。有标注时，极小样本的平滑权重也会受两组大小影响。线上检索不能读独立测试题的答案标注。</aside>`}
if(page===3){
let f=value('f',2),sat=x=>x/(x+k)
out=curve([['当前 k₁',k],['参照 0.2',.2],['参照 3',3]],f)+`<div class="mathbox">g(${f}) = ${f} / (${f}+${k}) = ${fmt(sat(f))}<br>再出现一次增加 ${fmt(sat(f+1)-sat(f))}<br>半饱和点 f = ${k}，极限 = 1</div>${table('固定 IDF=1|f='+f+'|再增加一次的增益',[['线性 TF',f,1],['ln(1+f)',fmt(Math.log1p(f)),fmt(Math.log((2+f)/(1+f)))],['缩放 BM25',fmt((1+k)*sat(f)),fmt((1+k)*(sat(f+1)-sat(f)))]])}D5 中“欲”和“速”各出现两次。这里暂将段长设为平均长度，调到 f=2 后与第六课的真实文长对照。`}
if(page===4){
const [a,c]=m.rows.slice(4,6)
out='查询“问政”，两段各命中“问”和“政”一次。全库平均长度 '+fmt(m.avg)+'。'+curve([['D5 子夏',a.K],['D6 叶公',c.K],['平均段',k]],1)+table('片段|L|相对长度|B|K|f′=1/B|总分（缩放）',[a,c].map(x=>['D'+(x.i+1),x.L,fmt(x.L/m.avg),fmt(x.B),fmt(x.K),fmt(1/x.B),fmt(x.total)]))+bar('D5 子夏',a.total,Math.max(a.total,c.total))+bar('D6 叶公',c.total,Math.max(a.total,c.total))+'<aside>把 b 设成 0，两段同分。再逐渐调大，短段获得优势。问题如果明确问子夏，仍需保留人物线索，不能让长度决定归属。</aside>'}
if(page===5)out=selected+calc(m,d,k,b)
if(page===6)out=selected+'<h3>同一问题 · 三种切分</h3>'+table('切分|平均长度|所选段命中|前三个正分片段',names.map((n,j)=>{let z=score(q,j+1);return[n,fmt(z.avg),z.rows[i].parts.filter(p=>p.f).map(p=>p.t).join('、')||'无',ids(z,3)]}))+'<aside>试按“求快”再按“欲速”。前者缺词，调大 k₁ 也无法制造命中。语义召回应独立测试。混合模式会同时奖励重合的单字与双字。</aside>'+ranking(m)
if(page===7)out=gridTest(value('top',2),value('mode',0)+1)
$('out').innerHTML=out
}

function curve(lines,f){
const colors=['#2056ca','#be521e','#13776f']
return `<p>横轴为次数 f，纵轴为未缩放的 f/(f+K)。实线是第一组，重合时看下方数值。</p>
<svg viewBox="0 0 540 232" role="img" aria-label="三条词频饱和曲线">
${[0,.25,.5,.75,1].map(v=>`<path stroke="#ccd7e6" d="M42 ${196-175*v}H522"/><text x="2" y="${201-175*v}">${v}</text>`).join('')}
${Array.from({length:13},(_,j)=>`<text text-anchor="middle" x="${42+j*40}" y="221">${j}</text>`).join('')}
<path stroke="#798aa2" stroke-dasharray="3 4" d="M${42+40*f} 20V196"/>
${lines.map(([,k],i)=>`<polyline fill="none" stroke="${colors[i]}" stroke-width="3" stroke-dasharray="${['none','9 5','3 5'][i]}" points="${Array.from({length:241},(_,j)=>[42+j*2,196-175*j/(j+20*k)].join(',')).join(' ')}"/><circle cx="${42+40*f}" cy="${196-175*f/(f+k)}" r="5" fill="${colors[i]}"/>`).join('')}</svg>
<div class="row">${lines.map(([n,k],i)=>`<b style="color:${colors[i]}">${n}　${fmt(f/(f+k))}</b>`).join('')}</div>`}
const ids=(m,n)=>m.rank.filter(x=>x.total>0).slice(0,n).map(x=>'D'+(x.i+1)).join(' → ')||'无'
function ranking(m){
return '<h3>全部片段 · 同分按编号</h3>'+table('片段|长度|线性 TF-IDF|BM25|贡献分解',m.rank.map(x=>[`<button onclick="$('doc').value=${x.i};run();$('out').scrollIntoView()">D${x.i+1} · 13.${docs[x.i][0]}</button>`,x.L,fmt(x.base),fmt(x.total),x.parts.filter(p=>p.f).map(p=>p.t+' '+fmt(p.v)).join('，')||'未命中']))+'<small>点击编号查看该段。负权重时未命中的零分可能高于命中项，本表只展示数学排序。</small>'}

function bridge(m,k,scale){
const rows=m.rows.map(r=>({i:r.i,v:[r.base,sum(r.parts.map(p=>p.f*p.idf)),sum(r.parts.map(p=>p.idf*scale*p.f/(p.f+k))),r.total]}))
const ranks=[0,1,2,3].map(j=>rows.slice().sort((a,b)=>b.v[j]-a.v[j]||a.i-b.i))
return '<h3>④ 一次只换一个因素</h3>从左到右读同一段。起点为线性 TF-IDF，第二列权重换为当前 IDF，第三列加入饱和但令 b=0，最后恢复所选 b。'+table('片段|线性基线|换 IDF|加饱和|加长度修正',rows.map(r=>['D'+(r.i+1),...r.v.map((v,j)=>fmt(v)+(ranks[j][0].v===v&&v>0?' ★':''))]))+'<small>★ 标出各列正分最高值（含并列）。请比较同列内排序，跨列绝对分数不衡量效果。</small>'
}
function calc(m,d,k,b){
let scale=+$('scale').value?1:k+1,positive=!+$('idf').value
return `<h3>① 长度只算一次</h3><div class="mathbox">B = 1−${b}+${b}×${d.L}/${fmt(m.avg)} ≈ ${fmt(d.B)}<br>K = ${k} × ${fmt(d.B)} ≈ ${fmt(d.K)}</div>
<h3>② 展开任意一项核算</h3>${d.parts.map(p=>detail(p.t+'　f='+p.f+'，df='+p.df+'，贡献 '+fmt(p.v),`IDF = ln(${positive?'1 + ':''}(8−${p.df}+0.5)/(${p.df}+0.5)) ≈ ${fmt(p.idf)}<br>词频因子 = ${fmt(scale)} × ${p.f}/(${p.f}+${fmt(d.K)}) ≈ ${fmt(p.sat)}<br>乘积 ≈ ${fmt(p.v)}`)).join('')}
<h3>③ 汇总到片段</h3><div class="mathbox">${d.parts.map(p=>'('+fmt(p.v)+')').join(' + ')} ≈ ${fmt(d.total)}</div>
<small>所有计算保留内部精度，只在展示时四舍五入。试用“子夏问政”对照两种 IDF；再只改变缩放。</small>${bridge(m,k,scale)}${ranking(m)}`}
function gridTest(top,mode){
const test=(g,k,b)=>drills.map(([q,truth])=>{let list=score(q,g,k,b).rank.filter(r=>r.total>0).slice(0,top).map(r=>r.i);return {q,truth,list,n:truth.filter(i=>list.includes(i)).length}})
const result=(g,k,b)=>{let a=test(g,k,b);return [names[g-1],k,b,a.filter(x=>x.n).length+'/'+a.length,a.filter(x=>x.n===x.truth.length).length+'/'+a.length]}
let a=test(mode,1.2,.75),repr=xs=>xs.map(i=>'D'+(i+1)).join('、')||'无'
return `<h3>逐题排错 · k₁=1.2，b=0.75</h3>只取正分候选，同分按编号。这里把“問政”定义为找齐两段问政，故意保留未简化查询，用来检查规整缺失。
${table('课堂题|期望证据|实际前 '+top+' 条|命中数',a.map(x=>[x.q,repr(x.truth),repr(x.list),x.n+'/'+x.truth.length]))}
${bar('至少一条',a.filter(x=>x.n).length,a.length,a.filter(x=>x.n).length+'/7')}
${bar('全部找齐',a.filter(x=>x.n===x.truth.length).length,a.length,a.filter(x=>x.n===x.truth.length).length+'/7')}
<h3>三种切分 × 两档 k₁ × 三档 b</h3>下表始终列出全部 18 种设置。调节上方候选数，观察指标对预算的敏感度。
${table('词项|k₁|b|至少命中一条|全部找齐',[1,2,3].flatMap(g=>[.6,1.2].flatMap(k=>[0,.75,1].map(b=>result(g,k,b)))))}
<aside>分母为 7 道题。一次命中与完整命中均按题统计。候选上限为 1 时，两段题一定无法找齐。表中若很多配置并列，只能说这组例子区分力有限。</aside>
${detail('向导师解释你的选型','先用统一底本、切分边界、开发题和候选预算评估词法通道，再看混合检索带来的独有命中。若单字噪声高就检查高频字，若双字漏掉释义则检验语义通道。记录完整召回、耗时与索引大小，冻结配置后才测独立测试集。')}`}
window.addEventListener('hashchange',show);show()

