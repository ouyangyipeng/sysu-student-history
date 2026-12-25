(() => {
  'use strict';
  const { events, chapters, refs, guide, gallery, editions, preview } = window.CHRONICLE;
  const $ = (s) => document.querySelector(s);
  const all = (s) => Array.from(document.querySelectorAll(s));
  const esc = (v) =>
    String(v).replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
    );
  const digits = (i, n = 2) => String(i).padStart(n, '0');
  const cn = '一二三四五六七八九';
  const panel = $('#panel'),
    light = $('#lightbox'),
    body = $('#panelBody'),
    story = $('#story'),
    extra = $('#extra');
  const meta = document.title;
  const ext = (url, t) => '<a target="_blank" rel="noreferrer noopener" href="' + esc(url) + '">' + t + ' ↗</a>';
  const icons = {
    read: '<path d="M12 6c-3-2.5-6.5-3-10-2v15c3.5-1 7-.5 10 2 3-2.5 6.5-3 10-2V4c-3.5-1-7-.5-10 2zm0 0v15"/>',
    zoom: '<path d="M14 4h6v6M4 14v6h6M20 4l-6 6M4 20l6-6"/>',
    link: '<path d="M9 14.7a5.1 5.1 0 0 0 7.2.1l4-4a5.1 5.1 0 0 0-7.2-7.2l-2.3 2.3m2.9 3.4a5.1 5.1 0 0 0-7.2-.1l-3.6 4a5.1 5.1 0 0 0 7.2 7.2l2-2.1"/>',
  };
  const icon = (k) => '<svg aria-hidden="true" viewBox="0 0 24 24">' + icons[k] + '</svg>';
  const types = ['全部', '学生会', '研究生会', '两会合作', '校史与学运'];
  const typeLabels = ['全部', '学生会', '研究生会', '两会', '校史学运'];
  const match = (e, i) =>
    !i || e.cat === types[i] || (i <= 3 && e.cat === '两会') || (i === 4 && ['校史', '学运'].includes(e.cat));
  let page = 'story',
    filter = 0,
    photoFilter = -1,
    focusPhoto = 0,
    current = -1,
    visible = [],
    scrolled = false;
  const features = {
    5: ['1918', '广州学生在跨校联合中相遇'],
    16: ['21', '所学校', '齐聚中大礼堂'],
    24: ['约', '200', '名学生', '奔赴东江'],
    28: ['第', '372', '号', '校报重新用起《日报》的名字'],
    41: ['17', '届', '2001年春的校研究生会'],
    48: ['18,000', '份', '2012年《中大研究生》每期发行量'],
    56: ['第', '40', '次', '中山大学学生代表大会'],
    60: ['85 → 24', '组', '从报名到东校区决赛'],
    62: ['14', '位同学', '与校长同桌吃午饭'],
    68: ['1/3', '代表联名', '2014年章程规定的最低联名比例'],
    74: ['34', '个学院', '31场跨学科学术活动'],
    85: ['39', '场', '截至2022年4月，服务72个培养单位'],
    95: ['77', '个学生组织申报', '34场活动落地五校园'],
    100: ['5,000+', '名同学', '三校区五校园共享活动资讯'],
    106: ['3,748', '名同学', '2,617名本科生与1,131名研究生'],
    109: ['54', '个学生组织', '共同参与七个品牌的活动实施'],
  };
  function water() {
    const bank = Array.from(
      { length: 18 },
      (_, i) =>
        '<path d="M-14 ' +
        (236 - i * 5) +
        ' Q55 ' +
        (142 - i * 6) +
        ' 154 ' +
        (207 - i * 4) +
        ' T358 ' +
        (227 - i * 2) +
        ' T632 ' +
        (273 - i * 1.5) +
        '"/>',
    ).join('');
    return (
      '<svg class="water" viewBox="0 0 1280 240" preserveAspectRatio="none" aria-hidden="true"><g stroke-width=".7">' +
      bank +
      '<g transform="translate(1280 240) scale(-1 -1)">' +
      bank +
      '</g></g></svg>'
    );
  }
  function feature(id) {
    if (id === 108) {
      return (
        '<aside class="bars"><b>联络员列席院系代表大会</b>' +
        [78, 89]
          .map(
            (count, i) =>
              '<div>' + (2025 + i) + ' 年<i style="width:' + count + '%"></i><em>' + count + ' 场</em></div>',
          )
          .join('') +
        '</aside>'
      );
    }
    if (!features[id]) return '';
    let parts = features[id].slice(),
      label = parts.pop();
    return (
      '<aside class="bannerData"><strong>' +
      parts.map((v) => (/[0-9%]/.test(v) ? esc(v) : '<span>' + esc(v) + '</span>')).join('') +
      '</strong><small>' +
      esc(label) +
      '</small><i class="under"></i></aside>'
    );
  }
  function picbutton(n) {
    const p = gallery[n];
    return (
      '<button class="enlarge" style="--iw:' +
      p.w +
      ';--ih:' +
      p.h +
      ';--aspect:' +
      p.w / p.h +
      '" data-img="' +
      n +
      '" aria-label="放大查看' +
      esc(p.alt) +
      '"><img width="' +
      p.w +
      '" height="' +
      p.h +
      '" ' +
      preview(p) +
      ' alt="' +
      esc(p.alt) +
      '" loading="lazy" decoding="async"><span class="zoom">' +
      icon('zoom') +
      '</span></button>'
    );
  }
  function photo(e) {
    return (
      '<figure class="photoBlock"><div class="pictureSet ' +
      (e.pics.length > 1 ? 'pair' : '') +
      '">' +
      e.pics.map(picbutton).join('') +
      '</div><figcaption>' +
      esc(e.caption) +
      '</figcaption></figure>'
    );
  }
  const echoes = {
    7: [4, '看怀士堂'],
    9: [15, '后来，惺亭建成'],
    11: [14, '毕磊的周刊'],
    12: [110, '一百年后'],
    15: [69, '86年后的惺亭'],
    25: [30, '再看学生护校'],
    28: [32, '校报里的暑假'],
    43: [46, '后来，他们组了乐队'],
    47: [93, '25年后的信'],
    48: [61, '研会生活部'],
    50: [93, '西藏来信'],
    55: [99, '再看志愿者'],
    62: [73, '提案的下文'],
    69: [15, '惺亭的由来'],
    73: [77, '提案走出会场'],
    74: [79, '走进一场沙龙'],
    77: [60, '回到提案答辩台'],
    85: [91, '走向全国'],
    87: [104, '走进连州'],
    93: [47, '回到1999年'],
    97: [104, '第二年夏天'],
    102: [108, '走进院系会场'],
    104: [97, '第一次出发'],
    106: [109, '院系来揭榜'],
    108: [96, '回看上一年'],
    110: [12, '回到1926年'],
  };
  function echo(e) {
    const v = echoes[e.id];
    return v
      ? '<a class="echo" href="#event-' + v[0] + '">' + v[1] + ' ↗</a>'
      : '<span class="endtopic">' + esc(e.topic) + '</span>';
  }
  function item(e, i) {
    const id = 'event-' + e.id,
      images = e.pics.length ? photo(e) : feature(e.id);
    const tag = { 校史: '校史', 学运: '学生运动', 学生会: '学生会', 研究生会: '研究生会', 两会: '两会' }[e.cat];
    return (
      '<article class="event ' +
      (i % 2 ? 'reverse ' : '') +
      (images ? '' : 'lean') +
      '" id="' +
      id +
      '"><i class="dot"></i><div class="copy"><div class="meta"><time>' +
      esc(e.date) +
      '</time><small>' +
      tag +
      '</small></div>' +
      '<h3><span class="number">' +
      digits(e.id) +
      '</span><a href="#' +
      id +
      '">' +
      esc(e.title) +
      '</a></h3><p>' +
      esc(e.text) +
      '</p>' +
      '<div class="by"><button data-source="' +
      e.id +
      '">' +
      icon('read') +
      '出处 ' +
      e.source.length +
      '</button><button data-copy="' +
      id +
      '" aria-label="复制本条链接">' +
      icon('link') +
      '链接</button>' +
      echo(e) +
      '</div></div>' +
      images +
      '</article>'
    );
  }
  function render() {
    let count = 0;
    const groups = chapters.map((ch, k) => events.filter((e) => e.chapter === k && match(e, filter)));
    $('#eras').innerHTML = chapters
      .map(
        (c, i) =>
          '<a href="#' +
          c.slug +
          '" aria-label="第' +
          cn[i] +
          '章，' +
          c.title +
          '" ' +
          (!groups[i].length ? 'tabindex="-1" aria-disabled="true" class="disabled"' : '') +
          '>' +
          c.range.slice(0, 4) +
          '</a>',
      )
      .join('');
    $('#flow').innerHTML = chapters
      .map((c, i) => {
        const g = groups[i];
        count += g.length;
        return g.length
          ? '<section class="chapter" id="' +
              c.slug +
              '"><div class="opener">' +
              water() +
              '<div><div class="plate"><b>第' +
              cn[i] +
              '章</b>' +
              c.range +
              '</div><h2>' +
              c.title +
              '</h2><p>' +
              c.intro +
              '</p></div></div><div class="braid">' +
              g.map(item).join('') +
              '</div></section>'
          : '';
      })
      .join('');
    visible = all('.chapter');
    current = -1;
    $('#selection').hidden = !filter;
    $('#selection').innerHTML =
      '<span>' + types[filter] + ' · ' + count + ' 则</span><button data-filter="0">查看全部 ×</button>';
    $('#pick span').textContent = typeLabels[filter];
    $('#pick').classList.toggle('on', !!filter);
  }
  function refList(ids) {
    return (
      '<ol class="sourceList">' +
      ids
        .map((key) => {
          const r = refs[key],
            t = '<small>' + esc(r.name) + '</small>' + esc(r.title);
          return '<li><code>' + key + '</code>' + (r.url ? ext(r.url, t) : '<span>' + t + '</span>') + '</li>';
        })
        .join('') +
      '</ol>'
    );
  }
  function notes() {
    const list = Object.keys(refs).sort(),
      web = list.filter((x) => refs[x].url),
      print = list.filter((x) => !refs[x].url);
    return (
      '<div class="notes">' +
      heading(
        '编记与图源',
        '史料与编记',
        '这是一份个人整理的公开阅读稿。时间线从与今天中大有渊源的学生组织讲起，沿学校、学生会、研究生会三条线索展开。资料截至2026年12月25日。',
      ) +
      '<h3>从哪一年算起？</h3><p>卷首的1902年是岭南青年会的源流。广东高师、岭南大学、医学各校的学生团体，广州学联、战时社团、地下学联及研究生支教团都有各自的历史。它们按“校史”“学生运动”等类别同框呈现。学校的合并与迁址，不能用来证明各组织之间有制度上的直接继承关系。</p>' +
      '<p>2018年全国学联的风采展以94年回顾中大学生会。校庆网在1925、1926年明确记载国立广东大学学生会的活动，1927年可见中山大学学生会的名称。本稿保留这组证据，尚未找到1924年创会章程或选举记录，未把“国立广东大学学生自治会”写成已定的初名。</p>' +
      '<p>关于毕磊，学校大事记在1925年6月的条目中用了学生会主席的称谓，广州农讲所旧址纪念馆的传记则将其当选写在同年9月之后。正文分述参与游行与当选两事，不指定就任月日。</p>' +
      '<p>研会的年代取自第十七届成员来信、2011年和2012年的研会介绍。2011年材料称已有二十六年历史，2016年又称已有三十二年历史。因计年口径有异，起点暂记为20世纪80年代中期。原始成立文件和首届研代会记录仍待补证。</p>' +
      '<details class="noteGroup"><summary>查看组织沿革依据</summary>' +
      refList([...new Set([...guide.time, ...guide.person, ...guide.graduate, ...guide.history])]) +
      '</details>' +
      '<h3>哪些地方留了空白？</h3><p>学代会、研代会和学生会、研究生会分别按大会与任期记录。不把“届”换算成年份，不将预通知等同于会议实录。1950年的称谓据校报研究转述。上世纪五十至七十年代、研会初创时期的组织档案仍不连续，相关章节保留校园生活与学生实践作为背景。</p>' +
      '<p>“十大提案”在2012年媒体报道中追溯到2001年，2016年校方报道则写作2008年起。本稿只列有同期记录的活动。2026年部分故事参考两会留存的工作小结与12月年度报告修订稿。各版项目立项总数不一，未列全年总量。卷首的1926年与2026年分别对应第12条、第102条和第107条。</p>' +
      '<details class="noteGroup"><summary>查看提案与代表制度资料</summary>' +
      refList([...guide.voice, ...guide.bb, ...guide.office, ...guide.seats]) +
      '</details>' +
      '<h3>图像与使用说明</h3><p>正文的' +
      gallery.length +
      '幅图片取自标注的公开报道及校史资料。在线版按显示尺寸加载预览，点开可查看大图、题注和图源。图像保留原始比例，受原件清晰度限制。档案题名和历史用语按原件或原始图注转述。封面为参照' +
      ext(refs[guide.art[0]].url, '怀士堂北面实景') +
      '生成的当代AI插画，不能作为历史影像引用。</p>' +
      '<p>本页未获得学校官方审定，不代表学校或学生组织发布。原图权利归原作者或收藏单位，转载前请向相关权利人确认。欢迎通过' +
      ext('https://github.com/ouyangyipeng/sysu-student-history/issues', '项目反馈页') +
      '提供公开史料、勘误或图片权益反馈，请注明条目编号，勿公开个人隐私。</p>' +
      '<h3>材料索引</h3><p>每个条目的“出处”列出相应材料，编号与下方索引对应。资料页或新闻索引可能随站点维护发生变化。</p>' +
      '<details class="noteGroup"><summary>公开来源 · ' +
      web.length +
      ' 项</summary>' +
      refList(web) +
      '</details><details class="noteGroup"><summary>文史书目与留存材料 · ' +
      print.length +
      ' 项，列题名</summary>' +
      refList(print) +
      '</details>' +
      '<p class="hint">书法标题使用 Ma Shan Zheng，依 ' +
      ext('OFL.txt', 'SIL 开源字体授权') +
      ' 使用。全站不设第三方追踪。</p></div>'
    );
  }
  function heading(k, h, s) {
    return (
      '<div class="kicker">' + k + '</div><h2 class="page-title">' + h + '</h2><p class="intro-text">' + s + '</p>'
    );
  }
  function terms() {
    const col = (t, links) =>
      '<td>' +
      (t
        ? esc(t) + links.map((x) => ext(refs[x].url, '〔' + x + '〕')).join('')
        : '<span aria-label="未收录">—</span>') +
      '</td>';
    return (
      heading(
        '组织沿革 · 年份索引',
        '历届对照',
        '同一年里，学生会与研究生会各自走到了哪一届？表中带日期的是可核实的历史节点。仅能查到任职记录、后届回顾或筹备材料的，在对应栏中注明。点击方括号中的编号可查看出处。',
      ) +
      '<div class="tablebox"><table class="termlist"><thead><tr><th>年份</th><th>学生会<span> · </span><br>学代会</th><th>研究生会<span> · </span><br>研代会</th></tr></thead><tbody>' +
      editions
        .map(([y, a, u, b, v]) => '<tr><th scope="row">' + y + '</th>' + col(a, u) + col(b, v) + '</tr>')
        .join('') +
      '</tbody></table></div>' +
      '<p class="table-note">横线表示暂缺对应资料。1950年沿用当年报道的“第二次代表大会”称谓，未与后来的大会届次连算。2013、2017年见同届第二任期。2025年、2026年两会的代表大会日期均据中山大学新闻网报道。<a href="#notes">阅读编记 ↗</a></p>'
    );
  }
  function album() {
    return (
      heading('校史照片 · 报刊 · 现场', '影像册', '沿照片和文献重读这段历史。点击图片放大，点击年份回到故事。') +
      '<div class="albumIndex">' +
      ['全部影像', ...chapters.map((c) => c.short)]
        .map(
          (t, i) =>
            '<button data-album="' +
            (i - 1) +
            '" aria-pressed="' +
            (i - 1 === photoFilter) +
            '">' +
            t +
            '</button>',
        )
        .join('') +
      '</div><div class="album">' +
      gallery
        .map((p, n) => {
          const e = events[p.event - 1];
          return photoFilter >= 0 && e.chapter !== photoFilter
            ? ''
            : '<figure class="mini">' +
                picbutton(n) +
                '<figcaption><a href="#event-' +
                p.event +
                '">' +
                e.date +
                ' · ' +
                e.topic +
                ' ↗</a><strong>' +
                esc(p.alt) +
                '</strong></figcaption></figure>';
        })
        .join('') +
      '</div>'
    );
  }
  function showPanel(title, content) {
    $('#panelTitle').textContent = title;
    body.innerHTML = content;
    body.scrollTop = 0;
    if (!panel.open) panel.showModal();
    body.scrollTop = 0;
  }
  function showDetails(id) {
    const e = events[id - 1];
    const credit = e.pics.length
      ? '<p class="hint">图片出处 ' +
        e.pics.map((k) => '〔' + gallery[k].source + '〕' + esc(refs[gallery[k].source].name)).join('、') +
        '。可点击图片查看单图出处。</p>'
      : '';
    showPanel(
      digits(id) + '　' + e.title,
      '<p class="hint">' +
        e.date +
        '　／　' +
        e.topic +
        '</p>' +
        refList(e.source) +
        credit +
        '<div class="noteMeta"><a href="#notes">关于史料与用图 ↗</a></div>',
    );
  }
  function showPicture(num) {
    focusPhoto = num;
    const p = gallery[num],
      e = events[p.event - 1],
      r = refs[p.source];
    $('#picture').innerHTML =
      '<img src="' +
      (p.file.startsWith('data:') ? p.file : p.file + '?v=3') +
      '" alt="' +
      esc(p.alt) +
      '"><p>' +
      esc(p.alt) +
      '</p><aside><a href="#event-' +
      e.id +
      '">' +
      e.date +
      ' · ' +
      esc(e.title) +
      ' ↗</a>' +
      ext(r.url, '图源 · ' + esc(r.name)) +
      '</aside>';
    $('#pictureNo').textContent = digits(num + 1) + ' / ' + gallery.length;
    if (!light.open) light.showModal();
  }
  function flip(step) {
    showPicture((focusPhoto + step + gallery.length) % gallery.length);
  }
  function sections(menu = false) {
    const menuItems = menu
      ? '<div class="panelList"><a href="#timeline">时间长卷</a><a href="#photos">影像册</a><a href="#terms">历届对照</a><a href="#notes">史料与编记</a></div><p class="hint">九个篇章</p>'
      : '';
    showPanel(
      menu ? '目录' : '选择篇章',
      menuItems +
        '<div class="panelList">' +
        chapters
          .map((c, k) =>
            !events.some((e) => e.chapter === k && match(e, filter))
              ? ''
              : '<a href="#' +
                c.slug +
                '"><span>' +
                c.range +
                '</span>' +
                c.title +
                '<small>' +
                events.filter((e) => e.chapter === k && match(e, filter)).length +
                ' 则</small></a>',
          )
          .join('') +
        '</div>',
    );
  }
  function filters() {
    showPanel(
      '按组织阅读',
      '<p class="hint">学生会和研究生会的阅读线索都包括两会合作项目。校史与学运单列，方便区分不同组织。</p><div class="panelList">' +
        types
          .map(
            (t, k) =>
              '<button data-filter="' +
              k +
              '" class="' +
              (k === filter ? 'active' : '') +
              '">' +
              t +
              '<i>' +
              events.filter((e) => match(e, k)).length +
              ' 则 ' +
              (k === filter ? ' ✓' : '') +
              '</i></button>',
          )
          .join('') +
        '</div>',
    );
  }
  function results() {
    const q = $('#query').value.trim().toLowerCase(),
      words = q.split(/\s+/);
    const hits = q
      ? events.filter((e) =>
          words.every((s) =>
            [
              e.date,
              e.title,
              e.topic,
              e.cat,
              e.text,
              e.caption,
              e.text.includes('研究生代表大会') ? '研代会' : '',
              e.text.includes('学生代表大会') ? '学代会' : '',
              '#' + e.id,
            ]
              .join(' ')
              .toLowerCase()
              .includes(s),
          ),
        )
      : [7, 10, 15, 28, 43, 48, 62, 69, 91, 109].map((id) => events[id - 1]);
    const highlight = (s) =>
      q && s.toLowerCase().includes(q) ? esc(s).replaceAll(esc(q), '<mark>' + esc(q) + '</mark>') : esc(s);
    $('#hits').innerHTML =
      '<div class="resultCount">' +
      (q
        ? hits.length
          ? '找到 ' + hits.length + ' 则故事'
          : '没有匹配的记录，试试其他年份、人物或组织名。'
        : '选读') +
      '</div><div class="matchList">' +
      hits
        .map(
          (e) =>
            '<a href="#event-' +
            e.id +
            '"><span>' +
            e.date +
            '</span><div><strong>' +
            esc(e.title) +
            '</strong><p>' +
            highlight(e.text) +
            '</p></div></a>',
        )
        .join('') +
      '</div>';
  }
  function search() {
    showPanel(
      '查找故事',
      '<input id="query" type="search" aria-label="查找故事" placeholder="输入年份、人物、活动或地点" autocomplete="off"><div class="shortcut">' +
        ['学代会', '研代会', '惺亭', '毕磊', '中山医', '职面未来']
          .map((t) => '<button data-query="' + t + '">' + t + '</button>')
          .join('') +
        '</div><div id="hits" aria-live="polite"></div>',
    );
    $('#query').oninput = results;
    results();
    $('#query').focus();
  }
  function scrollState() {
    scrolled = false;
    const y = window.scrollY,
      max = document.documentElement.scrollHeight - innerHeight;
    $('#progress').style.transform = 'scaleX(' + (max > 0 ? Math.max(0, Math.min(1, y / max)) : 0) + ')';
    $('#up').hidden = y < 730;
    if (page !== 'story') return;
    const threshold = $('#mast').offsetHeight + $('.sectionNav').offsetHeight + innerHeight * 0.16;
    let found = visible[0];
    for (const c of visible) {
      if (c.getBoundingClientRect().top > threshold) break;
      found = c;
    }
    if (!found || current === found.id) return;
    current = found.id;
    for (const a of all('.eras a')) {
      if (a.hash === '#' + current) {
        a.setAttribute('aria-current', 'location');
        const wrap = $('#eras'),
          off = a.getBoundingClientRect().left - wrap.getBoundingClientRect().left;
        if (off < 0 || off + a.offsetWidth > wrap.clientWidth - 3)
          wrap.scrollLeft += off - (wrap.clientWidth - a.offsetWidth) / 2;
      } else a.removeAttribute('aria-current');
    }
  }
  function route() {
    if (panel.open) panel.close();
    if (light.open) light.close();
    let hash = location.hash.slice(1),
      dest = ['photos', 'terms', 'notes'].includes(hash) ? hash : 'story';
    if (dest === 'photos' && page !== dest) photoFilter = -1;
    if (hash === 'top' && filter) {
      filter = 0;
      render();
    }
    page = dest;
    story.hidden = page !== 'story';
    extra.hidden = !story.hidden;
    if (story.hidden) {
      extra.innerHTML = { photos: album, terms, notes }[page]();
      document.title = $('.page-title').textContent + '｜中大学研会大事记';
      scrollTo(0, 0);
    } else {
      document.title = meta;
      extra.replaceChildren();
      let target = document.getElementById(hash);
      if (
        filter &&
        (!target ||
          target.closest('[hidden]') ||
          (target?.classList.contains('chapter') && !target.children.length))
      ) {
        filter = 0;
        render();
        target = document.getElementById(hash);
      }
      if (target && target.matches('.chapter,.event,#timeline')) target.scrollIntoView({ block: 'start' });
      else scrollTo(0, 0);
    }
    all('.bar nav a').forEach((a) =>
      a.dataset.page === page ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'),
    );
    scrollState();
  }
  function nav(hash) {
    if (location.hash === hash) route();
    else location.hash = hash;
  }
  function closeDialogs(e) {
    if (!e.target.matches('.close,dialog')) return;
    const d = e.target.closest('dialog');
    if (d) d.close();
  }
  document.addEventListener('click', async (ev) => {
    const a = ev.target.closest('button, a');
    if (!a) {
      closeDialogs(ev);
      return;
    }
    const d = a.dataset;
    if (a.matches('a[href^="#"]') && !a.matches('.skip') && !ev.ctrlKey && !ev.metaKey) {
      ev.preventDefault();
      nav(a.hash);
      return;
    }
    if (a.classList.contains('close')) {
      a.closest('dialog').close();
      return;
    }
    if (a.id === 'menu' || a.id === 'contents') sections(a.id === 'menu');
    else if (a.id === 'pick') filters();
    else if (a.id === 'search') search();
    else if (a.id === 'up')
      scrollTo({
        top: 0,
        behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
      });
    else if (d.query) {
      $('#query').value = d.query;
      results();
      $('#query').focus();
    } else if (d.source) showDetails(Number(d.source));
    else if (d.img !== undefined) showPicture(Number(d.img));
    else if (a.id === 'prev' || a.id === 'next') flip(a.id === 'prev' ? -1 : 1);
    else if (d.album !== undefined) {
      const y = $('.albumIndex').getBoundingClientRect().top;
      photoFilter = Number(d.album);
      extra.innerHTML = album();
      scrollBy(0, $('.albumIndex').getBoundingClientRect().top - y);
    } else if (d.filter !== undefined) {
      let preserve = current;
      filter = Number(d.filter);
      if (panel.open) panel.close();
      render();
      if (!filter || scrollY < $('.hero').offsetHeight || !visible.some((c) => c.id === preserve))
        preserve = 'timeline';
      const valid = visible.some((c) => c.id === preserve);
      nav(valid ? '#' + preserve : '#timeline');
    } else if (d.copy) {
      const url = new URL('#' + d.copy, location.href);
      if (location.protocol === 'file:')
        url.href = 'https://ouyangyipeng.github.io/sysu-student-history/#' + d.copy;
      try {
        await navigator.clipboard.writeText(url.href);
        const original = a.innerHTML;
        a.textContent = '已复制';
        setTimeout(() => {
          a.innerHTML = original;
        }, 1600);
      } catch {
        showPanel(
          '复制本条链接',
          '<p class="hint">选中下方链接即可复制。</p><input id="query" readonly aria-label="条目链接" value="' +
            esc(url.href) +
            '">',
        );
        $('#query').select();
      }
    }
  });
  document.addEventListener('keydown', (e) => {
    if (light.open) {
      if (e.key === 'ArrowLeft') flip(-1);
      if (e.key === 'ArrowRight') flip(1);
    } else if (!panel.open && e.key === '/' && !e.ctrlKey && !e.metaKey) {
      e.preventDefault();
      search();
    }
  });
  let touchX = 0;
  light.addEventListener(
    'touchstart',
    (e) => {
      touchX = e.touches.length === 1 ? e.touches[0].clientX : 0;
    },
    { passive: true },
  );
  light.addEventListener(
    'touchend',
    (e) => {
      let diff = touchX - e.changedTouches[0].clientX;
      if (
        touchX &&
        Math.abs(diff) > 65 &&
        !e.touches.length &&
        (!window.visualViewport || window.visualViewport.scale === 1)
      )
        flip(diff > 0 ? 1 : -1);
    },
    { passive: true },
  );
  $('#panelBody').addEventListener('click', (e) => {
    if (e.target.closest('a[href^="#"]')) panel.close();
  });
  addEventListener('hashchange', route);
  addEventListener(
    'scroll',
    () => {
      if (!scrolled) {
        scrolled = true;
        requestAnimationFrame(scrollState);
      }
    },
    { passive: true },
  );
  addEventListener('resize', scrollState);
  history.scrollRestoration = 'manual';
  render();
  route();
})();
