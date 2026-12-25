'use strict';
const $=id=>document.getElementById(id), fmt=(v,n=3)=>v.toFixed(n),sum=a=>a.reduce((x,y)=>x+y,0)
const btn=(s,cmd,on=false)=>`<button class="${on?'active':''}" onclick="${cmd}">${s}</button>`
const link=(s,url)=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${s} ↗</a>`
const table=(h,rows)=>`<div class="scroll"><table><thead><tr>${h.split('|').map(t=>'<th>'+t+'</th>').join('')}</tr></thead><tbody>${rows.map(r=>`<tr class="${r.sel?'sel':''}">${r.map(c=>'<td>'+c+'</td>').join('')}</tr>`).join('')}</tbody></table></div>`
const aside=(s,c='')=>`<aside class="${c}">${s}</aside>`
const box=(s)=>'<article>'+s+'</article>', grid=(a,b)=>'<div class="grid">'+box(a)+box(b)+'</div>'
const stats=(a)=>'<div class="stats">'+a.map(([t,v])=>`<div><small>${t}</small><b>${v}</b></div>`).join('')+'</div>'
const more=(q,a)=>`<details><summary>${q}</summary><p>${a}</p></details>`
const src='https://zh.wikisource.org/w/index.php?title=論語/子路第十三&oldid=11118102'
// Original text excerpts, simplified search strings, manually specified coordinates and summaries.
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
const cases=[
['两人问士','子贡与子路问怎样才算士，孔子分别如何回答？',[10,3,1],[.94,.92,.58,.43,.22,.13,.08,.1],[[0,'子贡问士'],[1,'子路问士']],'对比两人的回答，缺任何一段都不能完整比较。'],
['白话找古文','办事一味求快反而无法达到目的，孔子怎样说？',[0,2,10],[.17,.08,.18,.13,.97,.33,.52,.48],[[4,'求快的后果']],'换成白话后，能否找到“欲速”的出处？注意人工向量可能先找出同主题的问政段。'],
['误引与缺证','孟子说的君子和而不同出自哪里，具体是哪一天？',[1,10,0],[.16,.18,.98,.82,.1,.22,.33,.19],[[2,'核正出处'],[-1,'具体日期']],'错误归属可以纠正。当前片段不含日期，找到正确引文后仍须说明缺口。'],
['同题无据','孔子说君子和而不同的确切日期是哪天？',[1,10,0],[.24,.17,.96,.8,.2,.12,.22,.1],[[-1,'确切日期']],'如果只问日期，即使名句排第一，当前样本也无法回答。']]
const pages=['检索实验','消融与指标','论文精读','答辩自测','学习地图']
const stages=[['案例','01 · 入库'],['BM25','02 · 词面'],['向量','03 · 语义'],['RRF','04 · 融合'],['重排','05 · 相关性'],['双层判断','06 · P / S'],['核验','07 · 讲解']]
let page=0,stage=0,c=0,paper=0,quizNo=0,settings,notes={},done={},group=1,storeOK=true
try{notes=JSON.parse(localStorage.getItem('wd2.notes')||'{}');done=JSON.parse(localStorage.getItem('wd2.done')||'{}')}catch{storeOK=false}
function save(){try{localStorage.setItem('wd2.notes',JSON.stringify(notes));localStorage.setItem('wd2.done',JSON.stringify(done))}catch{storeOK=false}statusLine()}
function statusLine(){$('status').textContent=(storeOK?'自测掌握 ':'存储不可用 · 自测 ')+Object.keys(done).length+' / '+questions.length}
function reset(i){c=i;settings={id:[0,4,2,2][c],gram:1,k1:1.2,b:.75,x:cases[c][2][0],y:cases[c][2][1],z:cases[c][2][2],k:60,depth:5,pool:5,alpha:.85,budget:3,skip:[],errors:[],p:true,s:true,extra:false,bad:false,claim:0}}
function set(k,v){settings[k]=v;settings.extra=false;run()}
function focusDoc(i){settings.id=i;run()}
function jump(t){page=0;stage=t;draw()}
function go(i){page=i;draw();window.scrollTo(0,0)}
function openPaper(i){paper=i;go(2)}
function control(key,title,min,max,step=1){
return `<label class="control"><span class="spread">${title} <strong>${settings[key]}</strong></span><input aria-label="${title}" id="range-${key}" type="range" min="${min}" max="${max}" step="${step}" value="${settings[key]}" oninput="slide(this,'${key}')"></label>`}
function slide(el,k){let v=+el.value;settings[k]=v;settings.extra=false;el.parentElement.querySelector('strong').textContent=v;let m=model();$('live').innerHTML=panels[stage](m)}
function tokens(s,n){let txt=s.replace(/[^一-龥]/g,'');return [...txt].slice(0,txt.length-n+1).map((_,i)=>txt.slice(i,i+n))}
const dot=(a,b)=>sum(a.map((v,i)=>v*b[i])), norm=a=>Math.hypot(...a)
function model(){
 const {gram,k1,b,x,y,z,k,depth,pool,alpha}=settings
 const q=[...new Set(tokens(cases[c][1],gram))],vec=[x,y,z],ds=docs.map(d=>tokens(d[2],gram)),avg=sum(ds.map(d=>d.length))/ds.length
 const idfs=q.map(t=>{let df=ds.filter(d=>d.includes(t)).length;return {t,df,idf:Math.log(1+(ds.length-df+.5)/(df+.5))}})
 const rows=ds.map((d,i)=>{
 const K=k1*(1-b+b*d.length/avg)
 const parts=idfs.map(f=>{let tf=d.filter(w=>w===f.t).length;let sat=tf*(k1+1)/(tf+K);return {...f,tf,sat,val:f.idf*sat}})
 const v=docs[i][3]
 return {i,len:d.length,parts,K,bm:sum(parts.map(a=>a.val)),v,sim:norm(vec)?dot(vec,v)/norm(vec)/norm(v):0,pair:cases[c][3][i]}})
 const rank=(arr,key)=>[...arr].sort((a,b)=>b[key]-a[key]||a.i-b.i)
 const lex=rank(rows,'bm').filter(a=>a.bm>0).slice(0,depth),dense=norm(vec)?rank(rows,'sim').slice(0,depth):[]
 for(let a of rows){a.l=lex.indexOf(a)+1;a.d=dense.indexOf(a)+1;a.u=a.l?1/(k+a.l):0;a.w=a.d?1/(k+a.d):0;a.f=a.u+a.w}
 const fused=rank(rows.filter(a=>a.f>0),'f'),poolRows=fused.slice(0,pool)
 poolRows.forEach((a,j)=>{a.prev=j+1;a.rr=alpha*a.pair+(1-alpha)*a.f/fused[0].f})
 return {rows,avg,q,vec,lex,dense,fused,poolRows,rr:rank(poolRows,'rr'),a:rows[settings.id]}
}
const id=i=>'D'+(i+1), ref=i=>'13.'+docs[i][0]
function chip(i){return btn(id(i),'focusDoc('+i+')',settings.id===i)}
function quote(i){return `<small>${id(i)} · 《论语·子路》${ref(i)}　节选</small><blockquote>${docs[i][1]}</blockquote>`}
function bars(rows,key,dec=3){let mx=Math.max(...rows.map(a=>a[key]),.000001)
return rows.map(a=>`<div class="rank">${chip(a.i)}<div><div class="tiny">${docs[a.i][2].slice(0,13)}…</div><div class="bar"><i style="width:${100*a[key]/mx}%"></i></div></div><span class="num">${fmt(a[key],dec)}</span></div>`).join('')}
function hero(){
return `<div class="hero"><div><small>《论语 · 子路》　 /　 8 个证据片段</small><h1>${cases[c][1]}</h1><p>${cases[c][5]}</p><div class="row">${cases.map((a,i)=>btn(a[0],'reset('+i+');draw()',c===i)).join('')}</div></div>
<svg viewBox="0 0 370 136" role="img" aria-label="词面与语义两路召回融合、重排和证据判断"><g fill="none" stroke="#7399d0" stroke-width="2"><path d="M12 68C41 68 31 29 55 29H134C165 29 150 68 183 68H353M12 68C41 68 31 107 55 107H134C165 107 150 68 183 68"/></g><circle cx="12" cy="68" r="6" fill="#8fbdff"/><g fill="#2d5181"><rect x="48" y="10" width="84" height="38" rx="10"/><rect x="48" y="88" width="84" height="38" rx="10"/><rect x="170" y="48" width="58" height="40" rx="10"/><rect x="240" y="48" width="54" height="40" rx="10"/></g><rect x="306" y="48" width="62" height="40" rx="10" fill="#148273"/><g fill="white" text-anchor="middle" font-size="14"><text x="90" y="34">BM25</text><text x="90" y="112">向量</text><text x="199" y="73">RRF</text><text x="267" y="73">重排</text><text x="337" y="73">P + S</text></g></svg></div>`}
function start(){return grid(`<div class="spread"><h2>先认识这座小书库</h2>${link('核对底本',src)}</div>点击编号查看片段。每条保留原文，用简化字副本检索。此处用 D1～D8 作为演示别名。<div class="row">${docs.map((_,i)=>chip(i)).join('')}</div>${quote(settings.id)}<b>检索副本</b><p>${docs[settings.id][2]}</p><small>固定数字修订 11118102 · 页面标示原作公有领域，站点贡献内容见原页 CC BY-SA 4.0 条款。节选、简化与解说供学习，未锁定项目底本。</small>`,
`<h2>先猜答案需要什么</h2>${cases[c][4].map(([i,t])=>'<div class="tag">'+t+'　'+(i<0?'当前样本无依据':id(i)+' · '+ref(i))+'</div>').join('')}${aside('试着在第 06 步移除一个必要段落，看系统还能回答多少。','ok')}<b>三条独立路径</b><p>管理端导入底本并建立索引。用户端通过后端取回答与证据。离线评测直接调用同一问答核心，单独检查每一步。</p>${more('为什么保存两个文本？','检索时希望“貢”和“贡”都能命中。引用时必须按底本还原。真实工程还要保存来源、许可、修订、章次、原文偏移和稳定 ID，索引行号不宜作引用编号。')}`)}
function bm(m){
let {a,avg}=m, rows=[...m.rows].sort((x,y)=>y.bm-x.bm)
return grid(`<h2>哪些字把它排到了前面？</h2>点击编号查看每个词的贡献。查询去重，只加总命中的词。${bars(rows,'bm')}<small>分值越高，字面匹配越强。零分片段不进入词法榜。</small>`,
`${quote(a.i)}${stats([['库内片段 N',8],['平均长度',fmt(avg,1)],['当前长度',a.len]])}
<div class="formula">IDF = ln(1 + (N − df + 0.5)/(df + 0.5))<br>K = k₁ × (1 − b + b × 长度 / 平均长度) = ${fmt(a.K)}<br>饱和项 = tf × (k₁ + 1) / (tf + K)<br>总分 = Σ IDF × 饱和项 = ${fmt(a.bm)}</div>
${table('词|tf|df|IDF|饱和项|贡献',a.parts.filter(t=>t.tf).map(t=>[t.t,t.tf,t.df,fmt(t.idf),fmt(t.sat),fmt(t.val)]))}
<p class="tiny">tf 是本段出现次数，df 是包含此词的段数。未命中词贡献 0。长度按切出的词元数计。</p>
${more('展开全部查询词与未命中词',a.parts.map(t=>t.t+' × '+t.tf).join('　'))}
${more('为什么加一遍相同的字，分数不会翻倍？','固定长度时，tf 增大也会增大分母。以本段 K 为例，tf 从 1、2 到 5 的饱和项依次是 '+[1,2,5].map(f=>fmt(f*(settings.k1+1)/(f+a.K))).join('、')+'。k₁ 越小越早饱和。b 为 0 时取消长度修正。')}
${link('核对 IDF 公式 · Lucene','https://lucene.apache.org/core/9_11_0/core/org/apache/lucene/search/similarities/BM25Similarity.html')}`)}
function vector(m){let {vec:v,a}=m,w=a.v
let line=(t,color,dy)=>`<line x1="40" y1="210" x2="${40+19*t[0]}" y2="${210-19*t[1]}" stroke="${color}" stroke-width="3" stroke-dasharray="${dy?'6 3':'none'}"/><circle cx="${40+19*t[0]}" cy="${210-19*t[1]}" r="5" fill="${color}"/>`
return grid(`<h2>向量方向相近吗？</h2><small>蓝色为问题，绿色虚线为 ${id(a.i)}。投影只看前两维，得分用全部三维。</small>
<svg viewBox="0 0 330 252" width="100%" height="235" role="img" aria-label="问士与处世平面的向量投影"><path d="M40 10V210H260" fill="none" stroke="#6e83a0"/>${[1,2,3,4,5].map(i=>`<path d="M40 ${210-i*38}H230 M${40+i*38} 210V20" stroke="#dce5ee"/>`).join('')}<text x="0" y="16">处世</text><text x="250" y="233">问士</text>${line(v,'#2159cf',0)+line(w,'#069379',1)}</svg>
${quote(a.i)}<div class="formula">q = [${v}]　d = [${w}]<br>点积 = ${v.map((x,i)=>x+'×'+w[i]).join(' + ')} = ${dot(v,w)}<br>cos = q·d / (‖q‖ × ‖d‖)<br>${norm(v)?fmt(dot(v,w))+' / ('+fmt(norm(v))+' × '+fmt(norm(w))+') = '+fmt(a.sim):'零向量无方向，停用语义榜'}</div>`,
`<h2>语义近邻排序</h2>${bars([...m.rows].sort((a,b)=>b.sim-a.sim),'sim')}${aside('这里手工指定“问士、处世、为政”三维坐标，便于观察。真实 Embedding 模型从训练中学习向量，每个分量通常没有这样的名字。','warn')}
${more('为什么相似仍可能答错？','同属问政的两段可能方向几乎相同，但提问人和要点不同。余弦只看夹角，没有验证每个事实。DPR 原文使用点积，这里用余弦演示归一化后的排序。')}`)}
function fusion(m){
let rows=m.fused,mx=rows[0]?.f||1,a=m.a
return grid(`<h2>两张榜单如何合为一张？</h2><p><strong>蓝色 · BM25</strong>　<b class="green">绿色 · 语义</b>　同分按 D 编号</p>${rows.map((v,i)=>`<div class="rank">${chip(v.i)}<div><small>${i+1} 位 · ${i<settings.pool?'进重排':'池外'}</small><div class="bar"><i style="width:${100*v.u/mx}%"></i><i style="width:${100*v.w/mx}%"></i></div></div><span class="num">${fmt(v.f,5)}</span></div>`).join('')||'两榜为空'}${table('证据|词法位次|语义位次|融合位次',m.rows.map(r=>[chip(r.i),r.l||'—',r.d||'—',rows.indexOf(r)+1||'—']))}`,
`${quote(a.i)}<h3>倒数排名融合 · RRF</h3>每路只贡献名次。排名从 1 开始，未入榜贡献 0。<div class="formula">分数 = Σ 1 / (k + rank)<br>${[a.l,a.d].map((r,j)=>(j?'语义':'词法')+'　'+(r?'1 / ('+settings.k+' + '+r+')':'未入榜')+' = '+fmt(j?a.w:a.u,6)).join('<br>')}<br>合计　${fmt(a.f,6)}</div>${aside('调小 k，榜首优势变大。调大 k，重复进入两路榜单更占优势。常数 k 和取前几条的 Top-K 控制不同的事情。')}
${more('为什么不直接相加检索分数？','BM25 和余弦取值范围不同。RRF 省去了原始分数的校准，却丢掉了第一名领先多少的信息。把每路深度设为 1，观察哪些片段直接消失。')}`)}
function rerank(m){let a=m.poolRows.includes(m.a)?m.a:m.rr[0];if(!a)return box('没有可重排的候选。请恢复语义向量或切换案例。')
return grid(`<h2>候选池内部重新排队</h2>${table('证据|融合 → 新位次|配对分|混合分',m.rr.map((a,j)=>[chip(a.i),a.prev+' → '+(j+1),fmt(a.pair,2),fmt(a.rr)]))}
${aside('配对分由教学样例预设。下面的线性混合可调，目的是模拟更信任哪种信号。没有运行 BERT。','warn')}
${quote(a.i)}<div class="formula">新分 = α × 配对分 + (1−α) × 归一融合分<br>= ${settings.alpha} × ${a.pair} + ${fmt(1-settings.alpha,2)} × ${fmt(a.f/m.fused[0].f)} = ${fmt(a.rr)}</div>`,
`<h2>双编码与交叉编码</h2><small>双编码器 · 适合召回</small>${aside('问题 → 问题向量 ┐<br>古文 → 段落向量 ┘ 计算相似度')}文档向量可以事先算好，在线只编码一次问题。<hr><small>交叉编码器 · 适合重排</small>${aside('［问题］ + ［'+id(a.i)+' 原文］ → 联合编码 → 相关分','ok')}注意力可以让问题与古文中的词直接交互。每个候选都要和问题配对计算，通常只重排少量片段。
${more('为什么不能拯救首轮漏召回？','重排器只能排列传入的候选。把候选池缩到 1，再调节 α，消失的段落不会回来。')}`)}
const groupNames=['B0','B1','E1','E2','E3','E1-R','E3+1']
const req=()=>cases[c][4]
function support(i){return req().some(([v])=>i===v)}
function flip(k,i){let a=settings[k];set(k,a.includes(i)?a.filter(t=>t!==i):a.concat(i))}
function judge(m,p,s,extra,rule=false,base=false){
 let available=(base?m.poolRows:m.rr).filter(a=>!settings.skip.includes(a.i))
 const predicted=i=>support(i)!==settings.errors.includes(i)
 const pack=a=>a.filter(v=>!p||predicted(v.i)).slice(0,settings.budget)
 let actual=pack(available),retrieved=[]
 const coverage=()=>req().map(([key],j)=>actual.some(v=>rule?predicted(v.i)&&(support(v.i)?key===v.i:j===0):v.i===key))
 const before=coverage()
 if(extra&&!before.every(Boolean)){
 retrieved=req().map(([i],j)=>!before[j]&&i>=0&&!actual.some(v=>v.i===i)?m.rows[i]:null).filter(Boolean)
 actual=pack([...new Set([...retrieved,...available])])
 }
 let cov=coverage(),truth=req().map(([k])=>actual.some(v=>v.i===k)),level=a=>a.every(Boolean)?'充分':a.some(Boolean)?'部分充分':'不足'
 return {actual,truth,cov,before,retrieved,level:level(truth),decision:s?level(cov):'未启用',predicted}
}
function gate(m){let t=settings,j=judge(m,t.p,t.s,t.extra)
return grid(`<h2>第一层 · 片段能支持什么？</h2><p>取消勾选可模拟首轮漏召回。点“反转”故意制造误删或误留。</p>${m.rr.map(a=>`<div class="tag"><div class="spread"><label><input type="checkbox" ${t.skip.includes(a.i)?'':'checked'} onchange="flip('skip',${a.i})"> <b>${id(a.i)} · ${ref(a.i)}</b></label>${btn(t.errors.includes(a.i)?'还原':'反转','flip(\'errors\','+a.i+')',t.errors.includes(a.i))}</div><small>${docs[a.i][2].slice(0,19)}…</small><br>${t.skip.includes(a.i)?'首轮缺失':(j.predicted(a.i)?'P 认为有用':'P 认为无用')+(t.errors.includes(a.i)?' · 故意误判':'')}　<span class="pill">${j.actual.includes(a)?'已入包':t.skip.includes(a.i)?'未召回':t.p&&!j.predicted(a.i)?'已过滤':'预算外'}</span></div>`).join('')||'候选为空'}<p class="tiny">P 默认用预设支持表模拟理想判定，关闭 P 时只观察标签。预算按段数简化，实际项目应按 Token 计算。</p>`,
`<h2>第二层 · 整组证据够用吗？</h2><div class="row">${btn('P '+(t.p?'开':'关'),"set('p',!settings.p)",t.p)}${btn('S '+(t.s?'开':'关'),"set('s',!settings.s)",t.s)}${btn('恢复判断设置',"restoreGate()")}</div>
${stats([['实际入包',j.actual.map(v=>id(v.i)).join('、')||'空'],['模拟 S',j.decision]])}
${req().map(([k,t],i)=>`<div class="tag">${t}　<b class="${j.truth[i]?'green':''}">${j.truth[i]?'✓ 已覆盖 '+id(k):'缺失'}</b></div>`).join('')}
${aside(t.s?(j.actual.filter(a=>support(a.i)).map(a=>docs[a.i][4]).join('')||'当前材料无法支持回答。')+(j.level==='部分充分'?' 还缺少 '+req().filter((r,i)=>!j.truth[i]).map(r=>r[1]).join('、')+' 的依据。':''):'关闭外部门控。实际包'+j.level+'，生成器仍有可能自行拒答。',j.level==='充分'?'ok':'warn')}
${btn(t.extra?'撤销补检':'模拟一次补检',"settings.extra=!settings.extra;run()",t.extra)}
<p class="tiny">${t.extra?'本轮补回候选 '+(j.retrieved.map(a=>id(a.i)).join('、')||'无')+'。':''}补检演示直接查找已知缺段并前置，保持预算。可能挤走原证据。真实补检只能从预测缺项构造查询，不能偷看标注。</p>
${more('S 和 E1-R 有什么区别？','此处 S 用独立人工支持表作为理想示意。E1-R 直接合并 P 的预测项。P 若错把干扰当成第一项的支持，简单聚合也会被误导。真实系统中的独立判断器也可能犯错。')}`)}
function restoreGate(){Object.assign(settings,{p:true,s:true,skip:[],errors:[],budget:3,extra:false});run()}
function verify(m){
let j=judge(m,settings.p,settings.s,settings.extra),i=j.actual[0]?.i,good=i!==undefined
let claim=good?docs[i][4]:'无可展示证据'
return grid(`<h2>证据编号正确就够了吗？</h2>${good?quote(i):'没有入包证据，请回到上一步。'}${good?btn(settings.bad?'恢复匹配主张':'故意错配一条主张','settings.bad=!settings.bad;run()',settings.bad):''}
${good?aside((settings.bad?docs[(i+3)%8][4]:claim)+' ['+id(i)+']')+table('检查|结果',[['编号属于本次证据包','通过'],['引文逐字对应示例','通过'],['主张受这条证据支持',settings.bad?'失败 · 拦截':'通过 · 预设配对'],['是否回答了原问题',!settings.bad&&support(i)?'涉及至少一个要点':'否']]):''}`,
`<h2>交给数字人的内容</h2>${aside(!good?'没有证据，播报不足提示。':settings.bad?'不播报错配主张，返回校验失败。':support(i)?'可播报这一个要点。完整性还要看整个证据包。':'该段与问题无关，不能作为本题答案。')}<p>这是单条主张核验示意，仅用预设配对。实际语义支持需要核查原文上下文、人物归属与反证。</p><hr><p>后端生成已核验的讲解文本 → TTS 合成 → 播放开始才进入讲解状态 → 同步标记原文 → 停止后清空播放队列。</p>语音服务失败仍然显示原文。技术错误和知识不足分别记录。${more('为什么不能让人物再自由发挥？','如果语音重新生成结论，可能添加屏幕上没有经过核验的内容。提问、证据、文字与播报应共享同一个请求编号。')}`)}
const panels=[start,bm,vector,fusion,rerank,gate,verify]
function controls(){let t=settings
let a=[[],[control('k1','k₁ · 词频饱和',.1,3,.1),control('b','b · 长度修正',0,1,.05),'<div>'+btn('单字',"set(\'gram\',1)",t.gram===1)+btn('相邻双字',"set(\'gram\',2)",t.gram===2)+'</div>'],['x','y','z'].map((k,i)=>control(k,['问士','处世','为政'][i],0,10)),[control('k','RRF 常数 k',0,100),control('depth','每路取前几名',1,8),control('pool','融合候选池上限',1,8)],[control('alpha','配对分权重 α',0,1,.05),control('pool','候选池上限',1,8)],[control('budget','证据预算 · 段',1,6)],[]][stage]
return a.length?'<div class="card" style="display:grid;gap:18px;align-items:center;grid-template-columns:repeat(auto-fit,minmax(min(190px,100%),1fr))">'+a.join('')+'</div>':''}
function run(){let t=stages[stage];$('work').innerHTML=controls()+'<div id="live">'+panels[stage](model())+'</div>'}
function lab(){
let n=[1,2,3,4,5,10,8][stage]
return hero()+'<div class="path">'+stages.map(([t,k],i)=>btn('<small>'+k+'</small>'+t,'jump('+i+')',i===stage)).join('')+'</div><div id="work"></div><div class="row">'+btn('重置本案例','reset(c);draw()')+btn('精读 · '+papers[n][0],'openPaper('+n+')')+btn(stage===6?'进入消融 →':'下一步 · '+stages[stage+1][0]+' →',stage===6?'go(1)':'jump('+(stage+1)+')',true)+'</div>'}

let refusal=2
function compare(){
let m=model(),flags=[[0,0],[0,0],[1,0],[0,1],[1,1],[1,1],[1,1]]
return hero()+box(`<div class="spread"><h2>同一道题，哪一步改变了证据？</h2>${btn('调整证据与预算','jump(5)')}</div>
候选按当前设置锁定，每包最多 ${settings.budget} 段。P 筛片段，S 判断实际入包的材料能否回答。横向比较同一次运行。
${table('组别|重排|P|S|最终证据包|人工覆盖|门控输出',flags.map(([p,s],i)=>{
let j=judge(m,p,s,i===6,i===5,i===0)
return [groupNames[i],i?'✓':'—',p?'✓':'—',i===5?'聚合':s?'✓':'—',j.actual.map(a=>id(a.i)).join(' → ')||'空',j.truth.filter(Boolean).length+'/'+req().length,j.decision]}))}
${aside('看 B0 → B1 判断重排影响。只看 B1、E1、E2、E3 做 2×2 对照。E1-R 用 P 标签按规则聚合，E3+1 允许理想补检一次。两者均为附加练习。')}
${more('为什么 E1 与 E3 的证据相同？','S 只改变作答策略。若比较的是召回率，它们本就应该相同。真实实验应再看有据正确率、误拒答和无依据作答。这里没有生成模型，不能预测这些指标。')}
${more('如何判断两层有协同作用？','在同一批题目、同一指标上算 (E3−E2)−(E1−B1)，比较有无 S 时 P 的增益差。用按题配对重采样区间表达不确定性。只看 E3 排第一还不够。')}
${more('如何公平对比规则和模型？','先固定问题与片段，让规则、LLM 和可选专用模型输出同一标签。只用开发集调阈值，对独立测试集报告误删、误留、耗时和成本。随后固定生成模板与预算，各组均可拒答，分开记门控和模型自己的拒答。')}`)
+grid(`<h2>为什么越拒答，分数越高？</h2>假设 10 道可答题，6 道有据答对，4 道错误。只把错误回答改成拒答。<p><label>改拒答 ${refusal} 题　<input type="range" min="0" max="4" value="${refusal}" oninput="refusal=+this.value;this.previousSibling.nodeValue='改拒答 '+refusal+' 题　';$('scores').innerHTML=scores()"></label></p><div id="scores">${scores()}</div>`,
`<h2>开题时怎样讲项目？</h2>拟以《论语》《孟子》《荀子》《道德经》《庄子》为范围，先用一部跑通入库、定位、检索、生成与引文核验。后端返回答案、证据编号和缺项，前端与数字人共用结果。<p>研究问题在于固定预算下，筛片段与判断整包是否减少无依据回答，同时不增加过多误拒答。先用不同章节划分开发与测试，再冻结候选。教学案例不可直接充当测试集。</p>${btn('读充分上下文','openPaper(6)')}`)}
function scores(){return stats([['已答正确率',fmt(600/(10-refusal),1)+'%'],['全体有据正确率','60%'],['误拒答率',refusal*10+'%']])+'<p>已答分母为 '+(10-refusal)+'，全体分母始终为 10。这是假设能优先识别全部错题的理想练习。</p>'}
function download(){
let b=new Blob([papers.map((r,i)=>'# '+r[1]+'\n'+r[2]+'\n'+r[3]+'\n\n'+(notes[i]||'')).join('\n\n')],{type:'text/markdown;charset=utf-8'})
let el=document.createElement('a');el.href=URL.createObjectURL(b);el.download='论文研读笔记.md';el.click();setTimeout(()=>URL.revokeObjectURL(el.href),3000)}
function read(){
let [name,title,by,url,i,q,how,fig,limit,oral,ans]=papers[paper]
return `<div class="spread"><h1>论文精读</h1>${btn('导出全部笔记 ↓','download()')}</div><div class="grid side">`+box(papers.map(([t],j)=>`<button class="list ${paper===j?'active':''}" onclick="openPaper(${j})">${String(j+1).padStart(2,'0')}　${t} ${notes[j]?.trim()?'✎':''}</button>`).join(''))+
box(`<small>${by}　 /　 ${link('打开原文',url)}</small><h2>${title}</h2>${paper===0?'<p><a href="rag.html">进入 RAG 原论文交互课程 · 8 课 →</a></p>':paper===2?'<p><a href="bm25.html">进入 BM25 交互精读课程 · 8 课 →</a></p>':paper===3?'<p><a href="dpr.html">进入 Embedding 与 DPR 交互精读课程 · 8 课 →</a></p>':paper===4?'<p><a href="rrf.html">进入 RRF 交互精读课程 · 8 课 →</a></p>':paper===5?'<p><a href="reranker.html">进入 Cross-Encoder 交互精读课程 · 8 课 →</a></p>':paper===9?'<p><a href="filco.html">进入 FILCO 交互精读课程 · 8 课 →</a></p>':paper===6?'<p><a href="sufficient.html">进入 Sufficient Context 交互精读课程 · 8 课 →</a></p>':""}${aside(q)}
${chapter(paper,how,fig,limit)}
<p>${btn('回到实验 · '+stages[i][0],'jump('+i+')',true)}</p>
${more('先口述，再展开　'+oral,ans)}
<p><label for="note">我的笔记 · ${storeOK?'保存在本浏览器，建议另行导出':'仅当前会话，请导出'}</label></p>
<textarea id="note" rows="4" placeholder="作者解决了什么？实验排除了哪些解释？我的项目还缺哪些验证？" oninput="notes[paper]=this.value;save()"></textarea>
<div class="spread">${btn('上一篇','openPaper('+(paper+papers.length-1)%papers.length+')')}${btn('下一篇 →','openPaper('+(paper+1)%papers.length+')')}</div>`)+'</div>'}

const questions=[
['一段话在所有片段中都出现同一个字，这个字的 IDF 怎样？','较高','较低',1,'文档频率越高，区分能力通常越弱。',1],
['令 b=0，会发生什么？','取消文长修正','取消词频饱和',0,'长度比前的系数变成零，k₁ 仍参与计算。',1],
['非零查询向量乘 2，文档不变，哪项会变化？','余弦','点积',1,'余弦分母也乘 2，点积则直接翻倍。',2],
['RRF 的某一路分数翻倍，入榜名单和顺序不变。','融合排名不变','该路权重翻倍',0,'RRF 只读名次，不读原始分。',3],
['正确片段不在候选内，先查什么？','重排分类器','切分和召回',1,'重排只能调整候选次序。',4],
['两人问士，只找到子贡。','片段有用，集合不够','片段没有用',0,'支持一项不等于覆盖两项。',5],
['三段都答子贡，能否靠数量判充分？','可以','不可以',1,'重复证据没有增加独立覆盖项。',5],
['只问确切日期，给出原句和出处。','证据仍不足','足以推断日期',0,'原文可定位不等于日期可定位。',5],
['逐字引文与底本一致，说明什么？','解释必然正确','字面核对通过',1,'语义支撑还要检查归属、范围和推断。',6],
['想隔离 S 在已有 P 时的影响，应比较哪两组？','E1 与 E3','B1 与 E3',0,'B1 到 E3 同时加了两个因素。',5],
['补检直接把标准答案当查询，能说明什么？','线上有效','仅理想条件下的表现',1,'标准答案是测试时不可得的信息。',5],
['数字人播报时怎样降低新增事实风险？','共用核验后的答案','让人物重新自由生成',0,'改写可能引入未核验的细节。',6]]
let pick=-1
function attempt(i){pick=i;if(i===questions[quizNo][3])done[quizNo]=true;save();draw()}
function test(){let [q,a,b,right,why,i]=questions[quizNo]
return box(`<small>口头练习　 /　 ${quizNo+1} OF ${questions.length}</small><h1>${q}</h1>
<div class="row">${[a,b].map((t,j)=>btn(t,'attempt('+j+')',pick===j)).join('')}</div>
${pick<0?'<p>选一项，再试着用当前案例解释理由。</p>':aside((pick===right?'答对了。':'再想想。')+why,pick===right?'ok':'warn')}
<div class="row">${btn('返回对应实验','jump('+i+')')}${btn('下一题 →','pick=-1;quizNo=(quizNo+1)%questions.length;draw()',true)}</div>`)+box('<h2>选题 · ✓ 表示曾答对</h2><div class="row">'+questions.map((_,j)=>btn((done[j]?'✓ ':'')+(j+1),'quizNo='+j+';pick=-1;draw()',j===quizNo)).join('')+'</div>')}
function draw(){statusLine();$('nav').innerHTML=[4,0,1,2,3].map(i=>btn(pages[i],'go('+i+')',i===page)).join('');$('app').innerHTML=[lab,compare,read,test,guide][page]();if(page===0)run();if(page===2)$('note').value=notes[paper]||''}
reset(0);if(location.hash==='#alce'){page=2;paper=8}if(location.hash==='#filco'){page=2;paper=9}if(location.hash==='#sufficient'){page=2;paper=6}if(location.hash==='#compare')page=1;if(!location.hash||location.hash==='#guide')page=4;if(location.hash==='#reranker'){page=2;paper=5}if(location.hash==='#rrf'){page=2;paper=4}if(location.hash==='#dpr'){page=2;paper=3}if(location.hash==='#bm25'){page=2;paper=2}if(location.hash==='#rag')page=2;draw()

