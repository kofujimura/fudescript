/** はじめからある筆のコード。言語（FudeScript）の一部で、サイトの記録とは関係しない */
import { readFileSync } from 'node:fs';
import { PLAIN } from './script.ts';

export const SAMPLE_NAMES = ['pencil', 'crayon', 'paint', 'watercolor'];
/** 筆の名前を選ぶ書き方（c13）では、無地も筆の1つとして並べる */
export const NAMED_SAMPLES = [...SAMPLE_NAMES, PLAIN];
const PLAIN_CODE = `// 無地：質感のない線と面（組み込み）
const plain = ({ inside, points, color, width, opacity, curve }) => inside
  ? fill({ brush: 'plain', points, color, opacity, curve })
  : stroke({ brush: 'plain', points, color, width, opacity, curve });`;
export const sampleCode = (name: string) => (name === PLAIN ? PLAIN_CODE : readFileSync(new URL(`../brushes/${name}.js`, import.meta.url), 'utf8').trim());
/** 筆の名前を選ばない書き方（c12）のコードに直す。違いは、無地の筆を名前で指定するかどうかだけ */
export const unnamed = (code: string) => code.replaceAll("brush: 'plain', ", '');
