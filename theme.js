// 主题切换：右上角的小按钮，访客自己选"黑金"还是"丝光"，选了会记住，下次打开还是这个。
// （页面最开始 <head> 里还有一小段代码，在页面画出来之前就把主题套上，避免先闪一下另一种颜色）
(() => {
  const THEMES = [
    { id: "parametric", name: "黑金", color: "#050505" },
    { id: "silk", name: "丝光", color: "#fbfaf7" },
  ];
  const root = document.documentElement;
  const current = () => (root.dataset.theme === "silk" ? "silk" : "parametric");

  function apply(id, save) {
    root.dataset.theme = id;
    if (save) {
      try { localStorage.setItem("yan-theme", id); } catch (e) { /* 隐私模式下存不了，没关系 */ }
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    const t = THEMES.find((x) => x.id === id);
    if (meta && t) meta.setAttribute("content", t.color);
    if (typeof Param !== "undefined") Param.setMode(id === "silk" ? "silk" : "lines");
    document.querySelectorAll(".theme-switch button").forEach((b) => {
      b.setAttribute("aria-pressed", String(b.dataset.theme === id));
    });
  }

  const box = document.createElement("div");
  box.className = "theme-switch";
  box.setAttribute("role", "group");
  box.setAttribute("aria-label", "选择主题");
  THEMES.forEach((t) => {
    const b = document.createElement("button");
    b.type = "button";
    b.dataset.theme = t.id;
    b.innerHTML = `<i class="swatch swatch-${t.id}" aria-hidden="true"></i><span>${t.name}</span>`;
    b.addEventListener("click", () => {
      if (current() === t.id) return;
      // 换主题时整页轻轻淡出淡入，不生硬
      root.classList.add("theme-fading");
      setTimeout(() => {
        apply(t.id, true);
        requestAnimationFrame(() => root.classList.remove("theme-fading"));
      }, 220);
    });
    box.append(b);
  });
  document.body.append(box);
  apply(current(), false);
})();
