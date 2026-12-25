const lessons=[
 [
  "检索任务",
  "为什么“求快”搜不到“欲速”？",
  "先用词面检索找一次，再看稠密表示需要学会什么。",
  "向量检索找到了相关段，为什么还不能直接让数字人回答？",
  "相关性只说明材料值得看。还需检查是否覆盖提问、引文和主张是否对应，最后才播报核验后的文字。",
  [
   [
    "1 摘要与 §1　阅读器的上限",
    "开放域问答先在大库中找候选，再让阅读器抽取答案。阅读器只读候选时，漏掉目标材料会限制后续能力。论文关心能否只用稠密表示完成第一阶段检索，不能把检索命中率当成最终答对率。"
   ],
   [
    "2 §1 续段　词面与语义",
    "BM25 依靠可匹配词项。原句、人名、篇名往往很适合它。白话“急着求快反而办不成”和古文“欲速则不达”却可能只重合一个“不”。稠密检索希望利用学习到的表示跨过措辞差异，也可能把主题相近的问政段落混在一起。"
   ],
   [
    "2 §2　从问题到候选",
    "把文本库切成 M 个片段，给定问题返回前 k 个，再把问题和候选送往阅读器。对于“子贡与子路分别问士”，找到任一片段就算一次命中，但无法完成两人比较。要另记完整覆盖。"
   ],
   [
    "2 §3.1　向量的角色",
    "稀疏向量可把坐标对应到词表。稠密向量用固定数量的实数表示文本，维度通常没有可直接命名的含义。问答检索学习的是问题与答案材料的匹配，两个文本不必互为同义句。"
   ]
  ]
 ],
 [
  "文本变成向量",
  "从“子夏问政”到一个向量",
  "逐位置查看词元编号、查表向量、位置与上下文，再观察哪一步把一串表示压成一个向量。",
  "把“子夏问政”改成“问政子夏”，词表不变，表示也一定不变吗？",
  "无位置信息的简单求和不区分次序。位置与内容一起参与注意力后，即使词项集合相同，输出也可能变化。向量差异不代表已理解句义。",
  [
   [
    "3 §3.1 Encoders　论文明确规定的部分",
    "作者采用两个独立的英文 BERT-base uncased 编码器，取最后一层首个特殊位置 CLS 的表示，每条输入得到 768 维。Embedding 可以指词表查出的向量，也可以指整段编码后的向量，两者形状和用途不同。"
   ],
   [
    "3 配读 BERT §3　分词和查表",
    "分词器先将文本分为词元并映射到词表编号。编号只是行号，编号相近没有语义保证。查表后得到 T×d 的矩阵。BERT 将词元、位置和句段表示相加，再经过归一化等处理。中文逐字是本课演示约定，实际切法由所选分词器决定。"
   ],
   [
    "3 配读 Transformer §3.2　上下文传播",
    "同一串输入分别投影出查询、键和值。第 i 个位置用自己的查询与各键点积，除以键维度平方根再做 softmax，按所得权重汇总值。这里的注意力查询和文档检索中的用户问题处于不同层次。"
   ],
   [
    "3 从 T×d 到 d",
    "上下文层为每个位置生成新表示。取 CLS 意味着只读一个已经看过全句的位置。平均池化则对指定有效位置求均值，通常要处理填充掩码。不同训练方法配套不同池化方式，不能擅自改变现成模型接口。"
   ],
   [
    "3 课堂简化的边界",
    "下方使用自定义二维查表、线性位置、一层单头注意力和恒等投影，不含 BERT 的多层多头、残差、归一化和前馈网络。它能让你手算信息如何流动，不能证明真实模型认识古文。后续检索练习另用手设坐标，和本层输出不混用。"
   ]
  ]
 ],
 [
  "双编码器",
  "为什么段落可以提前算好？",
  "沿离线与在线两条支路查看输入、矩阵形状和索引更新代价。",
  "同样输出 768 维的两个模型能直接混用吗？",
  "维度相同仅允许数值运算，不能保证坐标意义对齐。问题端和文档端必须有兼容的训练与预处理契约。",
  [
   [
    "2 §3.1 离线阶段",
    "段落编码器 E_P 单独读取片段，生成 d 维向量。M 个片段堆成 M×d 矩阵 P。将向量与稳定证据 ID 绑定后建索引。DPR 用 FAISS 检索，索引管理邻近搜索，本身不负责理解古文。"
   ],
   [
    "3 式 1 在线阶段",
    "问题编码器 E_Q 产生一个 d 维向量，矩阵 P 乘以它就得到 M 个内积。单条候选的得分为 E_Q(q)ᵀE_P(p)。两端参数独立，通过共同训练目标对齐。独立编码不等于互不学习。"
   ],
   [
    "3 §3.1 可分解性的代价",
    "问题和段落在检索前没有逐词对齐，容易错过否定、说话者等细节。交叉编码器将问题与一段材料放在同一网络内联合处理，不能把这次配对表示复用给所有问题。可先粗召回，再只重排少数候选。"
   ],
   [
    "4 §4.1 切片和标题",
    "作者使用 2018 年 12 月英文维基快照，切成 21,015,324 个不重叠的百词段，前置标题。古籍要保留章句和问答关系，标题有助定位也可能重复注入相同词。比较时记录编码模板与截断比例。"
   ]
  ]
 ],
 [
  "点积与余弦",
  "方向相同，排名为什么变了？",
  "固定方向，只拉长一根箭头。比较点积、余弦和欧氏距离的排序。",
  "只把查询向量单位化会让点积排序变成余弦排序吗？",
  "不会。固定非零查询被除以同一正数，点积排序不变，文档模长仍起作用。对所有非零文档单位化后，同一查询下的点积排名才与余弦一致。",
  [
   [
    "3 式 1 点积的两种读法",
    "逐维乘积相加得到 q·p，也等于 ‖q‖‖p‖cosθ。内积同时受方向与模长影响。固定 q 时，长向量可以用较大模长弥补一部分方向偏差。模长是否有意义取决于训练方式。"
   ],
   [
    "3 余弦与归一化",
    "把每个非零向量除以自己的二范数，得到单位向量。单位向量点积等于余弦，范围为 −1 到 1。零向量没有方向，应排查编码与空输入，不能把它当成正常的余弦结果。"
   ],
   [
    "3 距离的等价条件",
    "展开 ‖q−p‖² 得 ‖q‖²+‖p‖²−2q·p。都单位化以后变为 2−2cosθ，最大余弦与最小欧氏距离同序。未归一化时 ‖p‖² 会随文档改变，不能直接省略。"
   ],
   [
    "12 附录 B 表 6　读出实验边界",
    "作者比较点积与 L2、负对数似然与三元组损失。NQ 开发集 Top-20 中，点积配 NLL 与 L2 配三元组均为 78.1，Top-1 却分别为 44.9、42.2。此表没有余弦行，也没有证明任意冻结模型可无损更换度量。"
   ]
  ]
 ],
 [
  "对比学习",
  "为什么正确段落要与别人一起打分？",
  "先看原文式 2，再用一道“欲速”题走一遍前向、反向和参数更新。",
  "把所有候选的分数同时加 10，损失会变吗？",
  "不会。softmax 分子分母同乘 exp(10) 后抵消。实现中减去最大分数可以避免指数溢出。",
  [
   [
    "3 §3.2 训练样本",
    "一条训练数据包括问题、一个正段落和若干负段落。相关只是监督标签，模型看见的是文本。目标是在这组竞争者中提高正例的相对得分，不能用一次候选内 softmax 估计整库可答概率。"
   ],
   [
    "3 式 2 第一步　归一化",
    "令 sⱼ=q·pⱼ，把各分数指数化使其为正，再除以全部指数之和得到 πⱼ。加入一个高分负例，即使正例得分不动，正例占比也会变小。论文式 2 没有额外的温度参数。"
   ],
   [
    "3 式 2 第二步　负对数似然",
    "L=−ln π₊=ln Σⱼexp(sⱼ)−s₊。第一项对每个分数的偏导为 πⱼ；第二项只对正例产生 −1。于是 ∂L/∂sⱼ=πⱼ−yⱼ。高分错误候选收到更强的向下修正。"
   ],
   [
    "3 课堂推导　从得分到向量",
    "因为 sⱼ=q·pⱼ，∂L/∂q=Σⱼ(πⱼ−yⱼ)pⱼ，∂L/∂pⱼ=(πⱼ−yⱼ)q。真实训练再通过链式法则更新两端网络参数。练习仅把查询向量当可变参数，便于画出一步更新，不等于微调 BERT。"
   ]
  ]
 ],
 [
  "负样本训练",
  "另一个问题的正确答案，会不会也是我的？",
  "从随机负例到 BM25 难负例，再到批内共享。点击矩阵的一行，检查假负例。",
  "为什么批次更大未必更好？",
  "更多候选提供更丰富的竞争，也更可能引入重复内容及假负例。要记录数据来源、去重策略和多正例处理。",
  [
   [
    "3 §3.2 负例来源",
    "随机片段往往离题，容易区分。BM25 可找到词面重合却不含答案的材料。其他问题的金标段落也能充当负例。“不含答案字串”只是近似条件，特别是古文释义题可能用完全不同的字表达同一意思。"
   ],
   [
    "3 批内复用　矩阵从何而来",
    "B 道问题和各自的正段落组成 Q、P 两个 B×d 矩阵。S=QPᵀ 为 B×B。逐行做 softmax，对角线是标记正例，其余 B−1 个候选被当作负例。共 B² 个配对分数，编码的是两组各 B 条文本。"
   ],
   [
    "4 跨页续段　加入难例",
    "若每题另取 h 个难例并共享，段落侧有 B(1+h) 个位置。每行除自己正例外还有 B−1+Bh 个位置。这里计位置，不保证来自不同原文。重复片段可能被反复计入分母。"
   ],
   [
    "6 表 3　单独控制训练因素",
    "NQ 开发集上，均使用 7 个其他题的金标负例时，非批内与批内的 Top-20 分别为 63.1 和 69.1。把批次增大或再加难例，分母和训练条件也一起变化，不应把变化都归因于难度。"
   ],
   [
    "6 迁移练习　多正例",
    "当问题同时询问两人，D1 和 D2 都有用。可以先人工排查，屏蔽已知共正例或设计多正例目标。屏蔽只消除惩罚，不会主动奖励另一段。把正例概率求和也不能保证两段都进入前 k。"
   ]
  ]
 ],
 [
  "原表与消融",
  "DPR 在哪些条件下输给 BM25？",
  "交叉阅读图 1、表 2、3、4、6、7，分清命中、精确匹配和训练变量。",
  "论文 NQ 上高了 19.3 个百分点，能写进毕设预期提升吗？",
  "只能作为原文特定测试条件下的结果引用。换了语言、切片、模型、样本和指标后，方向及幅度均须重测。",
  [
   [
    "4 §4.2 与表 1　先查数据从哪里来",
    "分别看训练、开发和测试问题。训练时有些数据能找到原始支持段，有些需要从检索结果构造近似正例。标注来源会改变训练噪声。自己构建题库时应先标定底本与可接受证据组合。"
   ],
   [
    "5 §5.1 表 2　读列名",
    "Top-k 检索准确率按问题统计，前 k 段中存在含答案的片段就命中。Single 与 Multi 表示训练数据设置不同。比较 BM25 和 DPR 时先固定数据集与 k，不要把前 20 和前 100 混在一起。"
   ],
   [
    "5 图 1 与第 6 页样本效率",
    "图中横轴是训练样本量，纵轴是 NQ 开发集的检索表现。作者报告用 1000 个训练样例时已超过 BM25。这是预训练模型与特定数据上的观察，不是古籍微调的最低数据要求。"
   ],
   [
    "6 表 3 与附录 A 表 5",
    "表 3 改的是负例组织，表 5 关注正例来自金标还是远程监督。两个方向都可能改变最终表现。若毕业设计不训练检索器，可以把这些当作错误分析框架。"
   ],
   [
    "8 表 4　检索到回答还有多远",
    "端到端 EM 检查阅读器的答案是否匹配参考答案。单路 DPR 在 NQ 上的 41.5 是系统答题分，不是前 20 命中率。不能直接把两个百分比相减就称为阅读器错误率。"
   ],
   [
    "13 表 7　读定性案例",
    "分别标出词面重合、实体是否正确和能否找到答案。选例能揭示失败类型，整体频率仍看测试集统计。迁移到国学题时尤其要检查引用者和被引用者。"
   ]
  ]
 ],
 [
  "毕设应用",
  "把两条召回路线放在一起",
  "对照原文线性融合与 V2.1 的排名融合，检查候选截断、量纲和完整证据覆盖。",
  "如何证明向量通道在你的项目中值得保留？",
  "比较固定预算下的单路、融合与独有命中。白话题若获益，还要检查精确出处题是否退化、是否增加了延迟，以及端到端有据正确率是否改善。",
  [
   [
    "5 §5　原论文怎样融合",
    "原文两路各取前 2000，在并集上按 BM25 分数 + 1.1 × DPR 内积排序，权重由开发集选择。下方用八段小库缩小预算，仅复现融合算式。手设内积的范围与原文不同。"
   ],
   [
    "5 应用练习　V2.1 检索层",
    "项目拟比较 BGE-M3 与 bge-small-zh-v1.5 等中文模型的稠密通道。按各模型配套接口固定池化、指令、长度上限和归一化，避免把英文 DPR 的 CLS 与点积设置硬套到中文模型。"
   ],
   [
    "5 应用练习　选型实验",
    "先冻结片段和问题，按精确原句、白话释义、人物比较和库外题分层。独立测试 BM25、向量、RRF，记录前 k 命中、完整证据召回、截断、索引大小和查询延迟。库外题另测误答，不能要求召回不存在的证据。"
   ],
   [
    "5 应用练习　交给下一层什么",
    "传递片段 ID、原文定位、索引版本、两路名次与融合分。先按 ID 去重，再重排、片段筛选、实际打包和集合判断。主消融 B1、E1、E2、E3 固定首轮候选。数字人共用核验后的答复。"
   ],
   [
    "5 应用练习　什么时候考虑训练",
    "底本缺失先补数据，简繁错位先修预处理，长文截断先改切片。若现成模型在人工确认的同类题持续混淆人物或概念，且有足够独立标注与算力，再做小规模训练对照。"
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
const pdf=n=>`<a target="_blank" rel="noopener" href="https://aclanthology.org/2020.emnlp-main.550.pdf#page=${n}">原文 p.${n} ↗</a>`
const options=(list,cmd)=>`<div class="row">${list.map((x,i)=>`<button onclick="${cmd}(${i})">${x}</button>`).join('')}</div>`
let page=0,done={},notes={},persist=true
try{let state=JSON.parse(localStorage.getItem('dprCourse1')||'{}');done=state.done||{};notes=state.notes||{}}catch{persist=false}
function save(){try{localStorage.setItem('dprCourse1',JSON.stringify({done,notes}))}catch{persist=false} $('msg').textContent=persist?'已保存到当前浏览器':'仅本次会话有效，请复制笔记'}
function menu(){$('menu').innerHTML=`<div><b>DPR 精读　${Object.keys(done).length} / 8</b><progress max="8" value="${Object.keys(done).length}"></progress></div>`+lessons.map(([name],i)=>`<button class="${page===i?'active':''}" onclick="location.hash='${i+1}';if(page===${i})focusLesson()">${done[i]?'✓ ':'0'+(i+1)+'　'}${name}</button>`).join('')}
function focusLesson(){window.scrollTo(0,Math.max(0,$('content').getBoundingClientRect().top+scrollY-95))}
function toggle(){if(done[page])delete done[page];else done[page]=1;save();menu();$('mark').textContent=done[page]?'✓ 已学完 · 撤销':'标记学完'}
function show(){
page=Math.max(0,Math.min(7,Math.floor(+location.hash.slice(1)||1)-1));menu()
let [name,title,lead,q,a,ps]=lessons[page]
$('content').innerHTML=`<wd-studio course="dpr" lesson="${page}"></wd-studio><article><small>DENSE PASSAGE RETRIEVAL　 /　0${page+1}</small><h1>${title}</h1>${lead}
<details><summary>查看八段原文与检索副本 · 《论语 · 子路》</summary>${docs.map(([n,t,d],i)=>'<p><b>D'+(i+1)+'　13.'+n+'</b>　'+t+'<br><small>'+d+'</small></p>').join('')}<a target="_blank" rel="noopener" href="https://zh.wikisource.org/w/index.php?title=論語/子路第十三&oldid=11118102">维基文库底本 · CC BY-SA 4.0 ↗</a></details>
<div class="spread"><h2>随文精读</h2><button onclick="let ds=[...document.querySelectorAll('.para')];let v=ds.some(e=>!e.open);ds.forEach(e=>e.open=v)">展开 / 收起全部段落</button></div>
${ps.map(([loc,body],j)=>`<details class="para" ${j===0?'open':''}><summary>${loc.slice(loc.indexOf(' ')+1)}</summary><p>${body}</p>${loc.includes('应用练习')?'项目设计练习':pdf(parseInt(loc))}</details>`).join('')}</article>
<article class="lesson"><small>动手验证　/　${page===6?'论文原表选列 · 非毕设结果':'教学数据现场计算 · 未加载预训练模型'}</small><div id="lab"></div></article>
<article><h2>合上论文，试着回答</h2>${detail(q,a)}
<label>我的复述　<small id="msg">${persist?'自动保存到当前浏览器':'仅本次会话有效'}</small><textarea rows="4" placeholder="作者做了什么？哪些数字能支持？在我的项目中要改哪里？" oninput="notes[page]=this.value;save()" id="note"></textarea></label>
<div class="spread">${page?`<a href="#${page}">← 上一课</a>`:''}<button id="mark" onclick="toggle()">${done[page]?'✓ 已学完 · 撤销':'标记学完'}</button>${page<7?`<a href="#${page+2}">下一课 →</a>`:'<a href="rrf.html">下一套 · RRF →</a>'}</div></article>`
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
const ask=()=>select('task','切换问题',tasks.map(t=>t[0]),0)
function initLab(){
let controls=[
ask()+select('gram','BM25 切分',['单字','相邻双字'],0),
select('phrase','输入序列',['子夏问政','问政子夏','叶公问政','欲速不达'],0)+box('pos','加入位置向量',true)+range('cut','保留正文词元数',1,4,1,4)+select('at','观察哪个位置',['CLS','第一个正文词元'],0),
ask()+range('count','候选片段数 M',2,8,1,8),
range('angle','查询方向（度）',0,90,1,80)+range('length','D6 箭头长度',.1,3,.05,1.5)+box('unit','两端都单位化'),
select('neg','竞争者',['随机示例 D1','难例 D6','两者同时加入'],2)+range('eta','学习率 η',.05,1,.05,.4),
select('batch','第一个问题',['子贡怎样问士','子贡与子路分别问士'],0)+box('mask','屏蔽已知的另一正例')+range('bs','推算批量 B',2,128,1,32)+range('hn','每题另加难例数 h',0,2,1,1),
select('ds','表 2、4 · 测试集',['NQ','TriviaQA','WebQuestions','TREC','SQuAD'],0)+select('metric','评价指标',['Top-20 检索命中','Top-100 检索命中','端到端 EM'],0),
ask()+range('depth','每路候选上限',1,8,1,4)+range('budget','最终保留段数',1,5,1,2)+range('lambda','线性权重 λ',0,4,.1,1.1)+range('zoom','内积量纲倍数',.1,12,.1,1)+range('rk','RRF 常数',0,100,1,60)
]
$('lab').innerHTML=`<div class="spread"><h2>${['从查询到证据','拆开一次注意力计算','双编码器路径图','同向与同长','向量更新实验','批内相似度矩阵','原表对照台','混合检索试验台'][page]}</h2><button onclick="initLab()">复位</button></div><div class="tools">${controls[page]}</div><div id="live"></div>`;run()}
let row=0
function run(){document.querySelectorAll('.tools input[type=range]').forEach(e=>$(e.id+'v').value=e.value);$('live').innerHTML=[first,encoding,dual,sim,training,batch,results,fusion][page]()}
function sorted(a){return a.map((v,i)=>i).sort((i,j)=>a[j]-a[i]||i-j)}
const ids=a=>a.map(i=>'D'+(i+1)).join(' → ')||'未命中'
function first(){
let [q,x,g]=tasks[get('task')],m=score(q,get('gram')+1),v=P.map(p=>dot(x,p))
return `<p>课堂目标　${ids(g)}。查询向量 ${vec(x)}。BM25 按研习室公式计算，右路用人为指定的二维向量，刻意保留错排。</p>
${pair('BM25 前三<br>'+ids(m.rank.filter(r=>r.total>0).slice(0,3).map(r=>r.i)),'手设内积前三<br>'+ids(sorted(v).slice(0,3)))}
${table('片段|命中词项|BM25|手设段向量|内积',m.rows.map((r,i)=>['D'+(i+1)+(g.includes(i)?' ✓':''),r.parts.filter(t=>t.f).map(t=>t.t).join(' ')||'—',fmt(r.total),vec(P[i]),fmt(v[i])]))}
${g.map(i=>'<blockquote>D'+(i+1)+'　'+docs[i][1]+'</blockquote>').join('')}
<aside>先试“求快”类问题，再切换“君子和而不同”。手设向量会让精确引文被其他段落压过。这个反例说明只看一条漂亮的语义匹配容易误判。</aside>`}
const vocab=['CLS','子','夏','问','政','叶','公','欲','速','不','达','SEP'],W=[[.7,.3],[1,0],[.6,.5],[.3,.9],[-.2,1],[.2,-.6],[.8,-.2],[.1,.8],[-.4,.9],[.4,-.8],[-.1,.5],[0,.2]]
function encoding(){
let s=['子夏问政','问政子夏','叶公问政','欲速不达'][get('phrase')],a=['CLS',...s.slice(0,get('cut')),'SEP'],t=get('at'),pos=a.map((_,i)=>flag('pos')?[.12*i,-.07*i]:[0,0]),v=a.map((w,i)=>add(W[vocab.indexOf(w)],pos[i])),scores=v.map(y=>dot(v[t],y)/Math.sqrt(2)),att=soft(scores),h=v.map((_,i)=>v.reduce((z,y,j)=>add(z,mul(y,soft(v.map(u=>dot(v[i],u)/Math.sqrt(2)))[j])),[0,0])),avg=mul(h.slice(1,-1).reduce(add,[0,0]),1/(h.length-2))
return `<h3>① 查表　T = ${a.length}，d = 2</h3>保留“${s.slice(0,get('cut'))}”，截掉“${s.slice(get('cut'))||'无'}”。编号与向量均为课堂设定，句段向量取零。
${table('位置|词元|ID|词表行|位置向量|相加得到 X',a.map((w,i)=>[i,w,vocab.indexOf(w),vec(W[vocab.indexOf(w)]),vec(pos[i]),vec(v[i])]))}
<h3>② 观察 ${a[t]} 怎样汇总全句</h3><div class="mathbox">Q = K = V = X　（恒等投影）<br>得分ⱼ = ${vec(v[t])} · Xⱼ / √2<br>α = softmax(得分)　　h = Σ αⱼ Xⱼ</div>
${a.map((w,i)=>bar(w+' · '+i,att[i])).join('')}
${table('词元|得分|权重|权重 × 值',a.map((w,i)=>[w,fmt(scores[i]),fmt(att[i]),vec(mul(v[i],att[i]))]))}
当前行加权和　<b>${vec(h[t])}</b>。权重合计为 1。先用未舍入值运算，再显示结果。
<h3>③ 从 ${a.length} 行压成一行</h3>${pair('取 CLS<br>'+vec(h[0]),'仅正文位置平均<br>'+vec(avg))}
<aside>先保留四字并关掉位置，交换“子夏问政”和“问政子夏”，CLS 将保持不变。再启用位置比较。把长度降到 2 时，原输入中没有保留“问政”，后续无法直接读取这两个字。</aside>
<a target="_blank" rel="noopener" href="https://aclanthology.org/N19-1423.pdf#page=4">配读 BERT 输入表示 ↗</a>　<a target="_blank" rel="noopener" href="https://arxiv.org/pdf/1706.03762#page=4">注意力原式 ↗</a>`}
function dual(){
let [q,x,g]=tasks[get('task')],n=get('count'),ps=P.slice(0,n),v=ps.map(p=>dot(x,p)),rank=sorted(v)
return `<p>根据 §3.1 重绘。原文图 1 是样本效率实验。下方以二维代替 768 维，按 D1 至 D${n} 建库。</p>
<svg viewBox="0 0 448 252" role="img" aria-label="问题端与段落端分别编码，索引和问题向量在内积检索处汇合">
<path d="M110 40V170H224V201 M338 40V170H224" fill="none" stroke="#7797bf" stroke-width="2"/>
${[['离线 · '+n+' 条章句','在线 · '+q],['段落编码器 E_P','问题编码器 E_Q'],['索引 P　'+n+' × 2','向量 '+vec(x)]].map((a,j)=>a.map((v,i)=>`<g transform="translate(${6+i*228} ${5+j*54})"><rect width="208" height="40" rx="9" fill="${j===1?'#164476':'#e6f0fc'}"/><text x="104" y="25" font-size="14" fill="${j===1?'white':'#123458'}" text-anchor="middle">${v}</text></g>`).join('')).join('')}
<path fill="#7797bf" d="M216 187h16l-8 9z"/><rect x="66" y="196" width="316" height="48" rx="10" fill="#107369"/><text x="224" y="225" text-anchor="middle" font-size="15" fill="white">Pq · ${n} 个内积 → ${ids(rank.slice(0,3))}</text></svg>
${table('片段|缓存的段向量|本次乘加|内积',rank.map(i=>['D'+(i+1),vec(ps[i]),x[0]+'×'+ps[i][0]+' + '+x[1]+'×'+ps[i][1],fmt(v[i])]))}
<aside>目标 ${ids(g)}。${g.some(i=>i>=n)?'目标没有全部入库，调排名无法补回。':'目标都在索引内，检查是否进入前三。'} 改问题时文档矩阵不动。本页穷举内积，未运行 FAISS。</aside>
${detail('重切一段和换整套模型，各要重算多少？','编码模板和模型不变时，只需重新编码变动片段、更新 ID 与索引，并核对词法统计。更换文档编码器时重算全库。仅换查询端也应先验证与旧向量空间的兼容性。')}`}
function arrows(lines){
const scale=180/Math.max(...lines.map(([,v])=>norm(v)))
return `<svg viewBox="0 0 340 260" role="img" aria-label="二维向量图，同一起点，横纵等比例"><path stroke="#b6c9dd" d="M18 215H326M70 246V10"/>${lines.map(([n,[x,y],color],i)=>`<g transform="translate(70 215)" fill="${color}"><line x2="${x*scale}" y2="${-y*scale}" stroke="${color}" stroke-width="${4-i*.7}" stroke-dasharray="${i===1?'6 3':'none'}"/><path transform="translate(${x*scale} ${-y*scale}) rotate(${-Math.atan2(y,x)*180/Math.PI})" d="M0 0L-8 -4V4Z"/><text x="${x*scale+(i===1?-26:6+i*7)}" y="${-y*scale+(i===0?-6:i===1?5:18)}" font-size="12">${n}</text></g>`).join('')}</svg>`}
function sim(){
let rad=get('angle')*Math.PI/180,q=[Math.cos(rad),Math.sin(rad)],a=[unit(P[4]),mul(unit(P[5]),get('length'))];if(flag('unit'))a=a.map(unit)
const ip=a.map(p=>dot(q,p)),cos=a.map(p=>dot(unit(q),unit(p))),l2=a.map(p=>norm(add(p,mul(q,-1)))),win=(x,y)=>Math.abs(x-y)<1e-8?'同分':x>y?'D5':'D6'
return arrows([['q',q,'#1a53c9'],['D5',a[0],'#137464'],['D6',a[1],'#b34c19']])+`问题“求快” q = ${vec(q)}。D5 对应欲速，D6 对应近者悦。图中等比例缩放以容纳最长箭头。两者沿用第一课方向，默认把 D5 长度固定为 1。
${table('片段|坐标|模长|点积 ↑|余弦 ↑|L2 ↓',a.map((p,i)=>['D'+(5+i),vec(p),fmt(norm(p)),fmt(ip[i]),fmt(cos[i]),fmt(l2[i])]))}
<div class="mathbox">D6 点积 = ${fmt(q[0])}×${fmt(a[1][0])} + ${fmt(q[1])}×${fmt(a[1][1])} ≈ ${fmt(ip[1])}<br>余弦 = 点积 / (1 × ${fmt(norm(a[1]))}) ≈ ${fmt(cos[1])}</div>
<aside>首位　点积 ${win(...ip)}　余弦 ${win(...cos)}　最近距离 ${win(-l2[0],-l2[1])}。${flag('unit')?'已单位化，长度滑块不会改变结果。':'保持方向不变，拖动 D6 长度，观察哪些排序翻转。'}</aside>`}
let query=[.65,.5],historyLoss=[],cfg=''
function stepData(){
let ix=[[4,0],[4,5],[4,5,0]][get('neg')],ps=ix.map(i=>P[i]),s=ps.map(p=>dot(p,query)),pi=soft(s),ds=pi.map((v,i)=>v-(i===0?1:0)),grad=ps.reduce((z,p,i)=>add(z,mul(p,ds[i])),[0,0])
return {ix,ps,s,pi,ds,grad,loss:-Math.log(pi[0])}}
function learn(n){
if(!n){query=[.65,.5];historyLoss=[]}
for(let i=0;i<n&&historyLoss.length<30;i++){let d=stepData();historyLoss.push(d.loss);query=add(query,mul(d.grad,-get('eta')))}run()}
function training(){
let next=get('neg')+'-'+get('eta');if(cfg!==next){query=[.65,.5];historyLoss=[];cfg=next}
let {ix,ps,s,pi,ds,grad,loss}=stepData(),after=add(query,mul(grad,-get('eta'))),h=historyLoss.concat(loss)
return `问题“为何求快反而失败？”正例 D5，D6 同为问政。只更新查询向量，文档坐标固定。更换条件自动重新开始。<div class="mathbox">q = ${vec(query)}<br>L = −ln[exp(${fmt(s[0])}) / (${s.map(v=>'exp('+fmt(v)+')').join(' + ')})] ≈ ${fmt(loss)}</div>
${table('候选|向量|点积|π|π−y',ix.map((j,i)=>['D'+(j+1)+(i?' −':' +'),vec(ps[i]),fmt(s[i]),fmt(pi[i]),fmt(ds[i])]))}
${ix.map((j,i)=>bar('D'+(j+1),pi[i])).join('')}
梯度 ∑(π−y)p = ${vec(grad)}<br>下一步 q − η∇L = ${vec(after)}
<div class="row"><button onclick="learn(1)">走一步</button><button onclick="learn(5)">走五步</button><button onclick="learn(0)">回到起点</button></div>
<h3>损失轨迹 · ${historyLoss.length} / 30 步</h3>
<svg viewBox="0 0 330 110" role="img" aria-label="从零步到三十步的损失"><path d="M28 6V90H322" stroke="#97aaca" fill="none"/><polyline points="${h.map((v,i)=>[28+9.6*i,90-60*v].join(',')).join(' ')}" stroke="#2254cc" stroke-width="2" fill="none"/><circle cx="${28+9.6*historyLoss.length}" cy="${90-loss*60}" r="4" fill="#147968"/><text font-size="10" x="0" y="14">1.3</text><text x="24" y="104" font-size="10">0</text><text x="306" y="104" font-size="10">30</text></svg>
<aside>起点 ${fmt(h[0])} → 当前 ${fmt(loss)}。损失下降只说明这组固定竞争者上的目标改善，不能推断新的问题也能召回。</aside>`}
function chooseRow(j){row=j;run()}
function batch(){
const both=get('batch')===1,qs=[both?[1,.1]:[1,0],[.7,.5],[0,1]],ps=[P[0],P[1],P[4]],m=qs.map(q=>ps.map(p=>dot(q,p))),B=get('bs'),h=get('hn'),mask=flag('mask')&&both&&row===0
let vals=m[row].map((v,i)=>mask&&i===1?-Infinity:v),pi=soft(vals)
return `<h3>点击行名，观察行内竞争</h3>三个正配对分别为子贡题（或比较题）与 D1、子路题与 D2、欲速题与 D5。矩阵内是内积，绿色为标注正例。
<div class="scroll"><table><tr><th>Q × Pᵀ</th><th>D1 子贡</th><th>D2 子路</th><th>D5 子夏</th></tr>${m.map((a,i)=>`<tr><td><button class="${i===row?'active':''}" onclick="chooseRow(${i})">${[both?'两人问士':'子贡问士','子路问士','欲速'][i]}</button> ${vec(qs[i])}</td>${a.map((v,j)=>`<td class="${i===j?'hit':''}">${fmt(v)} ${i===0&&j===1&&both?'⚠':''}</td>`).join('')}</tr>`).join('')}</table></div>
段落向量　${ps.map(vec).join('、')}。当前第 ${row+1} 行损失 ${fmt(-Math.log(pi[row]))}。
${pi.map((v,i)=>bar(['D1','D2','D5'][i],v)).join('')}
<aside>${both?(row!==0?'选第一行观察比较题的假负例。':mask?'D2 已从第一行的分母排除，梯度为零。它仍没有作为正例被奖励。':'D2 也支持问题，按对角线训练时其得分梯度为 +'+fmt(pi[1])+'，梯度下降反而压低它。'):'试把第一题改为比较题。即便段落没有变，D2 的真实角色也会改变。'}</aside>
<h3>另算原文表 3 的批次规模</h3>上面固定为 3×3。按滑块参数 B=${B}，h=${h}，段落数 ${B*(1+h)}，得分矩阵有 ${B*B*(1+h)} 个位置。每题负例位置为 ${B-1} + ${B*h} = ${B-1+B*h}。`}
const reported=[
[[59.1,66.9,55,70.9,68.8],[78.4,79.4,73.2,79.8,63.2],[76.6,79.8,71,85.2,71.5]],
[[73.7,76.7,71.1,84.1,80],[85.4,85,81.4,89.1,77.2],[83.8,84.5,80.5,92.7,81.3]],
[[32.6,52.4,29.9,24.9,38.1],[41.5,56.8,34.6,25.9,29.8],[39,57,35.2,28,36.7]]]
function results(){
let j=get('ds'),k=get('metric'),a=reported[k].map(r=>r[j])
return `<h3>${k===2?'表 4 · 端到端 EM':'表 2 · 检索准确率'}（%）</h3>单数据集训练行与对应基线，${pdf(k===2?8:5)}
${a.map((v,i)=>bar(['BM25','DPR','线性融合'][i],v,100,v.toFixed(1))).join('')}
<aside>DPR 相对 BM25 ${(a[1]-a[0]).toFixed(1)} 个百分点，融合相对 DPR ${(a[2]-a[1]).toFixed(1)} 个百分点。切换 NQ 和 SQuAD 观察方向变化。表 4 还包含阅读器，不能视为纯检索实验。</aside>
<h3>表 3 · NQ 开发集 Top-20</h3>${pdf(6)}
${table('负例来源|位置数|批内|命中率 %',[['随机',7,'否',64.3],['BM25',7,'否',63.3],['其他题金标',7,'否',63.1],['其他题金标',7,'是',69.1],['其他题金标',31,'是',70.8],['金标＋难例','31+32','是',77.3],['金标＋难例','31+64','是',76.4]])}
${detail('再加一倍难例是否更好？','最后两行相差 −0.9 个百分点。一次点估计显示此处没有继续提升，不能证明更多难例普遍有害。比较第 3、4 行可在同样负例位置数下观察批内组织的变化。')}
${detail('图 1、表 6 与表 7 去哪里核查？',pdf(5)+' 训练规模曲线　'+pdf(12)+' 距离与损失对照　'+pdf(13)+' 具体检索案例。原论文图表见链接，上图柱长仅重绘选中列。')}`}
function fusion(){
let [q,x,g]=tasks[get('task')],depth=get('depth'),cap=get('budget'),k=get('rk'),b=score(q).rows.map(r=>r.total),d=P.map(p=>dot(p,x)),l=sorted(b).filter(i=>b[i]>0).slice(0,depth),r=sorted(d).slice(0,depth),union=[...new Set(l.concat(r))]
const part=(a,i)=>a.includes(i)?1/(k+a.indexOf(i)+1):0
const linear=i=>b[i]+get('lambda')*d[i]*get('zoom'),rr=i=>part(l,i)+part(r,i)
let rank=f=>[...union].sort((i,j)=>f(j)-f(i)||i-j)
let groups=[l,r,rank(linear),rank(rr)]
return `<p>目标 ${ids(g)}。BM25 正分入榜，向量取前几名，按 ID 合并。线性方法对并集每段都计算两路分数，RRF 对某路缺席者记该路贡献为 0。并列按 ID。</p>
<div class="mathbox">线性 = BM25 + λ × 倍数 × 内积<br>RRF = Σ 1/(常数 + 该路名次)</div>
${table('路线|最终入选|要点命中',groups.map((z,j)=>{let a=z.slice(0,cap);return [['BM25','手设向量','线性','RRF'][j],ids(a),g.filter(i=>a.includes(i)).length+'/'+g.length]}))}
${table('段|BM25|内积原值|词面名次|稠密名次|线性|RRF',union.map(i=>['D'+(i+1),fmt(b[i]),fmt(d[i]),l.indexOf(i)+1||'—',r.indexOf(i)+1||'—',fmt(linear(i)),rr(i).toFixed(6)]))}
<aside>试选“君子和而不同”并改变倍数。正比例放大不会改变向量单路名次，RRF 也保持不变，线性融合却可能发生翻转。切回比较题，保留一段时两路再准也无法找齐。</aside>
${detail('写进开题报告时应保留什么限制？','本页 BM25 用八段真实文本复算，但稠密向量为手设，不能据此决定采用哪个模型。应先测两种中文向量模型，冻结模型、模板与版本，保留候选快照，再评测融合和下游判断。')}
<a href="bm25.html#6">回到 BM25 复算器</a>　<a href="rag.html#2">对照 RAG 图 1</a>`}
window.addEventListener('hashchange',show);show()

