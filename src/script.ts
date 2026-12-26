/**
 * 画材の線を引くための小さな言語。書き方はJavaScriptと同じだが、ここで許可した機能だけを解釈する。
 * 本物のJavaScriptとしては実行しないので、ファイル・通信・サーバーの中身には触れられない。
 * 値は、数・文字列・真偽値・null・undefined・配列・プロトタイプのないオブジェクト・この言語の関数だけ。
 *
 * 線の引き方は2通りある。
 * - script（c09）：drawStroke(...) を呼ぶと、すぐ線を引く
 * - code（c10）：stroke(...) は線、fill(...) は面を値として返し、at(...) で動かし、draw(...) で初めて描く
 */
import { createHash } from 'node:crypto';
import { parse, type AnyNode, type Function as FunctionNode, type Pattern } from 'acorn';
import { CANVAS_SIDE, DEFAULT_SIZE, MAX_ELEMENTS_PER_DRAW, MAX_PIXELS, type Size } from './limits.ts';
import { along, hatch, MEDIA_RANGE, MEDIA_TOOLS, PLAIN_RANGE, type MediaStroke, type MediaTool } from './media.ts';
import type { Messages } from './texts.ts';

const MAX_STEPS = 2_000_000;
/** 質感をコードで作る分、多く必要になる */
const MAX_PLAIN_STEPS = 100_000_000;
const MAX_DEPTH = 200;
const MAX_LENGTH = 100_000;
const MAX_POINTS = 60_000;
const MAX_PLAIN_POINTS = 1_000_000;
const MAX_PLAIN_STROKES = 30_000;
const MAX_BRUSHES = 50;

/** 組み込みの、質感のない筆の名前 */
export const PLAIN = 'plain';

export class ScriptError extends Error {}
export type ScriptResult = { strokes: MediaStroke[]; ignored: string[]; /** 作ったまま描かれなかった線の数（code だけ） */ undrawn: number; uses: BrushUse[]; /** 筆の引数の書き方（筆を調べるときだけ） */ params: string; /** 処理の量 */ steps: number; /** canvas で指定した紙の大きさ */ size?: Size };
/** by が brush を呼んだ回数。by は 'code' か、他の筆の番号（調べている筆は空文字） */
export type BrushUse = { by: string; brush: string; calls: number };
export type BrushSource = { name: string; code: string };
/** base は描き足す元の版。同じ版に描き直せば同じ乱数、次の版に描き足せば別の乱数になる */
export type ScriptMode =
  | { name: 'script' }
  | { name: 'code'; base: number; /** 描き足す元の版の、紙の大きさ */ size?: Size; /** 画材を選ばず、質感のない筆だけを使う */ plain?: boolean; /** stroke と fill で、筆の名前（brush）を必ず選ぶ。useBrush は使わない。plain と一緒に使う */ named?: boolean; /** 共有された筆を探す。inBrush は、別の筆の中から呼ばれたとき。なければ useBrush は使えない */ brushes?: (id: string, inBrush: boolean) => BrushSource | undefined; /** 公開前の筆。呼んだ結果を調べる */ draft?: BrushSource; /** 公開前の筆に渡す引数。1つにつき1回呼ぶ。なければ引数なしで1回呼ぶ */ trials?: object[] };

type Native = (args: Value[], call: (f: Value, args: Value[]) => Value) => Value;
class Builtin {
  run: Native;
  members: Record<string, Value>;
  constructor(run: Native, members: Record<string, Value> = {}) {
    this.run = run;
    this.members = Object.assign(Object.create(null), members);
  }
}
class Closure {
  node: FunctionNode | AnyNode & { type: 'ArrowFunctionExpression' };
  scope: Scope;
  /** 書かれた場所。'code' か筆の番号 */
  home: string;
  constructor(node: Closure['node'], scope: Scope, home: string) {
    this.node = node;
    this.scope = scope;
    this.home = home;
  }
}
type Dict = { [key: string]: Value };
type Value = number | string | boolean | null | undefined | Value[] | Dict | Builtin | Closure;

class Scope {
  vars = new Map<string, { value: Value; constant: boolean }>();
  parent: Scope | undefined;
  /** var の宣言先になるか */
  isFunction: boolean;
  constructor(parent?: Scope, isFunction = false) {
    this.parent = parent;
    this.isFunction = isFunction;
  }
  find(name: string) {
    for (let s: Scope | undefined = this; s; s = s.parent) {
      const found = s.vars.get(name);
      if (found) return found;
    }
    return undefined;
  }
  copy(): Scope {
    const next = new Scope(this.parent, this.isFunction);
    for (const [name, v] of this.vars) next.vars.set(name, { ...v });
    return next;
  }
}

const BREAK = Symbol('break');
const CONTINUE = Symbol('continue');
type Completion = undefined | typeof BREAK | typeof CONTINUE | { value: Value };

const isDict = (v: Value): v is Dict => typeof v === 'object' && v !== null && !Array.isArray(v) && !(v instanceof Builtin) && !(v instanceof Closure);
const isPrimitive = (v: Value): v is number | string | boolean | null | undefined => v === null || typeof v !== 'object';
const isFunction = (v: Value): v is Builtin | Closure => v instanceof Builtin || v instanceof Closure;
const dict = (entries: Dict = {}): Dict => Object.assign(Object.create(null), entries);

/** 種から値の列を作る */
function sequence(state: number): () => number {
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const mix = (...values: number[]): number => {
  let h = 0x811c9dc5;
  for (const v of values) {
    h = Math.imul(h ^ Math.round(v * 1000), 0x5bd1e995);
    h ^= h >>> 15;
  }
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return h ^ (h >>> 16);
};

/** 関数の形。数値・文字列・変数名・空白の違いを無視するので、色や大きさだけを直しても変わらない */
const SHAPES = new WeakMap<object, number>();
export function shapeOf(node: object): number {
  const known = SHAPES.get(node);
  if (known !== undefined) return known;
  let out = '';
  const walk = (v: unknown, key = ''): void => {
    if (Array.isArray(v)) for (const x of v) walk(x);
    else if (typeof v === 'object' && v !== null) {
      const n = v as AnyNode;
      if (n.type === 'Literal' || n.type === 'TemplateElement') return void (out += 'L;');
      if (n.type === 'Identifier') return void (out += key === 'property' || key === 'key' ? `${n.name};` : 'I;');
      out += `(${n.type};`;
      for (const [k, x] of Object.entries(n)) if (!['type', 'start', 'end', 'loc'].includes(k)) walk(x, k);
      out += ')';
    } else if (typeof v === 'string') out += `${v};`;
  };
  walk(node);
  const shape = createHash('sha256').update(out).digest().readInt32LE(0);
  SHAPES.set(node, shape);
  return shape;
}

/** 関数の呼び出しごとに分かれた乱数の列。無関係な部分を足しても値が変わらないようにする */
class Stream {
  seed: number;
  next: () => number;
  seen = new Map<number, number>();
  constructor(seed: number) {
    this.seed = seed;
    this.next = sequence(seed);
  }
  child(shape: number): Stream {
    const n = this.seen.get(shape) ?? 0;
    this.seen.set(shape, n + 1);
    return new Stream(mix(this.seed / 1000, shape / 1000, n));
  }
}

/** stroke(...) や fill(...) が返した値に付ける印。at で動かしても引き継ぐ */
const MADE = Symbol('made');
type Made = { used: boolean; points: number[][]; width: number };
const madeOf = (v: Dict) => (v as { [MADE]?: Made })[MADE];

/** 関数が { points, color } の形で受け取る項目の名前。それ以外の形で受け取るか、残りをまとめて受け取るなら undefined */
function itemsOf(param: Pattern | undefined): string[] | undefined {
  const pattern = param?.type === 'AssignmentPattern' ? param.left : param;
  if (pattern?.type !== 'ObjectPattern') return undefined;
  const names = pattern.properties.map(p => (p.type === 'Property' && p.key.type === 'Identifier' ? p.key.name : undefined));
  return names.every(n => n !== undefined) ? names : undefined;
}

export function runScript(source: string, m: Messages, mode: ScriptMode = { name: 'script' }): ScriptResult {
  const strokes: MediaStroke[] = [];
  const ignored = new Set<string>();
  const plain = mode.name === 'code' && mode.plain === true;
  const named = mode.name === 'code' && mode.named === true;
  const bounds = plain ? PLAIN_RANGE : MEDIA_RANGE;
  let steps = 0;
  let depth = 0;
  let points = 0;
  let size: Size | undefined;
  let current: AnyNode | undefined;
  /** 今どのコードを動かしているか */
  let where: string = mode.name;
  /** 公開前の筆を、どう呼んで調べているか。誤りの文に付ける */
  let trial = '';

  const fail = (message: string, node = current): never => {
    const at = node?.loc?.start;
    throw new ScriptError(message + (at ? m.scriptPosition(at.line, at.column + 1, where || 'code') : '') + trial);
  };
  const spend = (n: number) => {
    steps += n > 0 ? n : 0;
    if (steps > (plain ? MAX_PLAIN_STEPS : MAX_STEPS)) fail(m.scriptTooLong);
  };
  /** 長さに比例する処理の前に呼ぶ */
  const sized = (n: number) => {
    if (n > MAX_LENGTH) fail(m.scriptTooLarge(MAX_LENGTH));
    spend(n);
    return n;
  };
  const kind = (v: Value) => (isPrimitive(v) ? m.received(typeof v === 'number' ? v : (v ?? null)) : m.received(Array.isArray(v) ? (v.length <= 6 && v.every(x => typeof x === 'number' && Number.isFinite(x)) ? v : '[…]') : isFunction(v) ? 'function' : '{…}'));
  const primitive = (v: Value) => (isPrimitive(v) ? v : fail(m.scriptNotPrimitive + kind(v)));
  const text = (v: Value) => {
    const s = String(primitive(v));
    sized(s.length);
    return s;
  };
  const num = (v: Value) => Number(primitive(v));
  const list = (v: Value): Value[] => (Array.isArray(v) ? v : fail(m.scriptNotIterable + kind(v)));
  const iterate = (v: Value): Value[] => {
    const items = typeof v === 'string' ? [...v] : list(v);
    sized(items.length);
    return items;
  };

  // --- 組み込みの機能 ---
  let stream = new Stream(mode.name === 'code' ? mix(mode.base) : createHash('sha256').update(source).digest().readUInt32LE(0));
  /** code では、関数の呼び出しや map ごとに乱数の列を分ける */
  const apart = <T>(f: Value | undefined, run: () => T): T => {
    if (mode.name === 'script' || !(f instanceof Closure)) return run();
    const outer = stream;
    stream = outer.child(shapeOf(f.node));
    const result = run();
    stream = outer;
    return result;
  };
  const numeric = (f: (...a: number[]) => number) => new Builtin(args => f(...args.map(num)));
  const MATH = dict({ random: new Builtin(() => stream.next()) });
  for (const name of ['abs', 'acos', 'asin', 'atan', 'atan2', 'cbrt', 'ceil', 'cos', 'cosh', 'exp', 'floor', 'hypot', 'log', 'log10', 'log2', 'max', 'min', 'pow', 'round', 'sign', 'sin', 'sinh', 'sqrt', 'tan', 'tanh', 'trunc'] as const) {
    MATH[name] = numeric(Math[name] as (...a: number[]) => number);
  }
  for (const name of ['PI', 'E', 'SQRT2', 'SQRT1_2', 'LN2', 'LN10'] as const) MATH[name] = Math[name];

  const makeArray: Native = args => {
    if (args.length !== 1 || typeof args[0] !== 'number') return [...args];
    const n = args[0];
    if (!Number.isInteger(n) || n < 0) fail(m.scriptTooLarge(MAX_LENGTH));
    return new Array<Value>(sized(n)).fill(undefined);
  };
  const keysOf = (v: Value | undefined) => (isDict(v) ? Object.keys(v) : iterate(v).map((_, i) => String(i)));
  const entryOf = (v: Value | undefined, k: string) => (isDict(v) ? v[k] : (v as Value[])[Number(k)]);
  const GLOBALS: Dict = {
    Math: MATH,
    undefined, NaN, Infinity,
    Number: new Builtin(args => num(args.length ? args[0] : 0)),
    String: new Builtin(args => text(args.length ? args[0] : '')),
    parseInt: new Builtin(args => parseInt(text(args[0]), args[1] === undefined ? undefined : num(args[1]))),
    parseFloat: new Builtin(args => parseFloat(text(args[0]))),
    Array: new Builtin(makeArray, {
      isArray: new Builtin(args => Array.isArray(args[0])),
      of: new Builtin(args => [...args]),
      from: new Builtin(([from, f], call) => {
        const items = isDict(from) ? new Array<Value>(sized(Math.max(0, Math.trunc(num(from['length'])) || 0))).fill(undefined) : [...iterate(from)];
        return f === undefined ? items : apart(f, () => items.map((v, i) => call(f, [v, i])));
      }),
    }),
    Object: new Builtin(() => dict(), {
      keys: new Builtin(args => keysOf(args[0])),
      values: new Builtin(args => keysOf(args[0]).map(k => entryOf(args[0], k))),
      entries: new Builtin(args => keysOf(args[0]).map(k => [k, entryOf(args[0], k)])),
    }),
  };
  if (mode.name === 'script') {
    GLOBALS['drawStroke'] = new Builtin(args => void addStroke(args[0]));
  } else {
    if (named) GLOBALS['canvas'] = new Builtin(([v]) => {
      if (where !== mode.name) fail(m.canvasInBrush);
      if (!isDict(v)) return fail(m.scriptNeedShape('canvas', '{ width, height }') + kind(v));
      for (const key of Object.keys(v)) if (key !== 'width' && key !== 'height') ignored.add(`canvas.${key}`);
      const side = (key: 'width' | 'height') => {
        const n = v[key];
        return typeof n === 'number' && Number.isInteger(n) && n >= CANVAS_SIDE[0] && n <= CANVAS_SIDE[1] ? n : fail(`canvas ${key}: ${m.canvasSide(...CANVAS_SIDE)}${kind(n)}`);
      };
      const asked: Size = [side('width'), side('height')];
      if (asked[0] * asked[1] > MAX_PIXELS) fail(m.canvasArea(MAX_PIXELS) + m.received(asked[0] * asked[1]));
      if (size || strokes.length) fail(m.canvasOnce);
      // 描き足すときは、同じ大きさをもう一度書いてもよい
      const now = mode.size ?? DEFAULT_SIZE;
      if (mode.base > 0 && asked.join() !== now.join()) fail(m.canvasFixed(now.join('×')));
      size = asked;
      return undefined;
    });
    GLOBALS['range'] = new Builtin(args => {
      const [from, to, step] = args.length < 2 ? [0, num(args[0]), 1] : [num(args[0]), num(args[1]), args[2] === undefined ? 1 : num(args[2])];
      const count = Math.max(0, Math.ceil((to! - from!) / step!));
      if (Number.isNaN(count)) return fail(`range: ${m.scriptNeedNumber}${kind(args.find(v => !Number.isFinite(num(v))))}`);
      return Array.from({ length: sized(count) }, (_, i) => from! + i * step!);
    });
    GLOBALS['stroke'] = new Builtin(args => makeStroke('stroke', args[0]));
    GLOBALS['fill'] = new Builtin(args => makeStroke('fill', args[0]));
    if (plain) {
      /** 線や面の形から、筆を作るための点や線を求める関数に共通の検査 */
      const geometry = (name: 'along' | 'hatch', v: Value | undefined) => {
        if (!isDict(v)) return fail(m.scriptGeometryShape(name) + kind(v));
        const positive = (key: string) => {
          const n = v[key];
          return typeof n === 'number' && Number.isFinite(n) && n > 0 ? n : fail(`${name} ${key}: ${m.scriptNeedNumber}${kind(n)}`);
        };
        const known = name === 'along' ? ['points', 'step', 'curve'] : ['points', 'gap', 'step', 'curve', 'width', 'rotate'];
        for (const key of Object.keys(v)) if (!known.includes(key)) ignored.add(key);
        const area = name === 'hatch' && v['width'] === undefined;
        const width = area || name === 'along' ? undefined : positive('width');
        const line = { points: v['points'], curve: v['curve'], color: '#000000', opacity: 1, ...(area ? { fill: 0 } : { width: 1 }) };
        const { points: path, curve } = checkStroke(dict(line), field => `${name} ${field}: `, ANY);
        const [step, gap] = [positive('step'), name === 'hatch' ? positive('gap') : 1];
        const { rotate = 0 } = v;
        if (typeof rotate !== 'number' || !Number.isFinite(rotate)) return fail(`${name} rotate: ${m.scriptNeedNumber}${kind(rotate)}`);
        // できる点の数を先に見積もる
        const length = path.reduce((sum, p, i) => sum + (i ? Math.hypot(p[0]! - path[i - 1]![0]!, p[1]! - path[i - 1]![1]!) : 0), 0);
        const lines = name === 'along' ? 1 : (width ?? length / 2) / gap + 1;
        sized(Math.ceil(lines));
        sized(Math.ceil(length / step) * 2 + path.length * 10);
        spend(Math.ceil(lines * (length / step + (width ?? 0) / step + 2)));
        return { points: path, step, gap, curve: curve!, rotate, ...(width === undefined ? {} : { width }) };
      };
      GLOBALS['along'] = new Builtin(([v]) => {
        const { points: path, step, curve } = geometry('along', v);
        return along(path, step, curve);
      });
      GLOBALS['hatch'] = new Builtin(([v]) => hatch(geometry('hatch', v)));
    }
    GLOBALS['at'] = new Builtin(args => place(args[0], args[1]));
    GLOBALS['draw'] = new Builtin(args => {
      if (where !== mode.name) fail(m.brushNoDraw);
      if (args.length === 0) fail(m.scriptNeedLines('draw') + kind(undefined));
      for (const v of args) eachLine(v, addStroke, notLine('draw'));
    });
    if (mode.brushes && !named) {
      GLOBALS['useBrush'] = new Builtin(args => {
        const id = args[0];
        if (typeof id !== 'string' || id === '') return fail(m.brushNotFound(id));
        const brush = loadBrush(id);
        const use = useOf(id);
        return new Builtin((given, call) => {
          use.calls++;
          return call(brush, given);
        });
      });
    }
  }

  type Method<T> = (self: T, args: Value[], call: (f: Value, args: Value[]) => Value) => Value;
  const each = (self: Value[], f: Value, call: (f: Value, args: Value[]) => Value) =>
    apart(f, () => self.map((v, i) => call(f, [v, i, self])));
  const opt = (v: Value) => (v === undefined ? undefined : num(v));
  const grow = (self: Value[], n: number) => {
    sized(self.length + n > MAX_LENGTH ? MAX_LENGTH + 1 : n);
    return self;
  };
  const flatten = (items: Value[], levels: number): Value[] => {
    const out: Value[] = [];
    for (const v of items) {
      if (Array.isArray(v) && levels > 0) for (const x of flatten(v, levels - 1)) grow(out, 1).push(x);
      else grow(out, 1).push(v);
    }
    return out;
  };
  const ARRAY: Record<string, Method<Value[]>> = {
    push: (a, args) => grow(a, args.length).push(...args),
    pop: a => a.pop(),
    shift: a => (sized(a.length), a.shift()),
    unshift: (a, args) => (sized(a.length), grow(a, args.length).unshift(...args)),
    map: (a, [f], call) => each(a, f, call),
    forEach: (a, [f], call) => void each(a, f, call),
    filter: (a, [f], call) => a.filter((v, i) => call(f, [v, i, a])),
    find: (a, [f], call) => a.find((v, i) => call(f, [v, i, a])),
    findIndex: (a, [f], call) => a.findIndex((v, i) => call(f, [v, i, a])),
    some: (a, [f], call) => a.some((v, i) => call(f, [v, i, a])),
    every: (a, [f], call) => a.every((v, i) => call(f, [v, i, a])),
    flatMap: (a, [f], call) => flatten(each(a, f, call), 1),
    reduce: (a, args, call) => {
      if (args.length < 2 && a.length === 0) fail(m.scriptNotIterable);
      let [i, acc] = args.length < 2 ? [1, a[0]] : [0, args[1]];
      for (; i < a.length; i++) acc = call(args[0], [acc, a[i], i, a]);
      return acc;
    },
    slice: (a, [from, to]) => (sized(a.length), a.slice(opt(from), opt(to))),
    splice: (a, [from, n, ...items]) => (sized(a.length), grow(a, items.length).splice(num(from), n === undefined ? a.length : num(n), ...items)),
    concat: (a, args) => {
      const out = [...a];
      sized(a.length);
      for (const v of args) for (const x of Array.isArray(v) ? v : [v]) grow(out, 1).push(x);
      return out;
    },
    reverse: a => (sized(a.length), a.reverse()),
    sort: (a, [f], call) => {
      sized(a.length);
      return f === undefined ? a.sort((x, y) => (text(x) < text(y) ? -1 : text(x) > text(y) ? 1 : 0)) : a.sort((x, y) => num(call(f, [x, y])));
    },
    fill: (a, [v, from, to]) => (sized(a.length), a.fill(v, opt(from), opt(to))),
    flat: (a, [levels]) => flatten(a, Math.min(20, levels === undefined ? 1 : num(levels))),
    join: (a, [separator]) => {
      let out = '';
      for (const [i, v] of a.entries()) out = text(out + (i ? (separator === undefined ? ',' : text(separator)) : '') + (v === undefined || v === null ? '' : text(v)));
      return out;
    },
    indexOf: (a, [v]) => (sized(a.length), a.indexOf(v)),
    includes: (a, [v]) => (sized(a.length), a.includes(v)),
    at: (a, [i]) => a.at(num(i)),
    keys: a => (sized(a.length), a.map((_, i) => i)),
    values: a => (sized(a.length), [...a]),
    entries: a => (sized(a.length), a.map((v, i) => [i, v])),
  };
  const STRING: Record<string, Method<string>> = {
    charAt: (s, [i]) => s.charAt(num(i)),
    charCodeAt: (s, [i]) => s.charCodeAt(num(i)),
    at: (s, [i]) => s.at(num(i)),
    slice: (s, [from, to]) => s.slice(opt(from), opt(to)),
    substring: (s, [from, to]) => s.substring(num(from), opt(to)),
    split: (s, [by]) => (sized(s.length), by === undefined ? [s] : s.split(text(by))),
    padStart: (s, [n, fill]) => s.padStart(sized(num(n) || 0), fill === undefined ? ' ' : text(fill)),
    padEnd: (s, [n, fill]) => s.padEnd(sized(num(n) || 0), fill === undefined ? ' ' : text(fill)),
    repeat: (s, [n]) => s.repeat(Math.max(0, sized((num(n) || 0) * s.length) && num(n))),
    toUpperCase: s => s.toUpperCase(),
    toLowerCase: s => s.toLowerCase(),
    trim: s => s.trim(),
    includes: (s, [v]) => s.includes(text(v)),
    indexOf: (s, [v]) => s.indexOf(text(v)),
    startsWith: (s, [v]) => s.startsWith(text(v)),
    concat: (s, args) => text(s + args.map(text).join('')),
  };
  const NUMBER: Record<string, Method<number>> = {
    toFixed: (n, [digits]) => n.toFixed(Math.min(20, Math.max(0, opt(digits) ?? 0))),
    toString: (n: number, [radix]: Value[]) => n.toString(Math.min(36, Math.max(2, opt(radix) ?? 10))),
  };

  // --- 線を値として作る（code だけ） ---
  const made: Made[] = [];
  /** 大きさの範囲は、at で動かした後の draw で調べる */
  const ANY = { width: [0, Infinity], coordinate: [-Infinity, Infinity] } as const;
  const toDict = ({ tool, points: path, color, width, curve, fill, opacity }: MediaStroke) => dict({ ...(plain ? { opacity } : { tool }), points: path, color, curve, ...(fill === undefined ? { width } : { fill }) });
  /** 渡す項目の書き方 */
  const shape = (name: 'drawStroke' | 'stroke' | 'fill') =>
    m.scriptNeedShape(name, `{ ${[named ? 'brush' : plain ? '' : 'tool', 'points', 'color', name === 'fill' ? '' : 'width', plain ? 'opacity' : '', name === 'drawStroke' ? '' : 'curve'].filter(Boolean).join(', ')} }`);
  const makeStroke = (name: 'stroke' | 'fill', v: Value | undefined): Value => {
    if (!isDict(v)) return fail(shape(name) + kind(v));
    const { fill: _, brush: id, ...rest } = v;
    const given = named || id === undefined ? rest : { ...rest, brush: id };
    if (named) {
      if (typeof id !== 'string' || id === '') return fail(`${name} brush: ${m.brushNeeded}${kind(id)}`);
      const brush = id === PLAIN ? undefined : loadBrush(id);
      useOf(id).calls++;
      if (brush) return strokeWith(name, id, brush, given);
    }
    if (name === 'stroke' && 'fill' in v) ignored.add('fill');
    const line = toDict(checkStroke(dict(name === 'fill' ? { ...given, fill: 0 } : given), field => `${name} ${field}: `, ANY));
    const { points: path, width } = line as { points: number[][]; width: number };
    const mark: Made = { used: false, points: path, width: width ?? 0 };
    made.push(mark);
    return Object.assign(line, { [MADE]: mark });
  };
  /** 共有された筆で線や面を作る。決まった項目は検査してから渡し、それ以外の項目はそのまま渡す */
  const strokeWith = (name: 'stroke' | 'fill', id: string, brush: Closure, given: Record<string, Value>): Value => {
    const { points: path, color, width, opacity, curve, ...more } = given;
    const area = name === 'fill';
    if (area && width !== undefined) ignored.add('width');
    const line = checkStroke(dict({ points: path, color, opacity, curve, ...(area ? { fill: 0 } : { width }) }), field => `${name} ${field}: `, ANY);
    const accepts = itemsOf(brush.node.params[0]);
    for (const key of Object.keys(more)) if (accepts && !accepts.includes(key)) ignored.add(key);
    const out = call(brush, [dict({ ...more, points: line.points, color: line.color, opacity: line.opacity!, curve: line.curve!, ...(area ? { inside: true } : { width: line.width }) })]);
    return out === undefined ? fail(m.brushNoLines(id) + kind(out)) : out;
  };
  /** 入れ子の配列から線を順に取り出す。null と false は「線なし」として飛ばす */
  const eachLine = (v: Value, take: (line: Dict) => void, wrong: (v: Value) => void) => {
    spend(1);
    if (Array.isArray(v)) for (const x of v) eachLine(x, take, wrong);
    // 筆の名前を選ぶ書き方では、線のように見えるだけの値は受け付けない。どの筆で描くのかが分からないため
    else if (isDict(v) && !(named && !madeOf(v))) take(v);
    else if (v !== null && v !== false) wrong(v);
  };
  const notLine = (name: string) => (v: Value) => fail((v === undefined ? m.scriptNoLine(name) : m.scriptNeedLines(name)) + kind(v));

  // --- 共有された筆（code だけ） ---
  const uses: BrushUse[] = [];
  /** 今のコードがその筆を呼んだ回数の記録 */
  const useOf = (id: string): BrushUse => {
    const by = where;
    let use = uses.find(u => u.by === by && u.brush === id);
    if (!use) uses.push((use = { by, brush: id, calls: 0 }));
    return use;
  };
  const brushes = new Map<string, Closure>();
  const loading = new Set<string>();
  /** 筆のコードを動かして、筆と同じ名前の関数を取り出す。番号が空なら公開前の筆 */
  const loadBrush = (id: string): Closure => {
    const known = brushes.get(id);
    if (known) return known;
    const source = mode.name === 'script' ? undefined : id === '' ? mode.draft : mode.brushes?.(id, where !== '' && where !== 'code');
    if (!source || loading.has(id)) return fail(m.brushNotFound(id));
    if (brushes.size + loading.size >= MAX_BRUSHES) fail(m.brushTooMany(MAX_BRUSHES));
    loading.add(id);
    const before = { current, where, stream };
    where = id;
    current = undefined;
    // 筆の中の乱数は、どこから呼ばれたかに左右されない
    stream = new Stream(createHash('sha256').update(source.code).digest().readInt32LE(0));
    const scope = new Scope(top, true);
    block(read(source.code).body, scope);
    const brush = scope.vars.get(source.name)?.value;
    current = undefined;
    if (!(brush instanceof Closure)) return fail(m.brushNoFunction(source.name));
    ({ current, where, stream } = before);
    loading.delete(id);
    brushes.set(id, brush);
    return brush;
  };
  const place = (how: Value | undefined, lines: Value | undefined): Value => {
    if (!isDict(how)) return fail(m.scriptAtShape + kind(how));
    for (const key of Object.keys(how)) if (!['x', 'y', 'rotate', 'scale'].includes(key)) fail(m.scriptAtShape + m.received(key));
    const option = (key: string, other: number) => {
      const n = how[key] === undefined ? other : how[key];
      return typeof n === 'number' && Number.isFinite(n) ? n : fail(`at ${key}: ${m.scriptNeedNumber}${kind(n)}`);
    };
    const [x, y, scale, rotate] = [option('x', 0), option('y', 0), option('scale', 1), option('rotate', 0)];
    const angle = (rotate * Math.PI) / 180;
    const [cos, sin] = [scale * Math.cos(angle), scale * Math.sin(angle)];
    const move = (v: Value): Value => {
      if (Array.isArray(v)) return (spend(v.length), v.map(move));
      let out: Value = v;
      eachLine(v, line => {
        const { tool, points: path, color, width, curve, fill, opacity } = checkStroke(line, field => `at ${field}: `, ANY);
        const moved = toDict({
          tool,
          points: path.map(([px, py, p]) => [x + px! * cos - py! * sin, y + px! * sin + py! * cos, p!]),
          color,
          width: width * Math.abs(scale),
          ...(curve === undefined ? {} : { curve }),
          ...(opacity === undefined ? {} : { opacity }),
          ...(fill === undefined ? {} : { fill: fill + rotate + (scale < 0 ? 180 : 0) }),
        });
        const mark = madeOf(line);
        out = mark ? Object.assign(moved, { [MADE]: mark }) : moved;
      }, notLine('at'));
      return out;
    };
    return move(lines);
  };
  /** 同じ形の線が何本目か。模様の種に使う */
  const twins = new Map<number, number>();
  /** 線の模様は、動かす前の形から決める。離れた場所の線や、色・位置の変更には左右されない */
  const textureSeed = (line: MediaStroke, mark: Made | undefined) => {
    const { points: path, width } = mark ?? line;
    const shape = path.reduce((h, [x, y, p]) => mix(h / 1000, x!, y!, p!), mix((mode as { base: number }).base, MEDIA_TOOLS.indexOf(line.tool as MediaTool), width, (line.fill === undefined ? 0 : 1) + (line.curve ? 2 : 0)));
    const n = twins.get(shape) ?? 0;
    twins.set(shape, n + 1);
    return mix(shape / 1000, n) & 0xffffff;
  };

  // --- 線を引く ---
  const checkStroke = (
    v: Value | undefined,
    label: (field: string) => string,
    range: { width: readonly [number, number]; coordinate: readonly [number, number] },
  ): MediaStroke => {
    if (!isDict(v)) return fail(shape(mode.name === 'script' ? 'drawStroke' : 'stroke') + kind(v));
    const { tool, color } = v;
    const area = mode.name === 'code' && typeof v['fill'] === 'number' && Number.isFinite(v['fill']) ? v['fill'] : undefined;
    const width = area === undefined ? v['width'] : 1;
    const path = v['points'];
    for (const key of Object.keys(v)) if (![plain ? 'opacity' : 'tool', 'points', 'color', area === undefined ? 'width' : 'fill', ...(mode.name === 'code' ? ['curve'] : [])].includes(key)) ignored.add(key);
    if (!plain && !MEDIA_TOOLS.includes(tool as MediaTool)) fail(label('tool') + m.needOneOf(MEDIA_TOOLS.join(' / ')) + kind(tool));
    if (typeof color !== 'string' || !/^#[0-9a-fA-F]{6}$/.test(color)) return fail(label('color') + m.needColor + kind(color));
    const inRange = (n: Value, [min, max]: readonly [number, number]): n is number => typeof n === 'number' && n >= min && n <= max && Number.isFinite(n);
    const needRange = (r: readonly [number, number], shown: readonly [number, number]) => (Number.isFinite(r[1]) ? m.needNumber(...shown) : m.scriptNeedNumber);
    if (!inRange(width, range.width) || width === 0) return fail(label('width') + needRange(range.width, bounds.width) + kind(width));
    // 筆の名前を選ぶ書き方では、省略した opacity は 1、curve は false
    const curve = named && v['curve'] === undefined ? false : v['curve'];
    const opacity = named && v['opacity'] === undefined ? 1 : v['opacity'];
    if (plain && !inRange(opacity, [0, 1])) return fail(label('opacity') + m.needNumber(0, 1) + kind(opacity));
    if (mode.name === 'code' && typeof curve !== 'boolean') fail(label('curve') + m.scriptCurve + kind(curve));
    if (!Array.isArray(path) || path.length === 0) return fail(label('points') + m.needPointList + kind(path));
    if (area !== undefined && path.length < 3) return fail(label('points') + m.scriptFillPoints + m.received(path.length));
    sized(path.length);
    const clean = path.map((point, i) => {
      const at = label(`points[${i}]`);
      if (!Array.isArray(point) || point.length !== 3) return fail(at + m.needMediaPoint + kind(point));
      const [x, y, pressure] = point;
      for (const n of [x, y]) if (!inRange(n, range.coordinate)) fail(at + needRange(range.coordinate, MEDIA_RANGE.coordinate) + kind(n));
      if (!inRange(pressure, [-1e-9, 1 + 1e-9])) return fail(at + m.needMediaPoint + kind(pressure));
      return [x as number, y as number, Math.min(1, Math.max(0, pressure))];
    });
    return { tool: plain ? 'plain' : (tool as MediaTool), ...(plain ? { opacity: opacity as number } : {}), points: clean, color, ...(area === undefined ? { width } : { width: 0, fill: area }), ...(mode.name === 'code' ? { curve: curve as boolean } : {}) };
  };
  const addStroke = (v: Value | undefined) => {
    const name = mode.name === 'script' ? 'drawStroke' : mode.draft ? `${mode.draft.name}()` : 'draw';
    // at で縮めた線は、太さが1を下回ってもよい
    const range = mode.name === 'script' ? MEDIA_RANGE : { ...bounds, width: [0, bounds.width[1]] as const };
    const line = checkStroke(v, field => `${name} #${strokes.length + 1} ${field}: `, range);
    const limit = plain ? MAX_PLAIN_STROKES : MAX_ELEMENTS_PER_DRAW;
    if (strokes.length >= limit) fail(m.tooManyElements(limit));
    points += line.points.length;
    const most = plain ? MAX_PLAIN_POINTS : MAX_POINTS;
    if (points > most) fail(m.scriptTooManyPoints(most));
    const round = (n: number, unit: number) => Math.round(n * unit) / unit;
    const mark = madeOf(v as Dict);
    if (mark) mark.used = true;
    strokes.push({
      tool: line.tool,
      points: line.points.map(([x, y, p]) => [round(x!, 100), round(y!, 100), round(p!, 1000)]),
      color: line.color,
      width: line.fill === undefined ? Math.max(0.05, round(line.width, 100)) : 0,
      ...(line.fill === undefined ? {} : { fill: round(line.fill, 1000) }),
      ...(line.curve === undefined ? {} : { curve: line.curve }),
      ...(line.opacity === undefined ? {} : { opacity: round(line.opacity, 1000) }),
      ...(mode.name === 'code' && !plain ? { seed: textureSeed(line, mark) } : {}),
    });
  };

  // --- 解釈 ---
  const call = (f: Value, args: Value[]): Value => {
    spend(1);
    if (f instanceof Builtin) return f.run(args, call);
    if (!(f instanceof Closure)) return fail(m.scriptNotFunction);
    return apart(f, () => invoke(f, args));
  };
  const invoke = (f: Closure, args: Value[]): Value => {
    if (++depth > MAX_DEPTH) fail(m.scriptTooDeep);
    const from = where;
    where = f.home;
    const scope = new Scope(f.scope, true);
    f.node.params.forEach((p, i) => (p.type === 'RestElement' ? bind(p.argument, args.slice(i), scope, 'let') : bind(p, args[i], scope, 'let')));
    let result: Value;
    if (f.node.body.type === 'BlockStatement') {
      const done = block(f.node.body.body, scope);
      result = typeof done === 'object' ? done.value : undefined;
    } else result = evaluate(f.node.body, scope);
    where = from;
    depth--;
    return result;
  };

  /** 変数を宣言する（分割代入も含む） */
  const bind = (target: Pattern, value: Value, scope: Scope, how: 'var' | 'let' | 'const') => {
    destructure(target, value, scope, (leaf, v) => {
      if (leaf.type !== 'Identifier') return fail(m.scriptUnsupported(leaf.type), leaf);
      let home = scope;
      if (how === 'var') while (!home.isFunction && home.parent) home = home.parent;
      home.vars.set(leaf.name, { value: v, constant: how === 'const' });
    });
  };
  const destructure = (target: Pattern, value: Value, scope: Scope, put: (leaf: Pattern, v: Value) => void) => {
    spend(1);
    if (target.type === 'AssignmentPattern') destructure(target.left, value === undefined ? evaluate(target.right, scope) : value, scope, put);
    else if (target.type === 'ArrayPattern') {
      const items = iterate(value);
      target.elements.forEach((e, i) => {
        if (e) e.type === 'RestElement' ? destructure(e.argument, items.slice(i), scope, put) : destructure(e, items[i], scope, put);
      });
    } else if (target.type === 'ObjectPattern') {
      const used: string[] = [];
      for (const p of target.properties) {
        if (p.type === 'RestElement') {
          if (!isDict(value)) return fail(m.scriptNoProperty + kind(value), p);
          destructure(p.argument, dict(Object.fromEntries(Object.entries(value).filter(([k]) => !used.includes(k)))), scope, put);
        } else {
          const key = p.computed || p.key.type !== 'Identifier' ? text(evaluate(p.key as AnyNode, scope)) : p.key.name;
          used.push(key);
          destructure(p.value, member(value, key), scope, put);
        }
      }
    } else put(target, value);
  };

  const member = (object: Value, key: Value): Value => {
    if (object === null || object === undefined) return fail(m.scriptNoProperty + kind(object));
    if (Array.isArray(object) || typeof object === 'string') {
      if (key === 'length') return object.length;
      if (typeof key === 'number' || (typeof key === 'string' && /^\d+$/.test(key))) return object[Number(key)];
      const name = text(key);
      const table = (Array.isArray(object) ? ARRAY : STRING) as Record<string, Method<Value>>;
      if (Object.hasOwn(table, name)) return new Builtin((args, c) => table[name]!(object, args, c));
      return fail(m.scriptNoMethod(name));
    }
    const name = text(key);
    if (typeof object === 'number' && Object.hasOwn(NUMBER, name)) return new Builtin((args, c) => NUMBER[name]!(object, args, c));
    if (object instanceof Builtin) return name in object.members ? object.members[name] : fail(m.scriptNoMethod(name));
    if (object === MATH && !(name in MATH)) return fail(m.scriptNoMethod(`Math.${name}`));
    return isDict(object) ? object[name] : fail(m.scriptNoMethod(name));
  };

  const assign = (target: Pattern, value: Value, scope: Scope) =>
    destructure(target, value, scope, (leaf, v) => {
      if (leaf.type === 'Identifier') {
        const found = scope.find(leaf.name) ?? fail(m.scriptUndefined(leaf.name), leaf);
        if (found.constant) fail(m.scriptConstant(leaf.name), leaf);
        found.value = v;
      } else if (leaf.type === 'MemberExpression') {
        const object = evaluate(leaf.object, scope);
        const key = keyOf(leaf, scope);
        if (Array.isArray(object)) {
          const i = typeof key === 'number' ? key : Number(text(key));
          if (!Number.isInteger(i) || i < 0) fail(m.scriptUnsupported(text(key)), leaf);
          if (i >= object.length) grow(object, i + 1 - object.length);
          while (object.length < i) object.push(undefined);
          object[i] = v;
        } else if (isDict(object) && object !== MATH) object[text(key)] = v;
        else fail(m.scriptNoProperty + kind(object), leaf);
      } else fail(m.scriptUnsupported(leaf.type), leaf);
    });

  const keyOf = (node: AnyNode & { type: 'MemberExpression' }, scope: Scope): Value =>
    node.computed ? evaluate(node.property, scope) : node.property.type === 'Identifier' ? node.property.name : fail(m.scriptUnsupported(node.property.type), node);

  const binary = (operator: string, a: Value, b: Value): Value => {
    if (operator === '===') return a === b;
    if (operator === '!==') return a !== b;
    if (operator === '==' || operator === '!=') {
      const same = isPrimitive(a) && isPrimitive(b) ? a == b : a === b;
      return same === (operator === '==');
    }
    const x = primitive(a) as number;
    const y = primitive(b) as number;
    switch (operator) {
      case '+': return typeof x === 'string' || typeof y === 'string' ? text(`${x}${y}`) : Number(x) + Number(y);
      case '-': return x - y;
      case '*': return x * y;
      case '/': return x / y;
      case '%': return x % y;
      case '**': return x ** y;
      case '<': return x < y;
      case '>': return x > y;
      case '<=': return x <= y;
      case '>=': return x >= y;
      case '&': return x & y;
      case '|': return x | y;
      case '^': return x ^ y;
      case '<<': return x << y;
      case '>>': return x >> y;
      case '>>>': return x >>> y;
      default: return fail(m.scriptUnsupported(operator));
    }
  };

  const spread = (nodes: (AnyNode | null)[], scope: Scope): Value[] => {
    const out: Value[] = [];
    for (const n of nodes) {
      if (n === null) out.push(undefined);
      else if (n.type === 'SpreadElement') for (const v of iterate(evaluate(n.argument, scope))) out.push(v);
      else out.push(evaluate(n, scope));
    }
    return out;
  };

  const evaluate = (node: AnyNode, scope: Scope): Value => {
    spend(1);
    const outer = current;
    current = node;
    const value = compute(node, scope);
    current = outer;
    return value;
  };
  const compute = (node: AnyNode, scope: Scope): Value => {
    switch (node.type) {
      case 'Literal':
        if (node.regex || node.bigint) return fail(m.scriptUnsupported(node.raw ?? 'literal'));
        return node.value as Value;
      case 'Identifier': {
        const found = scope.find(node.name);
        return found ? found.value : fail(m.scriptUndefined(node.name));
      }
      case 'TemplateLiteral': {
        let out = node.quasis[0]!.value.cooked ?? '';
        node.expressions.forEach((e, i) => (out += text(evaluate(e, scope)) + (node.quasis[i + 1]!.value.cooked ?? '')));
        return text(out);
      }
      case 'ArrayExpression': return spread(node.elements, scope);
      case 'ObjectExpression': {
        const out = dict();
        for (const p of node.properties) {
          if (p.type === 'SpreadElement') {
            const from = evaluate(p.argument, scope);
            const mark = isDict(from) ? madeOf(from) : undefined;
            if (mark) mark.used = true;
            if (isDict(from)) for (const k of Object.keys(from)) (spend(1), (out[k] = from[k]));
            continue;
          }
          if (p.kind !== 'init') return fail(m.scriptUnsupported(p.kind), p);
          out[p.computed || p.key.type !== 'Identifier' ? text(evaluate(p.key, scope)) : p.key.name] = evaluate(p.value, scope);
        }
        return out;
      }
      case 'FunctionExpression':
      case 'ArrowFunctionExpression':
        if (node.async || node.generator) return fail(m.scriptUnsupported(node.async ? 'async' : 'function*'));
        return new Closure(node, scope, where);
      case 'UnaryExpression': {
        if (node.operator === 'typeof') {
          const v = evaluate(node.argument, scope);
          return isFunction(v) ? 'function' : typeof v;
        }
        const v = evaluate(node.argument, scope);
        if (node.operator === '!') return !v;
        if (node.operator === '-') return -num(v);
        if (node.operator === '+') return num(v);
        if (node.operator === '~') return ~num(v);
        return fail(m.scriptUnsupported(node.operator));
      }
      case 'BinaryExpression':
        if (node.left.type === 'PrivateIdentifier') return fail(m.scriptUnsupported('#'));
        return binary(node.operator, evaluate(node.left, scope), evaluate(node.right, scope));
      case 'LogicalExpression': {
        const left = evaluate(node.left, scope);
        const stop = node.operator === '&&' ? !left : node.operator === '||' ? !!left : left !== null && left !== undefined;
        return stop ? left : evaluate(node.right, scope);
      }
      case 'ConditionalExpression': return evaluate(evaluate(node.test, scope) ? node.consequent : node.alternate, scope);
      case 'AssignmentExpression': {
        if (node.operator === '=') {
          const value = evaluate(node.right, scope);
          assign(node.left, value, scope);
          return value;
        }
        const operator = node.operator.slice(0, -1);
        const before = evaluate(node.left as AnyNode, scope);
        if (operator === '&&' || operator === '||' || operator === '??') {
          const stop = operator === '&&' ? !before : operator === '||' ? !!before : before !== null && before !== undefined;
          if (stop) return before;
        }
        const right = evaluate(node.right, scope);
        const value = operator === '&&' || operator === '||' || operator === '??' ? right : binary(operator, before, right);
        assign(node.left, value, scope);
        return value;
      }
      case 'UpdateExpression': {
        const before = num(evaluate(node.argument, scope));
        const after = node.operator === '++' ? before + 1 : before - 1;
        assign(node.argument as Pattern, after, scope);
        return node.prefix ? after : before;
      }
      case 'SequenceExpression': return node.expressions.map(e => evaluate(e, scope)).at(-1);
      case 'MemberExpression': {
        if (node.object.type === 'Super') return fail(m.scriptUnsupported('super'));
        const object = evaluate(node.object, scope);
        if (node.optional && (object === null || object === undefined)) return undefined;
        return member(object, keyOf(node, scope));
      }
      case 'ChainExpression': return evaluate(node.expression, scope);
      case 'CallExpression': {
        if (node.callee.type === 'Super') return fail(m.scriptUnsupported('super'));
        const f = evaluate(node.callee, scope);
        if (node.optional && (f === null || f === undefined)) return undefined;
        return call(f, spread(node.arguments, scope));
      }
      case 'NewExpression':
        if (node.callee.type === 'Identifier' && node.callee.name === 'Array') return makeArray(spread(node.arguments, scope), call);
        return fail(m.scriptUnsupported('new'));
      case 'ParenthesizedExpression': return evaluate(node.expression, scope);
      default: return fail(m.scriptUnsupported(node.type));
    }
  };

  const declare = (node: AnyNode & { type: 'VariableDeclaration' }, scope: Scope) => {
    if (node.kind !== 'var' && node.kind !== 'let' && node.kind !== 'const') return fail(m.scriptUnsupported(node.kind), node);
    for (const d of node.declarations) {
      if (node.kind === 'var' && !d.init && d.id.type === 'Identifier' && scope.find(d.id.name)) continue;
      bind(d.id, d.init ? evaluate(d.init, scope) : undefined, scope, node.kind);
    }
  };
  /** 関数の宣言は、書かれた場所より前でも使える */
  const block = (body: AnyNode[], scope: Scope): Completion => {
    for (const s of body) {
      if (s.type !== 'FunctionDeclaration') continue;
      if (s.async || s.generator) fail(m.scriptUnsupported(s.async ? 'async' : 'function*'), s);
      scope.vars.set(s.id!.name, { value: new Closure(s, scope, where), constant: false });
    }
    for (const s of body) {
      const done = execute(s, scope);
      if (done !== undefined) return done;
    }
    return undefined;
  };
  const execute = (node: AnyNode, scope: Scope): Completion => {
    spend(1);
    current = node;
    switch (node.type) {
      case 'ExpressionStatement': return void evaluate(node.expression, scope);
      case 'VariableDeclaration': return void declare(node, scope);
      case 'FunctionDeclaration':
      case 'EmptyStatement': return undefined;
      case 'BlockStatement': return block(node.body, new Scope(scope));
      case 'ReturnStatement': return { value: node.argument ? evaluate(node.argument, scope) : undefined };
      case 'BreakStatement':
      case 'ContinueStatement':
        if (node.label) return fail(m.scriptUnsupported('label'), node);
        return node.type === 'BreakStatement' ? BREAK : CONTINUE;
      case 'IfStatement':
        if (evaluate(node.test, scope)) return execute(node.consequent, scope);
        return node.alternate ? execute(node.alternate, scope) : undefined;
      case 'ForStatement': {
        let inner = new Scope(scope);
        if (node.init) node.init.type === 'VariableDeclaration' ? declare(node.init, inner) : evaluate(node.init, inner);
        while (!node.test || evaluate(node.test, inner)) {
          const done = execute(node.body, inner);
          if (done === BREAK) break;
          if (typeof done === 'object') return done;
          inner = inner.copy();
          if (node.update) evaluate(node.update, inner);
        }
        return undefined;
      }
      case 'ForOfStatement':
      case 'ForInStatement': {
        const target = evaluate(node.right, scope);
        for (const v of node.type === 'ForOfStatement' ? iterate(target) : keysOf(target)) {
          const inner = new Scope(scope);
          if (node.left.type === 'VariableDeclaration') bind(node.left.declarations[0]!.id, v, inner, node.left.kind as 'let');
          else assign(node.left, v, inner);
          const done = execute(node.body, inner);
          if (done === BREAK) break;
          if (typeof done === 'object') return done;
        }
        return undefined;
      }
      case 'WhileStatement':
      case 'DoWhileStatement': {
        let first = node.type === 'DoWhileStatement';
        while (first || evaluate(node.test, scope)) {
          first = false;
          const done = execute(node.body, scope);
          if (done === BREAK) break;
          if (typeof done === 'object') return done;
        }
        return undefined;
      }
      default: return fail(m.scriptUnsupported(node.type), node);
    }
  };

  const read = (code: string) => {
    try {
      return parse(code, { ecmaVersion: 2023, sourceType: 'script', locations: true });
    } catch (e) {
      if (!(e instanceof SyntaxError)) throw e;
      const { loc } = e as SyntaxError & { loc?: { line: number; column: number } };
      throw new ScriptError(m.scriptSyntax(e.message.replace(/ \(\d+:\d+\)$/, '')) + (loc ? m.scriptPosition(loc.line, loc.column + 1, where || 'code') : ''));
    }
  };
  const top = new Scope(undefined, true);
  for (const [name, value] of Object.entries(GLOBALS)) top.vars.set(name, { value, constant: true });
  let params = '';

  try {
    if (mode.name === 'code' && mode.draft) {
      const { name, code } = mode.draft;
      const brush = loadBrush('');
      const list = brush.node.params;
      if (list.length) params = code.slice(list[0]!.start, list.at(-1)!.end);
      for (const args of mode.trials?.map(t => [dict(t as Record<string, Value>)]) ?? [[]]) {
        if (args[0]) trial = args[0]['inside'] === true ? m.brushTrialFill : m.brushTrialStroke;
        const before = strokes.length;
        const lines = call(brush, args);
        current = undefined;
        eachLine(lines, addStroke, v => fail((named && isDict(v) ? m.brushNeedLines(name) : m.brushNoLines(name)) + kind(v)));
        if (strokes.length === before) fail(m.brushNoLines(name));
      }
    } else block(read(source).body, new Scope(top, true));
  } catch (e) {
    if (e instanceof ScriptError) throw e;
    // 入れ子が深すぎて、解析や解釈のための領域を使い切った
    if (e instanceof RangeError) throw new ScriptError(m.scriptTooDeep);
    throw e;
  }
  if (strokes.length === 0) throw new ScriptError(made.length ? m.scriptNothingDrawn : m.svgEmpty);
  return { strokes, ignored: [...ignored], undrawn: made.filter(v => !v.used).length, uses, params, steps, ...(size ? { size } : {}) };
}
