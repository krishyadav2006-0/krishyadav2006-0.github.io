import type { ReactNode } from 'react';
import type { Art as Name } from '../content';

const curve = (f: (x: number) => number) =>
  'M' + Array.from({ length: 49 }, (_, i) => `${(60 + i * 4.17).toFixed(1)} ${(152 - 104 * f(i / 48)).toFixed(1)}`).join(' ');
const cos = (k: number, x: number) => Math.cos(2 * Math.PI * k * x);

const drawings: Record<Name, ReactNode> = {
  dustbin: <>
    <path className="t" d="M50 172h220" />
    <path className="f" d="M128 84h72l-7 88h-58z" /><path className="t" d="M148 100l3 58M164 100v58M180 100l-3 58" />
    <path className="f lid" d="M120 84c0-8 4-12 12-12h64c8 0 12 4 12 12z" />
    <rect className="f b" x="98" y="104" width="22" height="16" rx="4" /><circle className="on" cx="104" cy="112" r="2.5" /><circle className="on" cx="113" cy="112" r="2.5" />
    <path className="y wave" d="M88 104a12 12 0 0 0 0 16" /><path className="y wave w2" d="M78 98a22 22 0 0 0 0 28" /><path className="y wave w3" d="M68 92a32 32 0 0 0 0 40" />
  </>,
  lifi: <>
    <rect className="f b" x="46" y="74" width="58" height="52" rx="8" /><path className="t" d="M58 74v-10M75 74v-10M92 74v-10M58 126v10M75 126v10M92 126v10" />
    <path className="f y" d="M104 88h8a12 12 0 0 1 0 24h-8" />
    <path className="t" d="M126 92l74-14M126 108l74 14" /><path className="y bits" d="M128 100h70" strokeWidth="6" />
    <path className="f v" d="M206 82v36" strokeWidth="6" /><rect className="f v" x="212" y="74" width="58" height="52" rx="8" /><path className="t" d="M224 74v-10M241 74v-10M258 74v-10M224 126v10M241 126v10M258 126v10" />
  </>,
  rain: <>
    <path className="f" d="M116 88a22 22 0 0 1 4-43 32 32 0 0 1 60-4 24 24 0 0 1 20 47z" />
    <path className="y drop" d="M128 98v9" /><path className="y drop d2" d="M150 98v9" /><path className="y drop d3" d="M172 98v9" /><path className="y drop d4" d="M190 98v9" />
    <path className="f b" d="M96 164h118l14 16H82z" /><path className="b" d="M118 164l-6 16M140 164l-3 16M162 164v16M184 164l5 16" /><path className="t" d="M228 172h34v-30" /><circle className="on led" cx="262" cy="136" r="5" />
  </>,
  server: <>
    <rect className="f" x="96" y="50" width="128" height="34" rx="8" /><rect className="f b" x="96" y="88" width="128" height="34" rx="8" /><rect className="f" x="96" y="126" width="128" height="34" rx="8" />
    <circle className="on led" cx="114" cy="67" r="4" /><circle className="on led l2" cx="114" cy="105" r="4" /><circle className="on led" cx="114" cy="143" r="4" />
    <path className="t" d="M132 67h72M132 105h72M132 143h72" /><path className="y bits" d="M224 105h54M96 105H42" />
  </>,
  defects: <>
    <rect className="f" x="62" y="46" width="196" height="112" rx="10" /><path className="t" d="M62 68h196" />
    <path className="b" d="M88 140v-26M112 140v-46M136 140v-18M160 140v-36" strokeWidth="9" /><circle className="v" cx="214" cy="108" r="22" /><path className="y" d="M206 100l16 16M222 100l-16 16" />
  </>,
  finger: <>
    <rect className="f b" x="104" y="34" width="112" height="132" rx="18" />
    <path className="y" d="M134 122c5-12 4-20 4-28a22 22 0 0 1 44 0c0 14 0 24-5 36M148 134c5-14 4-26 4-38a8 8 0 0 1 16 0c0 16 0 28-6 42M126 104c-2-30 12-46 34-46s36 16 34 44" />
    <path className="v wave" d="M116 84h88" /><path className="v wave w2" d="M116 104h88" /><path className="v wave w3" d="M116 124h88" />
  </>,
  windows: <>
    <path className="t" d="M50 38v114h222M50 100h222M160 38v114" />
    <path className="b" d={curve(x => .54 - .46 * cos(1, x))} /><path className="v" d={curve(x => .5 - .5 * cos(1, x))} /><path className="y" strokeWidth="4" d={curve(x => .42 - .5 * cos(1, x) + .08 * cos(2, x))} />
  </>,
  link: <>
    <rect className="f" x="44" y="54" width="232" height="34" rx="17" /><path className="t" d="M66 71h168" /><path className="y bits" d="M160 94v20" />
    <rect className="f b" x="104" y="120" width="112" height="34" rx="17" /><path className="b" d="M126 137h40" strokeWidth="5" /><circle className="v" cx="192" cy="135" r="6" /><path className="v" d="M197 140l6 6" />
  </>,
};

export const Art = ({ name }: { name: Name }) => <svg className="art" viewBox="0 0 320 200" aria-hidden>{drawings[name]}</svg>;
