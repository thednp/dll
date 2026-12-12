import { afterEach, describe, expect, test, vi } from "vite-plus/test";
import bundleCode from "../dist/index.js?raw";
import DLL from "../src/index.ts";
import BrowserDLL from "../src/browser.ts";
import loadMedia from "../src/loadMedia.ts";
import getMediaElements from "../src/getMediaElements.ts";
import dataSRC from "../src/dataSRC.ts";
import { version } from "../src/version.ts";
import { isImage, isSource, isVideo } from "../src/utils.ts";
import pkg from "../package.json" with { type: "JSON" };

type CreateElementFn = (tagName: string, options?: ElementCreationOptions) => HTMLElement;

/**
 * `loadMedia` preloads through a detached probe element created with
 * `document.createElement` and swaps the real `src` in on its `load` event.
 * happy-dom never fires that event itself, so tests capture the probes and
 * dispatch the event manually — mirroring what a browser would do.
 */
function captureCreatedElements() {
  const created: HTMLElement[] = [];
  const original = document.createElement.bind(document) as CreateElementFn;
  const spy = vi.spyOn(document, "createElement").mockImplementation(((tagName: string) => {
    const el = original(tagName);
    created.push(el);
    return el;
  }) as never);
  return {
    created,
    probes: (tag: string) => created.filter((el) => el.tagName === tag),
    fire: (el: HTMLElement, type: string) => el.dispatchEvent(new window.Event(type)),
    restore: () => spy.mockRestore(),
  };
}

afterEach(() => {
  vi.restoreAllMocks();
  document.body.innerHTML = "";
});

describe("DLL", () => {
  test("default export is a function", () => {
    expect(typeof DLL).toBe("function");
  });

  test("browser entry re-exports the default callable", () => {
    expect(BrowserDLL).toBe(DLL);
  });

  test("exports the package version and data-src constant", () => {
    expect(version).toBe(pkg.version);
    expect(dataSRC).toBe("data-src");
  });

  test("loads a single image on probe load and fires the callback", () => {
    document.body.innerHTML = `<div id="c"><img id="t" data-src="pic.jpg" alt=""></div>`;
    const { probes, fire } = captureCreatedElements();
    const callback = vi.fn();

    DLL("#c", callback);

    const target = document.querySelector("#t") as HTMLImageElement;
    expect(target.getAttribute("src")).toBeNull();
    expect(callback).not.toHaveBeenCalled();

    fire(probes("IMG")[0], "load");

    expect(target.getAttribute("src")).toBe("pic.jpg");
    expect(target.getAttribute("data-src")).toBeNull();
    expect(callback).toHaveBeenCalledTimes(1);
  });

  test("loads every image in a container; callback only after the last one", () => {
    document.body.innerHTML = `<div id="c">
      <img id="a" data-src="a.jpg" alt="">
      <img id="b" data-src="b.jpg" alt="">
    </div>`;
    const { probes, fire } = captureCreatedElements();
    const callback = vi.fn();

    DLL("#c", callback);
    const [probeA, probeB] = probes("IMG");

    fire(probeA, "load");
    expect(callback).not.toHaveBeenCalled();
    expect((document.querySelector("#a") as HTMLImageElement).getAttribute("src")).toBe("a.jpg");
    expect((document.querySelector("#b") as HTMLImageElement).getAttribute("src")).toBeNull();

    fire(probeB, "load");
    expect((document.querySelector("#b") as HTMLImageElement).getAttribute("src")).toBe("b.jpg");
    expect(callback).toHaveBeenCalledTimes(1);
  });

  test("loads a <video> source on probe loadstart and removes data-src", () => {
    document.body.innerHTML = `<div id="c"><video><source data-src="movie.mp4"></video></div>`;
    const { probes, fire } = captureCreatedElements();

    DLL("#c");
    fire(probes("VIDEO")[0], "loadstart");

    const source = document.querySelector("source") as HTMLSourceElement;
    expect(source.getAttribute("src")).toBe("movie.mp4");
    expect(source.getAttribute("data-src")).toBeNull();
  });

  test("applies the image as a background when the target is a plain element", () => {
    document.body.innerHTML = `<div id="c"><div id="t" data-src="bg.jpg"></div></div>`;
    const { probes, fire } = captureCreatedElements();

    DLL("#c");
    fire(probes("IMG")[0], "load");

    const target = document.querySelector("#t") as HTMLElement;
    expect(target.style.backgroundImage).toBe('url("bg.jpg")');
    expect(target.getAttribute("data-src")).toBeNull();
  });

  test("treats an element with its own data-src as a target, plus its children", () => {
    document.body.innerHTML = `<div id="c" data-src="self.jpg"><img id="child" data-src="child.jpg" alt=""></div>`;
    const { probes, fire } = captureCreatedElements();

    DLL("#c");
    const [probeSelf, probeChild] = probes("IMG");
    fire(probeSelf, "load");
    fire(probeChild, "load");

    expect((document.querySelector("#c") as HTMLElement).style.backgroundImage).toBe(
      'url("self.jpg")',
    );
    expect((document.querySelector("#child") as HTMLImageElement).getAttribute("src")).toBe(
      "child.jpg",
    );
  });

  test("falls back to document-wide matches when the target has none", () => {
    document.body.innerHTML = `<div id="c"></div><img id="out" data-src="out.jpg" alt="">`;
    const { probes, fire } = captureCreatedElements();

    DLL("#c");
    fire(probes("IMG")[0], "load");

    expect((document.querySelector("#out") as HTMLImageElement).getAttribute("src")).toBe(
      "out.jpg",
    );
  });

  test("ignores a non-function callback", () => {
    document.body.innerHTML = `<div id="c"><img id="t" data-src="pic.jpg" alt=""></div>`;
    const { probes, fire } = captureCreatedElements();

    DLL("#c", "not-a-function" as never);
    expect(() => fire(probes("IMG")[0], "load")).not.toThrow();
    expect((document.querySelector("#t") as HTMLImageElement).getAttribute("src")).toBe("pic.jpg");
  });

  test("accepts an Element target directly", () => {
    document.body.innerHTML = `<div id="c"><img id="t" data-src="pic.jpg" alt=""></div>`;
    const { probes, fire } = captureCreatedElements();
    const callback = vi.fn();

    DLL(document.querySelector("#c") as Element, callback);
    fire(probes("IMG")[0], "load");

    expect((document.querySelector("#t") as HTMLImageElement).getAttribute("src")).toBe("pic.jpg");
    expect(callback).toHaveBeenCalledTimes(1);
  });

  test("no-ops for an unmatched selector", () => {
    document.body.innerHTML = `<div id="c"></div>`;
    const { created } = captureCreatedElements();
    const callback = vi.fn();

    expect(() => DLL("#missing", callback)).not.toThrow();
    expect(created).toHaveLength(0);
    expect(callback).not.toHaveBeenCalled();
  });

  test("no-ops when nothing in the document carries data-src", () => {
    document.body.innerHTML = `<div id="c"><p>hello</p></div>`;
    const { created } = captureCreatedElements();

    expect(() => DLL("#c")).not.toThrow();
    expect(created).toHaveLength(0);
  });
});

describe("loadMedia", () => {
  test("returns without probing when the element has no data-src", () => {
    document.body.innerHTML = `<img id="t" alt="">`;
    const { created } = captureCreatedElements();
    const callback = vi.fn();

    loadMedia(document.querySelector("#t") as HTMLImageElement, callback);

    expect(created).toHaveLength(0);
    expect(callback).not.toHaveBeenCalled();
    expect((document.querySelector("#t") as HTMLImageElement).getAttribute("src")).toBeNull();
  });

  test("probe error keeps the placeholder but still fires the callback", () => {
    document.body.innerHTML = `<img id="t" data-src="missing.jpg" alt="">`;
    const { probes, fire } = captureCreatedElements();
    const callback = vi.fn();

    loadMedia(document.querySelector("#t") as HTMLImageElement, callback);
    fire(probes("IMG")[0], "error");

    const target = document.querySelector("#t") as HTMLImageElement;
    expect(target.getAttribute("src")).toBeNull();
    expect(target.getAttribute("data-src")).toBe("missing.jpg");
    expect(callback).toHaveBeenCalledTimes(1);

    // Listeners are cleaned up: a late load event is ignored.
    fire(probes("IMG")[0], "load");
    expect(target.getAttribute("src")).toBeNull();
    expect(callback).toHaveBeenCalledTimes(1);
  });

  test("probe error on the last item still completes the DLL callback", () => {
    document.body.innerHTML = `<div id="c">
      <img id="a" data-src="a.jpg" alt="">
      <img id="b" data-src="b.jpg" alt="">
    </div>`;
    const { probes, fire } = captureCreatedElements();
    const callback = vi.fn();

    DLL("#c", callback);
    const [probeA, probeB] = probes("IMG");
    fire(probeA, "load");
    expect(callback).not.toHaveBeenCalled();

    fire(probeB, "error");
    expect(callback).toHaveBeenCalledTimes(1);
    expect((document.querySelector("#b") as HTMLImageElement).getAttribute("data-src")).toBe(
      "b.jpg",
    );
  });

  test("sets a <source> src even without a <video> parent", () => {
    document.body.innerHTML = `<div><source id="t" data-src="clip.webm"></div>`;
    const { probes, fire } = captureCreatedElements();

    loadMedia(document.querySelector("#t") as HTMLSourceElement);
    fire(probes("VIDEO")[0], "loadstart");

    const source = document.querySelector("#t") as HTMLSourceElement;
    expect(source.getAttribute("src")).toBe("clip.webm");
    expect(source.getAttribute("data-src")).toBeNull();
  });
});

describe("getMediaElements", () => {
  test("returns the element itself when it carries data-src", () => {
    document.body.innerHTML = `<div id="t" data-src="self.jpg"></div>`;
    const el = document.querySelector("#t") as HTMLElement;
    expect(getMediaElements(el)).toEqual([el]);
  });

  test("returns matching descendants", () => {
    document.body.innerHTML = `<div id="c"><img data-src="a.jpg" alt=""><span data-src="b.jpg"></span></div>`;
    const found = getMediaElements(document.querySelector("#c") as HTMLElement);
    expect(found).toHaveLength(2);
    expect(found?.every((el) => el.hasAttribute("data-src"))).toBe(true);
  });

  test("without a source, searches the whole document", () => {
    document.body.innerHTML = `<img id="t" data-src="a.jpg" alt="">`;
    expect(getMediaElements()).toEqual([document.querySelector("#t")]);
  });

  test("returns an empty array when nothing matches anywhere", () => {
    document.body.innerHTML = `<div id="c"></div>`;
    expect(getMediaElements(document.querySelector("#c") as HTMLElement)).toEqual([]);
  });
});

describe("dist IIFE bundle", () => {
  // Regression guard: the browser bundle must be self-contained (runtime
  // deps bundled via `deps.alwaysBundle`), otherwise it expects a
  // `_thednp_shorty` global from the page and `DLL` is never defined.
  // Requires `vp pack` to have run (CI order: check -> pack -> test).
  test("defines the DLL global and lazy-loads through it", () => {
    window.eval(bundleCode);

    const GlobalDLL = (window as unknown as { DLL?: typeof DLL }).DLL;
    expect(typeof GlobalDLL).toBe("function");

    document.body.innerHTML = `<div id="c"><img id="t" data-src="pic.jpg" alt=""></div>`;
    const { probes, fire } = captureCreatedElements();
    const callback = vi.fn();

    GlobalDLL?.("#c", callback);
    fire(probes("IMG")[0], "load");

    expect((document.querySelector("#t") as HTMLImageElement).getAttribute("src")).toBe("pic.jpg");
    expect(callback).toHaveBeenCalledTimes(1);
  });
});

describe("element type guards", () => {
  test("classify by tag name", () => {
    expect(isImage(document.createElement("img"))).toBe(true);
    expect(isImage(document.createElement("div"))).toBe(false);
    expect(isSource(document.createElement("source"))).toBe(true);
    expect(isSource(document.createElement("img"))).toBe(false);
    expect(isVideo(document.createElement("video"))).toBe(true);
    expect(isVideo(document.createElement("source"))).toBe(false);
  });

  test("reject non-elements", () => {
    expect(isImage(null)).toBe(false);
    expect(isSource(undefined)).toBe(false);
    expect(isVideo("video")).toBe(false);
  });

  test("reject SVG elements (no offsetWidth)", () => {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    expect(isImage(svg)).toBe(false);
    expect(isVideo(svg)).toBe(false);
  });
});
