// md-viewer·md2cartoon 첫 화면 샘플
export const SAMPLE_MD_MATH = `# 고등수학 & LaTeX 수식 뷰어 샘플

이 페이지는 **Markdown** 문서와 **LaTeX 수식**을 실시간으로 렌더링하는 뷰어입니다.

---

## 1. 기본 대수 및 이차방정식
근의 공식(Quadratic Formula)은 다음과 같습니다:
$$x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$$

인라인 수식 예시: 판별식 $D = b^2 - 4ac > 0$ 이면 서로 다른 두 실근을 갖습니다.

---

## 2. 미적분학 (Calculus)
함수 $f(x)$에 대한 정적분과 미적분학의 기본정리:
$$\\int_{a}^{b} f(x) \\, dx = F(b) - F(a) = \\left[ F(x) \\right]_{a}^{b}$$

극한과 도함수의 정의:
$$f'(x) = \\lim_{h \\to 0} \\frac{f(x+h) - f(x)}{h}$$

다변수 함수의 편미분 및 가우스 적분:
$$\\int_{-\\infty}^{\\infty} e^{-x^2} \\, dx = \\sqrt{\\pi}$$

---

## 3. 행렬과 선형대수학 (Linear Algebra)
$2 \\times 2$ 행렬의 역행렬:
$$A = \\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}, \\quad A^{-1} = \\frac{1}{ad - bc} \\begin{pmatrix} d & -b \\\\ -c & a \\end{pmatrix}$$

고유값 방정식:
$$\\det(A - \\lambda I) = 0$$

---

## 4. 시그마 수열과 무한급수
$$\\sum_{k=1}^{n} k = \\frac{n(n+1)}{2}, \\quad \\sum_{k=1}^{n} k^2 = \\frac{n(n+1)(2n+1)}{6}$$

오일러 공식 (Euler's Identity):
$$e^{i\\pi} + 1 = 0$$

---

## 5. 표(Table) 및 체크리스트 예시

| 수식 종류 | LaTeX 표현 | 설명 |
| :--- | :--- | :--- |
| 분수 | \`\\frac{a}{b}\` | 분자와 분모 표현 |
| 제곱근 | \`\\sqrt[n]{x}\` | n제곱근 표현 |
| 적분 | \`\\int_{a}^{b} f(x) dx\` | 정적분 기호 |
| 시그마 | \`\\sum_{i=1}^{n} x_i\` | 수열의 합 기호 |

- [x] '파일 선택'으로 로컬 .md 파일 불러오기
- [x] 'Load'로 원격 URL .md 파일 다운로드
- [x] 24줄 편집기에서 실시간 수정 및 동기화
- [x] LaTeX inline ($...$) 및 block ($$...$$) 수식 렌더링
`;
