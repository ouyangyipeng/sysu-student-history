const fs = require('node:fs');
const path = require('node:path');

global.window = {};
require('./chronicle.js');
const { chapters, events, refs, gallery, preview } = window.CHRONICLE;
const esc = (t) =>
  String(t).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const link = (id) => '<a href="#ref-' + id + '">〔' + id + '〕</a>';
const chName = (k) => '第' + '一二三四五六七八九'[k] + '章';
const toc = chapters
  .map((c, k) => '<a href="#' + c.slug + '">' + chName(k) + '　' + c.range + '　' + esc(c.title) + '</a>')
  .join('\n');
function event(e) {
  const pics = e.pics
    .map((i) => {
      const p = gallery[i];
      return (
        '<figure><a href="' +
        p.file + '?v=3' +
        '"><img loading="lazy" width="' +
        p.w +
        '" height="' +
        p.h +
        '" ' +
        preview(p) +
        ' alt="' +
        esc(p.alt) +
        '"></a><figcaption>' +
        esc(p.alt) +
        '　图源' +
        link(p.source) +
        '</figcaption></figure>'
      );
    })
    .join('');
  return (
    '<article id="event-' +
    e.id +
    '"><small>' +
    esc(e.date) +
    '　·　' +
    esc(e.cat) +
    '　·　' +
    esc(e.topic) +
    '</small><h3>' +
    String(e.id).padStart(2, '0') +
    '　' +
    esc(e.title) +
    '</h3><p>' +
    esc(e.text) +
    '</p>' +
    (pics ? '<div class="images">' + pics + '</div>' : '') +
    '<small>据 ' +
    e.source.map(link).join('') +
    '　<a href="#index">目录 ↑</a></small></article>'
  );
}
const pages = chapters
  .map(
    (c, k) =>
      '<section id="' +
      c.slug +
      '"><h2>' +
      chName(k) +
      '　' +
      esc(c.title) +
      '</h2><p>' +
      c.range +
      '　' +
      esc(c.intro) +
      '</p>' +
      events
        .filter((e) => e.chapter === k)
        .map(event)
        .join('\n') +
      '</section>',
  )
  .join('\n');
const bibliography = Object.keys(refs)
  .sort()
  .map((key) => {
    const x = refs[key],
      name = esc(x.name) + ' · ' + esc(x.title);
    return (
      '<p id="ref-' +
      key +
      '">〔' +
      key +
      '〕' +
      (x.url ? '<a href="' + esc(x.url) + '" rel="noreferrer">' + name + ' ↗</a>' : name) +
      '</p>'
    );
  })
  .join('\n');
fs.writeFileSync(
  path.join(__dirname, 'reading.html'),
  `<!DOCTYPE html>
<html lang="zh-Hans"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>与祖国共奋进，与同学共成长｜静读版</title>
<style>
body{background:#faf8ef;margin:0 auto;width:min(88%,765px);padding:52px 0 115px;color:#243b30;font-family:"PingFang SC","Microsoft YaHei",sans-serif;line-height:1.95;font-size:17px}
a{color:#934225;text-decoration-thickness:1px;text-underline-offset:.24em}h1,h2,h3{font-family:"Songti SC","Noto Serif CJK SC",serif;line-height:1.4;color:#124e3e}h1{font-size:clamp(27px,4vw,42px)}h2{font-size:1.62em;padding:1.4em 0 .2em;border-top:2px solid #164534;margin-top:48px}h3{font-size:1.35em;margin:.6em 0}article{margin-top:28px;border-top:1px solid #beb8a5;padding-top:30px;break-inside:avoid}small,figcaption{font-size:14px;color:#526759}figure{margin:6px 0 15px;flex:1}img{width:100%;max-height:440px;object-fit:contain;height:auto}nav a{display:block;font-size:15px;margin:6px 0}figcaption{line-height:1.5;text-align:center}
.images{display:flex;gap:1em;align-items:center}p{text-align:justify;overflow-wrap:anywhere}aside p{font-size:14px;text-align:left}html{scroll-padding-top:10px}p:target{background:#e4e8d8}
@media(max-width:500px){body{font-size:16px}h2{font-size:1.35em}small,figcaption{font-size:13px}}@media print{body{font-size:12pt}h2{break-before:page}a{text-decoration:none;color:inherit}}
</style></head><body><a href="index.html">← 互动长卷</a>
<h1>与祖国共奋进，与同学共成长</h1><p>中山大学学生会、研究生会大事记　·　1902—2026</p><img alt="当代AI插画，非历史影像" src="swasey-small.webp">
<p><a href="#event-12">1926年</a>，国立广东大学学生会组织随军北伐宣传队，十名同学自愿报名。<br><a href="#event-102">2026年</a>，104名常任代表联系院系，两会的服务驻点覆盖三校区五校园。<br><strong>相隔一百年，中大青年怎样回应时代和同学的需要？</strong></p>
<p>这是一份非官方图文选编。时间从岭南青年会的源流讲起。校史、学运及研支团均为历史背景，不能据此推定两会的创立日期或组织继承关系。学生会早期名称依据同时期资料，研究生会创会年份尚待核实。部分当代条目取自工作记录，详见<a href="#references">材料目录</a>。</p>
<nav id="index">${toc}</nav>${pages}
<h2>下一页，我们一起写</h2><p>从同学中来，到同学中去。把青春写在祖国需要的地方。</p>
<aside id="references"><h2>材料与图源</h2><p>历史图像和报道权利归原作者及收藏单位。封面是以怀士堂实景为参考的当代 AI 插画，无史料用途。校内材料仅列题名。可返回<a href="index.html#notes">编记</a>查看材料取舍。</p>${bibliography}</aside>
<p><a href="#index">回到目录 ↑</a></p></body></html>\n`,
);
