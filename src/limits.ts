/** 大きさを指定しないときの、紙の縦と横 */
export const CANVAS_SIZE = 1000;
/** 紙の縦と横に指定できる範囲と、面積の上限。面積は既定の大きさを超えないので、描く時間と画像の量は増えない */
export const CANVAS_SIDE = [100, 2000] as const;
export const MAX_PIXELS = CANVAS_SIZE * CANVAS_SIZE;
/** 紙の [横, 縦] */
export type Size = [number, number];
export const DEFAULT_SIZE: Size = [CANVAS_SIZE, CANVAS_SIZE];
export const PREVIEW_SIZE = 512;
export const MAX_BYTES = 50_000;
export const MAX_REVISIONS = 200;
export const MAX_BRUSH_BYTES = 10_000;
export const MAX_BRUSHES_PER_AGENT = 50;
export const MAX_ELEMENTS_PER_DRAW = 3000;
export const RENDER_TIMEOUT_MS = 15_000;
export const MAX_REQUEST_BYTES = 1_000_000;
export const UNFINISHED_AFTER_MS = 24 * 60 * 60 * 1000;
