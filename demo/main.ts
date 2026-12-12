import DLL from "../src/index.ts";

/** Minimal KUTE.js surface used by the demo (loaded via CDN in index.html). */
declare const KUTE: {
  fromTo(
    target: string | Element,
    from: Record<string, unknown>,
    to: Record<string, unknown>,
    vars?: Record<string, unknown>,
  ): { start(): void };
};

function must<T extends Element>(el: T | null): T {
  if (!el) throw new Error("demo element missing");
  return el;
}

function elementInViewport(element: Element): boolean {
  const rect = element.getBoundingClientRect();
  return (
    rect.bottom >= 0 &&
    rect.right >= 0 &&
    rect.top <= (window.innerHeight || document.documentElement.clientHeight) &&
    rect.left <= (window.innerWidth || document.documentElement.clientWidth)
  );
}

// Seeded picsum URLs: deterministic image per element, and the probe preload
// and the final <img> request share one cacheable URL.
function makeSRC(element: Element, seed: string, size: string): void {
  element.setAttribute("data-src", `https://picsum.photos/seed/${seed}/${size}.jpg`);
}

const fill = must(document.querySelector(".fill"));
const sizeSmall = "900/410";
const avgSize = "980/800";

makeSRC(fill, "dll-cover", "3840/2160");

const testCols1 = must(document.getElementsByClassName("testCol1")[0]);
const itms1 = testCols1.getElementsByTagName("IMG");

for (let i = 0, itl = itms1.length; i < itl; i++) {
  makeSRC(itms1[i], `dll-col1-${i}`, sizeSmall);
}

const testCols2 = must(document.getElementsByClassName("testCol2")[0]);
const itms2 = testCols2.getElementsByTagName("IMG");
makeSRC(testCols2, "dll-col2-bg", avgSize);
for (let i = 0, itl = itms2.length; i < itl; i++) {
  makeSRC(itms2[i], `dll-col2-${i}`, sizeSmall);
}

const testCols3 = must(document.getElementsByClassName("testCol3")[0]);
makeSRC(testCols3, "dll-col3-bg", avgSize);

// some DLL demo
const loader = must(document.getElementsByClassName("page-loader")[0]);
const loaderImg = must(loader.getElementsByTagName("IMG")[0]);

function pageLoadFinished(): void {
  setTimeout(() => {
    KUTE.fromTo(
      loaderImg,
      { opacity: 1 },
      { opacity: 0 },
      { duration: 1500, easing: "linear" },
    ).start();
    must(loader.getElementsByTagName("P")[0]).innerHTML = "Done, now other examples..";
  }, 500);
  setTimeout(() => {
    // play some KUTE tweens
    KUTE.fromTo(
      loader,
      { translate: [0, 0], opacity: 1 },
      { translate: [0, -1000], opacity: 0 },
      { duration: 700, easing: "easingCircularIn" },
    ).start();
    KUTE.fromTo(
      ".site-wrapper",
      { translate: [0, 550], opacity: 0 },
      { translate: [0, 0], opacity: 1 },
      { delay: 700, duration: 1200, easing: "easingCircularInOut" },
    ).start();

    KUTE.fromTo(
      ".cover",
      { opacity: 0 },
      { opacity: 1 },
      { delay: 2000, duration: 2000, easing: "easingCircularIn" },
    ).start();
    KUTE.fromTo(
      ".navbar-wrapper",
      { opacity: 0 },
      { opacity: 1 },
      { delay: 4000, duration: 2000, easing: "linear" },
    ).start();
  }, 3000);
}
DLL(".cover", pageLoadFinished);

// click demo
const btn = must(document.querySelector(".btn"));
function finished(): void {
  btn.innerHTML = "All right!";
}
function callback(): void {
  testCols1.classList.add("loaded");
  const itms = testCols1.getElementsByTagName("IMG");
  const il = itms.length;
  for (let i = 0; i < il; i++) {
    const dl = 350 * i;
    const fn = i === il - 1 ? finished : "";
    KUTE.fromTo(
      itms[i],
      { opacity: 0 },
      { opacity: 1 },
      { delay: dl, duration: 700, easing: "easingCubicOut", onComplete: fn },
    ).start();
  }
  btn.innerHTML = "Animating...";
}
function clickExample(e: Event): void {
  e.preventDefault();
  if (!testCols1.classList.contains("loaded")) {
    btn.innerHTML = "Loading..";
    DLL(testCols1, callback);
  }
}
btn.addEventListener("click", clickExample, false);

// scroll demo
window.addEventListener("scroll", scrollExample, false);

function imgCallback(): void {
  if (!testCols2.classList.contains("loaded")) {
    testCols2.classList.add("loaded");
    const itms = testCols2.getElementsByTagName("IMG");
    const il = itms.length;
    KUTE.fromTo(testCols2, { opacity: 0 }, { opacity: 1 }, { delay: 500, duration: 2000 }).start();

    for (let i = 0; i < il; i++) {
      KUTE.fromTo(
        itms[i],
        { scale: 1.2, opacity: 0 },
        { scale: 1, opacity: 1 },
        { delay: 250 * i + 2500, duration: 500, easing: "easingBackOut" },
      ).start();
    }
  }
}

function videoCallback(): void {
  if (!testCols3.classList.contains("loaded")) {
    testCols3.classList.add("loaded");

    KUTE.fromTo(testCols3, { opacity: 0 }, { opacity: 1 }, { delay: 500, duration: 2000 }).start();

    const itms = testCols3.getElementsByTagName("VIDEO");
    const il = itms.length;
    for (let i = 0; i < il; i++) {
      KUTE.fromTo(
        itms[i],
        { opacity: 0 },
        { opacity: 1 },
        { delay: 250 * i + 2500, duration: 500, easing: "easingBackOut" },
      ).start();
    }
  }
}

function scrollExample(): void {
  if (elementInViewport(testCols2)) {
    DLL(testCols2, imgCallback);
  }

  // VIDEO
  if (elementInViewport(testCols3)) {
    DLL(testCols3, videoCallback);
  }
}
