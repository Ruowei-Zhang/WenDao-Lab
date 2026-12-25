const lessons=[
 [
  "为什么过滤",
  "找到正确段落，为什么还会答错？",
  "跟着子夏问政走完检索、重排、选句与核对。",
  "只留下“不达”就够吗？",
  "丢掉“欲速”就失去了条件。若还问是谁提问，还要保留“子夏”与问政的上下文。",
  [
   [
    "1 摘要与引言　问题在哪里",
    "检索器以片段为单位找相似内容，生成器却要从中使用具体事实。相关段落可能同时含有背景、其他问题的答案和容易混淆的细节。FILCO 研究怎样在生成前减少这种干扰。"
   ],
   [
    "2 图 2　两个判断尺度",
    "“欲速则不达”和“见小利则大事不成”同属一段。问求快的后果，第一句就能支持；问孔子对子夏的两项告诫，两句都重要。过滤的单位与要回答的范围要一起设计。"
   ],
   [
    "2 §2.1　统一记号",
    "q 表示问题，P 是若干段原文，t 是候选文本范围，o 是训练参考输出。过滤器 Mctx 产生较短上下文，生成器 Mgen 结合问题作答。实际使用时 o 尚不存在。"
   ],
   [
    "6 §4.2　基线",
    "FULL 保留原文，PSG 选择整段保留或移除，FILCO 细化到句子。SILVER 用构造出来的参考过滤结果，属于分析条件。银标可能有误，不保证是最优材料。"
   ]
  ]
 ],
 [
  "字串包含",
  "能搜到答案，就算找对证据吗？",
  "STRINC 取按检索顺序遇到的第一个包含目标输出的片段。",
  "为什么测试时不能直接按答案字串选句？",
  "目标答案本来就是待求内容。若将它用于测试时过滤，模型提前获得了标签信息。",
  [
   [
    "3 §2.2 STRINC　定义",
    "给定候选 t 和参考输出 o，若 o 在 t 中连续出现，记 1，否则记 0。按排序遍历，取第一个合格范围。这里的 1 只描述字符串关系。"
   ],
   [
    "3 适合什么任务",
    "答案就是底本短句、人物或书名时，字串规则低成本且容易复核。对同义解释、简繁异体和省略主语，完全匹配会漏掉有效信息。规整检索文本时必须保存到原文字段的映射。"
   ],
   [
    "3 同一个答案，不同关系",
    "两段问士都包含“士”。若只给一个字作目标，谁先出现谁就获选，可能把子路的问答错给子贡。调整候选顺序，观察输出如何翻转。"
   ],
   [
    "3 筛错以后会怎样",
    "错选的句子被用作过滤器模仿的目标，生成器也可能学会忽视归属。抽查时要分开记两类错：完全没找着与找到了错误位置。"
   ]
  ]
 ],
 [
  "词面重叠",
  "如何用 F1 处理部分匹配？",
  "LEXICAL 让候选与目标共享的词元投票，尝试制造一个词面相似却事实相反的例子。",
  "为什么事实核验不能拿“支持”两个字去匹配原文？",
  "标签不含待核对的实体与关系。原文在此类任务中比较候选与待核查的主张。",
  [
   [
    "3 §2.2 LEXICAL　比较谁",
    "问答和对话中以参考输出为比较对象。事实核验改用输入主张，因为输出只是类别。对错误主张，简单复制它的材料也可能占优势。"
   ],
   [
    "3 手算多重集合交集",
    "对每个词元取两边出现次数的较小值，求和得 m。候选长 n，参照长 r。精确率 m/n，召回率 m/r。代入调和平均得到 2m/(n+r)。字序和否定范围并未进入公式。"
   ],
   [
    "3 门槛与选择",
    "原文选 F1 最高且严格超过 λ 的句子，文中 λ=0.5，脚注 3 报告了阈值试验。课堂将中文单字作为 unigram；分词改变会同时影响分子和分母，不能照搬 0.5。"
   ],
   [
    "3 迁移到古文",
    "“不达”和“达”只差一字却改变后果。保留否定、说话者与条件，比机械截出重合字符更重要。下方错误主张是练习输入，不属于底本。"
   ]
  ]
 ],
 [
  "CXMI",
  "一句话让参考答案更容易生成了吗？",
  "给模型相同问题与目标，分别在有、无候选句条件下评分。",
  "概率提高能证明句子支持答案吗？",
  "不能。模型可能依赖词面提示或自身偏见。这个量衡量模型行为，缺少独立的语义核对。",
  [
   [
    "3 §2.2 图 3　做两次比较",
    "基线 p₀ 为仅给问题时模型产生目标 o 的概率。加入候选 t 后得到 pₜ。图 3 展示比值 pₜ/p₀，三个示例值为 1.2、0.9、2.0。最高分对应最有助于该目标的那一项。"
   ],
   [
    "3 从序列概率到对数",
    "给定相同目标前缀，依次乘各位置条件概率，得到目标序列似然。取自然对数得到逐位置对数概率之和。log(pₜ/p₀)=log pₜ−log p₀。对数单调，排序不变，长序列更适合在对数域计算。"
   ],
   [
    "3 核对正文与脚注 4",
    "所链接版本正文将比值与 0 比较，脚注却用 1 区分增加与减少。正概率比大于 0 不等于有益。比值大于 1 才等价于对数差大于 0。下方默认采用脚注的增益口径，未核实作者代码具体分支。"
   ],
   [
    "3 计算成本与约束",
    "对 n 个候选，独立评分需一个共享基线和 n 个带上下文条件。批处理可以合并请求。若接口只返回生成文本而不支持给定目标序列的条件概率，就不能直接复算原量。它还需要参考答案，不适合作为线上默认门控。"
   ]
  ]
 ],
 [
  "训练与推理",
  "教过滤器选句时，谁能看到答案？",
  "按图 2 分步切换银标构造、两个训练任务与上线推理。",
  "直接输入银标给生成器做最终测试有什么风险？",
  "若银标依赖参考答案，就使用了真实系统拿不到的信号。可单列诊断，不应冒充可部署的预测结果。",
  [
   [
    "3 §2.3　构造银标",
    "训练样本有问题和参考输出。先检索出 P，再按筛选策略产生 t_silver。它是自动构造的近似目标，银标这个名字正是为了提醒标签并不完美。"
   ],
   [
    "3 训练 Mctx",
    "输入问题和检索材料，输出银标上下文。序列训练可写成负对数似然 −Σ log p(tᵢ∣t前缀,q,P)。模型学习预测过滤后的文本。规则可能借助参考答案，但答案不是过滤器上线输入。"
   ],
   [
    "4 §2.4　训练 Mgen",
    "生成器用问题和银标上下文学习生成 o，目标为 −Σ log p(oᵢ∣o前缀,q,t_silver)。两个训练任务的目标字符串不同。论文并非只在已有问答提示词里加一句“忽略无关内容”。"
   ],
   [
    "4 上线与分布偏移",
    "测试时先得 t_pred=Mctx(q,P)，再生成 Mgen(q,t_pred)。生成器训练时看银标，上线看预测文本。漏掉否定、错拿人物、复制时改字都可能继续传递。下方用可控预测错误观察影响。"
   ],
   [
    "5 §4.1　实验设置",
    "作者使用 FLAN-T5 与 Llama 2 系列，默认训练三轮、学习率 5×10⁻⁵、批量 32，并使用贪心解码。课堂只演算已给定概率的损失，不训练网络。毕设若只让模型返回原文 ID，应明确为借鉴式改造。"
   ]
  ]
 ],
 [
  "原表与实验",
  "哪一种策略最好？先看是什么题",
  "按任务和骨干模型查看表 4，再看表 5 的多段实验。",
  "SILVER 一定是性能上限吗？",
  "银标有噪声。表 5 中它是额外参考条件，不能由定义推出每个任务、每个模型都优于预测过滤。",
  [
   [
    "4 表 1　先看指标",
    "NQ、TQA 用精确匹配，HotpotQA、ELI5、WoW 用 F1，FEVER 用准确率。首先固定任务和评分口径，再比较过滤方法。不能将不同指标的绝对大小解释为任务难度排序。"
   ],
   [
    "6 图 4、图 5 与表 3",
    "图 4 比较生成表现，第 7 页图 5 按检索结果正负分层。表 3 关注参考输出相对于上下文的词面精度。上下文可以很短且重合很高，同时缺少关键人物。不要把它当作引文语义支撑率。"
   ],
   [
    "8 表 4　控制任务与骨干",
    "在 NQ 上字串包含具备优势，换成 FEVER 时 CXMI 更好。不同生成器也会改变策略表现。应先找出任务的目标形式，再决定用何种监督信号。"
   ],
   [
    "9 表 5　单段与五段",
    "§6 的多段对比使用 FLAN-T5。表中 Top-1 和 Top-5 是初始检索段数，不是最后留下的句数。增加候选会带来新证据也会带来干扰。不要把表 4 的最高值直接填成表 5 的 Top-1 行。"
   ],
   [
    "9 复核差值与限制",
    "表 5 的 FEVER 从 94.2 到 91.4，按表相减是 −2.8 点；§6.2 文字写 −3.2。页面按表重算，保留此差异。原研究基于维基类任务与自动指标，不能推定古籍效果。"
   ]
  ]
 ],
 [
  "方法边界",
  "排序、过滤和证据有用性到底差在哪？",
  "固定重排顺序，逐个切换整段、句级和片段支持策略。",
  "能否只用重排阈值替代 P？",
  "可以作为强基线。若标签和输出等价，应优先简化。若 P 需要指出哪一项由哪段支持，则应实测阈值方案的误留和漏删。",
  [
   [
    "2 重排先解决顺序",
    "Cross-Encoder 读问题和候选，通常每对输出一个相关分。纯排序保持候选成员不变，之后才按预算截断。它也能被训练成支持性判断器，关键差别是监督目标与输出契约。"
   ],
   [
    "3 FILCO 解决上下文内容",
    "过滤器决定把哪些句子提供给生成器。训练信号可来自答案字串、重叠或目标概率变化。它不直接提供“这个结论由哪条原文证明”的结构化覆盖表。"
   ],
   [
    "3 应用练习　毕设 P",
    "批量读取候选，按证据 ID 返回有用性和所支持要点，程序根据 ID 取回原文。粒度暂定完整章句片段，避免模型生成的引文发生改字。P 可以有过滤效果，但其目标要能独立标注。"
   ],
   [
    "4 应用练习　何时不用细切",
    "对“子夏问政”，只留“欲速则不达”能回答求快的后果，无法仅由它核对提问人。保留对话头或相邻窗口能恢复归属，也占用预算。下方按原文字数计算，不将字数冒充模型 token。"
   ]
  ]
 ],
 [
  "接入双层判断",
  "材料删完，还剩多少能回答？",
  "先经过 P，再执行预算打包，最后让 S 只读包内可见材料。",
  "怎样证明收益来自过滤而非补检？",
  "主消融保持同一首轮候选，关闭补检。补检另设等预算对照。同时记录保留前后的要点覆盖、误删与时延。",
  [
   [
    "4 应用练习　按输入顺序衔接",
    "固定重排后候选，P 输出 ID 与要点。程序校验 ID、去重并按预算取回原文。S 接收问题和实际片段，独立判定缺项。不能只数 P 判了几条“有用”，也不能把被截断材料算进去。"
   ],
   [
    "4 应用练习　推荐借鉴",
    "保留过滤前后对照，记录误删否定、人物错配、缩短比例和成本。优先用原文 ID 而非自由重写，保留可追溯位置。必要时把句级裁剪与保留关联问句作为独立实验。"
   ],
   [
    "4 应用练习　暂缓事项",
    "本科主线先不训练两套生成模型，不在线枚举每句的参考答案概率。P 与 FILCO 不必串成两个强制筛选器，重复过滤会叠加漏证。若候选本来只有一句，进一步压缩的收益可能很小。"
   ],
   [
    "4 应用练习　公平验证",
    "B1、E1、E2、E3 固定候选、生成器和预算，分别开关 P 和 S。规则与 LLM 在相同片段上比较。每组都允许模型自行拒答。人工可接受证据组合只用于离线评测，不交给线上裁判。"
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
const pdf=n=>`<a target="_blank" rel="noopener" href="https://arxiv.org/pdf/2311.08377#page=${n}">原文 p.${n} ↗</a>`
const options=(list,cmd)=>`<div class="row">${list.map((x,i)=>`<button onclick="${cmd}(${i})">${x}</button>`).join('')}</div>`
let page=0,done={},notes={},persist=true
try{let state=JSON.parse(localStorage.getItem('filcoCourse1')||'{}');done=state.done||{};notes=state.notes||{}}catch{persist=false}
function save(){try{localStorage.setItem('filcoCourse1',JSON.stringify({done,notes}))}catch{persist=false} $('msg').textContent=persist?'已保存到当前浏览器':'仅本次会话有效，请复制笔记'}
function menu(){$('menu').innerHTML=`<div><b>FILCO 精读　${Object.keys(done).length} / 8</b><progress max="8" value="${Object.keys(done).length}"></progress></div>`+lessons.map(([name],i)=>`<button class="${page===i?'active':''}" onclick="location.hash='${i+1}';if(page===${i})focusLesson()">${done[i]?'✓ ':'0'+(i+1)+'　'}${name}</button>`).join('')}
function focusLesson(){window.scrollTo(0,Math.max(0,$('content').getBoundingClientRect().top+scrollY-95))}
function toggle(){if(done[page])delete done[page];else done[page]=1;save();menu();$('mark').textContent=done[page]?'✓ 已学完 · 撤销':'标记学完'}
function show(){
page=Math.max(0,Math.min(7,Math.floor(+location.hash.slice(1)||1)-1));menu()
let [name,title,lead,q,a,ps]=lessons[page]
$('content').innerHTML=`<wd-studio course="filco" lesson="${page}"></wd-studio><article><small>LEARNING TO FILTER CONTEXT　 /　0${page+1}</small><h1>${title}</h1>${lead}
<details><summary>查看八段原文与检索副本 · 《论语 · 子路》</summary>${docs.map(([n,t,d],i)=>'<p><b>D'+(i+1)+'　13.'+n+'</b>　'+t+'<br><small>'+d+'</small></p>').join('')}<a target="_blank" rel="noopener" href="https://zh.wikisource.org/w/index.php?title=論語/子路第十三&oldid=11118102">维基文库底本 · CC BY-SA 4.0 ↗</a></details>
<div class="spread"><h2>随文精读</h2><button onclick="let ds=[...document.querySelectorAll('.para')];let v=ds.some(e=>!e.open);ds.forEach(e=>e.open=v)">展开 / 收起全部段落</button></div>
${ps.map(([loc,body],j)=>`<details class="para" ${j===0?'open':''}><summary>${loc.slice(loc.indexOf(' ')+1)}</summary><p>${body}</p>${loc.includes('应用练习')?'项目设计练习':pdf(parseInt(loc))}</details>`).join('')}</article>
<article class="lesson"><small>动手验证　/　${page===5?'原论文表 4、5':'教学模拟 · 未调用预训练模型'}</small><div id="lab"></div></article>
<article><h2>合上论文，试着回答</h2>${detail(q,a)}
<label>我的复述　<small id="msg">${persist?'自动保存到当前浏览器':'仅本次会话有效'}</small><textarea rows="4" placeholder="作者做了什么？哪些数字能支持？在我的项目中要改哪里？" oninput="notes[page]=this.value;save()" id="note"></textarea></label>
<div class="spread">${page?`<a href="#${page}">← 上一课</a>`:''}<button id="mark" onclick="toggle()">${done[page]?'✓ 已学完 · 撤销':'标记学完'}</button>${page<7?`<a href="#${page+2}">下一课 →</a>`:'<a href="sufficient.html">下一套 · Sufficient Context →</a>'}</div></article>`
$('note').value=notes[page]||''
initLab()
if(location.hash)focusLesson()
}

const sum=a=>a.reduce((s,x)=>s+x,0), clean=t=>t.replace(/[^一-龥]/g,''),N=docs.length
const table=(heads,rows)=>'<div class="scroll"><table><thead><tr>'+heads.split('|').map(t=>'<th>'+t+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
const range=(id,name,min,max,step,v)=>`<label>${name}　<output id="${id}v"></output><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${v}" oninput="run()"></label>`
const select=(id,label,opts,idx)=>`<label>${label}　<select id="${id}" onchange="run()">${opts.map((v,i)=>`<option value="${i}" ${i===idx?'selected':''}>${v}</option>`).join('')}</select></label>`


const get=id=>+$(id).value,on=id=>$(id).checked,check=(id,t,v=false)=>`<label><input id="${id}" type="checkbox" onchange="run()" ${v?'checked':''}> ${t}</label>`
const road=(...a)=>'<div class="road">'+a.map(t=>'<b>'+t+'</b>').join(' → ')+'</div>'
const bits=['子夏爲莒父宰，問政。','子曰：','無欲速，','無見小利。','欲速，則不達；','見小利，則大事不成。']
const pieces=(a,keep)=>'<div class="pieces">'+a.map((t,i)=>`<span class="${keep.includes(i)?'':'off'}">${t}</span>`).join('')+'</div>'
const datasets=['NQ','TQA','HotpotQA','ELI5','FEVER','WoW']
function initLab(){
let controls=[
select('goal','现在问什么？',['求快有什么后果？','谁问政？求快与贪小利分别有什么后果？'],0)+select('filter','手动模拟过滤',['保留整段','只留求快的后果','保留人物与两项后果'],1),
select('ref','参考输出',['士','行己有耻','知道羞耻'],0)+check('reverse','把子路段排在前面',true)+check('simplify','使用简体检索副本',true),
select('task','参照对象',['问答 · 参考输出“欲速则不达”','核验 · 待查错误主张“欲速则达”'],0)+range('lambda','严格大于 λ',0,1,.05,.5),
range('base','无材料时目标概率',.01,.99,.01,.2)+range('one','加入求快句后的概率',.01,.99,.01,.65)+range('two','加入小利句后的概率',.01,.99,.01,.18)+select('threshold','选择条件',['按脚注，比值 > 1','按正文，比值 > 0'],0),
select('stage','图 2 的阶段',['生成银标','训练过滤器','训练生成器','上线推理'],0)+select('pred','模拟上线预测',['保留正确句','错选同段另一句','删掉否定字'],0)+range('prob','训练算例 · 第二个目标符号的条件概率',.01,.99,.01,.7),
select('ds','数据集',datasets,0)+select('model','表 4 的骨干',['FLAN-T5','Llama 2'],0),
select('ask','用户要什么？',['只问求快后果','还要核对是谁问政'],1)+select('strategy','使用哪种处理？',['只重排','整段过滤 PSG','句级过滤模拟','P 返回原文 ID'],2)+check('window','句级过滤时保留问答头')+check('date','再问确切日期')+range('limit','入包上限（汉字）',5,42,1,42),
range('budget','打包上限（段）',1,3,1,2)+check('useP','启用 P',true)+check('miss','让 P 误删子路段')+check('useS','独立检查整包 S',true)+check('clip','打包后仅留答语，丢失说话人')]
$('lab').innerHTML=`<div class="spread"><h2>${['从段到句','第一处命中','逐字重叠','信息增益实验','两个模型如何学习','原表对照台','同一题，四种输出','从 P 到 S'][page]}</h2><button onclick="initLab()">复位</button></div><div class="tools">${controls[page]}</div><div id="live"></div>`;run()}
function run(){document.querySelectorAll('.tools input[type=range]').forEach(e=>$(e.id+'v').value=e.value);$('live').innerHTML=[intro,strinc,lex,cxmi,training,results,compare,gate][page]()}
function intro(){
let a=[[0,1,2,3,4,5],[4],[0,1,4,5]][get('filter')],need=get('goal')?[0,4,5]:[4],missing=need.filter(i=>!a.includes(i))
return road('检索 D5','重排','选取上下文','检查缺项')+'《论语·子路》13.17 · 课堂按短句拆分，划线部分已移除。'+pieces(bits,a)+bar('保留字数',sum(a.map(i=>clean(bits[i]).length)),clean(bits.join('')).length,sum(a.map(i=>clean(bits[i]).length))+'/'+clean(bits.join('')).length)+'<aside>'+(missing.length?'仍缺　'+missing.map(i=>({0:'提问人',4:'求快后果',5:'贪小利后果'})[i]).join('、'):'按本题人工要点，保留内容已覆盖提问。')+'</aside>切换问题但不改变材料。相同的压缩结果对简单题可能合适，对复合题却会漏证。'}
function strinc(){
let o=['士','行己有耻','知道羞耻'][get('ref')],a=on('reverse')?[1,0]:[0,1],t=i=>docs[i][on('simplify')?2:1],hit=a.find(i=>t(i).includes(o))
return '<p>问题要求定位子贡对话。切换参考输出，观察相同规则对关键词、原句和释义的差别。</p>'+a.map(i=>'<blockquote>D'+(i+1)+' · '+(i?'子路':'子贡')+'　命中值 '+Number(t(i).includes(o))+'<br>'+t(i).split(o).join('<mark>'+o+'</mark>')+'</blockquote>').join('')+'<aside>'+(hit===undefined?'没有连续字串。试试更换简繁选项或参考表达。':hit?'误选 D2。命中“士”并未核对发问者。':'选中 D1。仍须检查引文边界与人物。')+'</aside>此处以两段对话为候选范围，参考输出仅用于构造训练标签。'}
function lex(){
let ref=get('task')?'欲速则达':'欲速则不达',ts=['欲速则不达','无欲速','见小利则大事不成','欲速则达'],rows=ts.map((t,i)=>{
let left=[...ref],m=0;for(let c of t){let j=left.indexOf(c);if(j>=0){left.splice(j,1);m++}}
return {t,m,f:2*m/(t.length+ref.length),i}}),best=rows.filter(r=>r.f>get('lambda')).sort((a,b)=>b.f-a.f)[0]
return '参照为“'+ref+'”。最后一行是故意制造的错误干扰句，不属于原典。'+table('候选|交集|精确率|召回率|F1',rows.map(r=>[r.t+(r.i===3?'（伪句）':''),r.m,fmt(r.m/r.t.length),fmt(r.m/ref.length),fmt(r.f)]))+rows.map(r=>bar('候选 '+(r.i+1),r.f)).join('')+'<div class="mathbox">第一句 F1 = 2 × '+rows[0].m+' / (5 + '+ref.length+') = '+fmt(rows[0].f)+'</div><aside>'+(best?'选中“'+best.t+'”。'+(best.i===3?'错误主张与伪句逐字相同。相似性不能检验真假。':'当前目标与原句一致。'):'没有候选严格超过门槛。')+'</aside>'}
function cxmi(){
let base=get('base'),a=[get('one'),get('two')],r=a.map(p=>p/base),i=r[0]>=r[1]?0:1,threshold=get('threshold')?0:1
return '固定目标“不能达到目的”。以下概率人为设定。把基线调至 0.9，再切换选择条件。'+table('加入材料|概率|概率比|对数差',[0,1].map(j=>[bits[4+j],a[j],fmt(r[j]),fmt(Math.log(r[j]))]))+r.map((v,j)=>bar(j?'小利句':'求快句',v,Math.max(1,...r))).join('')+`<div class="mathbox">最高比值 = ${a[i]} / ${base} ≈ ${fmt(r[i])}<br>ln 比值 = ${fmt(Math.log(r[i]))}</div><aside>${r[i]>threshold?'选择“'+bits[i+4]+'”。'+(r[i]<=1?'它没有提高目标概率，正好暴露两种阈值口径的差别。':'提高概率仍不等于事实支持。'):'没有句子提高概率。'} 同分按原顺序。</aside>${detail('把概率拆成两个位置','假设目标分两步输出，无上下文时为 0.5 × 0.4 = 0.2，加入材料后为 0.8 × 0.5 = 0.4。比值为 2，对数差约 0.693。第二步以已给定的第一步为条件。')}`}
function training(){
let j=get('stage'),i=get('pred'),p=get('prob'),t=['欲速，則不達。','見小利，則大事不成。','欲速，則達。（模拟错误）'][i]
return options(['① 银标','② Mctx','③ Mgen','④ 推理'],'phaseTo')+road(...[['训练 q、P、o','筛选规则','银标 t*'],['q 和检索段 P','Mctx','预测银标 t*'],['q 和银标 t*','Mgen','预测参考答案 o'],['q、P','Mctx','预测材料','Mgen','回答']][j])+
'问题 q　孔子怎样说求快的后果？<blockquote>检索段 P　'+docs[4][1]+'</blockquote>'+
(j===3?'<p>过滤器输出　'+t+'</p><aside>'+['能读到原文后果。','错拿小利句。应说明当前片段无法支持求快的后果。','删掉“不”后意思反转。建议用证据 ID 回取底本，检查字串。'][i]+'</aside>预测为手设示例，上线输入不含参考答案。':[
'训练参考 o 为“欲速则不达”。规整字形后按答案字串构造银标，选中“欲速，則不達”。',
'监督目标是银标句。过滤器输入没有答案，即使自动构造标签时用过答案。',
'监督目标是参考答案。生成器训练时接收银标，上线才换成预测材料。'][j]+(j?`<div class="mathbox">两步教学目标的负对数似然<br>−ln(0.8 × ${p}) ≈ ${fmt(-Math.log(.8*p))}</div>只改变第二个位置的条件概率，观察损失。`:''))}
function phaseTo(j){$('stage').value=j;run()}

const four=[[[44.7,30,39.9],[59.2,39,45.3],[59.2,57.4,60],[73.6,73.9,74.2],[80.9,86.4,95.8],[63.4,69.3,66.6]],[[43.3,35.2,41.8],[60.7,57.1,60.7],[59.5,61.1,61.3],[78.6,78.8,72.8],[86.6,88.4,92.3],[65.5,66,65.4]]]
const five=[[44.7,59,60,73.8,94.2,68.3],[47.6,67.3,61.5,72.7,88,64.8],[52.9,69.1,62.3,73.7,90.7,64.6],[61.8,71.1,65,73.9,91.4,66],[62,71.1,65.2,73.9,92.2,66.1]]
function results(){
let i=get('ds'),a=four[get('model')][i],b=five.map(r=>r[i]),labs=['STRINC','LEXICAL','CXMI']
return `<h3>${datasets[i]} · ${['EM','EM','F1','F1','准确率','F1'][i]} · 0–100</h3>表 4　${pdf(8)}
${a.map((v,j)=>bar(labs[j],v,100,v.toFixed(1))).join('')}
最高　${labs.filter((_,j)=>a[j]===Math.max(...a)).join(' 与 ')}
<h3>表 5 · 固定 FLAN-T5</h3>${pdf(9)}　上方骨干选择仅改变表 4。
${b.map((v,j)=>bar(['单段 FILCO','五段 FULL','五段 PSGS','五段 FILCO','五段 SILVER'][j],v,100,v.toFixed(1))).join('')}
<aside>五段 FILCO 减五段 FULL 为 ${(b[3]-b[1]).toFixed(1)} 点。五段 FILCO 减单段 FILCO 为 ${(b[3]-b[0]).toFixed(1)} 点。${i===4?'正文写 −3.2，此处按表算 −2.8。':'两组差值分别考察处理方案和初始检索深度。'}</aside>${detail('为什么不能把它当作纯删除收益？','不同方案涉及过滤器和生成器的训练输入变化。不能用这些数字预测现有中文 LLM 直接删句后的表现。')}`}
function coverage(keep,j,need,n,full){
const limit=get('limit'),request=[['求快后果',4,'欲速则不达（D5）']]
if(need)request.push(['提问者',0,'子夏（D5）'])
if(on('date'))request.push(['日期',-1,''])
let left=limit,stopped=false
const sent=[]
for(const i of keep){
 const len=clean(bits[i]).length
 if(len>left){stopped=true;break}
 sent.push(i);left-=len
}
const extra=j===0&&!stopped&&left>=docs[5][2].length
const reason=i=>i<0?'候选原文未记载':!keep.includes(i)?'过滤时已删除':!sent.includes(i)?'超出预算':'有据'
const hit=request.filter(([,i])=>sent.includes(i)),missing=request.filter(([,i])=>!sent.includes(i))
return '<h3>沿用这份材料，交给集合判断 S</h3>按原顺序装入完整短句，遇到放不下的句子就停止。D6 整段计入。预算按汉字计，省略标点。'+
road('过滤后 '+n+' 字','实际入包 '+(limit-left+(extra?docs[5][2].length:0))+' 字','覆盖 '+hit.length+'/'+request.length)+
'<blockquote>'+(sent.length?'D5　'+sent.map(i=>bits[i]).join(' … '):'空包')+(extra?'<br>D6　'+docs[5][1]:'')+'</blockquote>'+
table('所问要点|最终状态|核对依据',request.map(([name,i])=>[name,reason(i),sent.includes(i)?bits[i]:'—']))+
'<aside><b>S · '+(!hit.length?'不足':missing.length?'部分充分':'充分')+'</b>　'+hit.map(a=>a[2]).join('；')+(missing.length?'　当前材料无法确认'+missing.map(a=>a[0]).join('、')+'。':'。')+'</aside>'+
detail('为什么压缩后反而可能答得更全？','把上限设成 15 字，要求同时说明提问者和后果。对比整段与保留问答头的句级过滤。两者原先都有证据，但按顺序打包后，只有后者还能装下关键后果。再追问日期，增大预算也无法补回原文没有的事实。')+
'<a href="#8">下一步 · 换成两人比较题，检验 P 与 S →</a>'
}
function compare(){
let j=get('strategy'),need=get('ask'),cut=j===2,head=!cut||on('window'),keep=cut?(head?[0,1,4]:[4]):[0,1,2,3,4,5],full=docs[4][2].length+docs[5][2].length,n=sum(keep.map(i=>clean(bits[i]).length))+(j===0?docs[5][2].length:0)
return '固定候选　D5 子夏问政在前，D6 叶公问政在后。'+road('重排 D5 → D6',['不删','选整段','选句','按 ID 回取'][j],'等待打包')+
pieces(bits,keep)+pieces([docs[5][1]],j===0?[0]:[])+bar('保留字数',n,full,n+'/'+full)+
'<aside>'+['重排只改顺序，两段仍在。','整段策略保留 D5，移除 D6。','手设选句结果。可勾选保留问答头，观察归属变化。','P 输出 D5 与支持项，由程序取回整段。即使文本与 PSG 相同，另有覆盖记录。'][j]+(need&&!head?' 缺少提问者，证据只够部分作答。' :' 打包前，求快后果与所需人物信息均在。')+'</aside>'+coverage(keep,j,need,n,full)+
table('步骤|主要输出|仍需检查',[['重排','相关分与顺序','相关是否代表可作证'],['FILCO','较短的上下文','有无误删、改字'],['P','ID 与支持项','预算后有哪些真的留下'],['S','充分程度与缺项','生成是否遵守边界']])+'<a href="reranker.html#8">对照重排课的支持判断</a>'}
function gate(){
let rows=[[0,'子贡'],[2,'无'],[1,'子路']],filtered=rows.filter(([i,t])=>!on('useP')||t!=='无'&&!(i===1&&on('miss'))),pack=filtered.slice(0,get('budget')),lack=['子贡','子路'].filter(t=>on('clip')||!pack.some(r=>r[1]===t))
return '问题　子贡和子路问士时，孔子分别怎样回答？本练习要求仅凭包内正文核对人物，不额外提供人物元数据。'+road('重排 3 段','筛后 '+filtered.length+' 段','入包 '+pack.length+' 段','核对两人')+table('候选|人工支持项|P 后|入包',rows.map(r=>['D'+(r[0]+1),r[1],filtered.includes(r)?'留':'删',pack.includes(r)?'是':'否']))+
pack.map(([i])=>'<blockquote>D'+(i+1)+'　'+(on('clip')?docs[i][1].split('子曰：').pop():docs[i][1])+'</blockquote>').join('')+
'<aside>人工核对缺项　'+(lack.join('、')||'无')+'。'+(on('useS')?['S 充分，可以比较两段。','S 部分充分，只答有据部分。','S 不足，无法核对人物归属。'][lack.length]:'S 关闭。人工标注仍可用于事后评测。')+'</aside>'+
table('要点|缺失环节或状态',rows.filter(r=>r[1]!=='无').map(r=>[r[1],!filtered.includes(r)?'P 误删':!pack.includes(r)?'预算截断':on('clip')?'裁剪丢失人物':'保留完整']))+
detail('复位后按这个顺序试','先关 P，D3 挤掉 D2。再开 P，预算减至一段，D2 虽被保留却未入包。恢复两段后勾选只留答语，ID 还在但人物不可见。S 必须读最终文本。')+'<a href="index.html#compare">打开消融对照</a>　<a href="sufficient.html">下一步 · 充分上下文精读</a>'}
window.addEventListener('hashchange',show);show()

