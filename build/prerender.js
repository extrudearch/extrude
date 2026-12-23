const fs=require('fs');
const L=require('./lib.js');
const {esc,attr,pad3,clean,page,crumb,write}=L;

const LIB=JSON.parse(fs.readFileSync('data/library.json','utf8'));
const G=Object.fromEntries(JSON.parse(fs.readFileSync('data/guide.json','utf8')));
const SEC=G.sections;                       // [num,en,ar,desc,count]
const FLOWS=G.flows;
const BYN={}; LIB.forEach(r=>BYN[r.n]=r);
const fmt=L.fmtFactory(BYN);
const SNAME={}; SEC.forEach(s=>SNAME[s[0]]=s[2]);
const SDESC={}; SEC.forEach(s=>SDESC[s[0]]=s[3]);
const SEN={};   SEC.forEach(s=>SEN[s[0]]=s[1]);

const src=fs.readFileSync('index.html','utf8');
const TASKS=eval(src.match(/const TASKS=(\[[\s\S]*?\n\]);/)[1]);

let n=0; const urls=[];
const U=(p,pri,freq)=>{urls.push([p,pri,freq||'monthly']);};

const GUIDE_URL='https://salla.sa/HabeebStudio/p333108999';
const GUIDE_PRICE='39'; /* TODO: replace with the Salla product link for the advanced prompts guide once created */

/* ================= بطاقة برومت ================= */
const pcard=r=>`<li><a href="/p/${pad3(r.n)}/">
<span class="n">${pad3(r.n)} · ${esc(SNAME[r.s]||'')}${r.free?'':' · 🔒'}</span>
<span class="t">${esc(r.t)}</span>
<span class="d">${esc(clean(r.d,110))}</span></a></li>`;

/* ================= صفحة برومت ================= */
const ord=LIB.map(x=>x.n);
LIB.forEach((r,i)=>{
  const pv=ord[i-1], nx=ord[i+1];
  const inF=FLOWS.filter(fl=>fl.steps.some(x=>x.p.includes(r.n)));
  const sim=LIB.filter(x=>x.s===r.s&&x.n!==r.n).slice(0,6);
  const title=`${r.t} — برومت معماري | اكسترود`;
  const desc=clean(`${r.d} — ${r.tl.join('، ')} · ${r.df} · ${SNAME[r.s]||''}`);
  const payload=r.free?`<h2>البرومت كامل</h2>
<div class="pbox"><pre id="pt">${esc(r.p)}</pre></div>
<p><button class="open" id="cp" type="button" style="border:0;font:inherit;font-weight:700">نسخ البرومت</button></p>
<h2>خطوات الاستخدام</h2>
<ol class="steps">${r.how.map(h=>`<li>${fmt(h)}</li>`).join('')}</ol>
<h2>النتيجة المتوقعة</h2><p>${fmt(r.out)}</p>
${r.w?`<div class="note"><b>انتبه</b><br>${fmt(r.w)}</div>`:''}
${r.tip?`<h2>نصيحة محترف</h2><p>${fmt(r.tip)}</p>`:''}
${r.ex?`<h2>${esc(r.exl||'مثال')}</h2><div class="pbox"><pre>${esc(r.ex)}</pre></div>`:''}
${(r.im&&r.cmp)?`<h2>الصور</h2><div class="shots">${r.im.map(([s,c])=>`<figure><img src="/${esc(s)}" alt="${attr(c)}" loading="lazy" width="720" height="405"><figcaption>${esc(c)}</figcaption></figure>`).join('')}</div>`:''}`
   :`<div class="pbox lock"><h2>🔒 ضمن الدليل المتقدم</h2><p>النص الكامل وخطوات الاستخدام والنتيجة المتوقعة لهذا البرومت تنفتح داخل المكتبة التفاعلية بمفتاح واحد — دفعة واحدة (${esc(GUIDE_PRICE)} ر.س) ووصول فوري بعد الدفع.</p>
<p><a class="open" href="${esc(GUIDE_URL)}" rel="noopener">احصل على الدليل</a> <a class="open" href="/#unlock" style="background:transparent;color:var(--ink);border:1px solid var(--line)">عندي مفتاح</a></p></div>`;
  const body=`<main class="wrap">
${crumb([{t:'اكسترود',h:'/'},{t:'المكتبة',h:'/library/'},{t:SNAME[r.s]||'',h:`/s/${r.s}/`},{t:'برومت '+pad3(r.n)}])}
<h1>${esc(r.t)}</h1>
<p class="lede">${esc(r.d)}</p>
<ul class="meta">
<li>الأداة <b>${esc(r.tl.join('، '))}</b></li>
<li>المستوى <b>${esc(r.df)}</b></li>
<li>الوقت الموفّر <b>${esc(r.tm)}</b></li>
<li>القسم <b>${esc(SNAME[r.s]||'')}</b></li>
</ul>
<h2>المشكلة اللي يحلّها</h2><p>${fmt(r.pr)}</p>
<h2>المدخلات المطلوبة</h2><p>${fmt(r.inp)}</p>
${payload}
${inF.length?`<h2>مستخدم في مسارات العمل</h2><ul class="plain">${inF.map(fl=>`<li><a href="/f/${esc(fl.id)}/">${esc(fl.ar)}</a></li>`).join('')}</ul>`:''}
<a class="open" href="/#p-${pad3(r.n)}">افتح البرومت في المكتبة التفاعلية</a>
${sim.length?`<h2>برومتات مشابهة في ${esc(SNAME[r.s]||'')}</h2><ul class="grid">${sim.map(pcard).join('')}</ul>`:''}
<p class="crumb">${pv?`<a href="/p/${pad3(pv)}/">السابق: ${esc(BYN[pv].t)}</a>`:''}${pv&&nx?' · ':''}${nx?`<a href="/p/${pad3(nx)}/">التالي: ${esc(BYN[nx].t)}</a>`:''}</p>
</main>
${r.free?`<script>document.getElementById('cp').addEventListener('click',function(){var b=this;navigator.clipboard.writeText(document.getElementById('pt').innerText).then(function(){b.textContent='تم النسخ';setTimeout(function(){b.textContent='نسخ البرومت'},1600)})});</script>`:''}`;
  write(`/p/${pad3(r.n)}/`,page({title,desc,path:`/p/${pad3(r.n)}/`,img:r.cv},body));
  U(`/p/${pad3(r.n)}/`,'0.7'); n++;
});

/* ================= صفحة قسم ================= */
SEC.forEach(s=>{
  const id=s[0], list=LIB.filter(r=>r.s===id);
  const title=`${s[2]} — ${list.length} برومت معماري | اكسترود`;
  const body=`<main class="wrap wide">
${crumb([{t:'اكسترود',h:'/'},{t:'الأقسام',h:'/sections/'},{t:s[2]}])}
<h1>${esc(s[2])}</h1>
<p class="lede">${esc(s[3])}</p>
<ul class="meta"><li>القسم <b>${esc(id)}</b></li><li>بالإنقليزي <b>${esc(s[1])}</b></li><li>عدد البرومتات <b>${list.length}</b></li></ul>
<h2>كل برومتات القسم</h2>
<ul class="grid">${list.map(pcard).join('')}</ul>
<a class="open" href="/#s-${esc(id)}">افتح القسم في المكتبة التفاعلية</a>
</main>`;
  write(`/s/${id}/`,page({title,desc:clean(`${s[3]} — ${list.length} برومت جاهز في قسم ${s[2]} من مكتبة اكسترود.`),path:`/s/${id}/`,img:list[0]&&list[0].cv},body));
  U(`/s/${id}/`,'0.8'); n++;
});

/* ================= فهرس الأقسام ================= */
{
  const body=`<main class="wrap wide">
${crumb([{t:'اكسترود',h:'/'},{t:'الأقسام'}])}
<h1>أقسام المكتبة</h1>
<p class="lede">${LIB.length} برومت معماري موزّعة على ${SEC.length} قسم — حسب البرنامج ومرحلة المشروع.</p>
<ul class="grid">${SEC.map(s=>`<li><a href="/s/${esc(s[0])}/"><span class="n">${esc(s[0])} · ${esc(s[1])}</span><span class="t">${esc(s[2])}</span><span class="d">${esc(clean(s[3],110))}</span></a></li>`).join('')}</ul>
<a class="open" href="/#sections">افتح الأقسام في الموقع التفاعلي</a>
</main>`;
  write('/sections/',page({title:'أقسام مكتبة البرومتات المعمارية | اكسترود',desc:`${SEC.length} قسمًا تغطي الريفيت والأوتوكاد والرندر والإظهار والتصميم وإدارة المشاريع — ${LIB.length} برومت جاهز.`,path:'/sections/'},body));
  U('/sections/','0.9','weekly'); n++;
}

/* ================= فهرس المكتبة ================= */
{
  const body=`<main class="wrap wide">
${crumb([{t:'اكسترود',h:'/'},{t:'المكتبة'}])}
<h1>مكتبة البرومتات المعمارية</h1>
<p class="lede">${LIB.length} برومت مكتوب لمشاكل يعرفها المعماري — كل برومت فيه المشكلة اللي يحلّها، الأداة، المستوى، البرومت كامل، خطوات الاستخدام، والنتيجة المتوقعة.</p>
${SEC.map(s=>{const l=LIB.filter(r=>r.s===s[0]);return `<h2 id="s${esc(s[0])}"><a href="/s/${esc(s[0])}/" style="text-decoration:none">${esc(s[0])} · ${esc(s[2])}</a></h2>
<p style="color:var(--soft);margin:0 0 14px">${esc(s[3])}</p>
<ul class="plain">${l.map(r=>`<li><a href="/p/${pad3(r.n)}/">${esc(r.t)}</a> — ${esc(clean(r.d,90))}</li>`).join('')}</ul>`}).join('')}
<a class="open" href="/#library">افتح المكتبة التفاعلية</a>
</main>`;
  write('/library/',page({title:`مكتبة ${LIB.length} برومت معماري جاهز | اكسترود`,desc:`${LIB.length} برومت للمعماري: ريفيت، أوتوكاد، رندر، إظهار، تصميم داخلي، جداول كميات وإدارة مشاريع — مجاناً.`,path:'/library/'},body));
  U('/library/','1.0','weekly'); n++;
}

/* ================= مسارات العمل ================= */
FLOWS.forEach(fl=>{
  const title=`${fl.ar} — مسار عمل معماري | اكسترود`;
  const tools=(fl.tools||[]).map(t=>Array.isArray(t)?t[0]:t);
  const body=`<main class="wrap">
${crumb([{t:'اكسترود',h:'/'},{t:'مسارات العمل',h:'/flows/'},{t:fl.ar}])}
<h1>${esc(fl.ar)}</h1>
<p class="lede">${esc(fl.lead||'')}</p>
<ul class="meta"><li>المسار <b>${esc(fl.id)}</b></li><li>المستوى <b>${esc(fl.df||'')}</b></li><li>المدة <b>${esc(fl.tm||'')}</b></li><li>الخطوات <b>${fl.steps.length}</b></li></ul>
${fl.goal?`<h2>الهدف</h2><p>${fmt(fl.goal)}</p>`:''}
${tools.length?`<h2>الأدوات</h2><ul class="plain">${(fl.tools||[]).map(t=>Array.isArray(t)?`<li><b>${esc(t[0])}</b> — ${esc(t[1]||'')}</li>`:`<li>${esc(t)}</li>`).join('')}</ul>`:''}
${(fl.inp&&fl.inp.length)?`<h2>المدخلات المطلوبة</h2><ul class="plain">${fl.inp.map(x=>`<li>${fmt(x)}</li>`).join('')}</ul>`:''}
<h2>خطوات المسار</h2>
${fl.steps.map((st,i)=>`<h3>${i+1}. ${esc(st.t||'')}</h3>
${st.d?`<p>${fmt(st.d)}</p>`:''}
${(st.p&&st.p.length)?`<p class="crumb">البرومتات: ${st.p.map(x=>BYN[x]?`<a href="/p/${pad3(x)}/">${esc(BYN[x].t)}</a>`:'').filter(Boolean).join(' · ')}</p>`:''}
${st.out?`<div class="note"><b>المخرج</b><br>${fmt(st.out)}</div>`:''}`).join('')}
${fl.final?`<h2>النتيجة النهائية</h2><p>${fmt(fl.final)}</p>`:''}
${(fl.mist&&fl.mist.length)?`<h2>أخطاء شائعة</h2>${fl.mist.map(m=>Array.isArray(m)?`<h3>${esc(m[0])}</h3><p>${fmt(m[1]||'')}</p>`:`<p>${fmt(m)}</p>`).join('')}`:''}
${(fl.tips&&fl.tips.length)?`<h2>نصائح</h2><ul class="plain">${fl.tips.map(x=>`<li>${fmt(x)}</li>`).join('')}</ul>`:''}
<a class="open" href="/#f-${esc(fl.id)}">افتح المسار في الموقع التفاعلي</a>
</main>`;
  write(`/f/${fl.id}/`,page({title,desc:clean(`${fl.lead||fl.ar} — ${fl.steps.length} خطوات ببرومتات جاهزة.`),path:`/f/${fl.id}/`},body));
  U(`/f/${fl.id}/`,'0.8'); n++;
});
{
  const body=`<main class="wrap wide">
${crumb([{t:'اكسترود',h:'/'},{t:'مسارات العمل'}])}
<h1>مسارات العمل</h1>
<p class="lede">${FLOWS.length} مسار يربط عدة برومتات بالترتيب — من البداية للتسليم، لمهام يعرفها كل معماري.</p>
<ul class="grid">${FLOWS.map(fl=>`<li><a href="/f/${esc(fl.id)}/"><span class="n">مسار ${esc(fl.id)} · ${fl.steps.length} خطوات · ${esc(fl.df||'')}</span><span class="t">${esc(fl.ar)}</span><span class="d">${esc(clean(fl.lead||'',110))}</span></a></li>`).join('')}</ul>
<a class="open" href="/#flows">افتح المسارات في الموقع التفاعلي</a>
</main>`;
  write('/flows/',page({title:'مسارات عمل معمارية جاهزة | اكسترود',desc:`${FLOWS.length} مسار عمل يربط برومتات بالترتيب — من البريف إلى التسليم.`,path:'/flows/'},body));
  U('/flows/','0.9','weekly'); n++;
}

/* ================= صفحات المهام ================= */
TASKS.forEach(t=>{
  const list=LIB.filter(r=>t.s.includes(r.s));
  const body=`<main class="wrap wide">
${crumb([{t:'اكسترود',h:'/'},{t:'المكتبة',h:'/library/'},{t:t.ar}])}
<h1>${esc(t.ar)}</h1>
<p class="lede">${esc(t.d)} — ${list.length} برومت.</p>
<h2>الأقسام داخل هذا المسار</h2>
<ul class="grid">${t.s.map(id=>{const s=SEC.find(x=>x[0]===id);return s?`<li><a href="/s/${esc(id)}/"><span class="n">${esc(id)}</span><span class="t">${esc(s[2])}</span><span class="d">${esc(clean(s[3],100))}</span></a></li>`:''}).join('')}</ul>
<h2>كل البرومتات</h2>
<ul class="plain">${list.map(r=>`<li><a href="/p/${pad3(r.n)}/">${esc(r.t)}</a> — ${esc(clean(r.d,90))}</li>`).join('')}</ul>
<a class="open" href="/#t-${esc(t.id)}">افتح في المكتبة التفاعلية</a>
</main>`;
  write(`/t/${t.id}/`,page({title:`${t.ar} — برومتات معمارية | اكسترود`,desc:clean(`${t.d} — ${list.length} برومت جاهز.`),path:`/t/${t.id}/`},body));
  U(`/t/${t.id}/`,'0.8'); n++;
});

fs.writeFileSync('build/urls.json',JSON.stringify(urls));
console.log('pages:',n);
