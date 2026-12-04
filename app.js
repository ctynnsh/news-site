// 每日问候语：按日期算出固定的一句，同一天刷新不会变，隔天自然换掉。
// 想改的话直接编辑这个列表——加一行就是多一句备选，删一行就是去掉一句。
const GREETINGS = [
  "吃了吗您内？",
  "今天天气怎么样，记得多出去走走。",
  "多喝点水啊",
  "眼睛累了的话，往窗外看看吧",
  "今天也要好好吃饭啊",
  "伸个懒腰转转脖子！",
  "纳尼纳尼",
  "OI！",
  "今天天气咋样？",
  "早饭吃的啥？",
  "看看天空看看云",
  "羊粑粑噜噜啦",
  "乌拉呀哈咦呀哈",
  "坐久了，起来走两步吧。",
  "记得给自己倒杯热水。",
  "肩膀放松，深呼吸一下。",
  "今天也要按时吃饭哦。",
  "午饭想好吃啥了吗？",
  "今天有没有什么开心的小事？",
  "出门的话，记得带上好心情。",
  "抬头看看窗外，今天的天是什么颜色？",
  "今天也辛苦啦。",
  "泡杯茶，慢慢看。",
  "世界很大，十条刚刚好。",
  "先看大事，再忙小事。",
  "五分钟，把今天的世界过一遍。",
  "看完这十条，今天就不算落伍啦。",
  "天下事一眼扫完，剩下的时间留给自己。",
  "读完记得夸夸自己。",
  "嘿，又见面啦！",
  "今日份的世界已送达。",
  "叮咚，您的新闻到了。",
  "摸鱼时间到，看两条吧。",
  "来都来了，看完再走呗。",
  "今天也是元气满满的一天！",
];

function pickGreeting(dateStr) {
  let sum = 0;
  for (let i = 0; i < dateStr.length; i++) sum += dateStr.charCodeAt(i);
  return GREETINGS[sum % GREETINGS.length];
}

function formatDateCN(dateStr) {
  const [y, m, d] = dateStr.split("-");
  return `${y}年${Number(m)}月${Number(d)}日`;
}

// 中新网的两个源算"中国"，其余都算"国际"
function regionLabel(source) {
  return source.includes("中新网") ? "中国" : "国际";
}

const pad2 = (n) => String(n).padStart(2, "0");

// 一条新闻 = 编号 + 一枚由标题生成的小图形 + 标签 + 标题
function renderItem(article, index) {
  const details = document.createElement("details");
  details.className = "item";
  details.style.setProperty("--i", index);

  const summary = document.createElement("summary");

  const num = document.createElement("span");
  num.className = "num";
  num.textContent = pad2(index + 1);

  const glyph = Param.glyphSVG(article.title, 48, 4);
  const glyphWrap = document.createElement("span");
  glyphWrap.className = "glyph-wrap";
  glyphWrap.append(glyph.svg);

  const body = document.createElement("span");
  body.className = "item-body";

  const label = regionLabel(article.source);
  details.classList.add(label === "中国" ? "is-china" : "is-intl");
  const tag = document.createElement("span");
  tag.className = "tag" + (label === "中国" ? " china" : "");
  tag.textContent = label;

  const formula = document.createElement("span");
  formula.className = "formula";
  formula.textContent = `k=${glyph.k} · m=${glyph.m}`;

  const metaTop = document.createElement("span");
  metaTop.className = "item-meta";
  metaTop.append(tag, formula);

  const headline = document.createElement("span");
  headline.className = "headline";
  headline.textContent = article.title;

  body.append(metaTop, headline);

  const chev = document.createElement("span");
  chev.className = "chev";

  summary.append(num, glyphWrap, body, chev);

  const detail = document.createElement("div");
  detail.className = "detail";
  const inner = document.createElement("div");
  inner.className = "detail-inner";

  // summary 字段已经在生成的时候把来源拼进去了（"摘要...【来源】"），这里直接用，不用再拼一次
  const summaryText = document.createElement("p");
  summaryText.className = "summary-text";
  summaryText.textContent = article.summary;

  const metaRow = document.createElement("div");
  metaRow.className = "meta-row";
  const link = document.createElement("a");
  link.className = "read-link";
  link.href = article.link;
  link.target = "_blank";
  link.rel = "noopener";
  link.textContent = "阅读原文 ↗";
  metaRow.append(link);

  inner.append(summaryText, metaRow);
  detail.append(inner);
  details.append(summary, detail);
  return details;
}

// 列表上方的一根"比例尺"：每一格是一条新闻，金色是中国、浅色是国际
function renderRatio(articles) {
  const el = document.getElementById("ratio");
  const cn = articles.filter((a) => regionLabel(a.source) === "中国").length;
  const bar = document.createElement("div");
  bar.className = "ratio-bar";
  articles.forEach((a, i) => {
    const s = document.createElement("span");
    s.className = regionLabel(a.source) === "中国" ? "china" : "";
    s.style.setProperty("--i", i);
    bar.append(s);
  });
  const legend = document.createElement("p");
  legend.className = "ratio-legend";
  legend.innerHTML = `<span>今日 ${articles.length} 条</span><span><b class="dot china"></b>中国 ${cn}</span><span><b class="dot"></b>国际 ${articles.length - cn}</span>`;
  el.append(bar, legend);
}

// 列表出现时依次浮现
function revealOnScroll(selector) {
  const items = document.querySelectorAll(selector);
  if (Param.reduceMotion || !("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("in"));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
    });
  }, { rootMargin: "0px 0px -8% 0px" });
  items.forEach((el) => io.observe(el));
}

function startField(params) {
  const canvas = document.getElementById("field");
  if (!canvas) return;
  const hud = document.getElementById("hud-params");
  Param.initField(canvas, (t) => {
    if (hud) hud.querySelector(".t").textContent = t.toFixed(1);
  });
  Param.setParams(params);
  if (hud) {
    hud.innerHTML =
      `<span>SEED <b>${params.seed.toString(16).slice(0, 6).toUpperCase()}</b></span>` +
      `<span>N <b>${params.count}</b></span>` +
      `<span>中/国际 <b>${params.cn}:${params.count - params.cn}</b></span>` +
      `<span>t <b class="t">0.0</b> s</span>`;
  }
}

async function loadIndexPage() {
  const list = document.getElementById("list");
  const dateEl = document.getElementById("issue-date");
  const greetingEl = document.getElementById("greeting");
  const kickerEl = document.getElementById("kicker");
  const backLink = document.getElementById("back-to-latest");

  const params = new URLSearchParams(location.search);
  const dateParam = params.get("date");

  try {
    const indexRes = await fetch("archive/index.json");
    if (!indexRes.ok) throw new Error(`读取 archive/index.json 失败：${indexRes.status}`);
    const indexData = await indexRes.json();
    if (indexData.dates.length === 0) throw new Error("存档是空的，还没有任何一天的新闻");

    // 没指定日期就看"最新是哪天"：取清单里排第一的日期
    const issueDate = dateParam || indexData.dates[0].date;
    const pos = indexData.dates.findIndex((d) => d.date === issueDate);
    const issueNo = pos >= 0 ? indexData.dates.length - pos : null;

    const res = await fetch(`archive/${issueDate}.json`);
    if (!res.ok) throw new Error(`读取 archive/${issueDate}.json 失败：${res.status}`);
    const data = await res.json();

    dateEl.textContent = formatDateCN(issueDate);
    greetingEl.textContent = pickGreeting(issueDate);
    kickerEl.textContent = issueNo ? `ISSUE No.${String(issueNo).padStart(3, "0")}` : "ISSUE";

    if (dateParam) backLink.hidden = false;

    const cn = data.articles.filter((a) => regionLabel(a.source) === "中国").length;
    startField({
      seed: Param.hash(issueDate),
      count: data.articles.length,
      china: data.articles.length ? cn / data.articles.length : 0.5,
      cn,
    });

    renderRatio(data.articles);
    data.articles.forEach((article, i) => list.appendChild(renderItem(article, i)));
    revealOnScroll(".item");
  } catch (err) {
    console.error(err);
    startField({ seed: 7, count: 10, china: 0.5, cn: 0 });
    dateEl.textContent = "读取失败";
    list.innerHTML = "";
    const p = document.createElement("p");
    p.className = "error-note";
    p.textContent = dateParam
      ? "没找到这一天的存档，可能日期不对，或者这天还没有新闻。"
      : "没读到存档数据，先确认 archive/index.json 和对应日期的文件在不在。";
    list.appendChild(p);
  }
}

async function loadArchivePage() {
  const container = document.getElementById("archive-groups");

  try {
    const res = await fetch("archive/index.json");
    if (!res.ok) throw new Error(`读取 archive/index.json 失败：${res.status}`);
    const data = await res.json();

    startField({ seed: Param.hash(data.dates[0]?.date || "archive"), count: 10, china: 0.5, cn: 0 });

    if (data.dates.length === 0) {
      container.innerHTML = '<p class="error-note">还没有存档，明天再来看看。</p>';
      return;
    }

    const groups = new Map();
    data.dates.forEach((entry) => {
      const monthKey = entry.date.slice(0, 7); // "2026-08"
      if (!groups.has(monthKey)) groups.set(monthKey, []);
      groups.get(monthKey).push(entry);
    });

    groups.forEach((entries, monthKey) => {
      const [y, m] = monthKey.split("-");

      const group = document.createElement("div");
      group.className = "archive-group";

      const monthLabel = document.createElement("p");
      monthLabel.className = "archive-month";
      monthLabel.innerHTML = `<span>${y}</span><b>${Number(m)} 月</b><i>${entries.length} 期</i>`;

      const grid = document.createElement("div");
      grid.className = "archive-grid";

      entries.forEach(({ date, count }) => {
        const a = document.createElement("a");
        a.className = "archive-cell";
        a.href = `index.html?date=${date}`;

        const g = Param.glyphSVG(date, 48, 3);
        const day = document.createElement("span");
        day.className = "archive-date";
        day.textContent = pad2(Number(date.slice(8, 10)));

        const countSpan = document.createElement("span");
        countSpan.className = "archive-count";
        countSpan.textContent = `${count} 条`;

        a.append(g.svg, day, countSpan);
        grid.appendChild(a);
      });

      group.append(monthLabel, grid);
      container.appendChild(group);
    });
    revealOnScroll(".archive-cell");
  } catch (err) {
    console.error(err);
    container.innerHTML = '<p class="error-note">存档清单读取失败，先确认 archive/index.json 在不在。</p>';
  }
}

// 靠页面里有没有对应的元素，判断现在是首页还是往期归档页
if (document.getElementById("list")) {
  loadIndexPage();
}
if (document.getElementById("archive-groups")) {
  loadArchivePage();
}
