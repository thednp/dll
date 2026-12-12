import {
  createElement,
  getAttribute,
  isFunction,
  loadEvent,
  loadstartEvent,
  off,
  on,
  removeAttribute,
  setElementStyle,
} from "@thednp/shorty";
import dataSRC from "./dataSRC.ts";
import type { CallbackFunction, LoadMediaTarget } from "./types.ts";
import { isImage, isSource, isVideo } from "./utils.ts";

/**
 * Load media for single target.
 *
 * @param mediaElement
 * @param imageCallback callback function
 */
const loadMedia = (mediaElement: LoadMediaTarget, imageCallback?: CallbackFunction) => {
  const src = getAttribute(mediaElement, dataSRC);
  if (!src) return;

  const isSOURCE = isSource(mediaElement);
  const loadEv = isSOURCE ? loadstartEvent : loadEvent;
  const newVideo = isSOURCE ? (createElement("VIDEO") as HTMLVideoElement) : null;
  const mediaObject = createElement(isSOURCE ? "SOURCE" : "IMG") as HTMLImageElement &
    HTMLSourceElement;
  const loadTarget: HTMLElement = isSOURCE ? (newVideo as HTMLElement) : mediaObject;

  const loadWrapper = () => {
    // 'HTMLImageElement' | 'HTMLSourceElement'
    if (isImage(mediaElement) || isSource(mediaElement)) {
      mediaElement.src = src;
      if (isSource(mediaElement)) {
        if (isVideo(mediaElement.parentElement)) {
          mediaElement.parentElement.load();
        }
      }
      // `HTMLElement` background-image
    } else {
      setElementStyle(mediaElement, { backgroundImage: `url("${src}")` });
    }
    removeAttribute(mediaElement, dataSRC);
    if (isFunction(imageCallback)) imageCallback();
    off(loadTarget, loadEv, loadWrapper);
  };

  on(loadTarget, loadEv, loadWrapper);

  mediaObject.src = src;
  if (newVideo) {
    newVideo.append(mediaObject);
    // A detached <video> does not always start fetching (and firing
    // `loadstart`) when a <source> is appended — some browsers only run
    // resource selection after an explicit load() call.
    newVideo.load();
  }
};

export default loadMedia;
