/**
 * Browser-global (IIFE) entry: re-export only the default so the global
 * `DLL` is the callable itself, not a namespace object. The ESM entry
 * (`src/index.ts`) additionally exports `version`.
 */
import DLL from "./index.ts";

export default DLL;
