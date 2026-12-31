// MD 파일을 만들 때 백슬래시 이스케이프가 풀려 깨진 LaTeX 명령을 되돌린다.
// 예: "\times" → 탭 + "imes", "\rightarrow" → CR + "ightarrow", "\neq" → 줄바꿈 + "eq"

const ESCAPES: { chars: string[]; commands: string }[] = [
  {
    chars: ["\t"],
    commands:
      "times theta tan tanh tau text textbf textit textrm texttt textstyle tfrac tbinom to top tilde triangle triangleq triangleleft triangleright therefore tag twoheadrightarrow",
  },
  // 편집기(textarea)는 CR 을 LF 로 바꾸므로 "ight…" 는 줄바꿈 뒤에서도 되돌린다
  { chars: ["\n", "\r\n"], commands: "right rightarrow" },
  {
    chars: ["\r"],
    commands: "right rightarrow rightleftharpoons rho rangle rbrace rbrack rceil rfloor rm rvert rVert rtimes rule",
  },
  // 줄바꿈은 정상 줄과 구분되지 않을 수 있어, 남은 글자가 줄 첫머리에 올 일이 없는 명령만 되돌린다.
  // \nu("u"), \ne("e"), \nexists("exists") 등은 일부러 뺐다.
  {
    chars: ["\n", "\r\n"],
    commands: "neq nabla notin nparallel nleq ngeq nsubseteq nrightarrow nRightarrow",
  },
  {
    chars: ["\f"],
    commands: "frac forall flat frown fbox footnotesize",
  },
  {
    chars: ["\b"],
    commands: "beta begin bar binom boldsymbol bold bf big bigl bigr bigg bigcup bigcap bigoplus bot bullet because breve boxed backslash",
  },
  {
    chars: ["\v"],
    commands: "vec varepsilon varphi vartheta varnothing varrho varsigma vdots vdash vee vert vspace",
  },
  {
    chars: ["\x07"],
    commands: "alpha angle approx approxeq arcsin arccos arctan arg ast acute amalg",
  },
];

// 제어 문자 + 남은 글자 → 원래 명령
const BROKEN = new Map<string, string>();
for (const { chars, commands } of ESCAPES) {
  for (const cmd of commands.split(" ")) {
    for (const c of chars) BROKEN.set(c + cmd.slice(1), `\\${cmd}`);
  }
}

const BROKEN_RE = /(\r\n|[\t\n\v\f\r\b\x07])([A-Za-z]+)/g;
// $$…$$ 또는 한 문단 안의 $…$
const MATH_RE = /\$\$[\s\S]*?\$\$|(?<![\\$])\$(?!\$)(?:\\[\s\S]|[^$\\\n]|\n(?!\s*\n))+?\$/g;
const FENCE_RE = /^ {0,3}(`{3,}|~{3,})[^\n]*\n[\s\S]*?(?:^ {0,3}\1[`~]*[ \t]*\r?$|(?![\s\S]))/gm;

export function repairMathEscapes(text: string): { text: string; commands: string[] } {
  const commands: string[] = [];
  const fixMath = (part: string) =>
    part.replace(MATH_RE, (math) =>
      math.replace(BROKEN_RE, (all: string, ctrl: string, rest: string) => {
        const cmd = BROKEN.get(ctrl + rest);
        if (!cmd) return all;
        commands.push(cmd);
        return cmd;
      }),
    );
  let out = "";
  let pos = 0;
  for (const fence of text.matchAll(FENCE_RE)) {
    out += fixMath(text.slice(pos, fence.index)) + fence[0];
    pos = fence.index + fence[0].length;
  }
  out += fixMath(text.slice(pos));
  return { text: out, commands };
}
