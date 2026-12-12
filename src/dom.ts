/**
 * Minimal DOM helpers vendored from `@thednp/shorty` (only the subset DLL
 * uses), so the package has no runtime dependencies. Nothing here touches
 * `document` at module load, so importing DLL is SSR-safe; calling it still
 * requires a DOM.
 */

export const loadEvent = "load";
export const loadstartEvent = "loadstart";

export function isFunction(value?: unknown): value is (...args: never[]) => unknown {
  return typeof value === "function";
}

export function isHTMLElement(target: unknown): target is HTMLElement {
  return target instanceof Element && "offsetWidth" in target;
}

export function createElement<K extends keyof HTMLElementTagNameMap>(
  tagName: K,
): HTMLElementTagNameMap[K] {
  return document.createElement(tagName);
}

export function querySelector<T extends Element>(selector: T | string): T | null {
  return typeof selector === "string" ? document.querySelector<T>(selector) : selector;
}

export function querySelectorAll<T extends Element>(selector: string, source?: Element): T[] {
  return [...(source ?? document).querySelectorAll<T>(selector)];
}

export function getAttribute(element: Element, attribute: string): string | null {
  return element.getAttribute(attribute);
}

export function removeAttribute(element: Element, attribute: string): void {
  element.removeAttribute(attribute);
}

export function setElementStyle(element: Element, styles: Partial<CSSStyleDeclaration>): void {
  Object.assign((element as HTMLElement).style, styles);
}

export function on(
  element: EventTarget,
  eventName: string,
  listener: (event: Event) => void,
): void {
  element.addEventListener(eventName, listener);
}

export function off(
  element: EventTarget,
  eventName: string,
  listener: (event: Event) => void,
): void {
  element.removeEventListener(eventName, listener);
}
