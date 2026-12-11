const fs=require('fs');
const SITE='https://extrudearch.com';
const esc=s=>String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const attr=s=>esc(s).replace(/\s+/g,' ').trim();
const pad3=n=>String(n).padStart(3,'0');
// نص وصفي نظيف لوسم description
const clean=(s,max=155)=>{let t=String(s||'').replace(/\*\*/g,'').replace(/\s+/g,' ').trim();
  if(t.length<=max)return t; t=t.slice(0,max-1); const i=t.lastIndexOf(' '); return (i>60?t.slice(0,i):t)+'…';};
function fmtFactory(BYN){
  return s=>esc(s).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>')
    .replace(/\[\[P(\d+)\]\]/g,(m,n)=>BYN[n]?`<a href="/p/${pad3(n)}/">${esc(BYN[n].t)}</a>`:'');
}
const BOOT='<script>try{var t=localStorage.getItem("extrude-theme");if(t)document.documentElement.setAttribute("data-theme",t)}catch(e){}</script>';
const FONTS='<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;500;700;800&family=IBM+Plex+Mono:wght@400;500&display=swap" rel="stylesheet">';
function head({title,desc,path,img}){
  const url=SITE+path, im=img?(img.startsWith('http')?img:SITE+'/'+img.replace(/^\//,'')):SITE+'/share.jpg';
  return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${BOOT}
<title>${esc(title)}</title>
<meta name="description" content="${attr(desc)}">
<link rel="canonical" href="${esc(url)}">
<meta name="theme-color" content="#0f1012">
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" type="image/png" sizes="32x32" href="/img/favicon-32.png">
<link rel="icon" type="image/png" sizes="16x16" href="/img/favicon-16.png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<meta property="og:type" content="article">
<meta property="og:site_name" content="اكسترود EXTRUDE">
<meta property="og:locale" content="ar_SA">
<meta property="og:url" content="${esc(url)}">
<meta property="og:title" content="${attr(title)}">
<meta property="og:description" content="${attr(desc)}">
<meta property="og:image" content="${esc(im)}">
<meta name="twitter:card" content="summary_large_image">
${FONTS}
<link rel="stylesheet" href="/page.css">
</head>
<body>`;
}
const NAV=`<header class="pnav"><div class="in">
<a class="pbrand" href="/">EXTRUDE</a>
<nav aria-label="أقسام الموقع">
<a href="/library/">المكتبة</a><a href="/sections/">الأقسام</a><a href="/flows/">مسارات العمل</a><a href="/files/">الملفات</a><a href="/kit/">العدّة</a><a href="/res/">الموارد</a><a href="/learn/">الكورسات</a>
</nav></div></header>`;
const FOOT=`<footer class="pfoot"><div class="in">
<p class="sig">اكسترود يحلّك الموضوع</p>
<p>مكتبة ومرجع للمعماريين وطلاب العمارة — برومتات وأدوات وملفات وكورسات. إعداد <a href="https://www.instagram.com/habeeb_fa/" rel="me">حبيب الأحمر</a>.</p>
<p><a href="/">الصفحة الرئيسية</a> · <a href="/library/">المكتبة كاملة</a> · <a href="https://t.me/habeeb_studio">قناة التليقرام</a></p>
</div></footer>
</body>
</html>`;
function page(meta,body){return head(meta)+NAV+body+FOOT}
function crumb(parts){
  return `<nav class="crumb" aria-label="المسار">`+parts.map((p,i)=>
    (p.h?`<a href="${esc(p.h)}">${esc(p.t)}</a>`:`<span>${esc(p.t)}</span>`)+(i<parts.length-1?' <span>/</span> ':'')
  ).join('')+`</nav>`;
}
function write(rel,html){
  const dir='./'+rel.replace(/^\//,'').replace(/\/$/,'');
  fs.mkdirSync(dir,{recursive:true});
  fs.writeFileSync(dir+'/index.html',html);
}
module.exports={SITE,esc,attr,pad3,clean,fmtFactory,head,NAV,FOOT,page,crumb,write};
