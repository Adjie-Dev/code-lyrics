import { rust } from "./rust.js";
import { javascript } from "./javascript.js";
import { python } from "./python.js";

export const DIALECTS = { rust, javascript, python };

export function getDialect(id) {
  return DIALECTS[id] ?? rust;
}
