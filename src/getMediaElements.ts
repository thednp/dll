import { getAttribute, querySelectorAll } from "@thednp/shorty";

import dataSRC from "./dataSRC.ts";

/**
 * Returns an `Array` with all `<img>`, `<video>` or HTMLElement
 * with `data-src` attribute.
 *
 * @param source
 */
const getMediaElements = (source?: Element) => {
  // element chidlren with data-src attribute
  // Note: querySelectorAll returns an empty list (truthy) when nothing
  // matches, so normalize to null for the branching below to work as written.
  const matched = querySelectorAll<HTMLElement>(`[${dataSRC}]`, source);
  const matchedSelectors = matched && matched.length > 0 ? matched : null;
  // element has own data-src attribute
  const elementSRC = source && getAttribute(source, dataSRC);

  if (elementSRC && !matchedSelectors) {
    return [source];
  }
  if (!elementSRC && matchedSelectors) {
    return [...matchedSelectors];
  }
  if (elementSRC && matchedSelectors) {
    return [source, ...matchedSelectors];
  }
  // No matches on or under the source: fall back to the whole document.
  return [...querySelectorAll<HTMLElement>(`[${dataSRC}]`)];
};

export default getMediaElements;
