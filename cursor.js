// 淡金色光点鼠标：只在真正有鼠标的设备上启用，手机/平板不受影响。
// 由两部分组成：一颗跟手的小亮点 + 一圈慢半拍跟过来的柔光。
(() => {
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const glow = document.createElement("div");
  glow.className = "cursor-glow";
  const dot = document.createElement("div");
  dot.className = "cursor-dot";
  document.body.append(glow, dot);
  document.documentElement.classList.add("has-glow-cursor");

  let x = -100, y = -100, gx = -100, gy = -100, shown = false;

  // 鼠标移到能点的东西上（链接、新闻标题）时，光圈放大
  const clickable = "a, summary, button";

  window.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    x = e.clientX; y = e.clientY;
    if (!shown) {
      gx = x; gy = y; shown = true;
      document.documentElement.classList.add("cursor-on");
    }
    const hot = e.target.closest && e.target.closest(clickable);
    document.documentElement.classList.toggle("cursor-hot", !!hot);
  });
  document.addEventListener("pointerleave", () => {
    shown = false;
    document.documentElement.classList.remove("cursor-on");
  });
  window.addEventListener("pointerdown", () => document.documentElement.classList.add("cursor-down"));
  window.addEventListener("pointerup", () => document.documentElement.classList.remove("cursor-down"));

  function tick() {
    const ease = reduceMotion ? 1 : 0.16;
    gx += (x - gx) * ease;
    gy += (y - gy) * ease;
    dot.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    glow.style.transform = `translate3d(${gx}px, ${gy}px, 0)`;
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();
