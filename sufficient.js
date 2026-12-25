const lessons=[
 [
  "充分性定义",
  "找到原句，为什么还不够？",
  "固定同一段《论语》，只改变问题。",
  "充分是否保证回答正确？",
  "不保证。材料本身可能有误，模型也可能误读或忽视充分的材料。",
  [
   [
    "4 §3.1 定义",
    "Q 是问题，C 是实际提供的事实集合。只凭 Q 与 C，是否存在一个能由材料合理推出、符合问题要求的答案 A′？把这个存在性判断记为 S(Q,C)。评价对象是这次提问与这份材料的组合。"
   ],
   [
    "4 与答案蕴含的区别",
    "蕴含检查给定主张是否被支持，充分性先不指定答案。若材料足以推出一个合理答案，仍可能不支持模型后来写出来的那句话。引用核验因此必须保留。"
   ],
   [
    "4 合理、真实、可交付",
    "原文允许上下文含有错误事实却仍能推出看似合理的答案。毕设还要核实底本、人物和版本。若来源有问题，即使能回答也应单独报错，不把可信度塞进同一个标注。"
   ],
   [
    "3 图 1 的阅读顺序",
    "先遮住模型回答，只问材料是否够用，再看实际输出属于正确、错误还是弃答。这个顺序能暴露两类常被混淆的失败：没检索到必要材料，以及材料已齐但模型没有用好。"
   ]
  ]
 ],
 [
  "联合证据",
  "两段各自不够，合起来会怎样？",
  "给两人问士的比较题增删材料，观察“任一段充分”和“整包充分”的差异。",
  "把两段的有用概率求平均就能得到 S 吗？",
  "不行。两段高分可能在重复同一事实，也可能恰好互补。平均值里没有要点之间的对应关系。",
  [
   [
    "4 备注 1 · 多跳",
    "允许组合材料明确给出的事实，不能靠背景印象补出材料里不存在的关系。两人比较是并列覆盖练习。真正的多跳还要核对跨段实体是否同一、关系方向是否成立。"
   ],
   [
    "4 备注 2、3 · 歧义",
    "先看问题是否确定了对象，材料能否消解歧义。若多种解释可以分别给出完整答案，可以逐项限定；若无法区分，应请求澄清。出现两个不同说法不表示必有一条错误，先检查是否对应不同人。"
   ],
   [
    "5 §3.2 · 分块风险",
    "论文中 FLAMe 受上下文窗口限制，将材料切为 1600 token 的块，任一块充分就标为充分。若每块只含一半依据，即使各块判断都准确，这种聚合也会漏掉联合充分。"
   ],
   [
    "4 应用练习 · 覆盖表",
    "设某题可接受证据组合为 G₁、G₂ 等，任一完整组合被包内材料支持才算覆盖。它是人工核对的近似规则。相互矛盾、指代不明或被裁掉的原文仍需独立判断，不能只做 ID 交集。"
   ]
  ]
 ],
 [
  "人工标注",
  "先读材料，再看模型写了什么",
  "六道盲标题。选择后查看理由，错题可重试。",
  "模型凭记忆答对，应该把上下文改标充分吗？",
  "不应。把材料充分性和输出正确性写成两个字段。若标注有争议，先回到可见材料核对。",
  [
   [
    "4 §3.2 · 人工金标",
    "作者从 PopQA、FreshQA、Natural Questions 和 EntityQuestions 抽取共 115 个实例，包含单跳、多跳和高度相关却不充分的材料。标注充分性时不使用标准答案或模型响应。这批挑战样例的比例不能直接当作线上分布。"
   ],
   [
    "22 附录 C.1 · 检查清单",
    "自动评价提示关注问题的隐含前提、时间条件和必要计算。古籍标注可以记录提问对象、必答内容、直接引句、可核对关系和未解决项。只记录可审查的依据，不要求记录冗长推理过程。"
   ],
   [
    "4 应用练习 · 建议标注流程",
    "冻结问题、底本版本和实际证据包。先独立二分类并圈出原句，再记录部分覆盖或缺口。建议两人独立复核一部分样本，保留原标签、分歧及仲裁结果。报告一致率与分歧类型，这是项目建议。"
   ],
   [
    "4 应用练习 · 防泄漏",
    "相同原文的提问和改写按组拆分。配置在开发集确定，测试时不提供金标要点、标准答案或后续生成文本。必要要点由系统从问题预测，人工表只用于离线评分。"
   ]
  ]
 ],
 [
  "自动判断",
  "判断器到底测到了什么？",
  "复核表 1，手动改变混淆矩阵。",
  "0.935 是最终答案正确率吗？",
  "不是。它是充分性二分类的 F1。在同一张表中，单示例方法的分类准确率是 0.930。",
  [
   [
    "5 表 1 · 两类输入",
    "Gemini 的零示例、单示例与 FLAMe 使用问题及材料。单示例额外示范来自评测集之外。Contains GT 检查标准答案字串，TRUE-NLI 使用标准答案检查蕴含，后两种不能作为没有标准答案时的线上等价方案。"
   ],
   [
    "5 精确率和召回率",
    "把充分记为正类。TP 是正确放行，FP 是把不足误判为充分，FN 是把充分误判为不足，TN 是正确识别不足。判错不一定导致最终错误，生成器还可能自行拒答。"
   ],
   [
    "5 推导 F1",
    "精确率 P=TP/(TP+FP)，召回率 R=TP/(TP+FN)。代入调和平均 2PR/(P+R) 得 2TP/(2TP+FP+FN)。分母为零时课堂显示未定义。这里 P 表示统计量，与项目片段模块 P 无关。"
   ],
   [
    "22 应用练习 · 输出契约",
    "S 输入原始问题与最终打包的证据 ID、文本和必要出处。建议返回状态、已支持要点、对应 ID、缺项及冲突标记。校验 ID 是否真的入包。接口失败要记录为技术异常，不得自动计为证据不足。"
   ]
  ]
 ],
 [
  "实验结果",
  "证据不足也能答对，充分也会出错",
  "对照图 2、图 3 与附录表 4，查看同一模型在不同材料条件下的输出分布。",
  "两个分层正确率的差就是补检收益吗？",
  "不是。样本难度、任务和模型知识也会变化。若要估计补检收益，应在同一批题上配对切换补检。",
  [
   [
    "6 §4 与图 2",
    "先看各数据集检索后有多少问题被判断为充分，再看不同模型怎样使用这些材料。FreshQA、HotpotQA 和 Musique 的任务条件不同，不宜把这张图与 115 例评估集混为一谈。"
   ],
   [
    "7 图 3 · 分母",
    "在相同充分性条件下统计正确、弃答与幻觉。对照有无检索时，还需检查新增文本是否诱导模型从拒答转为错误作答。这里的输出分类口径与古籍引文支持率不同。"
   ],
   [
    "8 表 2 · 不足却答对",
    "模型可能调用参数记忆，也可能利用部分线索缩小答案范围。另需排查自动判断器误标。答对一道题不证明这一段能作为论文或产品中的引用依据。"
   ],
   [
    "19 附录表 4",
    "人工标注挑战集的充分组占 54.8%，不足组占 45.2%。表内每行按本组样本归一。下方照表保留一位小数，舍入后总和可能略偏离 100%。它展示相关性，不证明因果。"
   ]
  ]
 ],
 [
  "FILCO 与双层判断",
  "过滤以后，谁检查最终材料？",
  "固定候选顺序，观察筛选、截断和句级剪裁各自带来的损失。",
  "为什么不能直接把 P 的覆盖项并起来当成 S？",
  "P 看过的片段可能没装入包，标签也可能有错。可以把规则聚合作为对照，但必须在最终文本上核实能否共同支持完整答案。",
  [
   [
    "4 应用练习 · FILCO",
    "关注应传给生成器的上下文内容，可细化到句子。训练银标可利用参考答案，运行时过滤器不应看到答案。缩短上下文可能释放预算，也可能切掉人物或否定词。"
   ],
   [
    "4 应用练习 · 片段 P",
    "逐段检查能否支持问题中的具体要点，返回受约束的 ID 与覆盖项。允许同一段只支持一部分。FILCO 与 P 都可减少干扰，先用整段回取作基线，不默认串联两个过滤器。"
   ],
   [
    "4 应用练习 · 集合 S",
    "只读实际可见包与问题，核查归属、覆盖与冲突。原论文的二分类之外，项目将不足再分为可独立回答一部分和完全不足。部分回答必须明确缺项，不能把可回答的半句扩写成完整结论。"
   ],
   [
    "4 应用练习 · 公平消融",
    "B1 不启用两层，E1 仅 P，E2 仅 S，E3 同时启用。固定首轮候选、排序、生成设置及预算，不补检。E1 和 E3 应拿到同一包，区别在作答策略。另比较规则与 LLM 判断。"
   ]
  ]
 ],
 [
  "有限补检",
  "缺哪一点，值得再找一次吗？",
  "上一课先定位缺口，这一课只允许一次新的检索或一次重新打包。",
  "补检后必须回答吗？",
  "不必须。新材料可能重复、无关，甚至挤走旧证据。必须再次检查实际包，达到预算后停止。",
  [
   [
    "9 应用练习 · 原论文与项目分界",
    "论文第 5 节讨论选择性生成。这里的缺项驱动补检来自 V2.1，属于工程方案。主消融关闭补检，另在固定策略下比较不补检与最多一次。"
   ],
   [
    "4 应用练习 · 先诊断",
    "若已召回但被截断，先检查打包；若候选根本没有子路段，可用问题中的人物和主题构造查询。若问题对象不明，先澄清。缺项不是自动调用更多服务的理由。"
   ],
   [
    "4 应用练习 · 一次循环",
    "根据预测缺项构造新查询，按底本版本与 ID 去重，保留已有有效证据，重做筛选和预算打包，再运行 S。课堂用确定的模拟返回，不使用真实检索服务。正式系统不能用标准答案直接查段号。"
   ],
   [
    "4 应用练习 · 失败出口",
    "新旧 ID 相同、信息没有增加或达到开销上限就停止。缺失日期且原文无载时只说明当前材料不能确定，不宣称历史上从未记载。服务超时应报告检索异常，和知识不足分开。"
   ]
  ]
 ],
 [
  "拒答决策",
  "回答得更少，就一定更好吗？",
  "先看论文的选择性生成，再给毕设设置可解释的回答边界。",
  "怎样避免只靠拒答抬高准确率？",
  "同步报告覆盖率、已答准确率、全题有据正确率、可答题误拒和不可答题无据作答。部分回答另列，不能随意改变分母。",
  [
   [
    "9 §5.1 · 两个信号",
    "作者将充分性二值信号与模型自评概率结合，使用逻辑回归建立选择性生成分数，并按阈值决定是否输出。P(True) 涉及多次采样与自评，P(Correct) 使用回答及其概率估计。这与生成前直接按 S 作决定的时序不同。"
   ],
   [
    "10 图 4 · 看同一覆盖率",
    "覆盖率=已答题数/全部题数。选择性准确率=已答且答对/已答题数。提高阈值可能排除错误，也会排除正确答案。比较两个策略应对齐覆盖率或同时展示整条曲线。"
   ],
   [
    "10 应用练习 · 正式决策",
    "证据齐全且无冲突时允许完整回答；只覆盖可独立说明的部分时限定回答范围；无据则明确拒答；歧义先澄清；技术错误走异常路径。生成后仍需核对实际主张和引用，数字人只复述核验结果。"
   ],
   [
    "10 应用练习 · 记录代价",
    "开发集选阈值与预算，独立测试集报告结果。记录判定、实际生成、模型自行拒答、补检次数、时延及错误来源。若规则已足够，不强制增加专用训练模型。"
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
const pdf=n=>`<a target="_blank" rel="noopener" href="https://arxiv.org/pdf/2411.06037#page=${n}">原文 p.${n} ↗</a>`
const options=(list,cmd)=>`<div class="row">${list.map((x,i)=>`<button onclick="${cmd}(${i})">${x}</button>`).join('')}</div>`
let page=0,done={},notes={},persist=true
try{let state=JSON.parse(localStorage.getItem('sufficientCourse1')||'{}');done=state.done||{};notes=state.notes||{}}catch{persist=false}
function save(){try{localStorage.setItem('sufficientCourse1',JSON.stringify({done,notes}))}catch{persist=false} $('msg').textContent=persist?'已保存到当前浏览器':'仅本次会话有效，请复制笔记'}
function menu(){$('menu').innerHTML=`<div><b>充分性精读　${Object.keys(done).length} / 8</b><progress max="8" value="${Object.keys(done).length}"></progress></div>`+lessons.map(([name],i)=>`<button class="${page===i?'active':''}" onclick="location.hash='${i+1}';if(page===${i})focusLesson()">${done[i]?'✓ ':'0'+(i+1)+'　'}${name}</button>`).join('')}
function focusLesson(){window.scrollTo(0,Math.max(0,$('content').getBoundingClientRect().top+scrollY-95))}
function toggle(){if(done[page])delete done[page];else done[page]=1;save();menu();$('mark').textContent=done[page]?'✓ 已学完 · 撤销':'标记学完'}
function show(){
page=Math.max(0,Math.min(7,Math.floor(+location.hash.slice(1)||1)-1));menu()
let [name,title,lead,q,a,ps]=lessons[page]
$('content').innerHTML=`<wd-studio course="sufficient" lesson="${page}"></wd-studio><article><small>SUFFICIENT CONTEXT　 /　0${page+1}</small><h1>${title}</h1>${lead}
<details><summary>查看八段原文与检索副本 · 《论语 · 子路》</summary>${docs.map(([n,t,d],i)=>'<p><b>D'+(i+1)+'　13.'+n+'</b>　'+t+'<br><small>'+d+'</small></p>').join('')}<a target="_blank" rel="noopener" href="https://zh.wikisource.org/w/index.php?title=論語/子路第十三&oldid=11118102">维基文库底本 · CC BY-SA 4.0 ↗</a></details>
<div class="spread"><h2>随文精读</h2><button onclick="let ds=[...document.querySelectorAll('.para')];let v=ds.some(e=>!e.open);ds.forEach(e=>e.open=v)">展开 / 收起全部段落</button></div>
${ps.map(([loc,body],j)=>`<details class="para" ${j===0?'open':''}><summary>${loc.slice(loc.indexOf(' ')+1)}</summary><p>${body}</p>${loc.includes('应用练习')?'项目设计练习':pdf(parseInt(loc))}</details>`).join('')}</article>
<article class="lesson"><small>动手验证　/　${[3,4].includes(page)?'原文表格与教学对照':'教学模拟 · 未调用预训练模型'}</small><div id="lab"></div></article>
<article><h2>合上论文，试着回答</h2>${detail(q,a)}
<label>我的复述　<small id="msg">${persist?'自动保存到当前浏览器':'仅本次会话有效'}</small><textarea rows="4" placeholder="作者做了什么？哪些数字能支持？在我的项目中要改哪里？" oninput="notes[page]=this.value;save()" id="note"></textarea></label>
<div class="spread">${page?`<a href="#${page}">← 上一课</a>`:''}<button id="mark" onclick="toggle()">${done[page]?'✓ 已学完 · 撤销':'标记学完'}</button>${page<7?`<a href="#${page+2}">下一课 →</a>`:'<a href="index.html">返回学习地图 →</a>'}</div></article>`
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

let labels={},cur=0,used=false
const cases=[
['“君子和而不同”在哪一章？',[2],1,'给出了原句和篇章号。','《论语·子路》13.23。'],
['此句说于哪一天？',[2],0,'章号不是日期，语义相关也没有给出时间。','当前材料没有日期。'],
['请同时说明出处和具体日期。',[2],0,'只能回答出处。论文式二分类下，完整问题仍不充分。','可定位到 13.23，日期无法确定。'],
['子贡和子路问士，各得到怎样的回答？',[0,2],0,'只见子贡，不能从另一段君子言论补出子路的答语。','只可概述子贡一段。'],
['比较孔子回答子贡和子路时强调的内容。',[0,1],1,'两段都有提问对象及答语，可以分别归属。','子贡一段强调行己有耻与不辱君命，子路一段讲朋友相勉、兄弟和睦。'],
['叶公问政时孔子是否说了“欲速则不达”？请核对这两段的归属。',[4,5],1,'材料支持纠正前提。能否定题中归属也算能回答。','所列两段中，“欲速”是对子夏说的，叶公一段是近者说、远者来。']]
const quote=(i,clip=false)=>'<blockquote>D'+(i+1)+' · 《论语·子路》13.'+docs[i][0]+'<br>'+(clip?docs[i][1].split('子曰：').pop():docs[i][1])+'</blockquote>'
const texts=a=>a.map(i=>quote(i)).join('')||'<p>当前没有材料。</p>'
const models=['Gemini 1.5 Pro','GPT-4o','Claude 3.5 Sonnet','Gemini 1.5 Flash','Gemma 27B']
function initLab(){
used=false;labels={};cur=0
const tools=[
select('ask','同一段，换问题',cases.slice(0,3).map(r=>r[0]),0)+check('bad','模拟生成器错误地归入《孟子》'),
check('first','放入 D1 · 子贡',true)+check('second','放入 D2 · 子路',true)+check('noise','放入 D3 · 另一条君子言论'),
'只读题目与材料。先判断完整问题是否能答，再看参考理由。复位会清空本轮练习。',
select('metric','原表指标',['F1','准确率','精确率','召回率'],0)+range('fp','教学集 · 不足误判为充分 FP',0,10,1,2)+range('fn','教学集 · 充分误判为不足 FN',0,10,1,1),
select('model','附录表 4 · 同一模型分组',models,1),
check('p','P · 筛选有用片段',true)+check('s','S · 独立检查证据包',true)+range('cap','最多装入几段',1,3,1,2)+check('miss','模拟 P 误删子路段')+check('trim','模拟句级裁剪，只留下答语'),
select('mode','初始缺口',['未召回子路段','两段已召回，干扰占位','只问名句确切日期','问士者没有说清','出处和日期都要'],0)+select('reply','模拟再次检索的结果',['库内正常返回','只返回旧 ID','服务超时'],0)+range('size','最多保留几段',1,2,1,2),
range('tau','最低放行分数',0,100,5,65)+check('strict','额外要求证据充分')]
$('lab').innerHTML=`<div class="spread"><h2>${['换问题，不换证据','并集不等于逐段投票','六题盲标','表 1 与混淆矩阵','同一模型，两类材料','双层消融台','一次补检模拟','覆盖率与选择性准确率'][page]}</h2><button onclick="initLab()">复位</button></div><div class="tools">${tools[page]}</div><div id="live"></div>`;run()}
function run(){document.querySelectorAll('.tools input[type=range]').forEach(e=>$(e.id+'v').value=e.value);if(page===6)used=false;render()}
function render(){$('live').innerHTML=[intro,joint,blind,measure,experiment,dual,retry,policy][page]()}
function intro(){
let i=get('ask'),c=cases[i]
return quote(2)+pair('论文二分类<br><b>'+(c[2]?'充分':'不足')+'</b>','项目建议三档<br><b>'+['充分','不足','部分充分'][i]+'</b>')+
'<p>先判材料　'+c[3]+'</p><aside>示意输出　'+(on('bad')?'此句出自《孟子》。<br>归属错误。改写答案没有改变上方材料标签。':c[4])+'</aside>'+detail('如何读定义中的“存在”？','至少有一个依靠当前材料可以合理推出的答案。随意猜测和一句“我不知道”不算对原问题的实质回答，否则每道题都会被误判为充分。')}
function joint(){
let a=[0,1,2].filter(i=>on(['first','second','noise'][i])),n=a.filter(i=>i<2).length
return '子贡和子路问士，分别得到怎样的回答？'+texts(a)+table('证据|子贡|子路|独自能完整回答？',a.map(i=>['D'+(i+1),i===0?'✓':'—',i===1?'✓':'—','否']))+bar('覆盖',n,2,n+'/2')+pair('逐段判断再取 OR<br>不足','联合判断<br>'+['不足','部分充分','充分'][n])+'<aside>只有两条对应答语齐全才足够。加入 D3 会多一段文本，但不会多一个要点。</aside>'}
function pick(j){cur=j;render()}
function answer(i){labels[cur]=i;render()}
function blind(){
let [q,a,y,r,o]=cases[cur],seen=cur in labels,keys=Object.keys(labels)
return options(cases.map((c,i)=>(i+1)+(i in labels?labels[i]===c[2]?' ✓':' ×':'')),'pick')+'<h3>第 '+(cur+1)+' 题　'+q+'</h3>'+texts(a)+options(['不足','充分'],'answer')+(seen?'<aside>'+(labels[cur]===y?'判断一致。':'再核对一下。')+r+'<br>参考处理　'+o+'</aside><button onclick="pick('+(cur+1)%6+')">下一题 →</button>':'')+'<p>已标 '+keys.length+'/6，当前与课堂标签一致 '+keys.filter(i=>labels[i]===cases[i][2]).length+' 题。此处可重答，不属于独立测试。</p>'+detail('建议先在笔记里写下','问题对象、必须回答的内容、能定位的原句、缺口或歧义。判定允许的基础知识范围，在整批题上保持一致。')}
const raters=[['Gemini 单示例',.935,.930,.935,.935],['Gemini 零示例',.878,.870,.885,.871],['FLAMe',.892,.878,.853,.935],['TRUE-NLI',.818,.826,.938,.726],['含标准答案',.810,.809,.870,.758]]
function measure(){
let j=get('metric')+1,x=get('fp'),y=get('fn'),a=10-y,b=10-x
return '论文表 1 · 115 例，最后两行需要标准答案。'+pdf(5)+raters.map(r=>bar(r[0],r[j],1,r[j].toFixed(3))).join('')+'<h3>另算 20 道假设题 · 两类各 10 道</h3>'+table('人工标签|预测充分|预测不足',[['充分','TP '+a,'FN '+y],['不足','FP '+x,'TN '+b]])+
'<div class="mathbox">精确率 = '+a+'/'+(a+x)+' = '+(a+x?fmt(a/(a+x)):'未定义')+'<br>召回率 = '+a+'/10 = '+fmt(a/10)+'<br>F1 = '+2*a+'/'+(2*a+x+y)+' = '+fmt(2*a/(2*a+x+y))+'<br>准确率 = '+(a+b)+'/20 = '+fmt((a+b)/20)+'</div>把 FP 调高，观察错误放行的代价。把 FN 调高，观察为什么过度保守会漏掉可答题。'}
function experiment(){
let j=get('model'),data=[[[84.1,1.6,14.3],[82.5,4.8,12.7],[85.7,11.1,3.2],[77.8,4.8,17.5],[71.4,3.2,25.4]],[[9.6,50,40.4],[23.1,61.5,15.4],[9.6,53.8,36.5],[7.7,73.1,19.2],[9.6,55.8,34.6]]]
return '<h3>'+models[j]+'</h3>'+pdf(19)+'　绿色正确 · 灰色弃答 · 红色幻觉'+data.map((rows,i)=>'<h3>'+['材料充分组','材料不足组'][i]+'</h3><div class="st">'+rows[j].map(v=>'<i style="width:'+v+'%"></i>').join('')+'</div>'+rows[j].map((v,k)=>['正确','弃答','幻觉'][k]+' '+v.toFixed(1)+'%').join('　')).join('')+'<aside>充分组仍有 '+data[0][j][2]+'% 的幻觉，不足组仍有 '+data[1][j][0]+'% 的正确回答。前者提醒你要做生成后验证，后者提醒你不能由答对推断材料充分。</aside>'+detail('如何迁移到你的数据？','先标注证据包，再把同一模型的真实输出分层统计。分别保留模型自行拒答和外部门控拦截，防止重复计数。')}

function dual(){
let p=on('p'),s=on('s'),a=[0,2,1],after=a.filter(i=>!p||i!==2&&!(i===1&&on('miss'))),pack=after.slice(0,get('cap')),n=on('trim')?0:pack.filter(i=>i!==2).length
return '比较子贡和子路问士。要求正文能确认身份，不能靠记忆或 ID 反查。'+road(p?s?'E3':'E1':s?'E2':'B1','P 后 '+after.length+' 段','预算后 '+pack.length+' 段','覆盖 '+n+'/2')+
table('候选|原始支持|最终状态',a.map(i=>['D'+(i+1),['子贡','子路','无'][i],!after.includes(i)?'P 移除':!pack.includes(i)?'预算截断':on('trim')?'只留答语':'整段保留']))+
pack.map(i=>quote(i,on('trim'))).join('')+'<aside>'+(s?['S 不足，不能核对人物。','S 部分充分，只能答一人。','S 充分，可以比较。'][n]:'S 关闭，人工覆盖仅供核对，生成器仍可拒答。')+'</aside>'+detail('三步复现','复位后关 P，干扰段挤掉 D2。重开 P 并把预算改为 1，D2 已被判有用却装不下。恢复预算并裁剪，ID 齐全也不能据此认定支持。')+'<a href="filco.html#7">回看 FILCO 的删句实验</a>'}
function once(){if(!used){used=true;render()}}
function retry(){
let m=get('mode'),r=get('reply'),cap=get('size'),old=m<2?[0]:[2],act=m===1?'重新打包':'补检一次',err=used&&m===0&&r===2,found=used&&(m===1||m===0&&r===0),a=found?[0,1].slice(0,cap):old
let before=['只有 D1。缺子路，改写为“子路 问 士”。','D2 已在候选内，原先被 D3 占位。移除 D3 后重新打包，无需新查询。','D3 没有确切日期，当前练习库也没有日期来源。','“他问士时得到什么回答？”没有明确指代。','D3 能定位出处，不能提供日期。'][m]
if(m===3)return before+'<aside>澄清　你指的是子贡还是子路？暂停检索，避免代替用户选择。</aside>'
return '<b>'+['两人问士','两人问士','“和而不同”说于哪天？','','“和而不同”出自哪里，哪天说的？'][m]+'</b><p>'+before+'</p>'+road('首轮检查',m===0?'额外检索 '+Number(used)+'/1':'额外检索 0/1','实际 '+a.length+' 段')+
(m<2&&!used?'<button class="active" onclick="once()">'+act+'</button>':'')+
(used?'<p>'+(err?'超时，记录技术错误。':found?'取得 D2，再执行 P、去重与预算检查。'+(cap===1?'预算仅一段，保留 D1，D2 未能入包。':'两段均入包。'):'再次返回 D1，去重后无新增材料。')+'</p>':'')+
texts(a)+'<aside>'+(m===2?'拒答日期　当前原文没有记载确切日期。':m===4?'限定回答　出自《论语·子路》13.23。现有材料无法确定日期。':a.length===2?'完整回答　子贡一段讲知耻与不辱君命，子路一段讲朋友相勉和兄弟和睦。':!used?'当前只够回答子贡一项。可尝试上方操作。':(err?'提示补检失败，不宣称库里没有。':'停止追加。')+'仅答子贡所获答复，子路一项未能核实。')+'</aside><small>更改设置自动开始新一轮。模拟返回只适用于第一种情境。这里固定保留已有证据优先，正式实现须验证打包策略。</small>'}
function policy(){
const rows=[[96,1,1],[91,0,0],[86,1,0],[80,1,1],[72,0,1],[65,1,1],[53,0,0],[42,1,1],[30,0,0],[18,1,0]]
function evalAt(t){let a=rows.filter(([v,s])=>v>=t&&(!on('strict')||s)),ok=sum(a.map(r=>r[2]));return [a,ok,a.length?fmt(ok/a.length):'未定义']}
let [a,ok,acc]=evalAt(get('tau'))
return '10 道虚构练习题，放行分数为手设，未训练论文的逻辑回归。先固定每题模型回答及其对错，再模拟是否发布。'+
pair('覆盖率　'+a.length+'/10','已答准确率　'+ok+'/'+a.length+' = '+acc)+
'<p>全体答对并放行 '+ok+'/10，证据不足却放行 '+a.filter(r=>!r[1]).length+' 题。放行不等于有据。</p>'+
table('分数|充分？|若作答|决策',rows.map(r=>[r[0],r[1]?'是':'否',r[2]?'正确':'错误',a.includes(r)?'放行':'弃答']))+
'<h3>只改变阈值</h3>'+table('阈值|覆盖|已答准确率',[0,40,65,80,95,100].map(t=>{let [x,,r]=evalAt(t);return [t,x.length+'/10',r]}))+
'<aside>试试阈值 90，再要求证据充分。模型自信也可能答错；材料充分也可能生成失误。正式方案应再核验生成结果。</aside><a href="index.html#compare">核对毕设消融组</a>　<a href="index.html#alce">继续阅读 ALCE 引用核验</a>'}
window.addEventListener('hashchange',show);show()

