import { createElement, getAttribute, isFunction, isHTMLElement, loadEvent, loadstartEvent, off, on, querySelector, querySelectorAll, removeAttribute, setElementStyle } from "@thednp/shorty";
// src/dataSRC.ts
/** Global namespace for the `data-src` attribute. */
const dataSRC = "data-src";
// src/utils.ts
const isVideo = (target) => isHTMLElement(target) && target.tagName === "VIDEO";
const isSource = (target) => isHTMLElement(target) && target.tagName === "SOURCE";
const isImage = (target) => isHTMLElement(target) && target.tagName === "IMG";
// src/loadMedia.ts
/**
* Load media for single target.
*
* @param mediaElement
* @param imageCallback callback function
*/
const loadMedia = (mediaElement, imageCallback) => {
	const src = getAttribute(mediaElement, dataSRC);
	if (!src) return;
	const isSOURCE = isSource(mediaElement);
	const loadEv = isSOURCE ? loadstartEvent : loadEvent;
	const newVideo = isSOURCE ? createElement("VIDEO") : null;
	const mediaObject = createElement(isSOURCE ? "SOURCE" : "IMG");
	const loadTarget = isSOURCE ? newVideo : mediaObject;
	let failed = false;
	const loadWrapper = () => {
		if (!failed) {
			if (isImage(mediaElement) || isSource(mediaElement)) {
				mediaElement.src = src;
				if (isSource(mediaElement)) {
					if (isVideo(mediaElement.parentElement)) mediaElement.parentElement.load();
				}
			} else setElementStyle(mediaElement, { backgroundImage: `url("${src}")` });
			removeAttribute(mediaElement, dataSRC);
		}
		if (isFunction(imageCallback)) imageCallback();
		off(loadTarget, loadEv, loadWrapper);
		off(mediaObject, "error", errorWrapper);
	};
	const errorWrapper = () => {
		failed = true;
		loadWrapper();
	};
	on(loadTarget, loadEv, loadWrapper);
	on(mediaObject, "error", errorWrapper);
	mediaObject.src = src;
	if (newVideo) {
		newVideo.append(mediaObject);
		newVideo.load();
	}
};
// src/getMediaElements.ts
/**
* Returns an `Array` with all `<img>`, `<video>` or HTMLElement
* with `data-src` attribute.
*
* @param source
*/
const getMediaElements = (source) => {
	const matched = querySelectorAll(`[${dataSRC}]`, source);
	const matchedSelectors = matched && matched.length > 0 ? matched : null;
	const elementSRC = source && getAttribute(source, "data-src");
	if (elementSRC && !matchedSelectors) return [source];
	if (!elementSRC && matchedSelectors) return [...matchedSelectors];
	if (elementSRC && matchedSelectors) return [source, ...matchedSelectors];
	return [...querySelectorAll(`[${dataSRC}]`)];
};
// src/index.ts
/**
* Lazy load one or more items with `data-src` attribute.
* * target can be  `<img>` | `<video>` | `Element`
* * or any `Element` that contains the above elements
* * or `Element` that has the `data-src` attribute
*
* @param target target
* @param callback
*/
const DLL = (target, callback) => {
	const element = querySelector(target);
	if (!element) return;
	const callbackFn = isFunction(callback) ? callback : null;
	const mediaTargets = getMediaElements(element);
	if (mediaTargets && mediaTargets.length) mediaTargets.forEach((x, i) => {
		if (i === mediaTargets.length - 1 && callbackFn) loadMedia(x, callbackFn);
		else loadMedia(x);
	});
};
export { DLL as default };

//# sourceMappingURL=index.mjs.map