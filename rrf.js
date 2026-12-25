const lessons=[
 [
  "两路召回",
  "为什么两张榜单不能直接相加？",
  "从“子夏问政”开始，观察文字命中、向量内积与各自排名。",
  "同一个片段的 BM25 分数比内积大，说明它更可信吗？",
  "两路分数的尺度和含义不同。先用开发集验证排序与标注的一致性，不能比较数字大小判断谁更可信。",
  [
   [
    "1 摘要　先分清组件职责",
    "Cormack、Clarke 和 Büttcher 研究怎样合并已有排序。RRF 接收排名，输出新的候选顺序。它不负责解析古籍、生成向量或逐句验证答案。两路都没有提出的证据，融合无法凭空补回。"
   ],
   [
    "1 §1 起始段　为什么考虑名次",
    "假如向量分乘 100，每段在向量通道的名次不变，直接加分却可能完全翻转。名次在各路严格递增变换下保持不变，适合作为共同输入。代价是第一名遥遥领先与只高一点，看起来完全一样。"
   ],
   [
    "1 符号 D 与 R",
    "D 是待排文档集合，R 是一组排序。原文定义中每份排序给全部文档安排从 1 开始的名次。本课 D1 至 D8 是稳定的片段标识。D5 不意味着第五名，同一段在两路可以有不同名次。"
   ],
   [
    "1 迁移到前几条候选",
    "真实系统往往只返回前 L 条。本课约定某路未入榜就不贡献该路分数，BM25 只取正分。它和给所有缺席项填入末位名次并不相同。每路先按片段 ID 去重，同分按编号升序，确保可复算。"
   ]
  ]
 ],
 [
  "逐步融合",
  "跟着一条证据走完整个 RRF",
  "先选定一段，再看它怎样得到两个加数、进入并集并参与排序。",
  "两份榜单各有四条，融合前一定有八条吗？",
  "并集大小等于两路长度之和减重合数。去重的是候选身份，两路分别给予的贡献都要保留。",
  [
   [
    "1 原文公式　读懂每个符号",
    "对片段 d，在排序 r 中查到名次 r(d)，计算 1/(k+r(d))。对所有输入排序相加，再按总和降序排列。k 对每个名次都加同一偏移。原论文等权，额外乘权重属于扩展。"
   ],
   [
    "1 课堂拆解　先记录贡献",
    "若某段在词面排第 1、语义排第 3，k=60 时两项为 1/61 与 1/63，总和约 0.032266。名次从 1 开始，因此没有 1/60 这一项。缺席贡献 0 不等于把名次设为 0。"
   ],
   [
    "1 课堂拆解　再累加与截断",
    "以稳定证据 ID 为键。访问一条命中就把倒数贡献放入该片段的累计值。两路处理完才截断，否则早到的片段会占据全部预算。只在展示时四舍五入，先舍入可能制造并列。"
   ],
   [
    "2 §2　代价和可解释性",
    "给定两份有序列表，读完它们需要访问 L₁+L₂ 条记录。若并集有 U 个不同 ID，哈希累加通常需要 O(U) 存储，完整排序需要 O(U log U) 时间。可以依次处理各路，保留每路名次便于排查错误。"
   ]
  ]
 ],
 [
  "公式与临界点",
  "两路第五，什么时候胜过单路第一？",
  "RRF 是作者提出的打分规则。下面从这条定义推导性质，区分公式本身和课堂推论。",
  "k=0 是不是表示关闭融合？",
  "不是。此时每路贡献 1/r，第一名的优势最强。若想去掉一个通道，应直接取另一通道做基线。",
  [
   [
    "1 从排序偏好到倒数",
    "希望越靠前得分越大，越往后仍有一定贡献。取 g(r)=1/(k+r)，k≥0。它递减且尾部比指数衰减慢。满足这些想法的函数不唯一，不能从这些偏好严格推出唯有 RRF 正确。"
   ],
   [
    "1 推论一　相邻名次差",
    "通分得到 g(r)−g(r+1)=1/[(k+r)(k+r+1)]。分母越大，前进一名带来的变化越小。第一与第十的比值为 (k+10)/(k+1)。k 从 0 变到 60，比例从 10 降到约 1.148。"
   ],
   [
    "1 推论二　求交叉点",
    "设 A 只在一路排第 a，B 分别排第 b、c。比较 1/(k+b)+1/(k+c) 与 1/(k+a)。乘正分母后，B 领先当且仅当 k²+2ak+a(b+c)−bc>0。当 b=c=r，直接约成 k>r−2a。等号处只是同分。"
   ],
   [
    "1 推论三　大 k 极限",
    "固定有限名次时，k/(k+r) 趋近 1。所以把总分乘上共同的 k 后，极限等于入榜路数。进一步有 1/(k+r)≈1/k−r/k²。同样入榜次数下，总名次较小者通常占优。有限 k 仍要看精确分数。"
   ],
   [
    "1 短榜的特殊现象",
    "两路都只取前 L，最弱双路贡献为 2/(k+L)，最强单路为 1/(k+1)。若 k>L−2，任意双路命中都严格压过单路命中。对 L=8，只要 k>6 就成立。这对误命中的常见字尤其值得警惕。"
   ]
  ]
 ],
 [
  "为什么取 60",
  "回到 2009 年的参数实验",
  "逐点读取原文表 1。看清“作者选用”“表内最高”“本项目待验证”是三个不同判断。",
  "为什么不因为表 1 的峰值直接改用 80？",
  "这只是一个试验集合上的离散最高点，和 60 仅差 0.0002 MAP。表中没有提供这两点的逐题差异检验。需要在独立于测试集的本地开发题上再判断。",
  [
   [
    "1 §1 公式后　作者的直觉",
    "偏移常数可缓和某一路极高名次对总排序的影响。它不代表候选数、相似度阈值或 60% 置信度。单路检索时更换 k 不改变名次，只有合并冲突排序时才可能改变结果。"
   ],
   [
    "1 先导研究　怎么选的",
    "作者做了四组先导实验，在不同 TREC 集合上合并 Wumpus Search 的 30 种配置。第一个实验用于观察 k，随后固定 60 继续验证。它与今天常见的 BM25 加向量两路设置差别很大。"
   ],
   [
    "2 表 1　逐列核查",
    "表头给出 12 个离散 k，TREC 主题编号 351–400。表内 60 的 MAP 为 0.2145，80 为 0.2147，500 回落到 0.2098。作者认为选取 60 已接近最优，取值不敏感。没有给出 60 的唯一数学推导。"
   ],
   [
    "2 读图时避免错觉",
    "下面曲线为了看清差异放大纵轴。点之间只是连接线，横轴按实际 k 间距绘制，不能把插值当作新测量。点估计接近不证明统计等效，也不代表每一道题排名都不变。"
   ],
   [
    "2 迁移到五部典籍",
    "将 60 作为可报告的复现起点。若实际每路只取 5 至 10 条，先查是否被重合项主导。固定 L 和融合预算 M 才能检验 k，随后再独立测 L 的敏感性，不能用同一份测试集挑参数又报告收益。"
   ]
  ]
 ],
 [
  "线性融合",
  "分数放大十倍，谁会换位置？",
  "在同一候选并集上比较 RRF、原始分线性融合和归一化后的加权融合。",
  "RRF 对分数尺度不敏感，就一定表现更好吗？",
  "不一定。名次舍弃了原始分差。当一条原句明显领先其他段落，可靠的分差可能比名次更有用。应在相同候选和预算下验证。",
  [
   [
    "1 先区分原论文与课程对照",
    "RRF 原文直接比较了 Condorcet 与 CombMNZ。这里另引 DPR 论文第 5 页的线性组合。DPR 两路各取前 2000，合并后按 BM25+λ×内积重算，λ=1.1 来自其开发集。它不是 RRF 论文的实验组。"
   ],
   [
    "1 推导　两段的分数交点",
    "A 与 B 的线性分差为 Δ词面+λΔ内积。若两路偏好相反，临界 λ=−Δ词面/Δ内积。将所有内积乘正数 t 等效于把 λ 改成 λt。RRF 只看到名次，单调放缩不改变原有次序。"
   ],
   [
    "1 课堂对照　先做 min–max",
    "对同一问题的候选并集，逐路算 (s−min)/(max−min)。本课若整路同分则该路归零。再按 (1−α)×词面+α×向量组合。正比例缩放会被消去，但极端值和候选并集变化会改变其他点的归一化值。"
   ],
   [
    "1 缺席怎样计分",
    "RRF 在截断榜外记零。线性基线按 DPR 的思路，对并集中的每一段重算两路原始分，即使该段没在某一路入榜。课堂额外提供缺席填零开关，让你识别缺失值处理带来的变化。正式对照要写明这项差异。"
   ],
   [
    "2 §2　何时值得保留分差",
    "RRF 只看相对顺序，适合两套输出难校准且标注有限的场景。若有稳定开发集，可尝试校准后的加权方法。单路完全失效时还要单独记录降级，不能把它当作正常双路结果。"
   ]
  ]
 ],
 [
  "截断与失败",
  "两路都同意，为什么还会错？",
  "观察截断、误召回、重复通道和证据预算如何改变“欲速”与“问士”的结果。",
  "提高 k 能补回根本没有进入两路候选的片段吗？",
  "不能。检查底本、切分、编码与召回深度。若片段已经在并集却未入最终包，才继续看融合、重排和打包。",
  [
   [
    "1 先区分三个数字",
    "L 控制每路返回多少条，k 调整倒数衰减，M 控制融合后保留多少条。进入下游的实际条数不超过并集大小。模型可读的 token 预算又是独立约束，不能用 k 代替。"
   ],
   [
    "2 讨论段　多样性是条件",
    "把两路同源相似结果重复计入会偏向其中一侧。复制一份词面榜单等价于给词面通道两倍权重，不能解释为多出一个独立来源。多路命中也不代表多条独立古籍证据。"
   ],
   [
    "2 案例　高频字造成错误共识",
    "“一味求快反而失败”与部分段落只共享“而”。目标 D5 的检索副本没有“快”。向量路即使把 D5 排第一，也可能被两路共同出现、实际不能回答的材料超过。查看是哪些词做出了贡献。"
   ],
   [
    "2 案例　比较题的分母",
    "“子贡子路问士”要求 D1、D2 都在。M=1 时完整覆盖必定失败，即使第一段完全正确。若重复切片只是同一原文的不同窗口，应另外做来源级去重，防止挤走另一个人。"
   ]
  ]
 ],
 [
  "原表与指标",
  "MAP 高了，意味着什么？",
  "先手算 AP，再比较表 2、表 3 的赢家和作者结论的边界。",
  "AP 和倒数排名融合有什么区别？",
  "AP 是有相关标注时的评测量，RRF 是无需读取标准答案的排序函数。MRR 又只关心第一条相关结果的位置。三者用途不同。",
  [
   [
    "2 表 1 配读　AP 的分母",
    "设第 i 位是否相关为 yᵢ，前 i 位的精度 P@i 是累计相关数除以 i。AP=Σᵢ yᵢP@i / 全部已知相关数。相关段落没进榜贡献零，不能只除以命中的条数。MAP 是各题 AP 的算术均值。"
   ],
   [
    "2 表 2　按集合比较",
    "Robust、TREC 3、5、9 的对手不同。TREC 3 中 CombMNZ 为 0.4381，高于 RRF 的 0.4350。TREC 9 的最高单路 0.3519 有人工参与，纯自动次优为 0.2801。比较前先核对人工条件。"
   ],
   [
    "1 §1　统计检验的单位",
    "作者剔除用于选参的首次先导实验后，对其余七次比较使用符号检验，报告 RRF 对 Condorcet 七次均胜。这里比较的是实验胜负，不是你七道古籍题的显著性。不要把文章中的 p 值移植到新系统。"
   ],
   [
    "2 表 3　另一类融合任务",
    "LETOR 3 的 583,850 个查询与文档配对用于比较排名学习方法。RRF 为 0.6051，CombMNZ 为 0.6107，论文给出的两者差异检验约 p=0.2。点估计领先不能推出稳定优势，不显著也不代表两者等效。"
   ],
   [
    "1 对照方法　读清输入",
    "Condorcet 逐对比较候选，多数偏好获胜，可能遇到循环。CombMNZ 在截断范围内求原始分之和，再乘以入榜路数。后者既依赖分差，又奖励重复命中，不等于单纯的线性加权。"
   ]
  ]
 ],
 [
  "毕设应用",
  "怎样决定是否保留 RRF？",
  "用五道课堂题练习小型配对对照，再把可复现的候选快照交给后续重排。",
  "如果融合提升了完整召回，就能声称双层证据判断有效吗？",
  "不能。召回、重排和门控是不同因素。先冻结融合候选与顺序，再比较 B1、E1、E2、E3。门控还需评估有据正确率、误拒答和无依据作答。",
  [
   [
    "1 应用练习　部署位置",
    "按 V2.1，原文及规范化副本入库后并行执行 BM25 与中文向量检索。用同一证据 ID 融合，保留有限候选再做常规重排。若有原句匹配保送或相邻段扩展，单独记录发生在哪一层。"
   ],
   [
    "1 应用练习　冻结基线",
    "同一底本版本、片段 ID、题目与模型先生成两份候选快照。比较词法、向量、线性、归一化线性与 RRF。单路和融合均限制最终 M，另报每路 L 和并集规模。单路与双路的召回开销不同，不能声称同算力。"
   ],
   [
    "1 应用练习　先选参再测试",
    "开发集按原文出处、白话释义和比较题分层，另设库外题。在固定 L、M 下选择 k 与线性权重。测试集只运行冻结配置。可接受证据有多组时按任一完整组合计，不能强迫模型命中唯一底本别名。"
   ],
   [
    "2 应用练习　留下配对证据",
    "逐题保留原始分、入榜名次、贡献、融合分、入选与否及标注。记录完整召回、至少一次命中、MAP、时延和内存。库外题没有相关段，单独考察越界作答。课堂五题不能给出正式效果估计。"
   ],
   [
    "2 应用练习　后续消融",
    "B0 用冻结的混合检索，B1 加常规重排。E1、E2、E3 沿用 B1 的首轮候选和排序，分别切换片段、集合与两层判断。有限补检在另一组实验单独打开。数字人复用最终核验文本，不参与排名。"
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
const pdf=n=>`<a target="_blank" rel="noopener" href="https://plg.uwaterloo.ca/~gvcormac/cormacksigir09-rrf.pdf#page=${n}">原文 p.${n} ↗</a>`
const options=(list,cmd)=>`<div class="row">${list.map((x,i)=>`<button onclick="${cmd}(${i})">${x}</button>`).join('')}</div>`
let page=0,done={},notes={},persist=true
try{let state=JSON.parse(localStorage.getItem('rrfCourse1')||'{}');done=state.done||{};notes=state.notes||{}}catch{persist=false}
function save(){try{localStorage.setItem('rrfCourse1',JSON.stringify({done,notes}))}catch{persist=false} $('msg').textContent=persist?'已保存到当前浏览器':'仅本次会话有效，请复制笔记'}
function menu(){$('menu').innerHTML=`<div><b>RRF 精读　${Object.keys(done).length} / 8</b><progress max="8" value="${Object.keys(done).length}"></progress></div>`+lessons.map(([name],i)=>`<button class="${page===i?'active':''}" onclick="location.hash='${i+1}';if(page===${i})focusLesson()">${done[i]?'✓ ':'0'+(i+1)+'　'}${name}</button>`).join('')}
function focusLesson(){window.scrollTo(0,Math.max(0,$('content').getBoundingClientRect().top+scrollY-95))}
function toggle(){if(done[page])delete done[page];else done[page]=1;save();menu();$('mark').textContent=done[page]?'✓ 已学完 · 撤销':'标记学完'}
function show(){
page=Math.max(0,Math.min(7,Math.floor(+location.hash.slice(1)||1)-1));menu()
let [name,title,lead,q,a,ps]=lessons[page]
$('content').innerHTML=`<wd-studio course="rrf" lesson="${page}"></wd-studio><article><small>RECIPROCAL RANK FUSION　 /　0${page+1}</small><h1>${title}</h1>${lead}
<details><summary>查看八段原文与检索副本 · 《论语 · 子路》</summary>${docs.map(([n,t,d],i)=>'<p><b>D'+(i+1)+'　13.'+n+'</b>　'+t+'<br><small>'+d+'</small></p>').join('')}<a target="_blank" rel="noopener" href="https://zh.wikisource.org/w/index.php?title=論語/子路第十三&oldid=11118102">维基文库底本 · CC BY-SA 4.0 ↗</a></details>
<div class="spread"><h2>随文精读</h2><button onclick="let ds=[...document.querySelectorAll('.para')];let v=ds.some(e=>!e.open);ds.forEach(e=>e.open=v)">展开 / 收起全部段落</button></div>
${ps.map(([loc,body],j)=>`<details class="para" ${j===0?'open':''}><summary>${loc.slice(loc.indexOf(' ')+1)}</summary><p>${body}</p>${loc.includes('应用练习')?'项目设计练习':pdf(parseInt(loc))}</details>`).join('')}</article>
<article class="lesson"><small>动手验证　/　${page===3?'原论文表 1 · 非毕设结果':page===6?'课堂手算与论文表 2、3':'BM25 现场计算 · 向量为 DPR 课程手设坐标'}</small><div id="lab"></div></article>
<article><h2>合上论文，试着回答</h2>${detail(q,a)}
<label>我的复述　<small id="msg">${persist?'自动保存到当前浏览器':'仅本次会话有效'}</small><textarea rows="4" placeholder="作者做了什么？哪些数字能支持？在我的项目中要改哪里？" oninput="notes[page]=this.value;save()" id="note"></textarea></label>
<div class="spread">${page?`<a href="#${page}">← 上一课</a>`:''}<button id="mark" onclick="toggle()">${done[page]?'✓ 已学完 · 撤销':'标记学完'}</button>${page<7?`<a href="#${page+2}">下一课 →</a>`:'<a href="reranker.html">下一套 · Cross-Encoder →</a>'}</div></article>`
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
const gridK=[0,10,20,30,40,50,60,70,80,90,100,500],maps=[.2072,.2123,.2134,.2139,.2138,.2144,.2145,.2146,.2147,.2145,.2142,.2098]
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
const ask=i=>select('task','选择古籍题',tasks.map(t=>t[0]),i)
const K=()=>range('k','平滑常数 k',0,100,1,60),depth=()=>range('L','每路最多 L 条',1,8,1,4),budget=()=>range('M','融合后保留 M 条',1,8,1,2)
const mix=()=>range('lambda','线性权重 λ',0,5,.1,1.1)+range('alpha','归一化向量权重 α',0,1,.05,.5)
let chosen=4
function initLab(){
chosen=4
const tools=[ask(1)+depth(),ask(1)+depth()+K()+range('step','回放阶段',1,4,1,1),K()+range('a','单路 A 的名次 a',1,10,1,1)+range('b','双路 B 的词面名次 b',1,20,1,5)+range('c','双路 B 的向量名次 c',1,20,1,5),select('pilot','表 1 的参数点',gridK.map(v=>'k = '+v),6),ask(4)+depth()+budget()+mix()+range('zoom','内积放大倍数',.1,50,.1,1)+box('zero','改为缺席填零（两种线性方法）'),ask(0)+depth()+K()+budget()+box('copy','重复加入词面榜单一次'),select('ap','两条相关证据的位置',['第 1、2 位','第 1、4 位','第 2、3 位','第 1 位，另一个未命中'],1),depth()+budget()+K()+mix()]
$('lab').innerHTML=`<div class="spread"><h2>${['两张候选榜','融合回放','名次交叉实验','表 1 · 参数曲线','同一并集，三种规则','定位漏证环节','手算 AP 与原表核对','五题开发集演练'][page]}</h2><button onclick="initLab()">复位</button></div><div class="tools">${tools[page]}</div><div id="live"></div>`;run()}
function run(){document.querySelectorAll('.tools input[type=range]').forEach(e=>$(e.id+'v').value=e.value)
$('live').innerHTML=[first,walk,math,pilot,compare,failure,results,applyLab][page](make(val('task',1)))}
function change(id,v){$(id).value=v;run()}
function pick(i){chosen=i;run()}
function lanes(z){
return [z.a,z.d].map((l,j)=>`<div class="lane ${j?'greenlane':''}"><b>${j?'向量内积':'BM25'}</b>　${l.map((i,r)=>`<button class="${i===chosen?'active':''}" onclick="pick(${i})">${r+1} · D${i+1}</button>`).join('')||'没有正分片段'}</div>`).join('')}
function excerpt(i){return `<blockquote>D${i+1} · 13.${docs[i][0]}　${docs[i][1]}</blockquote>`}
function first(z){
let i=chosen
return lanes(z)+excerpt(i)+`点击榜中编号查看证据。当前目标 ${ids(z.g)}。若所选段不在新榜，仍保留它以检查漏召。
${pair('命中词　'+(z.m.rows[i].parts.filter(p=>p.f).map(p=>p.t).join('、')||'无')+'<br>BM25 = '+fmt(z.b[i]),vec(z.x)+' · '+vec(P[i])+'<br>内积 = '+fmt(z.v[i]))}
${table('编号|BM25|名次|内积|名次',docs.map((_,i)=>['D'+(i+1)+(z.g.includes(i)?' ✓':''),fmt(z.b[i]),z.a.indexOf(i)+1||'—',fmt(z.v[i]),z.d.indexOf(i)+1||'—']))}
<aside>名次仅指截断榜内，横线表示缺席。单字 BM25 用 k₁=1.2、b=0.75。向量沿用 DPR 课二维手设坐标。两路都按原始分降序。</aside>
<a href="bm25.html#6">复算 BM25</a>　<a href="dpr.html#3">复算内积</a>`}
const part=(l,i,k)=>l.includes(i)?'1/('+k+'+'+(l.indexOf(i)+1)+')':'0'
function stacks(z){
let max=z.rows[z.R[0]].r
return '<small>蓝色为词面贡献，绿色为向量贡献。最高分填满横条。</small>'+z.R.map(i=>{let {u,w,r}=z.rows[i];return `<div class="stack"><button onclick="pick(${i})">D${i+1}</button><div class="track"><i style="width:${(r-w)/max*100}%"></i><i style="width:${w/max*100}%"></i></div><b>${f(r)}</b></div>`}).join('')}
function walk(z){
let n=get('step'),i=chosen,r=z.rows[i]
return '<div class="mathbox">RRF(d) = Σᵣ 1 / (k + r(d))<br>本课仅对 d 入榜的路求和，名次从 1 开始。</div>'+options(['① 各路排名','② 取并集','③ 算贡献','④ 按总分排'],'stageTo')+lanes(z)+excerpt(i)+
(n>1?`<h3>② 按 ID 合并</h3>${z.a.length} + ${z.d.length} − ${z.a.filter(v=>z.d.includes(v)).length} = ${z.union.length} 段。遍历顺序　${ids(z.union)}`:'')+
(n>2?`<h3>③ D${i+1} 的两笔贡献</h3><div class="mathbox">${part(z.a,i,z.k)} + ${part(z.d,i,z.k)}<br>≈ ${f(r.u)} + ${f(r.w)} ≈ ${f(r.r)}</div>${z.union.includes(i)?'两路共享片段只保留一条记录。':'当前片段在两路都缺席，不参与最终排序。'}
${table('ID|词面贡献|语义贡献|合计',z.union.map(j=>['D'+(j+1),f(z.rows[j].u),f(z.rows[j].w),f(z.rows[j].r)]))}`:'')+
(n>3?'<h3>④ 使用未舍入值排序</h3>'+stacks(z)+'目标 '+ids(z.g)+'，融合顺序 '+ids(z.R):'<p><button class="active" onclick="stageTo('+n+')">继续下一步 →</button></p>')}
function stageTo(i){change('step',i+1)}
function math(){
let k=get('k'),a=get('a'),b=get('b'),c=get('c'),x=1/(k+a),y=1/(k+b)+1/(k+c),p=k*k+2*a*k+a*(b+c)-b*c
let ratio=r=>(k+1)/(k+r)
return `<h3>名次价值 · 以第一名为 100%</h3>${[1,2,5,10,20,60].map(r=>bar('第 '+r+' 名',ratio(r),1,(ratio(r)*100).toFixed(1)+'%')).join('')}
<div class="mathbox">第一名的贡献 1/(${k}+1) = ${f(1/(k+1))}<br>前两名差 1/[(${k}+1)(${k}+2)] ≈ ${f(1/(k+1)/(k+2))}</div>
<h3>A 只有一路，B 出现两次</h3>${bar('A 单路',x,Math.max(x,y),f(x))}${bar('B 双路',y,Math.max(x,y),f(y))}
<div class="mathbox">A = 1/(${k}+${a})<br>B = 1/(${k}+${b}) + 1/(${k}+${c})<br>通分后的差值分子 = ${p}</div>
<aside>${p===0?'两者同分':p>0?'B 在前':'A 在前'}。${a===b?'同一路不能有两个不同片段占据同一序位，当前只能看作代数比较。':''}${b===c?'两路名次相同，B 严格领先的条件为 k > '+(b-2*a)+'。':'分母始终为正，直接检查分子符号。'}</aside>
${options(['k=0','k=3','k=4','k=60'],'setK')}<p>默认 a=1，b=c=5，先比较 k=3 和 4。此例要求前五能入榜，若每路仅留四条，B 会消失。</p>`}
function setK(i){change('k',[0,3,4,60][i])}
function pilot(){
let j=get('pilot'),v=maps[j],x=i=>52+gridK[i]*1.04,y=t=>202-(t-.207)*21000
return `<p>TREC 主题 351–400 · 30 组 Wumpus 排序 · MAP。${pdf(2)}</p>
<svg viewBox="0 0 610 244" role="img" aria-label="表一曲线纵轴从0.207到0.215，表内最高点在80">
${[.207,.209,.211,.213,.215].map(t=>`<path stroke="#ccd7e6" d="M51 ${y(t)} H582"/><text font-size="13" x="6" y="${y(t)+4}">${t}</text>`).join('')}
<polyline fill="none" stroke="#1959bf" stroke-width="2" points="${maps.map((t,i)=>[x(i),y(t)].join(',')).join(' ')}"/>
${maps.map((t,i)=>`<circle cx="${x(i)}" cy="${y(t)}" r="${i===j?6:4}" fill="${i===j?'#bd4217':'#1959bf'}" onclick="change('pilot',${i})" style="cursor:pointer"><title>k=${gridK[i]} · ${t}</title></circle>`).join('')}
${[0,50,100,200,300,400,500].map(t=>`<text x="${52+t*1.04}" y="225" text-anchor="middle" font-size="13">${t}</text>`).join('')}</svg>
<small>横轴 k，纵轴 MAP 从 0.207 起。点击实测点或使用下列按钮。</small>
${options(gridK.map(v=>'k='+v),'pickPilot')}
<div class="mathbox">k = ${gridK[j]}　MAP = ${fmt(v)}<br>MAP 差值（当前−k=60）　${fmt(v-maps[6])}</div>
${pair('作者固定　60<br>MAP 0.2145','表内最高　80<br>MAP 0.2147')}
${detail('对照完整数据',table('k|MAP',maps.map((v,i)=>[gridK[i],fmt(v)]))+'同表中的最佳单路 0.2016，Condorcet 0.2074，CombMNZ 0.2039。')}
<aside>在八段课堂库中，k=60 时第一名的贡献仅为第八名的 68/61 ≈ 1.115 倍。双路第八比单路第一高。这里更值得检查哪些材料会重复入榜。</aside>`}
function pickPilot(j){change('pilot',j)}

const names=['BM25','手设向量','线性','归一化线性','RRF']
function metric(order,g){
let hit=0,s=0;order.forEach((i,j)=>{if(g.includes(i)){hit++;s+=hit/(j+1)}})
return {hit,ap:s/g.length,full:hit===g.length}}
function summary(z){return table('方法|最终候选|命中要点|AP（截断）',z.lists.map((l,j)=>{let a=l.slice(0,z.M),m=metric(a,z.g);return [names[j],ids(a),m.hit+'/'+z.g.length,fmt(m.ap)]}))}
function compare(z){
const top=z.lists[2][0],alt=z.R[0],i=top===alt?(z.R[1]??top):alt,A=z.rows[top],B=z.rows[i],delta=A.v-B.v,bound=delta?(B.b-A.b)/delta:null
return `<p>目标 ${ids(z.g)}。固定 k=60，正分词面榜与向量榜的并集为 ${ids(z.union)}。</p>
<div class="mathbox">原始线性 = 词面分 + λ × 放大后内积<br>归一化线性 = (1−α) × 词面归一分 + α × 内积归一分</div>
${summary(z)}
${table('段|词面分|放大内积|原始线性|归一线性|RRF',z.union.map(i=>{let r=z.rows[i];return ['D'+(i+1),fmt(r.b),fmt(r.v),fmt(r.t),fmt(r.n),f(r.r)]}))}
${top!==i?detail('手算 D'+(top+1)+' 与 D'+(i+1)+' 的线性交点',delta?'λ* = ('+fmt(B.b)+' − '+fmt(A.b)+') / ('+fmt(A.v)+' − '+fmt(B.v)+') ≈ '+fmt(bound)+(bound<0?'，非负权重区间没有交点。':'，这里固定了当前放大倍数。'):'两段内积分相同，调整 λ 不改变二者分差。'):''}
<aside>先保留“君子和而不同”，试着放大内积。名次不变，RRF 与逐路归一化结果应保持不变，原始线性排序可能翻转。缺席填零会改变线性对照的输入。</aside>
<a href="https://aclanthology.org/2020.emnlp-main.550.pdf#page=5" target="_blank" rel="noopener">对照 DPR 论文第 5 页 ↗</a>　<a href="dpr.html#8">回到 DPR 实验</a>`}
function failure(z){
const keep=z.R.slice(0,z.M)
return lanes(z)+`<p>目标 ${ids(z.g)}，最终保留 ${ids(keep)}。${flag('copy')?'蓝色贡献计了两遍。':'每路贡献只算一次。'}</p>${stacks(z)}
${table('目标|词面排名|向量排名|融合排名|定位',z.g.map(i=>['D'+(i+1),z.a.indexOf(i)+1||'—',z.d.indexOf(i)+1||'—',z.R.indexOf(i)+1||'—',!z.union.includes(i)?'未召回':keep.includes(i)?'已入选':'被截断']))}
${excerpt(chosen)}所选 D${chosen+1} 命中词　${z.m.rows[chosen].parts.filter(t=>t.f).map(t=>t.t).join('、')||'无'}。
<aside>${z.L-2<z.k&&!flag('copy')?'此设置满足 k > L−2，任意双路命中都高于单路命中。':'逐条检查贡献，不能只数入榜次数。'} 增大每路深度可能让更多干扰段获得第二份贡献，最终目标名次未必提高。</aside>
${detail('复现实验','先复位，记录 D5 的向量名次和最终名次。把 L 降为 1，随后调回 4，比较并集。再切换两人问士，令 M=1，检查是哪一步丢掉第二段。')}`}
function results(){
let l=[[0,1,3,4],[0,3,4,1],[3,0,1,4],[0,3,4,5]][get('ap')],g=[0,1],m=metric(l,g),n=0
return `<h3>比较题 · D1、D2 为全部相关段</h3>${table('位置|文档|相关|截至此位精度|计入 AP',l.map((i,r)=>{let ok=g.includes(i);n+=Number(ok);return [r+1,'D'+(i+1),ok?'✓':'—',fmt(n/(r+1)),ok?fmt(n/(r+1)):'0']}))}
<div class="mathbox">AP = ${fmt(2*m.ap)} / 2 = ${fmt(m.ap)}<br>第一条相关结果的倒数排名 = ${fmt(1/(1+l.findIndex(i=>g.includes(i))))}</div>
切换第一和第二个示例，首条位置相同，第二段位置不同。这里对未返回的相关段按零贡献计。
<h3>论文表 2 · TREC MAP</h3>${pdf(2)}
${table('集合|RRF|最佳单路|Condorcet|CombMNZ',[['Robust','0.3686','0.3586','0.3652','0.3575'],['TREC 3','0.4350','0.4226','0.4256','0.4381'],['TREC 5','0.3394','0.3165','0.3213','0.3237'],['TREC 9','0.2830','0.3519（人工）／0.2801（自动）','0.2750','0.2671']])}
<h3>论文表 3 · LETOR 3 选行</h3>
${[['ListNet',.5846],['Condorcet',.5917],['RRF',.6051],['CombMNZ',.6107]].map(([n,v])=>bar(n,v)).join('')}
<small>横条从 0 到 1。论文表 3 使用学习排序系统，区别于表 2 的 TREC 提交结果。</small>
${detail('答辩追问　可否说 RRF 战胜了所有融合算法？','不可以。文章对最佳单路和 Condorcet 的比较有具体实验范围，CombMNZ 在 TREC 3 和 LETOR 3 取得更高的点估计。也没有直接评测你计划使用的中文检索器。')}`}
function applyLab(){
let sets=tasks.map((_,j)=>make(j))
function stats(method,zs){
let metrics=zs.map(z=>metric(z.lists[method].slice(0,z.M),z.g))
return [metrics.filter(m=>m.hit).length+'/5',metrics.filter(m=>m.full).length+'/5',fmt(sum(metrics.map(m=>m.ap))/5)]}
return `<div class="matrix">底本与索引 → 两路各取前 L → ID 去重与融合 → 前 M → 重排 → 证据判断 → 生成与引用校验</div>
<p>下表仅到前 M，词面限正分。五道教学题使用同样的 L、M，向量为手设，未调用模型。</p>
${table('方法|至少命中|全部找齐|截断 MAP',names.map((n,i)=>[n,...stats(i,sets)]))}
<h3>逐题检查 RRF</h3>
${table('问题|目标|并集大小|RRF 前 M|AP',sets.map(z=>[z.q,ids(z.g),z.union.length,ids(z.R.slice(0,z.M)),fmt(metric(z.R.slice(0,z.M),z.g).ap)]))}
<h3>只改变 k · 保持候选不变</h3>
${table('k|至少命中|全部找齐|截断 MAP',[0,3,10,30,60,80,100].map(k=>[k,...stats(4,tasks.map((_,j)=>make(j,{k})))]))}
<aside>若多行相同，先观察候选交集和名次是否改变，再判断题量是否足以区分配置。不能用这五道练习题决定最终参数。</aside>
<button class="active" onclick="exportRun()">导出当前五题明细 · CSV</button><p><small>包含候选并集、各路名次、原始分、RRF 贡献、入选标记与课堂答案。导出不包含个人笔记。</small></p>
<a href="index.html#lab">继续到研习室 · 重排与双层判断 →</a>`}
function exportRun(){
let lines=[['性质','问题','目标ID','L','M','k','lambda','alpha','证据ID','原文位置','BM25','手设内积','词面名次','向量名次','词面贡献','向量贡献','RRF','融合名次','RRF入选','原始线性','归一化线性']]
tasks.forEach((_,j)=>{let z=make(j);z.R.forEach((i,r)=>{let p=z.rows[i];lines.push(['课堂手设向量',z.q,ids(z.g),z.L,z.M,z.k,get('lambda'),get('alpha'),'D'+(i+1),'子路13.'+docs[i][0],z.b[i],z.v[i],z.a.indexOf(i)+1||'',z.d.indexOf(i)+1||'',p.u,p.w,p.r,r+1,r<z.M?'是':'否',p.t,p.n])})})
let a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\uFEFF'+lines.map(l=>l.join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));a.download='RRF-课堂候选明细.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)}
window.addEventListener('hashchange',show);show()

