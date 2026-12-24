# 특작(特作) 수학 10-가/나 — 문제·해설 합본

- 출판사: 신사고 (SINSAGO)
- 구성: 총 7개 대단원, 19개 중단원 (핵심 개념 정리 TEXT ZIP + STEP 1 WARMING UP + STEP 2 MAIN TRAINING 예제·유제 + STEP 3 PERFECT EXERCISE + 삼각함수표)
- 총 문항 수: **408문항**
  - STEP 1 WARMING UP: 94문항 (93문항 1:1 매칭, 원본 본문 누락 1문항: 18단원 001번)
  - STEP 2 MAIN TRAINING 예제: 71문항 (본문 내 4단계 풀이·첨삭 수록)
  - STEP 2 MAIN TRAINING 유제: 93문항 (90문항 1:1 매칭, 원본 해설 누락 2문항: 06단원 유제 2-2·18단원 유제 4-1, 원본 본문 누락 1문항: 19단원 유제 1-1)
  - STEP 3 PERFECT EXERCISE: 150문항 (**150문항 전 문항 1:1 매칭 완료** — 정답·신사고 쌤의 KEY POINT·상세 풀이·별해 통합)

## 차례

### {수학 10-가}
- **I. 집합과 수체계**
  - 01 집합 (Warming Up 5 · 예제 4 · 유제 5 · Perfect Exercise 7)
  - 02 명제 (Warming Up 5 · 예제 4 · 유제 6 · Perfect Exercise 7)
  - 03 실수 (Warming Up 5 · 예제 3 · 유제 5 · Perfect Exercise 9)
  - 04 복소수 (Warming Up 5 · 예제 2 · 유제 2 · Perfect Exercise 8)
- **II. 문자와 식**
  - 05 다항식의 연산과 나머지정리 (Warming Up 5 · 예제 3 · 유제 6 · Perfect Exercise 5)
  - 06 인수분해, 약수와 배수 (Warming Up 5 · 예제 2 · 유제 4 · Perfect Exercise 8)
  - 07 유리식과 무리식 (Warming Up 5 · 예제 4 · 유제 7 · Perfect Exercise 8)
  - 08 방정식 (Warming Up 5 · 예제 7 · 유제 10 · Perfect Exercise 11)
  - 09 부등식 (Warming Up 5 · 예제 4 · 유제 5 · Perfect Exercise 8)
- **III. 통계**
  - 10 산포도와 표준편차 (Warming Up 5 · 예제 2 · 유제 3 · Perfect Exercise 8)
### {수학 10-나}
- **IV. 도형의 방정식**
  - 11 평면좌표와 직선의 방정식 (Warming Up 4 · 예제 4 · 유제 4 · Perfect Exercise 8)
  - 12 원의 방정식 (Warming Up 5 · 예제 4 · 유제 6 · Perfect Exercise 8)
  - 13 도형의 이동 (Warming Up 5 · 예제 3 · 유제 3 · Perfect Exercise 5)
- **V. 부등식의 영역**
  - 14 부등식의 영역 (Warming Up 5 · 예제 4 · 유제 5 · Perfect Exercise 8)
- **VI. 함수**
  - 15 함수 (Warming Up 5 · 예제 5 · 유제 5 · Perfect Exercise 11)
  - 16 이차함수의 활용 (Warming Up 5 · 예제 4 · 유제 4 · Perfect Exercise 8)
  - 17 유리함수와 무리함수 (Warming Up 5 · 예제 4 · 유제 5 · Perfect Exercise 8)
- **VII. 삼각함수**
  - 18 삼각함수 (Warming Up 5 · 예제 4 · 유제 4 · Perfect Exercise 7)
  - 19 삼각형에의 응용 (Warming Up 5 · 예제 4 · 유제 4 · Perfect Exercise 8)
- **부록**: 삼각함수표

---

# {수학 10-가}

# I. 집합과 수체계

## 01 집합

### 핵심 개념 정리 (TEXT ZIP)

1 집합의 포함 관계

(1) 부분집합 : 집합 $A$ 의 모든 원소가 집합 $B$ 에 속할 때, 집합 $A$ 는 집합 $B$ 의 부분집합이라 하고, $A \subset B$ 또는 $B \supset A^{(1)}$ 로 나타낸다.
(2) 진부분집합 : $A \subset B$ 이고 $A \neq B$ 일 때, $A$ 를 $B$ 의 진부분집합이라고 한다.
(3) 서로소 : 두 집합 $A, B$ 에 대하여 $A \cap B=\phi$ 일 때, $A$ 와 $B$ 는 서로소라고 한다.

2 부분집합의 개수
집합 $A=\left\{a_{1}, a_{2}, a_{3}, \cdots, a_{n}\right\}$ 에 대하여

(1) 집합 $A$ 의 부분집합의 개수 : $2^{n 2}$
(2) 집합 $A$ 의 원소 중 $m(m \leqq n)$ 개를 반드시 포함하는 부분집합의 개수 : $2^{n-m}$
(3) 집합 $A$ 의 원소 중 $l(l \leqq n)$ 개를 포함하지 않는 부분집합의 개수 : $2^{n-l}$

3 집합의 연산 법칙
세 집합 $A, B, C$ 에 대하여

(1) 교환법칙 : $A \cup B=B \cup A, A \cap B=B \cap A$
(2) 결합법칙 : $A \cup(B \cup C)=(A \cup B) \cup C, A \cap(B \cap C)=(A \cap B) \cap C$
(3) 분배법칙 : $A \cup(B \cap C)=(A \cup B) \cap(A \cup C)$
$$
A \cap(B \cup C)=(A \cap B) \cup(A \cap C)
$$
(4) 드 모르간의 법칙 : $(A \cup B)^{ C }=A^{ C } \cap B^{ C },(A \cap B)^{ C }=A^{ C } \cup B^{ C }$

4 집합의 연산에 대한 여러 가지 성질 ${ }^{(4)}$
전체집합 $U$ 의 두 부분집합 $A, B$ 에 대하여

(1) $\left(A^{ C }\right)^{ C }=A, U^{ C }=\phi, \phi^{ C }=U, A \cup A^{ C }=U, A \cap A^{ C }=\phi$
(2) $A-B=A \cap B^{ C }=A-(A \cap B)=(A \cup B)-B$

5 유한집합의 원소의 개수

(1) $n(A \cup B)=n(A)+n(B)-n(A \cap B)$
(2) $n(A \cup B \cup C)=n(A)+n(B)+n(C)-n(A \cap B)-n(B \cap C)$
$$
-n(C \cap A)+n(A \cap B \cap C)
$$
(3) $n\left(A^{ C }\right)=n(U)-n(A)$ (단, $U$ 는 전체집합)
(4) $n(A-B)=n(A)-n(A \cap B)=n(A \cup B)-n(B)$
(1) 서로 같은 집합
$A \subset B$ 이고 $B \subset A$ 이면 두 집 합 $A, B$ 는 서로 같다고 하며, $A=B$ 로 나타낸다.
(2) 집합 $A$ 의 진부분집합의 개수
$$
: 2^{n}-1
$$
(3) 원소의 개수가 $n$ 인 집합 $A$ 에 대하여 특정한 원소 $m$ 개는 반드시 포함하고, $r$ 개는 포함 하지 않는 부분집합의 개수는
$$
2^{n-m-r}(\text { 단, } m+r \leqq n)
$$
(4) $A \subset B \Longleftrightarrow A \cap B=A$
$$
\begin{aligned}
& \Longleftrightarrow A \cup B=B \\
& \Longleftrightarrow A-B=\phi \\
& \Longleftrightarrow B^{c} \subset A^{c}
\end{aligned}
$$

문제 해결율 위한 교과서 뛰어넘기

멱집합
멱집합은 어떤 집합의 모든 부분집합을 원소로 가지는 집합이다.
예를 들어 $A=\{1,2,3\}$ 일 때, $A$ 의 멱집합은
$\{\phi,\{1\},\{2\},\{3\},\{1,2\},\{1,3\},\{2,3\},\{1,2,3\}\}$ 으로 원소의 개수는 8 이다.

### STEP 1. WARMING UP

#### 001. `TZ10-01-W01`

##### 문제
부분집합의 개수 두 집합 $A=\{1,2,3,4,5,6,7\}, B=\{4,5,6,7,9,10\}$ 에 대하여 $(A-B) \subset X \subset A$
를 만족하는 집합 $X$ 의 개수는?
(1) 4
(2) 12
(3) 16
(4) 20
(5) 24

##### 풀이
$A-B=\{1,2,3\}$ 이므로 집합 $X$ 는 집합 $A$ 의 부분 집합 중 원소 1, 2, 3을 반드시 포함하는 집합이다. 따라서 집합 $X$ 의 개수는
$$
2^{7-3}=2^{4}=16
$$
답 ③

---

#### 002. `TZ10-01-W02`

##### 문제
집합 $A=\{1,2,3,4\}$ 에 대하여 집합 $P(A)=\{X \mid X \subset A\}$ 로 정의할 때, 집합 $P(A)$ 의 부분집합의 개수는?
(1) $2^{4}$
(2) $2^{8}$
(3) $2^{12}$
(4) $2^{16}$
(5) $2^{32}$

##### 풀이
집합 $P(A)$ 의 원소는 집합 $A$ 의 부분집합이므로
$$
n(P(A))=2^{4}=16
$$
따라서 집합 $P(A)$ 의 부분집합의 개수는 $2^{16}$ 이다.
답 ④

---

#### 003. `TZ10-01-W03`

##### 문제
두 집합 $A=\left\{x^{2}+x, 3\right\}, B=\left\{x^{2}+2 x, 2,6\right\}$ 에 대하여 $A \cup B=B$ 를 만족하는 모든 $x$ 의 값의 곱을 구하시오.
집합의 연산

##### 풀이
$A \cup B=B$ 이면 $A \subset B$
이므로 $x^{2}+2 x=3$ 이어야 한다. 즉,
$$
\begin{aligned}
& x^{2}+2 x-3=0, \quad(x+3)(x-1)=0 \\
& \therefore x=-3 \text { 또는 } x=1
\end{aligned}
$$
    (i) $x=-3$ 일 때
집합 $A$ 에서 $\quad x^{2}+x=(-3)^{2}+(-3)=6$
$$
\therefore A=\{3,6\}
$$
따라서 $A \subset B$ 를 만족한다.
    (ii) $x=1$ 일 때
집합 $A$ 에서 $\quad x^{2}+x=1^{2}+1=2$
$$
\therefore A=\{2,3\}
$$
따라서 $A \subset B$ 를 만족한다.
    (i) , (ii)에서 모든 $x$ 의 값의 곱은
$$
(-3) \times 1=-3
$$
답 -3

---

#### 004. `TZ10-01-W04`

##### 문제
전체집합 $U$ 의 두 부분집합 $A, B$ 에 대하여 $A \odot B=A^{C}-B^{C}$ 으로 정의할 때, 다음 중 집합 $(A \odot B) \odot A$ 와 같은 것은?
(1) $\phi$
(2) $A$
(3) $A-B$
(4) $B-A$
(5) $A \cap B$

집합의 연산

##### 풀이
$A \odot B=A^{ C }-B^{ C }=A^{ C } \cap\left(B^{ C }\right)^{ C }$
$$
\begin{aligned}
=A^{C} \cap B=B & -A \\
\therefore(A \odot B) \odot A & =(B-A) \odot A \\
& =A-(B-A) \\
& =A(\because A \cap(B-A)=\phi)
\end{aligned}
$$
답 ②

**신사고 쌤의 특별한 별해**

$$
\begin{aligned}
(A \odot B) \odot A & =\left(A^{C}-B^{C}\right) \odot A=\left\{A^{C} \cap\left(B^{C}\right)^{C}\right\} \odot A \\
& =\left(A^{C} \cap B\right) \odot A=\left(A^{C} \cap B\right)^{C}-A^{C} \\
& =\left\{\left(A^{C}\right)^{C} \cup B^{C}\right\} \cap\left(A^{C}\right)^{C} \\
& =\left(A \cup B^{C}\right) \cap A=A
\end{aligned}
$$

---

#### 005. `TZ10-01-W05`

##### 문제
어느 학급의 35 명의 학생을 대상으로 가지고 있는 수학 참고서를 조사하였다. 신사고 참 고서를 가지고 있는 학생이 25 명, 다른 출판사 참고서를 가지고 있는 학생이 18 명일 때, 신사고 참고서와 다른 출판사 참고서를 모두 가지고 있는 학생 수의 최대값과 최소값의 합을 구하시오.

##### 풀이
전체 학생의 집합을 $U$, 신사고 참고서를 가지고 있 는 학생의 집합을 $A$, 다른 출판사 참고서를 가지고 있는 학생의 집합을 $B$ 라 하면
$$
n(U)=35, n(A)=25, n(B)=18
$$
이 때, $n(A \cap B)=n(A)+n(B)-n(A \cup B)$ 이 므로 $n(A \cup B)$ 가 최대일 때 $n(A \cap B)$ 가 최소이 고, $n(A \cup B)$ 가 최소일 때 $n(A \cap B)$ 가 최대이다.
    (i) $n(A \cup B)$ 가 최대인 경우는 $A \cup B=U$ 일 때이 므로 $n(A \cup B)$ 의 최대값은 35 이다.
$$
\therefore n(A \cap B)=25+18-35=8
$$
    (ii) $n(A \cup B)$ 가 최소인 경우는 $B \subset A$, 즉 $A \cup B=A$ 일 때이므로 $n(A \cup B)$ 의 최소값은 25 이다.
$$
\therefore n(A \cap B)=25+18-25=18
$$
따라서 $n(A \cap B)$ 의 최대값은 18 , 최소값은 8 이므 로 최대값과 최소값의 합은
$$
18+8=26
$$
답 26

---

### STEP 2. MAIN TRAINING

#### 예제 1 조건을 만족하는 집합 `TZ10-01-E1`

자연수 $n$ 에 대하여 집합 $A_{n}$ 을 다음과 같이 정의한다.

$$
A_{n}=\left\{\left[\frac{1^{2}}{n}\right],\left[\frac{2^{2}}{n}\right],\left[\frac{3^{2}}{n}\right], \cdots,\left[\frac{n^{2}}{n}\right]\right\}
$$

여기서 $[x]$ 는 $x$ 보다 크지 않은 최대의 정수이다.
예를 들면, $A_{1}=\left\{\left[\frac{1^{2}}{1}\right]\right\}=\{1\}, A_{2}=\left\{\left[\frac{1^{2}}{2}\right],\left[\frac{2^{2}}{2}\right]\right\}=\{0,2\}$ 이다. 집합 $A_{3}, A_{4}, A_{5}$ 중 3 을 원소로 갖는 집합을 모두 찾으면?
(1) $A_{3}$
(2) $A_{3}, A_{4}$
(3) $A_{4}, A_{5}$
(4) $A_{3}, A_{5}$
(5) $A_{3}, A_{4}, A_{5}$

(7) |구하는것은| 집합 $A_{3}, A_{4}, A_{5}$ 중 3 을 원소로 갖는 집합
주 |주어진조건| 자연수 $n$ 에 대하여 $\quad A_{n}=\left\{\left[\frac{1^{2}}{n}\right],\left[\frac{2^{2}}{n}\right],\left[\frac{3^{2}}{n}\right], \cdots,\left[\frac{n^{2}}{n}\right]\right\}$
O | 알고있는것 | $[x]=n$ 일 때, $n \leqq x<n+1$
풀 $$
\begin{aligned}
A_{3} & =\left\{\left[\frac{1^{2}}{3}\right],\left[\frac{2^{2}}{3}\right],\left[\frac{3^{2}}{3}\right]\right\} \\
& =\{0,1,3\} \\
A_{4} & =\left\{\left[\frac{1^{2}}{4}\right],\left[\frac{2^{2}}{4}\right],\left[\frac{3^{2}}{4}\right],\left[\frac{4^{2}}{4}\right]\right\} \\
& =\{0,1,2,4\} \\
A_{5} & =\left\{\left[\frac{1^{2}}{5}\right],\left[\frac{2^{2}}{5}\right],\left[\frac{3^{2}}{5}\right],\left[\frac{4^{2}}{5}\right],\left[\frac{5^{2}}{5}\right]\right\} \\
& =\{0,1,3,5\}
\end{aligned}
$$
따라서 3을 원소로 갖는 집합은 $A_{3}, A_{5}$ 이다. 답 ④
$[x]$ 가 $x$ 보다 크지 않은 최 대의 정수일 때
(1) $[x]$ 는 실수 $x$ 의 정수 부 분과 같다.
(2) $\left[\frac{A}{B}\right]$ 는 $A$ 를 $B$ 로 나누었 올때의 몫과 같다.
(다, $B \neq 0$ )

---

#### 유제 1-1 `TZ10-01-Y1-1`

##### 문제
실수 전체의 집합의 부분집합 $S$ 에 대하여 ' $2 \in S$ 이고, $x \in S$ 이면 $\frac{1}{1-x} \in S$ '가 성립할 때, 다음 〈보기〉 중 항상 옳은 것을 모두 고르면?
보기
ᄀ. $-\frac{1}{2} \in S$
ㄴ. $0 \notin S$
ᄃ. $n(S)$ 는 3 의 배수이다.
(1) ᄀ
(2) ᄂ
(3) ᄃ
(4) ㄴ, ㄷ
(5) ㄱ, ㄴ, ㄷ

##### 풀이
ᄀ. $2 \in S$ 이면 $\quad \frac{1}{1-2}=-1 \in S$
$-1 \in S$ 이면

$$
\frac{1}{1-(-1)}=\frac{1}{2} \in S
$$

$\frac{1}{2} \in S$ 이면

$$
\frac{1}{1-\frac{1}{2}}=2 \in S
$$

집합 $S$ 는 반드시 $2,-1, \frac{1}{2}$ 을 원소로 갖는다.
그러나 항상 $-\frac{1}{2} \in S$ 라고 할 수는 없다.

ᄂ. $0 \in S$ 라고 하면
$$
\frac{1}{1-0}=1 \in S
$$
그런데 주어진 조건에서 1 은 $S$ 의 원소가 될 수 없으 므로 $\quad 0 \notin S$
ᄃ. 임의의 실수 $a$ 에 대하여
$a \in S$ 이면
$$
\frac{1}{1-a} \in S
$$
$\frac{1}{1-a} \in S$ 이면
$$
\frac{1}{1-\frac{1}{1-a}}=\frac{a-1}{a} \in S
$$

$\frac{a-1}{a} \in S$ 이면

$$
\frac{1}{1-\frac{a-1}{a}}=a \in S
$$

에서 집합 $S$ 의 원소의 개수는 항상 3의 배수임을 알 수 있다.
이상에서 항상 옳은 것은 ㄴ, ㄷ이다. 답 ④

---

#### 예제 2 부분집합의 개수 `TZ10-01-E2`

집합 $A$ 에 대하여 집합 $A$ 의 부분집합의 개수를 $\|A\|$ 로 나타내기로 하자. $n(A)=40$ 이고 $\|A\|+\|B\|=\|A \cup B\|$ 가 성립할 때, $\|A \cap B\|$ 의 값은? (단, $n(B) \geqq n(A)$ )
(1) $2^{19}$
(2) $2^{20}$
(3) $2^{31}$
(4) $2^{39}$
(5) $2^{40}$
(7) | 구하는것은 | $\|A \cap B\|$ 의 값
(ㅈ) |주어 진조건| $n(A)=40,\|A\|+\|B\|=\|A \cup B\|$ (단, $\|A\|$ 는 집합 $A$ 의 부분집합의 개수)
(O) |알고있는것| $n(A)=m$ 일 때, 집합 $A$ 의 부분집합의 개수는 $2^{m}$ 이다.

풀 $n(B)=k, n(A \cup B)=l(k \leqq l)$ 이라 하면

$$
\|A\|=2^{40},\|B\|=2^{k},\|A \cup B\|=2^{l}
$$

이므로 $\|A\|+\|B\|=\|A \cup B\|$ 에서

$$
2^{40}+2^{k}=2^{l}
$$

양변을 $2^{40}$ 으로 나누면 $\quad 1+2^{k-40}=2^{l-40}$
$1+2^{k-40}$ 이 2 의 거듭제곱이 되어야 하므로

$$
\begin{aligned}
& 2^{k-40}=1 \\
& \therefore k=40, l=41
\end{aligned}
$$

즉, $n(B)=40, n(A \cup B)=41$ 이므로

$$
\begin{aligned}
n(A \cap B) & =n(A)+n(B)-n(A \cup B) \\
& =40+40-41 \\
& =39 \\
\therefore\|A \cap B\| & =2^{39}
\end{aligned}
$$

$2^{k-40} \neq 1$ 이면

$$
2^{k-40}=2^{m}(m \geqq 1)
$$

이므로 $1+2^{m}$ 은 2 의 거듭제 곱이 될 수 없다.

답 ④

---

#### 유제 2-1 `TZ10-01-Y2-1`

##### 문제
집합 $A$ 에 대하여 집합 $A$ 의 부분집합의 개수를 $\\
A\\
$ 로 나타내기로 하자. 전체집합 $S=\{1,2,3, \cdots, 10\}$ 의 두 부분집합 $A, B$ 에 대하여 $A=\{1,2,3,4\}, \quad\\
A-B\\
=\\
A\\
$
일 때, 집합 $B$ 의 개수는?
(1) 8
(2) 16
(3) 32
(4) 64
(5) 128

##### 풀이
$\|A-B\|=\|A\|$ 이므로

$$
n(A-B)=n(A)
$$

즉, $A \cap B=\phi$ 이다.
따라서 집합 $B$ 는 집합 $A$ 의 원소를 포함하지 않는 집합 $S$ 의 부분집합이므로 그 개수는

$$
2^{10-4}=2^{6}=64
$$

답 ④

---

#### 유제 2-2 `TZ10-01-Y2-2`

##### 문제
전체집합 $U=\{1,2,3,4,5\}$ 의 두 부분집합 $A, B$ 에 대하여 $A_{q} \cap B=\phi$ 을 만족하는 순 서쌍 $(A, B)$ 의 개수는?
(1) 32
(2) 63
(3) 127
(4) 192
(5) 243

##### 풀이
집합 $A$ 의 원소의 개수에 따라 나누어 생각 한다.

(i) $n(A)=0$ 일 때, 집합 $B$ 는 전체집합 $U$ 의 모든 부분 집합이 될 수 있으므로
$$
2^{5}=32 \text { (개) }
$$
(ii) $n(A)=1$ 일 때, 집합 $A$ 는 5가지이고, 그 각각에 대 하여 집합 $B$ 의 개수는 $\quad 2^{5-1}=2^{4}=16$
$$
\therefore 5 \times 16=80 \text { (개) }
$$
(iii) $n(A)=2$ 일 때, 집합 $A$ 는 10가지이고, 그 각각에 대 하여 집합 $B$ 의 개수는 $\quad 2^{5-2}=2^{3}=8$
$$
\therefore 10 \times 8=80 \text { (개) }
$$
(iv) $n(A)=3$ 일 때, 집합 $A$ 는 10가지이고, 그 각각에 대 하여 집합 $B$ 의 개수는 $\quad 2^{5-3}=2^{2}=4$
$$
\therefore 10 \times 4=40 \text { (개) }
$$
(v) $n(A)=4$ 일 때, 집합 $A$ 는 5가지이고, 그 각각에 대 하여 집합 $B$ 의 개수는 $\quad 2^{5-4}=2$
$$
\therefore 5 \times 2=10 \text { (개) }
$$
(vi) $n(A)=5$ 일 때, $B=\phi$ 뿐이므로 $\quad 1$ 개

이상에서 구하는 순서쌍 $(A, B)$ 의 개수는

$$
32+80+80+40+10+1=243
$$

답 ⑤

---

#### 예제 3 집합의 연산 `TZ10-01-E3`

전체집합 $U$ 의 두 부분집합 $A, B$ 에 대하여 연산 (ㅇ를

$$
A \odot B=\left(A^{c}-B^{c}\right) \cup\left(B^{c}-A^{c}\right)
$$

으로 정의할 때, 다음 중 옳지 않은 것은? (단, 집합 $C$ 는 전체집합 $U$ 의 부분집합이다.)
(1) $\phi \odot A=A$
(2) $A \odot A=\phi$
(3) $A \odot B=B \odot A$
(4) $(A \odot B)$
⊙ $C=A \odot(B \odot C)$
(5) $(A \odot B) \odot A=A$
| 주어진조건| $\quad A \odot B=\left(A^{ c }-B^{ c }\right) \cup\left(B^{ c }-A^{ c }\right)$
|알고있는것| $A-B=A \cap B^{ C }, A \cup \phi=A$

$$
\begin{aligned}
A \odot B & =\left(A^{C}-B^{C}\right) \cup\left(B^{C}-A^{C}\right)=\left(A^{C} \cap B\right) \cup\left(B^{C} \cap A\right) \\
& =(B-\bar{A}) \cup(A-B)
\end{aligned}
$$

$$
\begin{aligned}
A^{C}-B^{c} & =A^{C} \cap\left(B^{C}\right)^{C} \\
& =A^{C} \cap B \\
& =B \cap A^{C} \\
& =B-A
\end{aligned}
$$

(1) $\phi \odot A=(A-\phi) \cup(\phi-A)=A \cup \phi=A$
(2) $A \odot A=(A-A) \cup(A-A)=\phi \cup \phi=\phi$
(3) $A \odot B=(B-A) \cup(A-B)=(A-B) \cup(B-A)=B \odot A$

④
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_009.jpg)
(5) $(A \odot B) \odot A=A \odot(A \odot B)=(A \odot A) \odot B=\phi \odot B=B$
따라서 옳지 않은 것은 (5)이다. 답 ⑤

---

#### 유제 3-1 `TZ10-01-Y3-1`

##### 문제
전체집합 $U$ 의 세 부분집합 $A, B, C$ 에 대하여 다음 중 집합 $(A \cap B)-(A \cap C)$ 와 같 은 것은?
(1) $A \cap(B-C)$
(2) $A-(B \cap C)$
(3) $A-(B \cup C)$
(4) $(A \cup B)-C$
(5) $A-(B-C)$

##### 풀이
$(A \cap B)-(A \cap C)$

$$
\begin{aligned}
& =(A \cap B) \cap(A \cap C)^{C} \\
& =(A \cap B) \cap\left(A^{C} \cup C^{C}\right) \\
& =\left\{(A \cap B) \cap A^{C}\right\} \cup\left\{(A \cap B) \cap C^{C}\right\} \\
& =\phi \cup\left\{(A \cap B) \cap C^{C}\right\} \\
& =(A \cap B) \cap C^{C} \\
& =A \cap\left(B \cap C^{C}\right) \\
& =A \cap(B-C)
\end{aligned}
$$

답 ①

---

#### 예제 4 유한집합의 원소의 개수 `TZ10-01-E4`

40 가구가 사는 어떤 동네에서는 A, B, C 세 종류의 신문을 구독하고 있다. 신문 A, B, C를 구독하는 가구의 수는 각각 19 가구, 12 가구, 30 가구이고, 이 중 두 종류의 신문만 구독하는 가구의 수가 7 가구일 때, 세 종류의 신문을 모두 구독하는 가구 수의 최대값과 최소값의 합은?
(1) 13
(2) 15
(3) 17
(4) 19
(5) 21

|구하는것은| 세 종류의 신문을 모두 구독하는 가구 수의 최대값과 최소값의 합

| 주어 진조건| 신문 $A , B , C$ 를 구독하는 가구의 수, 두 종류의 신문만 구독하는 가구의 수, 총 가구의 수
|알고있는것| $\quad n(A \cup B \cup C)=n(A)+n(B)+n(C)-n(A \cap B)-n(B \cap C)-n(C \cap A)+n(A \cap B \cap C)$

전체 가구의 집합을 $U$, 신문 A, B, C를 구독하는 가구의 집합을 각각 $A, B, C$ 라 하면

$$
n(U)=40, n(A)=19, n(B)=12, n(C)=30
$$

$n(A \cap B \cap C)=x$ 로 놓으면
$n(A \cap B)+n(B \cap C)+n(C \cap A)=7+3 x$ 이므로

$$
\begin{aligned}
n(A \cup B \cup C)= & n(A)+n(B)+n(C) \\
& -n(A \cap B)-n(B \cap C)-n(C \cap A) \\
& +n(A \cap B \cap C) \\
= & 19+12+30-(7+3 x)+x \\
= & 54-2 x
\end{aligned}
$$

$n(A \cup B \cup C)$ 가 최대인 경우는 $A \cup B \cup C=U$ 일 때이고, 최소인 경우 는 $A \subset C, B \subset C$ 일 때이므로

$$
30 \leqq 54-2 x \leqq 40 \quad \therefore 7 \leqq x \leqq 12
$$

따라서 $n(A \cap B \cap C)$ 의 최대값은 12, 최소값은 7이므로

$$
12+7=19
$$

---

#### 유제 4-1 `TZ10-01-Y4-1`

##### 문제
어느 회사에 근무하는 40명의 직원들은 A, B, C 세 은행과 거래를 하고 있다. 은행 A, B, C와 거래하는 직원 수가 각각 19명, 21명, 30명일 때, 두 은행만 거래하는 직원 수의 최대값과 최소값의 합을 구하시오.

##### 풀이
전체 직원의 집합을 $U$, 은행 $A , B , C$ 와 거 래하는 직원의 집합을 각각 $A, B, C$ 라 하면

$$
n(U)=40, n(A)=19, n(B)=21, n(C)=30
$$

(i) 두 은행만 거래하는 직원 수가 최대인 경우는
$$
n(A \cup B \cup C)=40, n(A \cap B \cap C)=0
$$
일 때이므로
$$
\begin{aligned}
& n(A \cup B \cup C)=n(A)+n(B)+n(C) \\
& \quad-n(A \cap B)-n(B \cap C) \\
& \quad-n(C \cap A)+n(A \cap B \cap C) \\
& 40=19+21+30-n(A \cap B)-n(B \cap C) \\
& \quad-n(C \cap A) \\
& \therefore n(A \cap B)+n(B \cap C)+n(C \cap A)=30
\end{aligned}
$$
따라서 최대값은 30이다.
(ii) 두 은행만 거래하는 직
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_001.jpg)
원 수가 최소인 경우는 오른쪽 그림과 같을 때 이므로 최소값은 0이다.
(i) , (ii)에서 구하는 값은
$$
30+0=30 \quad \text { 답 } 30
$$

---

### STEP 3. PERFECT EXERCISE

#### 01. `TZ10-01-P01`

##### 문제
전체집합 $U=\{1,2,3, \cdots, 10\}$ 의 두 부분집합 $A, B$ 에 대하여 $A \cup B=U, A \cap B=\{9,10\}$ 이다．집합 $A, B$ 의 모든 원소의 합을 각각 $f(A), f(B)$ 라 할 때，$f(A) f(B)$ 의 최대값은？
（1） 1353
（2） 1360
（3） 1365
（4） 1369
（5） 1406

##### 정답
④

##### 신사고 쌤의 KEY POINT
$f(A) f(B)$ 를 $x$ 에 대한 이차식으 로 나타낸다.

##### 풀이
$1+2+3+\cdots+8=36$ 이고 $A \cup B=U, A \cap B=\{9,10\}$ 이므로 $f(A)=19+x$ 로 놓으면

$$
f(B)=19+(36-x)=55-x
$$

$$
\begin{aligned}
\therefore f(A) f(B) & =(19+x)(55-x) \\
& =-(x-18)^{2}+1369(x>0)
\end{aligned}
$$
따라서 $x=18$ 일 때, 최대값은 1369이다. 답 ④

---

#### 02. `TZ10-01-P02`

##### 문제
집합 $A_{n}=\left\{x \left\lvert\, \frac{x}{n}=\left[\frac{x}{n}\right]\right., x>0\right\}$ 에 대한 다음 〈보기〉의 설명 중 옳은 것을 모두 고르면？（단，$n$ 은 자연수이고 $[x]$ 는 $x$ 보다 크지 않은 최대의 정수이다．）
보기
ᄀ． $m$ 이 $n$ 의 배수이면 $\quad A_{m} \subset A_{n}$
ㄴ． $m$ 이 $n$ 의 약수이면 $\quad A_{m} \cap A_{n}=A_{m}$
ㄷ． $m$ 과 $n$ 이 서로소이면 $\quad A_{m} \cap A_{n}=A_{1}$
（1）ᄀ
（2）ᄂ
（3）ㄱ，ㄷ
（4）ㄴ，ㄷ
（5）ㄱ，ㄴ，ㄷ

##### 정답
①

##### 신사고 쌤의 KEY POINT
조건을 만족하는 집합을 이해하 고, 집합 $A_{n}$ 의 원소를 나열해 본 다.

##### 풀이
$\frac{x}{n}=\left[\frac{x}{n}\right]$ 를 만족하려면 $\frac{x}{n}$ 의 값이 정수이어야 한다.
즉, $x$ 는 $n$ 의 배수이므로
$$
A_{m}=\{m, 2 m, 3 m, 4 m, \cdots\}, A_{n}=\{n, 2 n, 3 n, 4 n, \cdots\}
$$
ᄀ. $m$ 이 $n$ 의 배수이면 $\quad A_{m} \subset A_{n}$
ㄴ. $m$ 이 $n$ 의 약수이면 $\quad A_{m} \supset A_{n}$
$$
\therefore A_{m} \cap A_{n}=A_{n}
$$
ㄷ. [반례] $A_{2}=\{2,4,6,8, \cdots\}, A_{3}=\{3,6,9,12, \cdots\}$ 에서
$$
A_{2} \cap A_{3}=A_{6}
$$
따라서 옳은 것은 ㄱ뿐이다. 답 (1)

---

#### 03. `TZ10-01-P03`

##### 문제
전체집합 $U=\{1,2,3,4,5,6,7\}$ 의 부분집합 $X$ 에 대하여 전체집합 $U$ 의 부분집합 중에서 집합 $X$ 를 포함하는 집합의 원소들의 합을 $f(X)$ 라 할 때， 다음 〈보기〉 중 옳은 것을 모두 고르면？
보기 ᄀ．$A=\{1,2,3,4\}$ 이면 $f(A)=152$ 이다．
ㄴ． $A \subset B$ 이면 $f(A) \leqq f(B)$ 이다．
ㄷ． $f(A-B)=f(A)-f(B)$
（1）ᄀ
（2）ㄱ，ㄴ
（3）ㄱ，ㄷ
（4）ㄴ，ㄷ
（5）ㄱ，ㄴ，ㄷ

##### 정답
①

##### 신사고 쌤의 KEY POINT
전체집합 $U$ 의 부분집합 $X$ 에 대 하여 $n(U)=m, n(X)=p$ 일 때, $X$ 의 모든 원소를 반드시 포 함하는 집합 $U$ 의 부분집합의 개 수는 $2^{m-p}$ 이다.

##### 풀이
ㄱ. 집합 $A$ 의 모든 원소를 반드시 포함하는 집합 $U$ 의 부분집합의 개수는
$$
2^{7-4}=8
$$
이 부분집합은 모두 1, 2, 3, 4를 원소로 갖고, 이 중 5, 6, 7를 원소 로 갖는 부분집합은 각각 4 개이므로
$$
f(A)=(1+2+3+4) \times 8+(5+6+7) \times 4=152
$$
ㄴ. [반례] $A=\{5,6,7\}, B=\{1,5,6,7\}$ 이라 하면 $A \subset B$ 이지만
$$
\begin{aligned}
& f(A)=(5+6+7) \times 16+(1+2+3+4) \times 8=368, \\
& f(B)=(1+5+6+7) \times 8+(2+3+4) \times 4=188
\end{aligned}
$$
이므로 $\quad f(A)>f(B)$
ㄷ. [반례] $A=\{1,2,3,4\}, B=\{5,6,7\}$ 이라 하면 $A-B=A$ 이므로
$$
f(A-B)=f(A)
$$
$f(A)=152, f(B)=368$ 이므로 $\quad f(A-B) \neq f(A)-f(B)$
이상에서 옳은 것은 ㄱ뿐이다. 답 (1)

---

#### 04. `TZ10-01-P04`

##### 문제
한 자리의 자연수로 이루어진 집합 $U$ 의 부분집합 $A$ 가 다음 두 조건을 모두 만족한다.
    (가) $n(A)=3$
    (나) 집합 $A$ 의 세 원소를 모두 사용하여 만든 세 자리 자연수 6개의 합이 2664 이다.

이 때, 다음 중 집합 $A$ 가 될 수 없는 것은?
(1) \{1, 2, 9\}
(2) \{1, 4, 7\}
(3) \{2, 3, 6\}
(4) $\{2,4,6\}$
(5) \{3, 4, 5\}

##### 정답
③

##### 신사고 쌤의 KEY POINT
세 수 $a, b, c$ 로 만든 세 자리의 자연수 6 개의 합이 2664 임을 이 용한다.

##### 풀이
$A=\{a, b, c\}$ 라 하면 세 수 $a, b, c$ 로 만들 수 있는 세 자리의 자연수는 $a b c, a c b, b a c, b c a, c a b, c b a$
이므로 이들의 합은
$$
\begin{aligned}
& 100(2 a+2 b+2 c)+10(2 a+2 b+2 c)+(2 a+2 b+2 c) \\
= & 222(a+b+c)=2664 \\
\therefore & a+b+c=12
\end{aligned}
$$
따라서 집합 $A$ 의 세 원소의 합은 12 이므로 집합 $A$ 가 될 수 없는 것은 (3)이다. 답 ③

---

#### 05. `TZ10-01-P05` (단답형)

##### 문제
두 방정식 $P(x)=0, Q(x)=0$ 의 서로 다른 실근은 각각 7 개, 9 개이다. 집합 $A=\{(x, y) \mid P(x) Q(y)=0$ 이고 $Q(x) P(y)=0, x$ 와 $y$ 는 실수 $\}$ 는 무한집합이고, 집합 $A$ 의 부분집합
$$
B=\{(x, y) \mid(x, y) \in A \text { 이고 } x=y\}
$$
의 원소의 개수가 $P(x), Q(x)$ 에 따라 변할 때, 집합 $B$ 의 원소의 개수의 최 대값을 구하시오.

##### 정답
15

##### 신사고 쌤의 KEY POINT
$P=\{x \mid P(x)=0\}$, $Q=\{x \mid Q(x)=0\}$ 이라 하고, $B=\{(x, x) \mid P(x) Q(x)=0\}$ 임 을 이용한다.

##### 풀이
$P=\{x \mid P(x)=0\}, Q=\{x \mid Q(x)=0\}$ 이라 하면
$$
\begin{aligned}
& n(P)=7, n(Q)=9 \\
& B=\{(x, x) \mid(x, y) \in A \text { 이고 } x=y\} \\
& \quad=\{(x, x) \mid P(x) Q(x)=0\}
\end{aligned}
$$

$$
\begin{aligned}
\therefore n(B) & =n(P \cup Q)=n(P)+n(Q)-n(P \cap Q) \\
& =7+9-n(P \cap Q) \\
& =16-n(P \cap Q)
\end{aligned}
$$
그런데 $n(P \cap Q)=0$, 즉 $P \cap Q=\phi$ 이면 $A$ 는 유한집합이 되므로 $A$ 가 무한집합이라는 것에 모순이다.
$$
\therefore n(P \cap Q) \geqq 1
$$
(ㄱ)에서 $\quad n(B)=16-n(P \cap Q) \leqq 16-1=15$
따라서 구하는 최대값은 15 이다. 답 15
[참고] $1 \in P \cap Q$, 즉 $P(1)=0, Q(1)=0$ 이라 하면 모든 실수 $y$ 에 대하여
$$
P(1) Q(y)=0, Q(1) P(y)=0
$$
즉, 집합 $A$ 는 무한집합이다.

---

#### 06. `TZ10-01-P06` (서술형 주관식)

##### 문제
자연수 $n$ 에 대하여 집합 $A_{n}=\left\{x \left\lvert\,\left[\frac{x}{n}\right]=1\right., x\right.$ 는 자연수 $\}$ 로 정의할 때, $A_{4} \cup A_{6}$ 의 부분집합의 개수를 구하시오.
(단, $[x]$ 는 $x$ 보다 크지 않은 최대의 정수이다.) [8점]

##### 정답
256

##### 신사고 쌤의 KEY POINT
집합 $A_{n}$ 의 정의에 따라 집합 $A_{4}$, $A_{6}$ 을 구한다.

##### 풀이
$n=4$ 이면 $\left[\frac{x}{4}\right]=1$ 에서 $\quad 1 \leqq \frac{x}{4}<2 \quad \therefore 4 \leqq x<8$
$$
\therefore A_{4}=\{4,5,6,7\} \quad \cdots \cdots \text { 2점 }
$$
$n=6$ 이면 $\left[\frac{x}{6}\right]=1$ 에서 $\quad 1 \leqq \frac{x}{6}<2 \quad \therefore 6 \leqq x<12$
$$
\begin{aligned}
& \therefore A_{6}=\{6,7,8,9,10,11\} \quad \cdots \cdots \text { 2점 } \\
& \therefore A_{4} \cup A_{6}=\{4,5,6,7,8,9,10,11\} \quad \cdots \cdots \text { 2점 }
\end{aligned}
$$
따라서 $A_{4} \cup A_{6}$ 의 부분집합의 개수는
$$
2^{8}=256 \quad \cdots \cdots \text { 2점 }
$$
답 256

---

#### 07. `TZ10-01-P07` (서술형 주관식)

##### 문제
집합 $X$ 의 부분집합의 개수를 $\|X\|$ 로 나타내기로 하자. 세 집합 $A, B, C$ 에 대하여 $n(A)=n(B)=50$ 이고 $\|A\|+\|B\|+\|C\|=\|A \cup B \cup C\|$ 일 때, $n(A \cap B \cap C)$ 의 최소값을 구하시오. (단, $n(C) \geqq n(A)$ ) [8점]

##### 정답
47

##### 신사고 쌤의 KEY POINT
주어진 조건을 만족하는 $n(C)$, $n(A \cup B \cup C)$ 의 값을 구한다.

##### 풀이
$n(C)=p, n(A \cup B \cup C)=q$ 로 놓으면 $\|A\|+\|B\|+\|C\|=\|A \cup B \cup C\|$ 이므로 $\quad 2^{50}+2^{50}+2^{p}=2^{q}$
$$
2 \cdot 2^{50}+2^{p}=2^{q}, \quad 2^{51}+2^{p}=2^{q}
$$
양변을 $2^{51}$ 로 나누면 $\quad 1+2^{p-51}=2^{q-51}$
따라서 $p-51=0, q-51=1$ 이므로
$$
p=51, q=52 \quad \cdots \cdots 3 \text { 점 }
$$
한편,
$$
\begin{aligned}
& n(A \cup B \cup C) \\
= & n(A)+n(B)+n(C)-n(A \cap B)-n(B \cap C)-n(C \cap A) \\
& +n(A \cap B \cap C) \\
= & n(A)+n(B)+n(C)-\{n(A)+n(B)-n(A \cup B)\} \\
& -\{n(B)+n(C)-n(B \cup C)\}-\{n(C)+n(A)-n(C \cup A)\} \\
& +n(A \cap B \cap C) \\
= & n(A \cap B \cap C)-n(A)-n(B)-n(C)+n(A \cup B) \\
& +n(B \cup C)+n(C \cup A)
\end{aligned}
$$
이므로
$$
\begin{aligned}
& n(A \cap B \cap C) \\
= & n(A \cup B \cup C)+n(A)+n(B)+n(C)-n(A \cup B) \\
& -n(B \cup C)-n(C \cup A) \quad \cdots \cdots \text { 2점 } \\
= & 52+50+50+51-n(A \cup B)-n(B \cup C)-n(C \cup A) \\
\geqq & 203-3 \times 52=47 \quad \ldots \cdots \text { 3점 }
\end{aligned}
$$
답 47

---

## 02 명제

### 핵심 개념 정리 (TEXT ZIP)

1 명제 $p \longrightarrow q$

(1) 명제 ' $p$ 이면 $q$ 이다.'를 기호로 $p \longrightarrow q$ 와 같이 나타내고, $p$ 를 가정, $q$ 를 결 론이라 한다.
(2) 두 조건 $p, q$ 를 만족하는 집합을 각각 $P, Q$ 라 할 때
    (1) $p \Longrightarrow q{ }^{\text {(1) }}$ 이면 $P \subset Q$ 이고, $P \subset Q$ 이면 $p \Longrightarrow q$ 이다.
    (2) $p \nRightarrow q{ }^{\text {① }}$ 이면 $P \not \subset Q$ 이고, $P \not \subset Q$ 이면 $p \nRightarrow q$ 이다.

2 명제의 역, 이, 대우

(1) 명제 $p \longrightarrow q$ 에 대하여
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_010.jpg)
    (1) 역 $: q \longrightarrow p$
    (2) 이: $\sim p \longrightarrow \sim q$
    (3) 대우: $\sim q \longrightarrow \sim p$
(2) 명제 $p \longrightarrow q$ 가 참이면 그 대우 $\sim q \longrightarrow \sim p$ 도 반드시 참이고, 명제 $p \longrightarrow q$ 가 거짓이면 그 대우 $\sim q \longrightarrow \sim p$ 도 반드시 거짓이다. ${ }^{(2)}$

3 필요조건과 충분조건

(1) 두 조건 $p, q$ 에 대하여 $p \Longrightarrow q$ 이면
    (1) $p$ 는 $q$ 이기 위한 충분조건
    (2) $q$ 는 $p$ 이기 위한 필요조건
(2) 두 조건 $p, q$ 에 대하여 $p \Longleftrightarrow q(p \Rightarrow q$ 이고 $q \Rightarrow p)$ 이면 $p$ 는 $q$ 이기 위한 필요충분조건이다.
(3) 조건 $p, q$ 를 만족하는 집합을 각각 $P, Q$ 라 할 때
    (1) $p$ 는 $q$ 이기 위한 충분조건 ${ }^{(3)} \Longleftrightarrow P \subset Q$
    (2) $p$ 는 $q$ 이기 위한 필요조건 $\Longleftrightarrow P \supset Q$
    (3) $p$ 는 $q$ 이기 위한 필요충분조건 $\Longleftrightarrow P=Q$
(1) 명제 $p \longrightarrow q$ 가 참인 것을 기 호로 $p \Longrightarrow q$ 와 같이 나타내 고, 거짓인 것을 기호로 $p \nRightarrow q$ 와 같이 나타낸다.
(2) 명제의 역과 이는 서로 대우이 므로 역이 참이면 이도 반드시 참이고, 역이 거짓이면 이도 반드시 거짓이다.
(3) $p \Longrightarrow q$ 이면
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_011.jpg)

문제 해결울 위한 교과서 뛰어넘기

비둘기집 원리

(1) $(n+1)$ 마리의 비둘기를 $n$ 개의 비둘기집에 넣으면 두 마리의 비둘기가 들어 있는 비둘기집 이 적어도 1 개 존재한다.
(2) $m$ 마리의 비둘기를 $n$ 개의 비둘기집에 넣을 때, $k$ 마리의 비둘기가 들어 있는 비둘기집이 적 어도 1개 존재하면 (단, $m>n$ )
$$
k= \begin{cases}\frac{m}{n} & (m \text { 이 } n \text { 으로 나누어 떨어질 때 }) \\ {\left[\frac{m}{n}\right]+1} & (m \text { 이 } n \text { 으로 나누어 떨어지지 않을 때 })\end{cases}
$$
(단, $[x]$ 는 $x$ 보다 크지 않은 최대의 정수이다.)

### STEP 1. WARMING UP

#### 001. `TZ10-02-W01`

##### 문제
전체집합 $U$ 에서 두 조건 $p, q$ 를 만족하는 집합을 각각 $P, Q$ 라 할 때，다음 중 명제 $p \longrightarrow \sim q$ 가 거짓임을 보일 수 있는 반례를 원소로 갖는 집합은？
명제 $p \longrightarrow q$
（1）$P \cap Q$
（2）$P \cap Q^{\text {c }}$
（3）$P^{ C } \cap Q$
（4）$P^{ C } \cap Q^{ c }$
（5）$P^{ c } \cup Q^{ c }$

##### 풀이
명제 ' $p \longrightarrow \sim q$ '가 참이면 $P \subset Q^{ C }$ 이므로 ' $p \longrightarrow \sim q$ ' 가 거짓임을 보이려면 집합 $P$ 의 원소이 면서 집합 $Q$ 의 원소인 경우가 있음을 증명하면 된다. 따라서 반례는 $P \cap Q$ 의 원소이다.
답 ①

---

#### 002. `TZ10-02-W02`

##### 문제
전체집합 $U$ 의 세 부분집합 $P, Q, R$ 는 각각 세 조건 $p, q, r$ 롤 만족하는 집합이고， 두 명제 $p \longrightarrow q$ 와 $q \longrightarrow r$ 가 모두 참일 때，〈보기〉 중 옳은 것을 모두 고르면？
명제 $p \longrightarrow q$
보기
ᄀ．$P \subset R$
ㄴ．$(P \cup Q) \subset R^{ c }$
ㄷ．$\left(P^{ c } \cap R^{ c }\right) \subset Q^{ c }$
（1）ᄀ
（2）ㄱ，ㄴ
（3）ㄱ，ㄷ
（4）ㄴ，ㄷ
（5）ᄀ，ᄂ，ᄃ

##### 풀이
$p \longrightarrow q$ 와 $q \longrightarrow r$ 가 모두 참이므로 세 집합 $P, Q$, $R$ 의 포함 관계는 $\quad P \subset Q \subset R$
ㄱ. $P \subset Q \subset R$ 이므로 $\quad P \subset R$
ㄴ. $P \cup Q=Q$ 이므로 $\quad(P \cup Q) \subset R$
$$
\therefore(P \cup Q) \not \subset R^{C}
$$
ㄷ. $\left(P^{ C } \cap R^{ C }\right)=(P \cup R)^{ C }=R^{ C }$ 이므로
$$
\left(P^{c} \cap R^{c}\right) \subset Q^{c}
$$
이상에서 옳은 것은 ᄀ, ㄷ이다.
답 ③

---

#### 003. `TZ10-02-W03`

##### 문제
삼각형 ABC에 대한 명제＇AB＝$\overline{ AC }$ 이면 $\angle B =\angle C$ 이다．＇의 역，이，대우 중 참인 명 제를 모두 고르면？
（1）대우
（2）역，이
（3）이，대우
（4）역，대우
（5）역，이，대우

명제의 역，이，대우

##### 풀이
주어진 명제 ' $\overline{ AB }=\overline{ AC }$ 이면 $\angle B =\angle C$ 이다.' 가 참 이므로 그 대우도 반드시 참이다.
또, 주어진 명제의 역 ' $\angle B =\angle C$ 이면 $\overline{ AB }=\overline{ AC }$ 이 다.'도 참이므로 역의 대우인 이도 참이다.
따라서 역, 이, 대우가 모두 참이다.
답 ⑤

---

#### 004. `TZ10-02-W04`

##### 문제
다음 〈보기〉 중 두 조건 $p, q$ 에 대하여 $p$ 가 $q$ 이기 위한 필요충분조건인 것을 모두 고르 면？（단，$x, y$ 는 실수이다．）
필요조건과 충분조건
보기
ᄀ．$p:|x|+|y|=|x+y|, \quad q: x>0, y>0$
ᄂ．$p: x y+1 \geqq x+y \geqq 2, \quad q: x \geqq 1, y \geqq 1$
ㄷ．$p: x+y \sqrt{5}=0, q: x=0, y=0$
（1）ᄀ
（2）ㄴ
（3）ᄀ，ᄂ
（4）ᄂ，ᄃ
（5）ᄀ，ᄂ，ᄃ

##### 풀이
ᄀ. $|x|+|y|=|x+y|$
$$
\begin{aligned}
& \Longleftrightarrow(|x|+|y|)^{2}=|x+y|^{2} \\
& \Longleftrightarrow x^{2}+y^{2}+2|x||y|=x^{2}+y^{2}+2 x y \\
& \Longleftrightarrow|x y|=x y \\
& \Longleftrightarrow x y \geqq 0 \\
& \Longleftrightarrow x \geqq 0, y \geqq 0 \text { 또는 } x \leqq 0, y \leqq 0
\end{aligned}
$$
따라서 $p$ 는 $q$ 이기 위한 필요조건이다.
    ㄴ. $x y+1 \geqq x+y$
$$
\begin{aligned}
& \Longleftrightarrow x y+1-x-y \geqq 0 \\
& \Longleftrightarrow x(y-1)-(y-1) \geqq 0 \\
& \Longleftrightarrow(x-1)(y-1) \geqq 0 \\
& \Longleftrightarrow x \geqq 1, y \geqq 1 \text { 또는 } x \leqq 1, y \leqq 1
\end{aligned}
$$
그런데 $x+y \geqq 2$ 이므로
$$
x y+1 \geqq x+y \geqq 2 \Longleftrightarrow x \geqq 1, y \geqq 1
$$
따라서 $p$ 는 $q$ 이기 위한 필요충분조건이다.
    ㄷ. $x=\sqrt{5}, y=-1$ 이면 $x+y \sqrt{5}=0$ 이지만 $x \neq 0$, $y \neq 0$ 이다.
따라서 $p$ 는 $q$ 이기 위한 필요조건이다.
    이상에서 필요충분조건인 것은 ㄴ뿐이다.
답 ②

---

#### 005. `TZ10-02-W05`

##### 문제
실수 $x$ 에 대하여 $x^{3}-2 x^{2}+a x+b \neq 0$ 은 $x^{2}-x-2 \neq 0$ 이기 위한 충분조건일 때，상수 $a, b$ 의 곱 $a b$ 의 값을 구하시오．

##### 풀이
$p: x^{3}-2 x^{2}+a x+b \neq 0, q: x^{2}-x-2 \neq 0$ 으로 놓 으면 $p$ 는 $q$ 이기 위한 충분조건이므로 명제 $p \longrightarrow q$ 가 참이고, 그 대우 $\sim q \longrightarrow \sim p$ 가 참이다.
즉, ' $x^{2}-x-2=0$ 이면 $x^{3}-2 x^{2}+a x+b=0$ 이다.' 가 참이므로 $x^{2}-x-2=0$ 에서
$$
(x+1)(x-2)=0 \quad \therefore x=-1 \text { 또는 } x=2
$$
$x=-1$ 을 $x^{3}-2 x^{2}+a x+b=0$ 에 대입하면
$$
-1-2-a+b=0 \quad \therefore-a+b=3
$$
$x=2$ 를 $x^{3}-2 x^{2}+a x+b=0$ 에 대입하면
$$
8-8+2 a+b=0 \quad \therefore 2 a+b=0
$$
두 식을 연립하여 풀면 $\quad a=-1, b=2$
$$
\therefore a b=-2 \quad \quad \text { 답 }-2
$$

---

### STEP 2. MAIN TRAINING

#### 예제 1 명제의 참 • 거짓 `TZ10-02-E1`

실수 전체의 집합의 부분집합 $A$ 에 대하여 명제 ' $x \in A$ 이면 $\frac{1}{2} x \in A$ 이다.' 가 참일 때, 다음 중 항상 옳 은 것은?
(1) $1 \in A$ 이면 $0 \in A$ 이다.
(2) $A$ 가 유한집합이면 $2 \notin A$ 이다.
(3) $A$ 가 무한집합이면 $0 \in A$ 이다.
(4) $x \in A$ 이고 $y \in A$ 이면 $x+y \in A$ 이다.
(5) $x \in A$ 이고 $y \in A$ 이면 $x y \in A$ 이다.
(7) | 구하는것은| 주어진 명제가 참일 때 항상 참인 명제
(ㅈ) |주어진조건| 명제 ' $x \in A$ 이면 $\frac{1}{2} x \in A$ 이다.' 가 참이다.
0 |알고있는것| 명제가 거짓일 때는 거짓이 되는 예, 즉 반례를 찾고, 명제가 참임을 직접 증명하기가 어려울 때는 그 대우가 참임을 증명한다.
(1) (1) $1 \in A$ 이면 $A=\left\{1, \frac{1}{2}, \frac{1}{4}, \frac{1}{8}, \cdots\right\}$ 이므로 반드시 $0 \in A$ 인 것은 아 니다.

(2) $2 \in A$ 이면 $A=\left\{2,1, \frac{1}{2}, \frac{1}{4}, \cdots\right\}$ 이므로 $A$ 는 무한집합이다.
(3) [반례] $1 \in A$ 이면 $A=\left\{1, \frac{1}{2}, \frac{1}{4}, \frac{1}{8}, \cdots\right\}$ 이므로 $A$ 는 무한집합이 지만 $0 \notin A$ 이다.
(4) [반례] $1 \in A$ 이면 $x=\frac{1}{4} \in A, y=\frac{1}{8} \in A$ 이지만 $x+y=\frac{1}{4}+\frac{1}{8}=\frac{3}{8} \notin A$ 이다.
(5) [반례] $3 \in A$ 이면 $x=\frac{3}{2} \in A, y=\frac{3}{4} \in A$ 이지만 $x y=\frac{9}{8} \notin A$ 이다.

명제 $p \longrightarrow q$ 와 그 대우 $\sim q \longrightarrow \sim p$ 의 참 • 거짓은 일치한다.
즉, $\sim q \Rightarrow \sim p$ 이면 $p \Longrightarrow q$ 이다.

명제가 거짓임을 보일 때에는 성립하지 않는 예, 즉 바례를 하나만 보이면 된다.

답 ②

---

#### 유제 1-1 `TZ10-02-Y1-1`

##### 문제
오른쪽 그림과 같은 도로망이 있다. A지점에서 출발한 자동차가
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_012.jpg)
B 지점까지 최단거리로 갈 때, 우회전하는 횟수를 $a$, 좌회전하는 횟수를 $b$ 라 하자. 다음 중 항상 옳은 것은?
(1) $a$ 는 짝수이다.
(2) $a$ 는 홀수이다.
(3) $a$ 가 짝수이면 $b$ 는 홀수이다.
(4) $a$ 가 짝수이면 $b$ 는 짝수이다.
(5) $a$ 가 홀수이면 $b$ 는 홀수이다.

##### 풀이
A지점에서 B지점으로 가기 위해서는 마지 막에 반드시 우회전을 해야 한다.
마지막 우회전하기 전까지의 좌회전하는 횟수와 우회전 하는 횟수가 같으므로 항상 우회전하는 횟수가 좌회전하 는 횟수보다 1 회 많아야 한다.

$$
\therefore a=b+1
$$

답 ③

---

#### 예제 2 명제를 참이 되게 하는 조건 `TZ10-02-E2`

실수 $x, y$ 에 대하여 두 조건 $p, q$ 가

$$
p:|x-a| \leqq 3, \quad q:|x-2| \leqq 7
$$

일 때, 명제 $p \longrightarrow q$ 를 참이 되게 하는 $a$ 의 최대값은?
(1) -2
(2) 2
(3) 4
(4) 6
(5) 8

(7) |구하는것은 | 명제 $p \longrightarrow q$ 를 참이 되게 하는 $a$ 의 최대값
(ㅈ) |주어진조건| $p:|x-a| \leqq 3, q:|x-2| \leqq 7$
(O) | 알고 있는것| 양수 $k$ 에 대하여 $\quad|x| \leqq k \Longleftrightarrow-k \leqq x \leqq k$
풀 두 조건 $p, q$ 를 만족하는 집합을 각각 $P, Q$ 라 하면
$$
\begin{aligned}
P & =\{x| | x-a \mid \leqq 3\}=\{x \mid-3 \leqq x-a \leqq 3\} \\
& =\{x \mid a-3 \leqq x \leqq a+3\} \\
Q & =\{x| | x-2 \mid \leqq 7\}=\{x \mid-7 \leqq x-2 \leqq 7\} \\
& =\{x \mid-5 \leqq x \leqq 9\}
\end{aligned}
$$
명제 $p \longrightarrow q$ 가 참이 되기 위해서는 $P \subset Q$ 이어야 하므로 $P \subset Q$ 가 성립
하도록 두 집합 $P, Q$ 를 수직선 위에 나타내면 다음 그림과 같다.
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_013.jpg)
즉, $a-3 \geqq-5, a+3 \leqq 9$ 이므로 $\quad-2 \leqq a \leqq 6$
따라서 $a$ 의 최대값은 6이다. 답 ④

명제 $p \longrightarrow q$ 의 참 거짓을 판별하기 위애서는 조건 $p$, $q$ 를 만족아는 집합 $P, Q$ 의 포함판계를 확인아면된다.

---

#### 유제 2-1 `TZ10-02-Y2-1`

##### 문제
실수 $x$ 에 대하여 두 조건 $p, q$ 가 $p: k+2<x<k+5, \quad q:-4<x<6$
일 때, 명제 $p \longrightarrow q$ 를 참이 되게 하는 정수 $k$ 의 개수는?
(1) 6
(2) 7
(3) 8
(4) 9
(5) 10

##### 풀이
두 조건 $p, q$ 를 만족하는 집합을 각각 $P, Q$ 라 할 때, 명제 $p \longrightarrow q$ 가 참이 되기 위해서는 $P \subset Q$ 를 만족해야 한다. $P \subset Q$ 가 성립하도록 두 집합 $P, Q$ 를 수직선 위에 나타내면 다음 그림과 같다.
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_002.jpg)
즉, $k+2 \geqq-4, k+5 \leqq 6$ 이므로

$$
-6 \leqq k \leqq 1
$$

따라서 정수 $k$ 는 $-6,-5,-4, \cdots, 1$ 의 8 개이다.
답 ③

---

#### 유제 2-2 `TZ10-02-Y2-2`

##### 문제
실수 $x$ 에 대하여 두 조건 $p, q$ 가 $p:\
x+\
x\
\
\leqq 10, \quad q: x \leqq k$
일 때, 명제 $p \longrightarrow q$ 가 참이 되게 하는 실수 $k$ 의 최소값은?
(1) 1
(2) 3
(3) 5
(4) 7
(5) 9

##### 풀이
$|x+|x|| \leqq 10$ 에서

(i) $x \geqq 0$ 일 때,
$$
|x+x| \leqq 10, \quad 2 x \leqq 10 \quad \therefore x \leqq 5
$$
그런데 $x \geqq 0$ 이므로 $\quad 0 \leqq x \leqq 5$
(ii) $x<0$ 일 때,
$$
|x-x| \leqq 10 \quad \therefore 0 \leqq 10
$$
위의 식은 항상 성립하므로 $\quad x<0$

(i), (ii)에서 $\quad x \leqq 5$

두 조건 $p, q$ 를 만족하는 집합을 각각 $P, Q$ 라 하면

$$
P=\{x \mid x \leqq 5\}, Q=\{x \mid x \leqq k\}
$$

명제 $p \longrightarrow q$ 가 참이 되기 위해서는 $P \subset Q$ 이어야 하므 로 $P \subset Q$ 가 성립하도록 두 집합 $P, Q$ 를 수직선 위에 나타내면 다음 그림과 같다.
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_003.jpg)
따라서 $k \geqq 5$ 이므로 $k$ 의 최소값은 5 이다.
답 ③

---

#### 예제 3 명제의 역, 이, 대우 `TZ10-02-E3`

A, B, C 세 고등학교의 생활지도 부장 선생님의 성은 가나다 순으로 김, 박, 이이고, 세 선생님이 지도 하는 과목은 국어, 영어, 수학으로 서로 다르다. 다음 명제가 모두 참일 때, 선생님의 성과 지도하는 과 목, 학교를 바르게 연결한 것은?
(가) 영어 선생님은 A고등학교 선생님이다.
(나) 이선생님은 B고등학교 선생님이 아니다.
(다) 국어 선생님은 C고등학교 선생님이 아니다.
(라) 김선생님은 국어 선생님이 아니고, 이선생님은 영어 선생님이 아니다.
(1) 김 - 수학 - A
(2) 김 - 영어 - B
(3) 이 - 국어 -B
(4) 이 - 영어 -C
(5) 박 - 국어 - B
(x) |주어진조건| 4개의 참인 명제
(o) | 알고있는것| $p \Longrightarrow q \Longrightarrow r$ 이면 $p \Longrightarrow r$ 이고, $p \Longrightarrow q$ 이면 $\sim q \Longrightarrow \sim p$ 이다.

주어진 조건에서 참인 것은 실선으로, 거짓인 것은 점선으로 나타내 보면 오른쪽 그 림과 같다.

(i) 영어 선생님은 A고등학교 선생님이고 국어 선생님은 C고등학교 선생님이 아니므 로 수학 선생님은 C고등학교, 국어 선생님은 B고등학교 선생님임을 알 수 있다.
(ii) 이선생님은 영어 선생님이 아니고 B고등학교 선생님이 아니므로 국어 선생님도 아니다. 즉, 이선생님은 수학 선생님임을 알 수 있다.
(iii) 이선생님은 수학 선생님이고 김선생님은 국어 선생님이 아니므로 영어 선생님이다. 이상에서 김 - 영어 - A, 이 - 수학 - C, 박 - 국어 - B임을 알 수 있다.

![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_014.jpg)

---

#### 유제 3-1 `TZ10-02-Y3-1`

##### 문제
A, B, C, D 네 학생이 차례로 줄을 서 있다. 학생들의 눈을 감게 한 후, 흰 모자 3 개와 검은 모자 4개 중 임의로 골라 하나씩 씌워 주고 눈을 뜨게 하였다. 각 학생들은 자기의 모자가 어떤 색인지는 모르고 오직 자신보다 앞쪽에 있는 사람의 모자만 볼 수 있는 상태 에서 D부터 차례로 D, C, B, A의 순으로 자기 모자의 색을 말해 보라고 하였다. 다음〈보기〉 중 옳은 것을 모두 고르면? (단, 남은 모자는 보여주지 않는다.)

보기

ᄀ. D가 자기 모자의 색을 맞혔다면 A, B, C는 모두 검은 모자를 쓰고 있었다.
ㄴ. D는 모른다고 하고 C가 모자 색을 맞혔다면 A, B는 모두 흰 모자를 쓰고 있 었다.
ᄃ. D, C, B가 차례로 모른다고 대답했다면 A는 흰 모자를 쓰고 있었다.

(1) ᄀ
(2) ㄴ
(3) ㄱ, ㄷ
(4) ㄴ, ㄷ
(5) ㄱ, ㄴ, ㄷ

##### 풀이
ᄀ. A, B, C 세 명이 모두 흰 모자를 쓰고 있었다면 D는 검은 모자를 쓰고 있다고 답을 할 수 있지만 그 이외에는 D가 정확히 답을 말할 수 없다.

ㄴ. D 가 모른다고 대답을 할 경우 A, B, C 세 명 중 적 어도 한 명은 검은 모자를 쓰고 있다.
그런데 A, B가 모두 흰 모자를 쓰고 있다면 C는 검 은 모자를 쓰고 있다고 답을 할 수 있지만 그 이외에 는 C가 자기가 쓴 모자를 정확히 말할 수 없다.
ㄷ. D와 C가 모른다고 답을 하였으므로 A와 B의 두 명 중 적어도 한 명은 검은 모자를 쓰고 있다.
만약 A가 흰 모자를 쓰고 있다면 B는 검은 모자를 쓰고 있다는 것이 확실하다.
그런데 B는 모른다고 하였으므로 A는 검은 모자를 쓰고 있다.

이상에서 옳은 것은 ㄴ뿐이다. 답 ②

---

#### 예제 4 필요조건과 충분조건 `TZ10-02-E4`

$x y>0$ 일 때, $x>y$ 인 것은 $\frac{1}{x}<\frac{1}{y}$ 이기 위한 □ (가) 조건이고, 실수 $x, y$ 에 대하여 $x^{2}+y^{2}=x y+x+y-1$ 인 것은 $x=y=1$ 이기 위한 □ (나) 조건일 때, (가), (나)에 알맞은 것을 순서대로 적으면?
(1) 필요, 충분
(2) 필요, 필요충분
(3) 충분, 충분
(4) 필요충분, 필요
(5) 필요충분, 필요충분
(ㄱ) | 구하는 것은 | 명제에서 필요조건, 충분조건, 필요충분조건 구분하기
(ㅈ) |주어진조건| 첫 번째 명제에서는 $x y>0$ 이고, 두 번째 명제에서는 $x, y$ 가 실수이다.
(O) |알고있는것|
(1) $x-y>0 \Longleftrightarrow x>y$
(2) $x^{2}+y^{2}=0 \Longleftrightarrow x=y=0$ (단, $x, y$ 는 실수)

룰 (i)

$$
\begin{aligned}
\frac{1}{x}<\frac{1}{y} & \Longleftrightarrow \frac{1}{x}-\frac{1}{y}<0 \Longleftrightarrow \frac{y-x}{x y}<0 \\
& \Longleftrightarrow y-x<0(\because x y>0) \\
& \Longleftrightarrow y<x
\end{aligned}
$$

∴ (가) 필요충분조건
$p \Longrightarrow q$ 이고 $q \Longrightarrow p$ 이면 $p \Leftrightarrow q$ 로 나타내고, $p$ 는 $q$ 이기 위한 필요중분조건 또 는 $q$ 는 $p$ 이기 위한 필요충분 조건이라고 한다.
(ii)

$$
\begin{aligned}
x^{2}+y^{2}=x y+x+y-1 \Longleftrightarrow & x^{2}+y^{2}-x y-x-y+1=0 \\
\Longleftrightarrow & 2 x^{2}+2 y^{2}-2 x y-2 x-2 y+2=0 \\
\Longleftrightarrow & \left(x^{2}-2 x y+y^{2}\right)+\left(x^{2}-2 x+1\right) \\
& +\left(y^{2}-2 y+1\right)=0 \\
\Longleftrightarrow & (x-y)^{2}+(x-1)^{2}+(y-1)^{2}=0 \\
\Longleftrightarrow & x=y=1
\end{aligned}
$$

∴ (나) 필요충분조건 답 ⑤

---

#### 유제 4-1 `TZ10-02-Y4-1`

##### 문제
네 조건 $p, q, r, s$ 에 대하여 $p$ 는 $r$ 이기 위한 필요조건, $q$ 는 $r$ 이기 위한 충분조건, $q$ 는
$s$ 이기 위한 필요조건, $r$ 는 $s$ 이기 위한 충분조건일 때, $p$ 는 $s$ 이기 위한 (가) 조건, $q$ 는
$p$ 이기 위한 (나) 조건이다. 이 때, (가), (나)에 알맞은 것을 순서대로 적으면?
(1) 필요, 충분
(2) 필요, 필요충분
(3) 충분, 필요
(4) 충분, 충분
(5) 필요충분, 필요

##### 풀이
네 조건 $p, q, r, s$ 사이의 관계를 그려 보면 다음과 같다.
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_004.jpg)
위의 그림에서 $r \Longrightarrow s \Longrightarrow q \Longrightarrow r \Longrightarrow p$ 이므로

$$
p \Longleftarrow s, q \Longrightarrow p
$$

따라서 $p$ 는 $s$ 이기 위한 필요 조건이고, $q$ 는 $p$ 이기 위 한 충분 조건이다. 답 ①

---

#### 유제 4-2 `TZ10-02-Y4-2`

##### 문제
실수 $x, y$ 에 대하여 다음 중 $x=y=0$ 이기 위한 필요충분조건이 아닌 것은?
(1) $x^{2}+x y+y^{2}=0$
(2) $x+y=0, x y=0$
(3) $\
x-y\
+\
x+y\
=0$
(4) $\
x\
+\
y\
=\
x+y\
$
(5) $x^{2}-2 x y+3 y^{2}=0$

##### 풀이
① $x^{2}+x y+y^{2}=0$

$$
\begin{aligned}
& \Longleftrightarrow\left(x+\frac{1}{2} y\right)^{2}+\frac{3}{4} y^{2}=0 \\
& \Longleftrightarrow x+\frac{1}{2} y=0, y=0 \\
& \Longleftrightarrow x=y=0
\end{aligned}
$$

(2) $x+y=0, x y=0 \Longleftrightarrow y=-x, x y=0$
$$
\begin{aligned}
& \Longleftrightarrow y=-x,-x^{2}=0 \\
& \Longleftrightarrow x=y=0
\end{aligned}
$$
(3) $|x-y|+|x+y|=0 \Longleftrightarrow|x-y|=0,|x+y|=0$
$$
\begin{aligned}
& \Leftrightarrow x-y=0, x+y=0 \\
& \Longleftrightarrow y=x, y=-x \\
& \Longleftrightarrow x=y=0
\end{aligned}
$$
(4) $|x|+|y|=|x+y|$
$$
\begin{aligned}
& \Longleftrightarrow(|x|+|y|)^{2}=|x+y|^{2} \\
& \Longleftrightarrow x^{2}+2|x||y|+y^{2}=x^{2}+2 x y+y^{2} \\
& \Longleftrightarrow|x y|=x y \\
& \Longleftrightarrow x y \geqq 0
\end{aligned}
$$
따라서 $|x|+|y|=|x+y|$ 은 $x=y=0$ 이기 위한 필 요충분조건이 아니다.
(5) $x^{2}-2 x y+3 y^{2} \Longleftrightarrow(x-y)^{2}+2 y^{2}=0$
$$
\begin{aligned}
& \Longleftrightarrow x-y=0, y=0 \\
& \Longleftrightarrow x=y=0
\end{aligned}
$$
답 ④

---

### STEP 3. PERFECT EXERCISE

#### 01. `TZ10-02-P01`

##### 문제
다음은 프로농구팀 A, B, C, D, E의 시즌 성적에 대한 각 팀 감독의 예상 의 일부이다.
- A팀 감독 : 1위 D팀, 3위 A팀
- C팀 감독 : 2위 C팀, 3위 E팀
- E 팀 감독 : 2위 D팀, 4위 C팀
- B 팀 감독 : 2위 A팀, 4위 B팀
- D 팀 감독 : 1위 A팀, 5위 B팀
시즌이 끝난 후 시즌 성적을 조사했더니 위의 각 팀 감독의 예상 중 하나는 결 과와 같았고, 하나는 달랐다고 할 때, 1 위부터 5 위까지의 순위를 바르게 나열 한 것은?
(1) A, D, E, C, B
(2) A, B, C, E, D
(3) C, D, A, E, C
(4) $D , A , E , C , B$
(5) $E , C , A , D , B$

##### 정답
④

##### 신사고 쌤의 KEY POINT
④ 02 ③ 03 ③ 0412 05 풀이 참조 0627 0747

KIMI HOI KEY PONT

##### 풀이
각 팀 감독의 예상 중 하나를 결 과와 같다고 놓고 논리의 모순 여 부를 살펴본다.
01각 팀 감독의 예상을 정리하면 오 른쪽 표와 같다.
D팀감독의 예상 중 'A팀 1위' 가 결과와 같다고 하면 A팀 감독 의 예상 중 'A팀 3 위'는 결과와 다르므로 D 팀이 1 위이다.

| 순위 <br> 감독 | 1 | 2 | 3 | 4 | 5 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| A팀 | D |  | A |  |  |
| B팀 |  | A |  | B |  |
| C팀 |  | C | E |  |  |
| D팀 | A |  |  |  | B |
| E팀 |  | D |  | C |  |

그런데 이것은 1위 팀이 2개 있으므로 모순이다.
즉, A팀은 1위가 아니므로 D팀 감독의 예상에서 'B팀 5위'가 결과와 같다.
즉, B팀 감독의 예상 중 'B팀 4위'는 결과와 다르므로 A팀이 2위이다. A팀 감독의 예상 중 'A팀 3위'는 결과와 다르므로 D팀이 1위이다. E 팀 감독의 예상 중 'D팀 2위'는 결과와 다르므로 C팀이 4위이다. C팀 감독의 예상 중 'C팀 2위'는 결과와 다르므로 E 팀이 3 위이다.
따라서 실제 순위는 D, A, E, C, B임을 알 수 있다. 답 ④

---

#### 02. `TZ10-02-P02`

##### 문제
한 변의 길이가 2 인 정육각형의 내부에 임의의 점 25 개를 잡을 때, 다음 설명 중 항상 참인 것은?
    (1) 두 점 사이의 거리가 1 인 것이 존재한다.
    (2) 두 점 사이의 거리가 $\sqrt{2}$ 인 것이 존재한다.
    (3) 두 점 사이의 거리가 1 이하인 것이 존재한다.
    (4) 두 점 사이의 거리가 1 보다 큰 것이 존재한다.
    (5) 두 점 사이의 거리의 최대값은 4 이다.

##### 정답
③

##### 신사고 쌤의 KEY POINT
정육각형을 24 개의 합동인 정삼 각형으로 나누고 비둘기집 원리 를 이용한다.

##### 풀이
오른쪽 그림과 같이 한 변의 길이가 2 인 정육각형의 꼭지점과 각 변의 중점 등을 연결하면 정육각형 내부 에 한 변의 길이가 1 인 정삼각형이 모두 24 개 생긴다. 이 때, 정육각형 내부에 25개의 점을 잡으면 비둘기 집 원리에 의하여 어느 하나의 삼각형에는 반드시 2 개 이상의 점이 있게 되므로 두 점 사이의 거리가 1 이하인 것이 반드시 존재한다.

![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_005.jpg)
답 ③

---

#### 03. `TZ10-02-P03`

##### 문제
자연수 $n$ 에 대한 두 명제 $p(n), p(n+1)$ 중 적어도 하나가 참이면 $p(n+2)$ 가 참이다. 이 때, 명제 $p(n)$ 이 모든 자연수 $n$ 에 대하여 참이기 위 한 필요충분조건은?
(1) $p(1)$ 이 참이다.
(2) $p(2)$ 가 참이다.
(3) $p(1)$ 과 $p(2)$ 가 참이다.
(4) $p(1)$ 과 $p(3)$ 이 참이다.
(5) $p(2)$ 와 $p(3)$ 이 참이다.

##### 정답
③

##### 신사고 쌤의 KEY POINT
$p(n)$ 이 참일 경우, $p(n+1)$ 이 참일 경우, $p(n)$ 과 $p(n+1)$ 이 모두 참일 경우로 나누어 생각한 다.

##### 풀이
$p(n)$ 또는 $p(n+1)$ 이 참이면 $p(n+2)$ 가 참이므로
    (i) $p$ (1)은 참, $p(2)$ 는 거짓이라 하면
$p(1)$ 또는 $p(2)$ 가 참이므로 $p(3)$ 은 참이다.
$p(2)$ 또는 $p(3)$ 이 참이므로 $p(4)$ 는 참이다.
이와 같이 계속하면 $n \neq 2$ 인 모든 자연수 $n$ 에 대하여 $p(n)$ 은 참이 된다.
    (ii) $p$ (1)은 거짓, $p(2)$ 는 참이라 하면
$p(1)$ 또는 $p(2)$ 가 참이므로 $p(3)$ 은 참이다.
$p(2)$ 또는 $p(3)$ 이 참이므로 $p(4)$ 는 참이다.
이와 같이 계속하면 $n \neq 1$ 인 모든 자연수 $n$ 에 대하여 $p(n)$ 은 참이 된다.
    (iii) $p(1), p(2)$ 가 모두 참이라 하면 $p(3), p(4), \cdots$ 도 참이다. 이상에서 $p(n)$ 이 모든 자연수 $n$ 에 대하여 참이 되려면 $p(1), p(2)$ 모 두 참이어야 한다. 답 ③

---

#### 04. `TZ10-02-P04` (단답형)

##### 문제
영태는 $x$ 일 간의 국토순례 기간 중 날씨를 관찰하여 다음과 같은 결과를 얻 었다.
    (가) 오전에 비가 오지 않은 날은 7일 있었다.
    (나) 오후에 비가 오지 않은 날은 8 일 있었다.
    (다) 오전에 비가 온 날은 오후에 비가 오지 않았다.
    (라) 오전 또는 오후에 비가 온 날은 9 일 있었다.

이 때, $x$ 의 값을 구하시오.

##### 정답
12

##### 신사고 쌤의 KEY POINT
여러 가지 상황이 복잡하게 얽혀 있으므로 표를 이용하여 연관 관 계를 파악해 본다.

##### 풀이
영태가 국토순례를 한 기간 중 날씨를 다음과 같이 표로 정리해 보자.

|  | 오전에 비가 온 날 | 오전에 비가 오지 않은 날 |
| :--- | :--- | :--- |
| 오후에 비가 온 날 | $a$ 일 | $b$ 일 |
| 오후에 비가 오지 않은 날 | $c$ 일 | $d$ 일 |

주어진 조건으로부터

$$
a+b+c+d=x, b+d=7, c+d=8, a+b+c=9
$$

(다)에서 오전에 비가 온 날은 오후에 비가 오지 않았으므로 $\quad a=0$ 따라서 $b+d=7, c+d=8, b+c=9$ 이므로

$$
\begin{aligned}
& 2(b+c+d)=24 \\
& \therefore x=b+c+d=12
\end{aligned}
$$

답 12

---

#### 05. `TZ10-02-P05` (서술형 주관식)

##### 문제
임의의 정수 $m$ 에 대하여 $m^{2}$ 이 3의 배수이면 $m$ 은 3의 배수임을 증명하시 오. [8점]

##### 정답
풀이 참조

##### 신사고 쌤의 KEY POINT
명제 $p \longrightarrow q$ 가 참임을 직접 증명 하기 어려우면 그 대우인
$\sim q \longrightarrow \sim p$ 가 참임을 증명한다.

##### 풀이
주어진 명제의 대우 '임의의 정수 $m$ 에 대하여 $m$ 이 3 의 배수가 아니면 $m^{2}$ 도 3의 배수가 아니다.'를 증명하자. $\quad \cdots \cdots$ 2점
    (i) $m=3 k+1$ ( $k$ 는 정수)일 때
$$
m^{2}=(3 k+1)^{2}=3\left(3 k^{2}+2 k\right)+1
$$
따라서 $m^{2}$ 은 3의 배수가 아니다.
    (ii) $m=3 k+2$ ( $k$ 는 정수)일 때
$$
m^{2}=(3 k+2)^{2}=3\left(3 k^{2}+4 k+1\right)+1
$$
따라서 $m^{2}$ 은 3의 배수가 아니다.
    (i) , (ii)로부터 $m$ 이 3 의 배수가 아니면 $m^{2}$ 도 3 의 배수가 아니다.
4점
따라서 임의의 정수 $m$ 에 대하여 $m^{2}$ 이 3 의 배수이면 $m$ 은 3 의 배수이 다.
2점 답 풀이 참조

---

#### 06. `TZ10-02-P06` (서술형 주관식)

##### 문제
두 조건
$p: 11<4 x-5<87, q: a<x<b$
에 대하여 $p$ 는 $q$ 이기 위한 충분조건일 때, $a$ 의 최대값과 $b$ 의 최소값의 합을 구하시오. (단, $x$ 는 실수이다.) [6점]

##### 정답
27

##### 신사고 쌤의 KEY POINT
두 조건 $p, q$ 를 만족하는 집합을 각각 $P, Q$ 라 하고 $P \subset Q$ 가 성 립하도록 두 집합 $P, Q$ 를 수직 선 위에 나타낸다.

##### 풀이
두 조건 $p, q$ 를 만족하는 집합을 각각 $P, Q$ 라 하면
$$
\begin{aligned}
& P=\{x \mid 11<4 x-5<87\}=\{x \mid 16<4 x<92\}=\{x \mid 4<x<23\} \\
& Q=\{x \mid a<x<b\}
\end{aligned}
$$
이고, $p$ 는 $q$ 이기 위한 충분조건이므로 $P \subset Q$ 이어야 한다.
2점 $P \subset Q$ 가 성립하도록 두 집합 $P, Q$
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_006.jpg)
를 수직선 위에 나타내면 오른쪽 그 림과 같다.
$$
\therefore a \leqq 4, b \geqq 23 \quad \cdots \cdots \text { 2점 }
$$
따라서 $a$ 의 최대값과 $b$ 의 최소값의 합은
$$
4+23=27 \quad \cdots \cdots 2 \text { 점 }
$$
답 27

---

#### 07. `TZ10-02-P07` (서술형 주관식)

##### 문제
전체집합 $U=\{x \mid x$ 는 1000 이하의 자연수 $\}$ 의 부분집합 $A$ 에 대하여 두 조 건 $p, q$ 가
$p: x$ 는 집합 $A$ 의 원소이다.
$q: \frac{251}{168} x$ 는 유한소수이다.
이다. $p$ 는 $q$ 이기 위한 필요충분조건일 때, $n(A)$ 의 값을 구하시오. [6점]

##### 정답
47

##### 신사고 쌤의 KEY POINT
$p$ 가 $q$ 이기 위한 필요충분조건이 므로 $p \Leftrightarrow q$ 이다.

##### 풀이
전체집합 $U$ 에서 두 조건 $p, q$ 를 만족하는 집합을 각각 $P, Q$ 라 하면 $p$ 는 $q$ 이기 위한 필요충분조건이므로 $P=Q$ 이다. 2점
$$
\begin{aligned}
Q & =\left\{x \left\lvert\, \frac{251}{168} x\right. \text { 는 유한소수 }\right\}=\left\{x \left\lvert\, \frac{251 x}{2^{3} \times 3 \times 7}\right. \text { 는 유한소수 }\right\} \\
& =\{x \mid x \text { 는 21의 배수 }\} \\
& =\{21,42,63, \cdots, 966,987\} \quad \cdots \cdots \text { 2점 } \\
\therefore & n(A)=n(P)=n(Q)=47 \quad \cdots \cdots \text { 2점 }
\end{aligned}
$$
답 47
[참고] 분수를 기약분수로 나타내고 그 분모를 소인수분해했을 때, 분모의 소인 수가 2 나 5 뿐이면 유한소수로 나타낼 수 있다.

---

## 03 실수

### 핵심 개념 정리 (TEXT ZIP)

1 실수의 연산에 대한 성질

（1） 닫혀 있다 ：공집합이 아닌 집합 $S$ 의 임의의 원소 $a, b$ 에 대하여 $a \circ b \in S$ 일 때，집합 $S$ 는 연산 。에 대하여 닫혀 있다고 한다．
（2） 집합 $S$ 가 연산ㅇㅇㅔ 대하여 닫혀 있을 때
    （1） 항등원 ：집합 $S$ 의 임의의 원소 $a$ 에 대하여 $a \circ e=e \circ a=a$ 를 만족하는 $e(e \in S)$ 가 존재하면 $e$ 를 연산 。에 대한 항등원（1）이라 한다．
    （2） 역원 ：집합 $S$ 의 연산 。에 대한 항등원이 $e$ 일 때，$S$ 의 원소 $a$ 에 대하여 $a \circ x=x \circ a=e$ 를 만족하는 $x(x \in S)$ 가 존재하면 $x$ 를 연산 ∘ 에 대한 $a$ 의 역원 ${ }^{(2)}$ 이라 한다．

2 실수 ${ }^{(3)}$ 의 대소 관계

（1） 임의의 실수 $a$ 에 대하여 $a>0, a=0, a<0$ 중 하나가 반드시 성립한다．
（2） 두 실수 $a, b$ 의 대소 관계 ${ }^{(4)}$
（1）$a>b \Longleftrightarrow a-b>0$
（2）$a=b \Longleftrightarrow a-b=0$
（3）$a<b \Longleftrightarrow a-b<0$
（3） 임의의 세 실수 $a, b, c$ 에 대하여
    （1） $a>b$ 이고 $b>c$ 이면 $\quad a>c$
    （2） $a>b$ 이면 $a+c>b+c, a-c>b-c$
    （3） $a>b$ 이고，$c>0$ 이면 $a c>b c, \frac{a}{c}>\frac{b}{c}$
    （4） $a>b$ 이고，$c<0$ 이면 $a c<b c, \frac{a}{c}<\frac{b}{c}$

3 실수의 절대값과 그 성질
임의의 두 실수 $a, b$ 에 대하여
（1）$|a|=\left\{\begin{aligned} a & (a \geqq 0) \\ -a & (a<0)\end{aligned}\right.$
（3）$|a b|=|a||b|$
（2）$|a| \geqq 0,|a|=|-a|,|a|^{2}=a^{2}$
（4）$\left|\frac{a}{b}\right|=\frac{|a|}{|b|}$（단，$b \neq 0$ ）

（1） 실수의 집합에서 덧셈에 대한 항등원은 0 이고，곱셈에 대한 항등원은 1이다．
（2） 실수 $a$ 에 대하여 덧셈에 대한 $a$ 의 역원은 $-a$ 이고，$a \neq 0$ 일 때 곱셈에 대한 $a$ 의 역원은 $\frac{1}{a}$ 이다．
（3） 실수의 성질
$a, b$ 가 실수일 때
    （1） $a^{2} \geqq 0$
    （2） $a^{2}+b^{2}=0 \Longleftrightarrow a=b=0$
（4） $a>0, b>0$ 일 때
$$
\begin{aligned}
& \frac{a}{b}<1 \Longleftrightarrow a<b \\
& \frac{a}{b}=1 \Longleftrightarrow a=b \\
& \frac{a}{b}>1 \Longleftrightarrow a>b
\end{aligned}
$$

문제 해결을 위한 교과서 뛰어넘기

정수의 분류
정수 $a$ 를 정수 $b(b \neq 0)$ 로 나누었을 때의 몫을 $q$ ，나머지를 $r$ 라 하면

$$
a=b q+r(r=0,1,2, \cdots, b-1)
$$

로 나타낼 수 있으므로 임의의 정수는 양의 정수 $k$ 로 나눈 나머지에 의하여

$$
k n, k n+1, k n+2, \cdots, k n+(k-1)(n \text { 은 정수 })
$$

로 분류되고，모든 정수는 이 중 하나의 꼴로 나타낼 수 있다．

### STEP 1. WARMING UP

#### 001. `TZ10-03-W01`

##### 문제
실수의 연산에 대한 성질

집합 $S=\{a, b, c, d, e\}$ 에서 연산 * 에 대한 연산 표가 오른쪽 그림과 같을 때, 연산 $*$ 에 대한 항등 원과 연산 * 에 대한 $b$ 의 역원을 순서대로 적으면?
(1) $b, c$
(2) $c, e$
(3) $d, a$
(4) $e, b$
(5) $e, c$

| * | $a$ | $b$ | $c$ | $d$ | $e$ |
| :--- | :--- | :--- | :--- | :--- | :--- |
| $a$ | $b$ | $c$ | $d$ | $e$ | $a$ |
| $b$ | $c$ | $d$ | $e$ | $a$ | $b$ |
| $c$ | $d$ | $e$ | $a$ | $b$ | $c$ |
| $d$ | $e$ | $a$ | $b$ | $c$ | $d$ |
| $e$ | $a$ | $b$ | $c$ | $d$ | $e$ |

##### 풀이
연산표에서 임의의 $x \in S$ 에 대하여 $x * e=x$ 이므로 연산 $*$ 에 대한 항등원은 $e$ 이다.
또, $b * c=c * b=e$ 이므로 연산 $*$ 에 대한 $b$ 의 역 원은 $c$ 이다. 답 ⑤

---

#### 002. `TZ10-03-W02`

##### 문제
실수 전체의 집합에서 연산 ∘ 을 $x \circ y=x y-3(x+y)+12$ 로 정의할 때, 연산 ∘ 에 대 한 역원이 존재하지 않는 실수를 구하시오.
실수의 연산에 대한 성질

##### 풀이
연산 ○ 에 대한 항등원을 $e$ 라 하면 임의의 실수 $a$ 에 대하여 $a \circ e=e \circ a=a$ 에서
$$
\begin{aligned}
& a e-3(a+e)+12==a \\
& a(e-4)+12-3 e=0
\end{aligned}
$$
임의의 실수 $a$ 에 대하여 (ㄱ)이 성립해야 하므로
$$
e-4=0 \quad \therefore e=4
$$
연산 ○ 에 대한 $a$ 의 역원을 $x$ 라 하면
$a \circ x=x \circ a=4$ 에서
$$
\begin{aligned}
& a x-3(a+x)+12=4 \\
& x(a-3)=3 a-8
\end{aligned}
$$
$a=3$ 일 때, (ㄴ)은 성립하지 않으므로 연산 에 대한 3의 역원은 존재하지 않는다. 답 3

---

#### 003. `TZ10-03-W03`

##### 문제
실수 $a, b, c, x, y, z$ 에 대하여 $a<b<c, x<y<z$ 일 때, 다음 세 수

$$
A=a x+b y+c z, B=a x+c y+b z, C=b x+c y+a z
$$

롤 크기 순으로 바르게 나열한 것은?
(1) $A<B<C$
(2) $B<A<C$
(3) $B<C<A$
(4) $C<A<B$
(5) $C<B<A$

##### 풀이
(i)
$$
\begin{aligned}
A-B & =a x+b y+c z-(a x+c y+b z) \\
& =(b-c) y-(b-c) z \\
& =(b-c)(y-z)>0 \\
\therefore A & >B
\end{aligned}
$$
    (ii) $$
\begin{aligned}
B-C & =a x+c y+b z-(b x+c y+a z) \\
& =(a-b) x-(a-b) z \\
& =(a-b)(x-z)>0 \\
\therefore & B>C
\end{aligned}
$$
    (i) , (ii)에서 $\quad C<B<A$ 답 ⑤

---

#### 004. `TZ10-03-W04`

##### 문제
등식 $(3 x-2 y-12)^{2}+|2 x+3 y+5|=0$ 을 만족하는 실수 $x, y$ 에 대하여 $x^{2}+y^{2}$ 의 값 을 구하시오.
실수의 성질

##### 풀이
$(3 x-2 y-12)^{2} \geqq 0,|2 x+3 y+5| \geqq 0$ 이므로
$$
(3 x-2 y-12)^{2}+|2 x+3 y+5|=0
$$
$\Longleftrightarrow 3 x-2 y-12=0$ 이고 $2 x+3 y+5=0$
두 방정식을 연립하여 풀면
$$
\begin{aligned}
& x=2, y=-3 \\
& \therefore x^{2}+y^{2}=2^{2}+(-3)^{2}=13
\end{aligned}
$$
답 13

---

#### 005. `TZ10-03-W05`

##### 문제
$2<a<5$ 인 실수 $a$ 에 대하여 $|2 a-1|+|3 a-20|+|4-4 a|$ 를 간단히 하면?
실수의 절대값
(1) $-9 a+25$
(2) $-5 a+23$
(3) $-3 a-15$
(4) $3 a+15$
(5) $9 a-25$

##### 풀이
$2<a<5$ 이므로
$$
2 a-1>0,3 a-20<0,4-4 a<0
$$
∴ (주어진 식)
$$
\begin{aligned}
& =(2 a-1)-(3 a-20)-(4-4 a) \\
& =2 a-1-3 a+20-4+4 a \\
& =3 a+15
\end{aligned}
$$
답 ④

---

### STEP 2. MAIN TRAINING

#### 예제 1 실수의 연산 `TZ10-03-E1`

집합 $A=\{x \mid x=2 m+3 n, m, n$ 은 정수 $\}$ 에 대한 다음 〈보기〉의 설명 중 옳은 것을 모두 고르면？

보기
ㄱ． $7 \in A$
ㄴ．집합 $A$ 는 뺄셈에 대하여 닫혀 있다．
ㄷ．$A$ 의 임의의 두 원소의 곱은 2 의 배수가 아니다．
（1）ᄀ
（2）ㄱ，ㄴ
（3）ㄴ，ㄷ
（4）ㄱ，ㄷ
（5）ㄱ，ㄴ，ㄷ

（ㅈ） ｜주어진조건｜집합 $A=\{x \mid x=2 m+3 n, m, n$ 은 정수 $\}$
（O） ｜알고있는것｜임의의 $a \in S, b \in S$ 에 대하여 $a-b \in S$ 이면 집합 $S$ 는 뺄셈에 대하여 닫혀 있다．
풉
    ㄱ． $m=2, n=1$ 이면 $2 m+3 n=4+3=7$ 이므로
$$
7 \in A
$$
    ㄴ． $a=2 m_{1}+3 n_{1}, b=2 m_{2}+3 n_{2}$ 라 할 때，
$$
\begin{aligned}
a-b & =\left(2 m_{1}+3 n_{1}\right)-\left(2 m_{2}+3 n_{2}\right) \\
& =2\left(m_{1}-m_{2}\right)+3\left(n_{1}-n_{2}\right) \in A
\end{aligned}
$$
따라서 집합 $A$ 는 뺄셈에 대하여 닫혀 있다．
    ㄷ． ［반례］ $4=2 \cdot 2+3 \cdot 0 \in A, 2=2 \cdot 1+3 \cdot 0 \in A$ 에 대하여
$4 \times 2=8$ 이므로 2 의 배수이다．
이상에서 옳은 것은 ㄱ，ㄴ이다．
답 ②

$7 \in A$ 임올 보이려면
$2 m+3 n=7$ 인 정수 $m, n$ 이 존재함을 보이면된다．

주어진 명제가 거짓임을 보일 때는 명제가 성립하지 않은 예（바리비）를 들어주면된다．

---

#### 유제 1-1 `TZ10-03-Y1-1`

##### 문제
다음 〈보기〉의 집합 중 덧셈，뺄셈，곱셈에 대하여 모두 닫혀 있는 집합을 고르면？
보기 $A=\{2 n-1 \mid n$ 은 정수 $\}, B=\{2 n \mid n$ 은 정수 $\}, C=\left\{\left.\frac{1}{n} \right\rvert\, n\right.$ 은 0 이 아닌 정수 $\}$
（1）$A$（2）$B$
（3）$A, B$

##### 풀이
(i) $2 n-1 \in A, 2 m-1 \in A$ 에 대하여
$$
\begin{aligned}
& (2 n-1)+(2 m-1)=2(m+n-1) \notin A \\
& (2 n-1)-(2 m-1)=2(n-m) \notin A \\
& (2 n-1)(2 m-1)=2(n m-n-m+1)-1 \in A
\end{aligned}
$$
따라서 집합 $A$ 는 곱셈에 대하여만 닫혀 있다.
(ii) $2 n \in B, 2 m \in B$ 에 대하여
$$
\begin{aligned}
& 2 n+2 m=2(n+m) \in B \\
& 2 n-2 m=2(n-m) \in B \\
& 2 n \cdot 2 m=2(2 n m) \in B
\end{aligned}
$$
따라서 집합 $B$ 는 덧셈, 뺄셈, 곱셈에 대하여 모두 닫 혀 있다.
(iii) [반례] $\frac{1}{2} \in C, \frac{1}{5} \in C$ 이면
$$
\frac{1}{2}+\frac{1}{5}=\frac{5}{6} \notin C, \frac{1}{2}-\frac{1}{5}=\frac{3}{5} \notin C
$$
$\frac{1}{n} \in C, \frac{1}{m} \in C$ 에 대하여
$$
\frac{1}{n} \cdot \frac{1}{m}=\frac{1}{n m} \in C
$$
따라서 집합 $C$ 는 곱셈에 대하여만 닫혀 있다.
이상에서 덧셈, 뺄셈, 곱셈에 대하여 모두 닫혀 있는 집합 은 집합 $B$ 뿐이다. 답 ②

---

#### 유제 1-2 `TZ10-03-Y1-2`

##### 문제
다음 집합 중 사칙연산에 대하여 모두 닫혀 있는 것은？
（단，0으로 나누는 것은 제외한다．）
（1）$\{x \mid x$ 는 무리수 $\}$
（2）$\{a \sqrt{2} \mid a$ 는 정수 $\}$
（3）$\{a+b \sqrt{2} \mid a, b$ 는 정수 $\}$
（4）$\{a \sqrt{5} \mid a$ 는 유리수 $\}$
（5）$\{a+b \sqrt{5} \mid a, b$ 는 유리수 $\}$

##### 풀이
(1) $A=\{x \mid x$ 는 무리수 $\}$ 라 하면

$$
\begin{aligned}
& \sqrt{2}+(-\sqrt{2})=0 \notin A, \sqrt{2}-\sqrt{2}=0 \notin A \\
& \sqrt{2} \times \sqrt{2}=2 \notin A, \sqrt{2} \div \sqrt{2}=1 \notin A
\end{aligned}
$$

이므로 무리수는 어느 연산에 대하여도 닫혀 있지 않다.

(2) $B=\{a \sqrt{2} \mid a$ 는 정수 $\}$ 라 하면
$a \sqrt{2} \pm b \sqrt{2}=(a \pm b) \sqrt{2} \in B$ (복부호 동순)
이지만
$$
2 \sqrt{2} \times 3 \sqrt{2}=12 \notin B, 2 \sqrt{2} \div \sqrt{2}=2 \notin B
$$
이므로 $B$ 는 덧셈과 뺄셈에 대하여만 닫혀 있다.
(3) $C=\{a+b \sqrt{2} \mid a, b$ 는 정수 $\}$ 라 하면
$$
\begin{aligned}
& (a+b \sqrt{2}) \pm(c+d \sqrt{2}) \\
= & (a \pm c)+(b \pm d) \sqrt{2} \in C \text { (복부호 동순) }
\end{aligned}
$$

$$
\begin{aligned}
& (a+b \sqrt{2})(c+d \sqrt{2}) \\
= & (a c+2 b d)+(a d+b c) \sqrt{2} \in C
\end{aligned}
$$

이지만

$$
\begin{aligned}
\frac{1+\sqrt{2}}{3+\sqrt{2}} & =\frac{(1+\sqrt{2})(3-\sqrt{2})}{(3+\sqrt{2})(3-\sqrt{2})} \\
& =\frac{1}{7}+\frac{2}{7} \sqrt{2} \notin C
\end{aligned}
$$

이므로 집합 $C$ 는 덧셈, 뺄셈, 곱셈에 대하여만 닫혀 있다.

(4) $D=\{a \sqrt{5} \mid a$ 는 유리수 $\}$ 라 하면 집합 $D$ 는 집합 $B$ 와 마찬가지로 덧셈, 뺄셈에 대하여만 닫혀 있다.
(5) $E=\{a+b \sqrt{5} \mid a, b$ 는 유리수 $\}$ 라 하면
$$
(a+b \sqrt{5}) \pm(c+d \sqrt{5})
$$
$=(a \pm c)+(b \pm d) \sqrt{5} \in E$ (복부호 동순)
$$
\begin{aligned}
& (a+b \sqrt{5})(c+d \sqrt{5}) \\
= & (a c+5 b d)+(a d+b c) \sqrt{5} \in E \\
& \frac{a+b \sqrt{5}}{c+d \sqrt{5}}=\frac{a c-5 b d}{c^{2}-5 d^{2}}+\frac{b c-a d}{c^{2}-5 d^{2}} \sqrt{5} \in E
\end{aligned}
$$
(단, $c+d \sqrt{5} \neq 0$ ) 따라서 집합 $E$ 는 사칙연산에 대하여 모두 닫혀 있다.
답 ⑤

---

#### 예제 2 실수의 연산에 대한 성질 `TZ10-03-E2`

집합 $A=\{(a, b) \mid a, b$ 는 실수 $\}$ 에서 순서쌍 $(a, b),(c, d)$ 에 대하여 $a=c, b=d$ 일 때, $(a, b)=(c, d)$ 라 하고, 연산 * 를

$$
\left(a_{1}, b_{1}\right) *\left(a_{2}, b_{2}\right)=\left(a_{1} a_{2}, a_{1} b_{2}+b_{1} a_{2}\right)
$$

로 정의한다. 이 때, 연산 * 에 대한 $(3,12)$ 의 역원은 $(m, n)$ 이다. 이 때, $m+n$ 의 값은?
(1) $-\frac{5}{3}$
(2) $-\frac{4}{3}$
(3) -1
(4) $\frac{2}{3}$
(5) $\frac{4}{3}$

(7) |구하는것은| 연산 *에 대한 (3, 12)의 역원이 $(m, n)$ 일 때, $m+n$ 의 값
(ㅈ) |주어진조건| $\left(a_{1}, b_{1}\right) *\left(a_{2}, b_{2}\right)=\left(a_{1} a_{2}, a_{1} b_{2}+b_{1} a_{2}\right)$
(O) | 알고 있는것| 연산 *에 대한 항등원을 $e, a$ 의 역원을 $x$ 라 할 때, $a * x=x * a=e$ 가 성립한다.

연산 * 에 대한 항등원을 $\left(e_{1}, e_{2}\right)$ 라 하면 임의의 $(a, b)$ 에 대하여
$(a, b) *\left(e_{1}, e_{2}\right)=\left(e_{1}, e_{2}\right) *(a, b)=(a, b)$ 에서

$$
\begin{aligned}
& \left(a e_{1}, a e_{2}+b e_{1}\right)=(a, b) \\
& a e_{1}=a, a e_{2}+b e_{1}=b, \quad a\left(e_{1}-1\right)=0, a e_{2}+b\left(e_{1}-1\right)=0
\end{aligned}
$$

위의 식이 임의의 $(a, b)$ 에 대하여 성립해야 하므로

$$
e_{1}=1, e_{2}=0
$$

즉, 연산 $*$ 에 대한 항등원은 $(1,0)$ 이므로
$(3,12) *(m, n)=(m, n) *(3,12)=(1,0)$ 에서

$$
\begin{aligned}
& (3 m, 3 n+12 m)=(1,0), \quad 3 m=1,3 n+12 m=0 \\
& \therefore m=\frac{1}{3}, n=-\frac{4}{3} \\
& \therefore m+n=\frac{1}{3}+\left(-\frac{4}{3}\right)=-1
\end{aligned}
$$

답 ③
연산 * 에 대한 (3, 12)의 역원을 구하기 위애서는 항등 원, 즉

$$
\begin{aligned}
& (a, b) *\left(e_{1}, e_{2}\right)=(a, b) \\
& \text { 인 }\left(e_{1}, e_{2}\right) \text { 를 먼저 구해야 } \\
& \text { 안다. }
\end{aligned}
$$

---

#### 유제 2-1 `TZ10-03-Y2-1`

##### 문제
집합 $S=\{0,1,2,3,4,5,6\}$ 의 임의의 원소 $a, b$ 에 대하여 연산 ⊗ 를
$a \otimes b=(a b$ 를 7 로 나눈 나머지 $)$
로 정의할 때, 연산 ⊗ 에 대한 4 의 역원을 구하시오.

##### 풀이
연산 ⊗ 에 대한 항등원을 $e$ 라 하면 임의의 $a \in S$ 에 대하여 $a \otimes e=a$ 에서 $\quad e=1$ 연산 ⊗ 에 대한 4의 역원을 $x$ 라 하면 $\quad 4 \otimes x=1$ 즉, $4 x$ 를 7 로 나눈 나머지가 1 이므로

$$
x=2
$$

답 2

---

#### 유제 2-2 `TZ10-03-Y2-2`

##### 문제
실수 $a, b$ 에 대하여 연산 * 를 $(a-1) *(b-1)=a b+a+b-1$
으로 정의할 때, 다음 중 연산 * 에 대한 역원이 존재하지 않는 것은?
(1) -2
(2) -1
(3) 0
(4) 1
(5) 2

##### 풀이
연산 * 에 대한 항등원을 $e$ 라 하면 임의의 실수 $a$ 에 대하여 $a * e=a$ 에서

$$
\begin{aligned}
& a * e=(a+1-1) *(e+1-1) \\
&=(a+1)(e+1)+(a+1)+(e+1)-1 \\
&=a e+2 a+2 e+2=a \\
& a(e+1)+2(e+1)=0
\end{aligned}
$$

이 등식이 임의의 실수 $a$ 에 대하여 성립해야 하므로

$$
e=-1
$$

연산 $*$ 에 대한 $a$ 의 역원을 $x$ 라 하면 $a * x=-1$ 에서

$$
\begin{aligned}
& a * x=(a+1-1) *(x+1-1) \\
& \quad=(a+1)(x+1)+(a+1)+(x+1)-1 \\
& \quad=a x+2 a+2 x+2=-1 \\
& x(a+2)=-2 a-3
\end{aligned}
$$

$a=-2$ 일 때, 이를 만족하는 $x$ 가 존재하지 않으므로 -2 의 역원은 존재하지 않는다. 답 ①

**신사고 쌤의 특별한 별해**
$a-1=a^{\prime}, b-1=b^{\prime}$ 으로 놓으면 $a=a^{\prime}+1, b=b^{\prime}+1$ 이므로

$$
\begin{aligned}
a^{\prime} * b^{\prime} & =\left(a^{\prime}+1\right)\left(b^{\prime}+1\right)+\left(a^{\prime}+1\right)+\left(b^{\prime}+1\right)-1 \\
& =a^{\prime} b^{\prime}+2 a^{\prime}+2 b^{\prime}+2
\end{aligned}
$$

연산 $*$ 에 대한 항등원을 $e$ 라 하면 $a^{\prime} * e=a^{\prime}$ 에서

$$
\begin{aligned}
& a^{\prime} e+2 a^{\prime}+2 e+2=a^{\prime} \\
& a^{\prime}(e+1)+2(e+1)=0 \\
& \left(a^{\prime}+2\right)(e+1)=0 \quad \therefore e=-1
\end{aligned}
$$

연산 $*$ 에 대한 $a^{\prime}$ 의 역원을 $x$ 라 하면 $a^{\prime} * x=-1$ 에서

$$
\begin{aligned}
& a^{\prime} x+2 a^{\prime}+2 x+2=-1 \\
& x\left(a^{\prime}+2\right)=-2 a^{\prime}-3
\end{aligned}
$$

따라서 -2 의 역원은 존재하지 않는다.

---

#### 예제 3 정수의 분류 `TZ10-03-E3`

임의의 정수 $a$ 에 대하여 $a$ 를 3 으로 나누었을 때의 나머지와 다음 〈보기〉의 수를 3 으로 나누었을 때의 나 머지가 같은 것을 모두 고르면？

보기
ㄱ．$a^{2}$
ᄂ．$a+6$
ㄷ．$a^{3}$
（1）ᄀ
（2）ᄂ
③ ㄱ，ㄴ
（4）ㄴ，ㄷ
（5）ㄱ，ㄴ，ㄷ
（7）｜구하는 것은｜$a$ 를 3 으로 나눌 때의 나머지와 $a^{2}, a+6, a^{3}$ 을 3 으로 나눌 때의 나머지 비교
（O）｜알고있는것｜정수 $a$ 를 3 으로 나누었을 때의 나머지에 의하여 $3 k, 3 k+1,3 k+2$（ $k$ 는 정수）로 분류할 수 있다．

（i） $a=3 k$（ $k$ 는 정수）일 때
    ㄱ． $a^{2}=(3 k)^{2}=3\left(3 k^{2}\right)$
    ㄴ． $a+6=3 k+6=3(k+2)$
    ㄷ． $a^{3}=(3 k)^{3}=3\left(9 k^{3}\right)$
（ii） $a=3 k+1$（ $k$ 는 정수）일 때
    ㄱ． $a^{2}=(3 k+1)^{2}=3\left(3 k^{2}+2 k\right)+1$
    ㄴ． $a+6=(3 k+1)+6=3(k+2)+1$
    ㄷ． $a^{3}=(3 k+1)^{3}=3\left(9 k^{3}+9 k^{2}+3 k\right)+1$
（iii） $a=3 k+2$（ $k$ 는 정수）일 때
    ㄱ． $a^{2}=(3 k+2)^{2}=3\left(3 k^{2}+4 k+1\right)+1$
    ㄴ． $a+6=(3 k+2)+6=3(k+2)+2$
    ㄷ． $a^{3}=(3 k+2)^{3}=3\left(9 k^{3}+18 k^{2}+12 k+2\right)+2$

이상에서 문제의 조건을 만족하는 것은 ㄴ，ㄷ이다． 답 ④

임의의 정수는 양의 정수 $p$ 로 나누었을 때， $p k, p k+1, p k+2$, $\cdots, p k+(p-1)$ （ $k$ 는 정수） 로 분류할 수 있다．

---

#### 유제 3-1 `TZ10-03-Y3-1`

##### 문제
임의의 자연수 $a$ 를 4 로 나눈 나머지가 $k(k=0,1,2,3)$ 일 때，$a \equiv k$ 로 나타내기로 한 다．예를 들면 $4 \equiv 0,7 \equiv 3$ 이다．이 때，다음 〈보기〉 중 옳은 것을 모두 고르면？
（단，$a, b, c$ 는 자연수이다．）

보기

ᄀ． $a \equiv 2, b \equiv 2$ 이면 $a b \equiv 0$ 이다．
ㄴ． $a b \equiv a c$ 이면 $b \equiv c$ 이다．
ㄷ． $a^{2}+b^{2} \equiv 3$ 을 만족하는 $a, b$ 는 존재하지 않는다．

（1）ᄀ
（2）ㄴ
（3）ㄱ，ㄴ
（4）ㄱ，ㄷ
（5）ㄱ，ㄴ，ㄷ

##### 풀이
ㄱ. $a \equiv 2, b \equiv 2$ 이므로
$a=4 m+2, b=4 n+2(m, n$ 은 정수 $)$
로 놓으면

$$
\begin{aligned}
a b & =(4 m+2)(4 n+2) \\
& =4(4 m n+2 m+2 n+1) \\
\therefore & a b \equiv 0
\end{aligned}
$$

ㄴ. [반례] $a \equiv 2, b \equiv 1, c \equiv 3$ 이면 $a b \equiv 2, a c \equiv 2$ 이지만 $b \equiv 1, c \equiv 3$ 이다.
ㄷ. 임의의 자연수 $a$ 에 대하여 $a^{2} \equiv 0$ 또는 $a^{2} \equiv 1$ 이므로 $a^{2}+b^{2} \equiv k$ 라 할 때, $k$ 가 될 수 있는 값은 $0,1,2$ 중 의 하나이다.
따라서 $a^{2}+b^{2} \equiv 3$ 을 만족하는 $a, b$ 는 존재하지 않 는다.

이상에서 옳은 것은 ㄱ, ㄷ이다. 답 ④

---

### STEP 3. PERFECT EXERCISE

#### 01. `TZ10-03-P01`

##### 문제
자연수 $a, b$ 에 대하여 연산 ◇ 를 $a \diamond b=(a$ 를 $b$ 로 나누었을 때의 나머지 $)$ 로 정의할 때, 다음 중 옳지 않은 것은?
    (1) 모든 자연수 $n$ 에 대하여 $2^{4 n} \diamond 5=1$ 이다.
    (2) 모든 자연수 $n$ 에 대하여 $2^{n} \diamond 5 \neq 0$ 이다.
    (3) 모든 자연수 $m, n$ 에 대하여 $2^{m+n} \diamond 5=\left\{2^{m}\left(2^{n} \diamond 5\right)\right\} \diamond 5$ 이다.
    (4) 모든 자연수 $m, n$ 에 대하여 $2^{m+n} \diamond 5=\left\{\left(2^{m} \diamond 5\right)\left(2^{n} \diamond 5\right)\right\} \diamond 5$ 이다.
    (5) 모든 자연수 $m, n$ 에 대하여 $\left(2^{m}+2^{n}\right) \diamond 5=\left(2^{m} \diamond 5\right)+\left(2^{n} \diamond 5\right)$ 이다.

##### 정답
⑤

##### 신사고 쌤의 KEY POINT
구하는 것은 5로 나눈 나머지에 대한 것이므로 일의 자리의 숫자 를 살펴본다.

##### 풀이
(1) $2^{4}=16=(5 \times 3+1)$ 이므로
$$
\begin{aligned}
& 2^{4 n}=(5 \times 3+1)^{n}=5 k+1(k \text { 는 정수 }) \\
& \therefore 2^{4 n} \diamond 5=1
\end{aligned}
$$
    (2) $2^{n}$ 을 5 로 나눈 나머지는 $2,4,3,1,2,4,3,1, \cdots$ 이므로
$$
2^{n} \diamond 5 \neq 0
$$
    (3) $2^{n}$ 을 5 로 나눈 나머지를 $k_{1}, 2^{m}$ 을 5 로 나눈 나머지를 $k_{2}$ 라 하면
(단, $k_{1}, k_{2}=1,2,3,4$ )
$$
\begin{aligned}
& 2^{m+n} \diamond 5=k_{1} k_{2} \diamond 5 \\
& \left\{2^{m}\left(2^{n} \diamond 5\right)\right\} \diamond 5=\left(2^{m} \cdot k_{1}\right) \diamond 5=k_{1} k_{2} \diamond 5 \\
& \therefore 2^{m+n} \diamond 5=\left\{2^{m}\left(2^{n} \diamond 5\right)\right\} \diamond 5
\end{aligned}
$$
    (4) $\left\{\left(2^{m} \diamond 5\right)\left(2^{n} \diamond 5\right)\right\} \diamond 5=k_{1} k_{2} \diamond 5$
$$
\therefore 2^{m+n} \diamond 5=\left\{\left(2^{2 n} \diamond 5\right)\left(2^{n} \diamond 5\right)\right\} \diamond 5(\because \text { (3) })
$$
    (5) [반례] $m=1, n=2$ 이면 $\left(2^{m}+2^{n}\right)$ ◇ $5=6$ ◇ $5=1$
$$
\begin{aligned}
& \left(2^{m} \diamond 5\right)+\left(2^{n} \diamond 5\right)=(2 \diamond 5)+(4 \diamond 5)=2+4=6 \\
& \therefore\left(2^{m}+2^{n}\right) \diamond 5 \neq\left(2^{m} \diamond 5\right)+\left(2^{n} \diamond 5\right)
\end{aligned}
$$
답 ⑤

**신사고 쌤의 특별한 별해**

(1) $2^{4 n}=16^{n}$ 의 일의 자리의 숫자는 모든 자연수 $n$ 에 대하여 6이므로
$$
2^{4 n} \diamond 5=1
$$
(2) $2^{n}$ 의 일의 자리의 숫자는 $2,4,6,8$ 중의 하나이므로 5 의 배수가 아니다.
$$
\therefore 2^{n} \diamond 5 \neq 0
$$
(3) $2^{n} \diamond 5=p$, 즉 $2^{n}=5 k+p$ ( $k$ 는 음이 아닌 정수)라 하면
$$
\begin{aligned}
& 2^{m+n}=2^{m} \cdot 5 k+2^{m} \cdot p \\
& \therefore 2^{m+n} \diamond 5=\left(2^{m} \cdot p\right) \diamond 5=\left\{2^{m}\left(2^{n} \diamond 5\right)\right\} \diamond 5
\end{aligned}
$$
(4) $2^{n} \diamond 5=p, 2^{m} \diamond 5=q$ 라 하면
$2^{n}=5 k+p, 2^{m}=5 l+q$ (단, $k, l$ 은 음이 아닌 정수)
이므로
$$
\begin{aligned}
& \text { 로 } \quad 2^{m+n}=(5 k+p)(5 l+q)=5(5 k l+q k+p l)+p q \\
& \therefore 2^{m+n} \diamond 5=p q \diamond 5=\left\{\left(2^{m} \diamond 5\right)\left(2^{n} \diamond 5\right)\right\} \diamond 5
\end{aligned}
$$

---

#### 02. `TZ10-03-P02`

##### 문제
집합 $P$ 는 실수 전체의 집합의 부분집합으로서 아래 성질을 만족한다.
I. 임의의 실수 $a$ 에 대하여 $a \in P, a=0,-a \in P$ 중 적어도 하나는 성 립하지만, 두 가지 이상은 동시에 성립하지 않는다.
II. $a \in P$ 이고 $b \in P$ 이면 $a b \in P$ 이다.
다음은 위의 성질을 이용하여 ' $a \in P$ 이면 $\frac{1}{a} \in P$ 이다'를 증명한 것이다.
증 경정에서 $a \in P$ 이므로 I 에 의하여 $a \neq 0$ 이다.
따라서 실수 $\frac{1}{a}$ 은 0이 아니므로 (가) 에 의하여 $\frac{1}{a} \in P$ 또는 $-\frac{1}{a} \in P$ 이다.
$-\frac{1}{a} \in P$ 인 경우에는 (나) 와 가정에 의하여 $-1=a \times\left(-\frac{1}{a}\right) \in P$ 이다. 그런데 $-1 \in P$ 라면 $I$ 에 의하여 $1=(-1) \times(-1) \in P$ 가 되 어 (다) 에 모순이다.
따라서 $\frac{1}{a} \in P$ 이다.
위의 증명 과정에서 (가), (나), (다)에 알맞은 것을 순서대로 적으면?
(1) I, II, I
(2) $I, I , I$
(3) II, I, I
(4) I, I, II
(5) $I , I , I$

##### 정답
①

##### 신사고 쌤의 KEY POINT
주어진 성질 I, II 를 이용하여 증명한다.

##### 풀이
$a \neq 0$ 에서 실수 $\frac{1}{a}$ 은 0 이 아니므로 I 에 의하여 $\frac{1}{a} \in P$ 또는 $-\frac{1}{a} \in P$ 이다.
$-\frac{1}{a} \in P$ 인 경우에는 $I$ 와 가정에 의하여 $-1=a \times\left(-\frac{1}{a}\right) \in P$ 이다. 그런데 $-1 \in P$ 라면 $I$ 에 의하여 $1=(-1) \times(-1) \in P$ 가 되어 □ 에 모순이다. 답 ①

---

#### 03. `TZ10-03-P03` (단답형)

##### 문제
세 정수 $a, b, c$ 에 대하여
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_015.jpg)
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_016.jpg)
를 다음과 같이 정의한다.
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_017.jpg)
이 때,
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_018.jpg)
의 값을 구하시오.

##### 정답
0

##### 신사고 쌤의 KEY POINT
삼각형의 세 꼭지점에 위치한 수 를 주어진 식에 대입하여 식의 값 을 구해 본다.

##### 풀이
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_007.jpg)

$$
\bigwedge_{-13}^{9}=(9+13)(-13-14)(14-9)
$$

따라서
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_008.jpg)
이므로

![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_009.jpg)
답 0

---

#### 04. `TZ10-03-P04`

##### 문제
두 실수 $x, y$ 에 대하여 $x * y$ 를
$$
x * y= \begin{cases}x & (x \geqq y \text { 일 때 }) \\ y & (x \leqq y \text { 일 때 })\end{cases}
$$
로 나타내기로 하자. 예를 들면, $2 * 1=2$ 이다. 서로 다른 4 개의 실수로 이루 어진 집합 $A=\{a, b, c, d\}$ 의 원소들이 다음 조건을 만족시킨다.
(가) $A$ 의 임의의 원소 $x$ 에 대하여 $x * a=x$ 이다.
(나) $c * d<c * b$
다음 중 옳은 것은?
(1) $b<c<a$
(2) $b<d<a$
(3) $d<b<c$
(4) $a<b<c$
(5) $a<c<b$

##### 정답
⑤

##### 신사고 쌤의 KEY POINT
두 실수 $a, b$ 에 대하여 $a>b$, $a=b, a<b$ 중 하나가 반드시 성 립한다.

##### 풀이
(가) 집합 $A$ 의 임의의 원소 $x$ 에 대하여 $x * a=x$ 이므로 $\quad x \geqq a$ 따라서 $a$ 는 $a, b, c, d$ 중 가장 작은 수이다.
    (나) $c * d<c * b$ 에서
        (i) $c>d, c>b$ 일 때, $c * d=c, c * b=c$ 이므로 $c<c$ 가 되어 모순이다.
        (ii) $c>d, c<b$ 일 때, $c * d=c, c * b=b$ 이므로 $\quad c<b$
$$
\therefore a<d<c<b
$$
        (iii) $c<d, c>b$ 일 때, $c * d=d, c * b=c$ 이므로 $\quad d<c$ 그런데 이것은 $c<d$ 인 조건에 모순이다.
    (iv) $c<d, c<b$ 일 때, $c * d=d, c * b=b$ 이므로 $\quad d<b$
$$
\therefore a<c<d<b
$$
이상에서 $a, b, c, d$ 의 대소 관계는 $a<d<c<b$ 또는 $a<c<d<b$ 이 다. 답 ⑤

---

#### 05. `TZ10-03-P05`

##### 문제
$a-b=12$ 를 만족하는 두 자연수 $a, b$ 를 $n$ 진법으로 나타내면 $a=120_{(n)}$, $b=43_{(n)}$ 일 때, $a+b$ 를 $n$ 진법으로 나타내면?
(1) $213_{(5)}$
(2) $312_{(5)}$
(3) $1235_{(6)}$
(4) $4310_{(6)}$
(5) $12122_{(7)}$

##### 정답
①

##### 신사고 쌤의 KEY POINT
$n$ 진법의 수는 $n$ 진법의 전개식으 로 나타낸 후 식의 값을 계산하면 십진법의 수로 나타낼 수 있다.

##### 풀이
두 자연수 $a, b$ 는
$$
\begin{aligned}
& a=120_{(n)}=1 \times n^{2}+2 \times n+0 \times 1=n^{2}+2 n \\
& b=43_{(n)}=4 \times n+3 \times 1=4 n+3
\end{aligned}
$$
이므로
$$
\begin{aligned}
& a-b=\left(n^{2}+2 n\right)-(4 n+3)=n^{2}-2 n-3=12 \\
& n^{2}-2 n-15=0, \quad(n+3)(n-5)=0 \\
& \therefore n=-3 \text { 또는 } n=5
\end{aligned}
$$
그런데 $43_{(n)}$ 에서 $n$ 은 5 이상의 자연수이어야 하므로 $\quad n=5$ 따라서 $a=5^{2}+2 \times 5=35, b=4 \times 5+3=23$ 이므로
$$
a+b=35+23=58=2 \times 5^{2}+1 \times 5+3 \times 1=213_{(5)}
$$
답 ①

---

#### 06. `TZ10-03-P06`

##### 문제
$a$ 와 $b$ 가 실수일 때, $\left|\frac{a+b}{2}-a\right|+\left|\frac{a+b}{2}-b\right|$ 를 간단히 하면?
(1) 0
(2) $\frac{|a+b|}{2}$
(3) $\frac{|a-b|}{2}$
(4) $|a+b|$
(5) $|a-b|$

##### 정답
⑤

##### 신사고 쌤의 KEY POINT
$a$ 가 실수이면
$$
|a|=\left\{\begin{aligned}
a & (a \geqq 0) \\
-a & (a<0)
\end{aligned}\right.
$$
임을 이용한다.

##### 풀이
$\left|\frac{a+b}{2}-a\right|+\left|\frac{a+b}{2}-b\right|=\left|\frac{-a+b}{2}\right|+\left|\frac{a-b}{2}\right|$

(i) $a \geqq b$ 일 때,
$$
\begin{aligned}
\left|\frac{-a+b}{2}\right|+\left|\frac{a-b}{2}\right| & =-\frac{-a+b}{2}+\frac{a-b}{2} \\
& =a-b
\end{aligned}
$$
(ii) $a<b$ 일 때,
$$
\left|\frac{-a+b}{2}\right|+\left|\frac{a-b}{2}\right|=\frac{-a+b}{2}-\frac{a-b}{2}=b-a
$$

(i) , (ii)에 의하여
$$
\left|\frac{a+b}{2}-a\right|+\left|\frac{a+b}{2}-b\right|=|a-b|
$$
답 (5)

---

#### 07. `TZ10-03-P07`

##### 문제
$|a-3|+|a-7|=4$ 를 만족하는 실수 $a$ 에 대하여 $|4-2 a|+|2 a-18|$ 을 간단히 하면?
(1) $-4 a-14$
(2) $-4 a+22$
(3) 14
(4) $4 a-22$
(5) $4 a+14$

##### 정답
③

##### 신사고 쌤의 KEY POINT
$a<3,3 \leqq a \leqq 7, a>7$ 인 경우로 나누어 생각한다.

##### 풀이
(i) $a<3$ 일 때,
$$
\begin{aligned}
|a-3|+|a-7| & =-(a-3)-(a-7) \\
& =-2 a+10
\end{aligned}
$$
그런데 $a<3$ 이므로 $\quad-2 a+10>4$
    (ii) $3 \leqq a \leqq 7$ 일 때,
$$
|a-3|+|a-7|=(a-3)-(a-7)=4
$$
    (iii) $a>7$ 일 때,
$$
\begin{aligned}
|a-3|+|a-7| & =(a-3)+(a-7) \\
& =2 a-10
\end{aligned}
$$
그런데 $a>7$ 이므로 $\quad 2 a-10>4$
이상에서 $\quad 3 \leqq a \leqq 7$
따라서 $4-2 a<0,2 a-18<0$ 이므로
$$
\begin{aligned}
|4-2 a|+|2 a-18| & =-(4-2 a)-(2 a-18) \\
& =-4+2 a-2 a+18 \\
& =14
\end{aligned}
$$
답 (3)

---

#### 08. `TZ10-03-P08` (서술형 주관식)

##### 문제
두 실수 $x, y$ 에 대하여 연산 $\triangle$ 를 $x \triangle y=\frac{1}{2}\{(x+y)+|x-y|\}$ 로 정의할 때, $(x \triangle y)+\{(-x) \triangle(-y)\}-\{(x-y) \triangle(y-x)\}$ 를 간단히 하시오.
[8점]

##### 정답
0

##### 신사고 쌤의 KEY POINT
$x \geqq y$ 이면 $|x-y|=x-y$, $x<y$ 이면 $|x-y|=-x+y$ 이 다.

##### 풀이
$x \geqq y$ 이면 $\quad x \triangle y=\frac{1}{2}\{(x+y)+(x-y)\}=x$
$x<y$ 이면 $\quad x \Delta y=\frac{1}{2}\{(x+y)-(x-y)\}=y$
이므로 연산 $x \triangle y$ 는 두 실수 $x, y$ 중 크거나 같은 수를 뜻한다. $\cdots \cdot \cdot \cdot 2$ 점
    (i) $x \geqq y$ 일 때
$-x \leqq-y$ 이고 $x-y \geqq 0, y-x \leqq 0$ 이므로 $x-y \geqq y-x$ 이다. 즉,
$$
\begin{aligned}
& (x \triangle y)+\{(-x) \triangle(-y)\}-\{(x-y) \triangle(y-x)\} \\
= & x+(-y)-(x-y)=x-y-x+y=0 \quad \cdots \cdots 2
\end{aligned}
$$
2점
    (ii) $x<y$ 일 때
$-x>-y$ 이고 $x-y<0, y-x>0$ 이므로 $x-y<y-x$ 이다. 즉,
$$
\begin{aligned}
& (x \triangle y)+\{(-x) \triangle(-y)\}-\{(x-y) \triangle(y-x)\} \\
= & y+(-x)-(y-x)=y-x-y+x=0 \quad \cdots \cdots \cdot 2
\end{aligned}
$$
2점
    (i) , (ii)에서 주어진 식을 간단히 하면 0이다. 2점
답 0

---

#### 09. `TZ10-03-P09` (서술형 주관식)

##### 문제
$p$ 진법으로 나타낸 두 수 $222_{(p)}, 333_{(p)}$ 의 합을 삼진법으로 나타낸 결과가 $21222_{(3)}$ 일 때, $p$ 의 값을 구하시오. [6점]

##### 정답
6

##### 신사고 쌤의 KEY POINT
$222_{(p)}, 333_{(p)}, 21222_{(3)}$ 롤 십진법 으로 나타내어 비교한다.

##### 풀이
$222_{(p)}+333_{(p)}=\left(2 \times p^{2}+2 \times p+2 \times 1\right)+\left(3 \times p^{2}+3 \times p+3 \times 1\right)$
$$
\begin{gathered}
=5 p^{2}+5 p+5 \quad \cdots \cdots \text { 2점 } \\
21222_{(3)}=2 \times 3^{4}+1 \times 3^{3}+2 \times 3^{2}+2 \times 3+2 \times 1=215 \quad \cdots \cdots \text { 2점 }
\end{gathered}
$$
이므로
$$
\begin{array}{ll}
5 p^{2}+5 p+5=215, & p^{2}+p-42=0 \\
(p+7)(p-6)=0 & \\
\therefore p=6(\because p>0) & \cdots \cdots \text { 2점 }
\end{array}
$$
답 6

---

## 04 복소수

### 핵심 개념 정리 (TEXT ZIP)

1 복소수

(1) 제곱하여 -1 이 되는 수를 $i$ 로 나타내고, 이 $i$ 를 허수단위 ${ }^{\text {① }}$ 라 한다.
(2) 음수의 제곱근 : 양수 $a$ 에 대하여
(1) $\sqrt{-a}=\sqrt{a} i$
(2) $-a$ 의 제곱근은 $\quad \pm \sqrt{a} i$
(3) 복소수 : 임의의 실수 $a, b$ 에 대하여 $a+b i$ 의 꼴로 나타내어지는 수를 복소 수 ${ }^{\text {22 }}$ 라 한다. 이 때, $a$ 를 실수 부분, $b$ 를 허수 부분이라 한다.

2 복소수가 서로 같을 조건
실수 $a, b, c, d$ 에 대하여

(1) $a+b i=c+d i \Longleftrightarrow a=c, b=d$
(2) $a+b i=0 \Longleftrightarrow a=0, b=0$

3 켤레복소수

(1) 켤레복소수 : $z=a+b i$ 일 때, $\bar{z}=a-b i$ 를 $z$ 의 켤레복소수 ${ }^{(3)}$ 라 한다.
(2) 켤레복소수의 성질 : 두 복소수 $z_{1}, z_{2}$ 에 대하여
(1) $\overline{\left(\overline{z_{1}}\right)}=z_{1}$
(2) $\overline{z_{1} \pm z_{2}}=\overline{z_{1}} \pm \overline{z_{2}}$ (복부호 동순)
(3) $\overline{z_{1} z_{2}}=\overline{z_{1}} \cdot \overline{z_{2}}$
(4) $\overline{\left(\frac{\overline{z_{1}}}{z_{2}}\right)}=\frac{\overline{z_{1}}}{\overline{z_{2}}}\left(\right.$ 단, $\left.z_{2} \neq 0\right)$

2 복소수의 사칙연산
실수 $a, b, c, d$ 에 대하여

(1) 덧셈 : $(a+b i)+(c+d i)=(a+c)+(b+d) i$
(2) 뺄셈 : $(a+b i)-(c+d i)=(a-c)+(b-d) i$
(3) 곱셈 : $(a+b i)(c+d i)=(a c-b d)+(a d+b c) i$
(4) 나눗셈 : $\frac{a+b i}{c+d i}=\frac{a c+b d}{c^{2}+d^{2}}+\frac{b c-a d}{c^{2}+d^{2}} i$ (단, $c+d i \neq 0$ )

복소수의 연산법칙
복소수 전체의 집합 $C$ 의 임의의 원소 $z_{1}, z_{2}, z_{3}$ 에 대하여

(1) 닫혀 있다 ${ }^{(5)}: z_{1}+z_{2} \in C, z_{1} z_{2} \in C$
(2) 교환법칙 : $z_{1}+z_{2}=z_{2}+z_{1}, z_{1} z_{2}=z_{2} z_{1}$
(3) 결합법칙 : $\left(z_{1}+z_{2}\right)+z_{3}=z_{1}+\left(z_{2}+z_{3}\right),\left(z_{1} z_{2}\right) z_{3}=z_{1}\left(z_{2} z_{3}\right)$
(4) 분배법칙 : $z_{1}\left(z_{2}+z_{3}\right)=z_{1} z_{2}+z_{1} z_{3},\left(z_{1}+z_{2}\right) z_{3}=z_{1} z_{3}+z_{2} z_{3}$
(1) $\sqrt{-1}=i$
(2) ![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_019.jpg)
복소수 $z=a+b i(a, b$ 는 실수 $)$ 에서 $b=0$ 일 때 $z$ 는 실수이 고, $b \neq 0$ 일 때 $z$ 는 허수이다. 또, 복소수 $a+b i$ 에서 $a=0$, $b \neq 0$ 인 경우, 즉 $b i$ 의 꼴인 복 소수를 순허수라고 한다.
(3) 복소수 $z$ 에 대하여
    (1) $z=\bar{z} \Longleftrightarrow z$ 는 실수
    (2) $\bar{z}=-z \Longleftrightarrow z$ 는 순허수
(4) $i$ 의 거듭제곱
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_020.jpg)
(단, $n$ 은 음이 아닌 정수)
(5) 두 복소수의 덧셈, 뺄셈, 곱셈, 나눗셈(0으로 나누는 것은 제 외)의 결과는 복소수이므로 복 소수 전체의 집합은 0으로 나 누는 것을 제외한 사칙연산에 대하여 닫혀 있다.

### STEP 1. WARMING UP

#### 001. `TZ10-04-W01`

##### 문제
실수 $x, y$ 에 대하여 $\{x(2+i)+y(1-i)\}^{2}=-36$ 이 성립할 때, $x y$ 의 값은?
(단, $i=\sqrt{-1}$ )
(1) -12
(2) -8
(3) -4
(4) 8
(5) 12

##### 풀이
$$
\begin{aligned}
& \{x(2+i)+y(1-i)\}^{2} \\
& =\{(2 x+y)+(x-y) i\}^{2} \\
& =(2 x+y)^{2}-(x-y)^{2}+2(2 x+y)(x-y) i \\
& =\left(3 x^{2}+6 x y\right)+2(2 x+y)(x-y) i \\
& =-36
\end{aligned}
$$
복소수가 서로 같을 조건에 의하여
$$
\begin{aligned}
& 3 x^{2}+6 x y=-36 \\
& 2(2 x+y)(x-y)=0
\end{aligned}
$$
(ㄴ)에서 $y=-2 x$ 또는 $y=x$
    (i) $y=x$ 를 (ㄱ)에 대입하면 $\quad 9 x^{2}=-36$ $x$ 는 실수이므로 해가 없다.
    (ii) $y=-2 x$ 를 (ㄱ)에 대입하면 $\quad-9 x^{2}=-36$
$\therefore x= \pm 2, y=\mp 4$ (복부호 동순)
    (i) , (ii)에서 $\quad x y=-8$ 답 ②

---

#### 002. `TZ10-04-W02`

##### 문제
$x$ 에 대한 이차방정식 $x^{2}-(m-i) x+2(1-i)=0$ 이 한 개의 실근을 가질 때, 실수 $m$ 의 값을 구하시오. (단, $i=\sqrt{-1}$ )
복소수가 서로 같을 조건

##### 풀이
$x^{2}-(m-i) x+2(1-i)=0$
이 방정식의 한 실근을 $\alpha$ 라 하면
$$
\begin{aligned}
& \alpha^{2}-(m-i) \alpha+2(1-i)=0 \\
& \left(\alpha^{2}-m \alpha+2\right)+(\alpha-2) i=0
\end{aligned}
$$
$m, \alpha$ 는 실수이므로 복소수가 서로 같을 조건에 의 하여
$$
\alpha^{2}-m \alpha+2=0, \alpha-2=0
$$
위의 두 식을 연립하여 풀면 $\quad m=3$ 답 3

---

#### 003. `TZ10-04-W03`

##### 문제
복소수 $z=a+b i$ 에 대하여 $\overline{z+z i}=5-3 i$ 일 때, $a^{2}+b^{2}$ 의 값을 구하시오.
(단, $a, b$ 는 실수이고, $i=\sqrt{-1}$ 이다.)
복소수가 서로 같을 조건 켤레복소수

##### 풀이
$$
\begin{aligned}
z+z i & =(a+b i)+(a+b i) i \\
& =(a-b)+(a+b) i \\
\overline{z+z i} & =(a-b)-(a+b) i=5-3 i
\end{aligned}
$$
복소수가 서로 같을 조건에 의하여
$$
a-b=5, a+b=3
$$
두 식을 연립하여 풀면
$$
\begin{aligned}
& a=4, b=-1 \\
& \therefore a^{2}+b^{2}=4^{2}+(-1)^{2}=17
\end{aligned}
$$
답 17
[오답 피하기] $\overline{z+z i}=z-z i$ 로 풀지 않도록 주의한다.

---

#### 004. `TZ10-04-W04`

##### 문제
복소수 $z=(6+2 i)(x-i)$ 가 $z=\bar{z}$ 롤 만족할 때, 실수 $x$ 의 값은? (단, $i=\sqrt{-1}$ )

켤레복소수의 성질
(1) 1
(2) 2
(3) 3
(4) 4
(5) 5

##### 풀이
$$
\begin{aligned}
z & =(6+2 i)(x-i) \\
& =(6 x+2)+(2 x-6) i
\end{aligned}
$$
$z=\bar{z}$ 에서 $z$ 는 실수이므로
$$
2 x-6=0 \quad \therefore x=3
$$
답 ③

---

#### 005. `TZ10-04-W05`

##### 문제
$n$ 이 홀수인 자연수일 때, $\left(\frac{1-i}{1+i}\right)^{n}+\left(\frac{1+i}{1-i}\right)^{n}$ 의 값은? (단, $i=\sqrt{-1}$ )
복소수의 사칙연산
(1) -2
(2) $-2 i$
(3) 0
(4) 2
(5) $2 i$

##### 풀이
$$
\begin{aligned}
& \frac{1-i}{1+i}=\frac{(1-i)^{2}}{(1+i)(1-i)}=\frac{-2 i}{2}=-i \\
& \frac{1+i}{1-i}=\frac{(1+i)^{2}}{(1-i)(1+i)}=\frac{2 i}{2}=i \\
& \quad \therefore\left(\frac{1-i}{1+i}\right)^{n}+\left(\frac{1+i}{1-i}\right)^{n}=(-i)^{n}+i^{n}
\end{aligned}
$$
음이 아닌 정수 $k$ 에 대하여 $n=2 k+1$ 이라 하면
(주어진 식 $)=(-i)^{2 k+1}+i^{2 k+1}$
$$
\begin{aligned}
& =(-1)^{k} \cdot(-i)+(-1)^{k} \cdot i \\
& =0
\end{aligned}
$$
답 ③

---

### STEP 2. MAIN TRAINING

#### 예제 1 켤레복소수 `TZ10-04-E1`

$(z-1)^{2}$ 이 실수가 되는 복소수 $z$ 전체의 집합을 $A$ 라 할 때，다음 〈보기〉 중 옳은 것을 모두 고르면？

보기

ᄀ． $z \in A$ 이면 $z-1 \in A$ 이다．
ㄴ． $z \in A$ 이면 $\bar{z} \in A$ 이다．（단， $\bar{z}$ 는 $z$ 의 켤레복소수이다．）
ᄃ． $z_{1} \in A, z_{2} \in A$ 이면 $z_{1} z_{2} \in A$ 이다．

（1）ᄀ
（2）ᄂ
（3）ㄱ，ㄴ
（4）ㄴ，ㄷ
（5）ㄱ，ㄴ，ㄷ
（ㅈ）｜주어 진조건｜$(z-1)^{2}$ 이 실수가 되는 복소수 $z$ 의 집합을 $A$ 라 한다．

（O） ｜알고있는것｜$z_{1}=a+b i, z_{2}=c+d i$ 일 때，$\overline{z_{1}}=a-b i$ 이고 $z_{1} z_{2}=(a+b i)(c+d i)=(a c-b d)+(a d+b c) i$

$(z-1)^{2}$ 이 실수이므로 $z-1$ 은 실수 또는 순허수이다．
즉，$z=a$ 또는 $z=1+b i$ 의 꼴이다．（단，$a, b$ 는 실수）

ㄱ． ［반례］$z=1+2 i \in A$ 이면 $\quad z-1=2 i \notin A$
ㄴ． （i）$z=a \in A$ 일 때 $\bar{z}=a \in A$
（ii）$z=1+b i \in A$ 일 때 $\bar{z}=1-b i \in A$
ㄷ． ［반례］$z_{1}=1+2 i \in A, z_{2}=1+3 i \in A$ 이면
$$
z_{1} z_{2}=(1+2 i)(1+3 i)=-5+5 i \notin A
$$

이상에서 옳은 것은 ㄴ뿐이다．
답（2）
$z=a+b i(a, b$ 는 실수 $)$ 라 할 때

$$
\begin{aligned}
(z-1)^{2}= & \{(a-1)+b i\}^{2} \\
= & (a-1)^{2}-b^{2} \\
& +2(a-1) b i
\end{aligned}
$$

$(z-1)^{2}$ 이 실수이므로

$$
\begin{aligned}
& 2(a-1) b=0 \\
& \therefore a=1 \text { 또는 } b=0
\end{aligned}
$$

따라서 $z=1+b i$ 또는 $z=a$ 이다． $\square$

---

#### 유제 1-1 `TZ10-04-Y1-1`

##### 문제
집합 $A=\left\{\left.\alpha+\frac{1}{\alpha} \right\rvert\, \alpha \bar{\alpha}=1, \bar{\alpha}\right.$ 는 복소수 $\alpha$ 의 켤레복소수 $\}$ 에 대한 다음 〈보기〉의 설명 중 옳은 것을 모두 고르면？

보기

ᄀ． $z \in A$ 이면 $\bar{z} \in A$ 이다．
    ㄴ． $z_{1} \in A, z_{2} \in A$ 이면 $z_{1}+z_{2} \in A$ 이다．
    ᄃ． $z_{1} \in A, z_{2} \in A$ 이면 $z_{1} z_{2} \in A$ 이다．

（1）ᄀ
（2）ㄱ，ㄴ
（3）ㄱ，ㄷ
（4）ㄴ，ㄷ
（5）ㄱ，ㄴ，ㄷ

##### 풀이
$\alpha=a+b i(a, b$ 는 실수)라 하면 $\bar{\alpha}=a-b i$ 이므로

$$
\begin{aligned}
\alpha \bar{\alpha} & =(a+b i)(a-b i)=a^{2}+b^{2}=1 \\
\therefore \alpha+\frac{1}{\alpha} & =a+b i+\frac{1}{a+b i} \\
& =a+b i+\frac{a-b i}{a^{2}+b^{2}}=2 a
\end{aligned}
$$

한편, $a^{2}+b^{2}=1$ 에서 $-1 \leqq a \leqq 1$ 이므로
$A=\{z \mid-2 \leqq z \leqq 2, z$ 는 실수 $\}$
ᄀ. $z \in A$ 이면 $z=\bar{z}$ 이므로 $\bar{z} \in A$ 이다.
ㄴ. [반례] $z_{1}=1.5 \in A, z_{2}=1.5 \in A$ 이면

$$
z_{1}+z_{2}=3 \notin A
$$

ㄷ. [반례] $z_{1}=1.5 \in A, z_{2}=1.5 \in A$ 이면

$$
z_{1} z_{2}=2.25 \notin A
$$

이상에서 옳은 것은 ㄱ뿐이다. 답 ①

---

#### 예제 2 복소수의 연산법칙 `TZ10-04-E2`

$n$ 이 자연수일 때, 집합 $A=\left\{z \left\lvert\, z=\frac{1}{2}\left(i^{n}+\frac{1}{i^{n}}\right)\right., i=\sqrt{-1}\right\}$ 에 대한 다음 〈보기〉의 설명 중 옳은 것을 모 두 고르면?

보기
ㄱ. 집합 $A$ 는 덧셈에 대하여 닫혀 있다.
ㄴ. $n(A)=3$
ㄷ. 임의의 $z \in A$ 에 대하여 $z=\bar{z}$ 이다. (단, $\bar{z}$ 는 $z$ 의 켤레복소수이다.)
(1) ᄀ
(2) ㄱ, ㄴ
(3) ㄱ, ㄷ
(4) ㄴ, ㄷ
(5) ㄱ, ㄴ, ㄷ
(ㅈ) |주어 진조건| $z=\frac{1}{2}\left(i^{n}+\frac{1}{i^{n}}\right)$ ( $n$ 은 자연수, $i=\sqrt{-1}$ )
(ㅇ) | 알고있는것| $i^{4 k+1}=i, i^{4 k+2}=-1, i^{4 k+3}=-i, i^{4 k}=1$ (단, $k$ 는 음이 아닌 정수)
룰 음이 아닌 $k$ 에 대하여

(i) $n=4 k+1$ 일 때, $i^{n}=i^{4 k+1}=i$ 이므로
$$
z=\frac{1}{2}\left(i+\frac{1}{i}\right)=\frac{1}{2}(i-i)=0
$$
    (ii) $n=4 k+2$ 일 때, $i^{n}=i^{4 k+2}=-1$ 이므로 $z=\frac{1}{2}(-1-1)=-1$
    (iii) $n=4 k+3$ 일 때, $i^{n}=i^{4 k+3}=-i$ 이므로 $z=\frac{1}{2}\left(-i-\frac{1}{i}\right)=0$
    (iv) $n=4 k$ 일 때, $i^{n}=i^{4 k}=1$ 이므로 $z=\frac{1}{2}(1+1)=1$
(i) ~(iv)에서 $\quad A=\{-1,0,1\}$
ᄀ. $1 \in A$ 에 대하여 $1+1=2 \notin A$ 이므로 집합 $A$ 는 덧셈에 대하여 닫혀 있지 않다.
ㄴ. $n(A)=3$
ㄷ. 집합 $A$ 의 원소는 모두 실수이므로 $z \in A$ 에 대하여 $z=\bar{z}$ 이다. 이상에서 옳은 것은 ㄴ, ㄷ 이다. 답 ④

실수를 원소로 하는 집합 중 곱셈에 대하여 닫혀 있고 $n(A)=3$ 인 집합은 $A=\{-1,0,1\}$ 뿐이다.

---

#### 유제 2-1 `TZ10-04-Y2-1`

##### 문제
집합 $A=\{z \mid z \bar{z}=1, \bar{z}$ 는 $z$ 의 켤레복소수 $\}$ 로 정의할 때, 집합 $A$ 는 사칙연산 중 어떤 연 산에 대하여 닫혀 있는가? (단, 0으로 나누는 것은 제외한다.)
(1) 덧셈, 뺄셈
(2) 덧셈, 곱셈
(3) 곱셈, 나눗셈
(4) 덧셈, 뺄셈, 곱셈
(5) 덧셈, 뺄셈, 곱셈, 나눗셈

##### 풀이
$z=a+b i(a, b$ 는 실수)라 하면

$$
z \bar{z}=(a+b i)(a-b i)==a^{2}+b^{2}=1
$$

(i) $z_{1}=1 \in A, z_{2}=i \in A$ 일 때,
$$
\begin{aligned}
& z_{1}+z_{2}=1+i \notin A\left(\because 1^{2}+1^{2} \neq 1\right) \\
& z_{1}-z_{2}=1-i \notin A\left(\because 1^{2}+(-1)^{2} \neq 1\right)
\end{aligned}
$$
(ii) $z_{1} \in A, z_{2} \in A$ 일 때, $z_{1} \overline{z_{1}}=z_{2} \overline{z_{2}}=1$ 이므로
$$
\begin{aligned}
& z_{1} z_{2} \cdot \overline{z_{1} z_{2}}=z_{1} z_{2} \cdot \overline{z_{2} z_{1}}=z_{1}\left(z_{2} \overline{z_{2}}\right) \overline{z_{1}}=z_{1} \overline{z_{1}}=1 \\
& \therefore z_{1} z_{2} \in A \\
& \frac{z_{2}}{z_{1}} \cdot \overline{\left(\frac{z_{2}}{z_{1}}\right)}=\frac{z_{2}}{z_{1}} \cdot \frac{\overline{z_{2}}}{\overline{z_{1}}}=\frac{z_{2} \overline{z_{2}}}{\overline{z_{1}}}=1 \\
& \therefore \frac{z_{2}}{z_{1}} \in A
\end{aligned}
$$
(i) , (ii)에서 집합 $A$ 는 곱셈과 나눗셈에 대하여 닫혀 있다.
답 ③

---

### STEP 3. PERFECT EXERCISE

#### 01. `TZ10-04-P01`

##### 문제
세 복소수 $z_{1}, z_{2}, z_{3}$ 에 대한 다음 〈보기〉의 설명 중 옳은 것을 모두 고르면？
보기
    ᄀ． $z_{1} z_{2}=z_{2} z_{3}=z_{3} z_{1}=0$ 이면 $z_{1}=0, z_{2}=0, z_{3}=0$ 이다．
    ㄴ． $z_{1}+2 z_{2}, 2 z_{2}+3 z_{3}, 3 z_{3}+z_{1}$ 이 실수이면 $z_{1}, z_{2}, z_{3}$ 는 모두 실수이다．
    ㄷ． $z_{1}{ }^{2}+z_{2}{ }^{2}+z_{3}{ }^{2}=0$ 이면 $z_{1}, z_{2}, z_{3}$ 중 적어도 하나는 0 이다．
（1）ᄀ
（2）ᄂ
（3）ᄃ
（4）ㄱ，ㄴ
（5）ㄴ，ㄷ

##### 정답
②

##### 신사고 쌤의 KEY POINT
실수 $a, b, c$ 에 대하여
$$
\begin{aligned}
& a^{2}+b^{2}+c^{2}=0 \\
& \Longleftrightarrow a=0, b=0, c=0
\end{aligned}
$$
이지만 복소수 $z_{1}, z_{2}, z_{3}$ 에 대하 여
$$
\begin{aligned}
& z_{1}^{2}+z_{2}^{2}+z_{3}^{2}=0 \\
& \nRightarrow z_{1}=0, z_{2}=0, z_{3}=0
\end{aligned}
$$

##### 풀이
ㄱ. [반례] $z_{1}=0, z_{2}=0, z_{3}=1+i$ 이면
$z_{1} z_{2}=z_{2} z_{3}=z_{3} z_{1}=0$ 이지만 $z_{3} \neq 0$ 이다.
    ㄴ. 실수 $a, b, c$ 에 대하여
$$
z_{1}+2 z_{2}=2 a, 2 z_{2}+3 z_{3}=2 b, 3 z_{3}+z_{1}=2 c
$$
로 놓고 세 식을 모두 더하면
$$
\begin{aligned}
& 2\left(z_{1}+2 z_{2}+3 z_{3}\right)=2 a+2 b+2 c \\
& \therefore z_{1}+2 z_{2}+3 z_{3}=a+b+c
\end{aligned}
$$
(ㄱ), (ㄴ)을 연립하여 풀면
$$
z_{1}=a-b+c, z_{2}=\frac{a+b-c}{2}, z_{3}=-\frac{-a+b+c}{3}
$$
따라서 $z_{1}, z_{2}, z_{3}$ 는 모두 실수이다.
    ㄷ. [반례] $z_{1}=1, z_{2}=\sqrt{3}, z_{3}=2 i$ 이면
$z_{1}^{2}+z_{2}^{2}+z_{3}^{2}=1+3-4=0$ 이지만 $z_{1}, z_{2}, z_{3}$ 모두 0이 아니다.
이상에서 옳은 것은 ㄴ뿐이다. 답 ②

---

#### 02. `TZ10-04-P02`

##### 문제
복소수 $z=a+b i\left(a, b\right.$ 는 실수）에 대하여 $|z|=\sqrt{a^{2}+b^{2}}$ 으로 정의할 때，다음〈보기〉 중 옳은 것을 모두 고르면？
（단，$i=\sqrt{-1}$ 이고， $\bar{z}$ 는 $z$ 의 켤레복소수이다．）
보기
ㄱ．$|z|^{2}=z \bar{z}$
ㄴ．$|z|^{2}=|\bar{z}|^{2}$
ㄷ．$\left|z_{1}+z_{2}\right|^{2}=\left|z_{1}\right|^{2}+\left|z_{2}\right|^{2}+2 z_{1} z_{2}$
（1）ᄀ
（2）ᄂ
（3）ㄱ，ㄴ
（4）ㄴ，ㄷ
（5）ㄱ，ㄴ，ㄷ

##### 정답
③

##### 신사고 쌤의 KEY POINT
$z=a+b i$ 일 때, $|z|^{2}=a^{2}+b^{2}$ 임 을 이용한다.

##### 풀이
ᄀ. $z=a+b i$ 에서
$$
\begin{aligned}
& |z|^{2}=a^{2}+b^{2}, \quad z \bar{z}=(a+b i)(a-b i)=a^{2}+b^{2} \\
& \therefore|z|^{2}=z \bar{z}
\end{aligned}
$$
    ㄴ. $|z|^{2}=|a+b i|^{2}=a^{2}+b^{2}, \quad|\bar{z}|^{2}=|a-b i|^{2}=a^{2}+(-b)^{2}=a^{2}+b^{2}$
$$
\therefore|z|^{2}=|\bar{z}|^{2}
$$
    ㄷ. [반례] $z_{1}=1+i, z_{2}=2+3 i$ 이면
$$
\begin{aligned}
\left|z_{1}+z_{2}\right|^{2}=|3+4 i|^{2} & =3^{2}+4^{2}=25 \\
\left|z_{1}\right|^{2}+\left|z_{2}\right|^{2}+2 z_{1} z_{2} & =\left(1^{2}+1^{2}\right)+\left(2^{2}+3^{2}\right)+2(1+i)(2+3 i) \\
& =13-10 i \\
\therefore\left|z_{1}+z_{2}\right|^{2} \neq\left|z_{1}\right|^{2} & +\left|z_{2}\right|^{2}+2 z_{1} z_{2}
\end{aligned}
$$
이상에서 옳은 것은 ᄀ, ᄂ이다. 답 ③

---

#### 03. `TZ10-04-P03`

##### 문제
복소수 $z$ 와 $z_{0}=1+i$ 에 대하여 함수 $f(z)$ 를
$$
f(z)=\left(z-z_{0}\right) i+z_{0}
$$
로 정의한다．$z_{1}=1+4 i, z_{n+1}=f\left(z_{n}\right)(n=1,2,3, \cdots)$ 일 때，다음 중 옳지 않은 것은？（단，$i=\sqrt{-1}$ ）
（1）$z_{2}=-2+i$
（2）$z_{n}=z_{n+4}$
（3）$z_{n}=z_{4 n}$
（4）$z_{1}+z_{2}+\cdots+z_{4 n}=4 n+4 n i$
（5）$z_{1}+z_{3}+\cdots+z_{4 n-3}+z_{4 n-1}=z_{2}+z_{4}+\cdots+z_{4 n-2}+z_{4 n}$

##### 정답
③

##### 신사고 쌤의 KEY POINT
$z_{2}, z_{3}, z_{4}, \cdots$ 를 차례로 구하여 규칙을 찾는다.

##### 풀이
$$
\begin{aligned}
z_{2}=f\left(z_{1}\right) & =\left(z_{1}-z_{0}\right) i+z_{0} \\
& =\{(1+4 i)-(1+i)\} i+(1+i)=-2+i \\
z_{3}=f\left(z_{2}\right) & =\left(z_{2}-z_{0}\right) i+z_{0} \\
& =\{(-2+i)-(1+i)\} i+(1+i)=1-2 i \\
z_{4}=f\left(z_{3}\right) & =\left(z_{3}-z_{0}\right) i+z_{0} \\
& =\{(1-2 i)-(1+i)\} i+(1+i)=4+i \\
z_{5}=f\left(z_{4}\right) & =\left(z_{4}-z_{0}\right) i+z_{0} \\
& =\{(4+i)-(1+i)\} i+(1+i)=1+4 i
\end{aligned}
$$
이므로
$$
z_{1}=z_{5}=z_{9}=\cdots=1+4 i
$$

$$
\begin{aligned}
& z_{2}=z_{6}=z_{10}=\cdots=-2+i \\
& z_{3}=z_{7}=z_{11}=\cdots=1-2 i \\
& z_{4}=z_{8}=z_{12}=\cdots=4+i
\end{aligned}
$$
    (3) [반례] $z_{1}=1+4 i, z_{4}=4+i$ 이므로 $z_{1} \neq z_{4}$
$$
\therefore z_{n} \neq z_{4 n}
$$
    (4) $$
\begin{aligned}
z_{1}+z_{2}+z_{3}+z_{4} & =(1+4 i)+(-2+i)+(1-2 i)+(4+i) \\
& =4+4 i
\end{aligned}
$$
이므로 $z_{1}+z_{2}+\cdots+z_{4 n}=4 n+4 n i$
    (5) $z_{1}+z_{3}=z_{2}+z_{4}=2+2 i$ 이므로
$$
z_{1}+z_{3}+\cdots+z_{4 n-3}+z_{4 n-1}=z_{2}+z_{4}+\cdots+z_{4 n-2}+z_{4 n}
$$
답 ③

---

#### 04. `TZ10-04-P04` (단답형)

##### 문제
복소수 $z=x+y i\left(x, y\right.$ 는 실수）에 대하여 $|z|=\sqrt{x^{2}+y^{2}}$ 으로 정의한다．복 소수 $z_{1}=0, z_{2}=4+2 i$ 와 $z=x+y i$ 에 대하여 $\left|z-z_{1}\right|=\left|z-z_{2}\right|$ 가 성립할 때，$y$ 의 최대값을 구하시오．（단，$x \geqq 0$ 이고，$i=\sqrt{-1}$ 이다．）

##### 정답
5

##### 신사고 쌤의 KEY POINT
$\left|z-z_{1}\right|=\left|z-z_{2}\right|$ 를 만족하는 $x, y$ 의 관계식울 구한다.

##### 풀이
$\left|z-z_{1}\right|=\left|z-z_{2}\right|$ 에서

$$
\begin{aligned}
& |x+y i|=|(x-4)+(y-2) i| \\
& \sqrt{x^{2}+y^{2}}=\sqrt{(x-4)^{2}+(y-2)^{2}}
\end{aligned}
$$

양변을 제곱하여 정리하면

$$
y=-2 x+5
$$

함수 $y=-2 x+5$ 의 그래프는 오른쪽 그림과 같 고, $x \geqq 0$ 인 실수이므로

$$
y=-2 x+5 \leqq 5
$$

따라서 $y$ 의 최대값은 5이다.

답 5
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_010.jpg)

---

#### 05. `TZ10-04-P05`

##### 문제
집합 $A$ 가 다음 조건을 모두 만족한다.
    (가) $\sqrt{2} i \in A$
    (나) $x \in A, y \in A$ 일 때, $x-y \in A$ 이고 $\frac{x}{y} \in A$ (단, $y \neq 0$ )
다음 〈보기〉 중 옳은 것을 모두 고르면? (단, $i=\sqrt{-1}$ )
보기
    ㄱ. $0 \in A$
    ㄴ. 정수 전체의 집합을 $Z$ 라 할 때, $Z \subset A$ 이다.
    ㄷ. 집합 $A$ 는 덧셈에 대하여 닫혀 있다.
(1) ᄀ
(2) ㄴ
(3) ㄱ, ㄴ
(4) ㄱ, ㄷ
(5) ㄱ, ㄴ, ㄷ

##### 정답
⑤

##### 신사고 쌤의 KEY POINT
$1 \in A$ 이고 $x \in A, y \in A$ 일 때, $x-y \in A$ 이면 모든 정수가 집합 $A$ 의 원소이다.

##### 풀이
ㄱ. $\sqrt{2} i \in A$ 이므로 $\quad \sqrt{2} i-\sqrt{2} i=0 \in A$
    ㄴ. 조건 (나)에 의하여 $\quad \frac{\sqrt{2} i}{\sqrt{2} i}=1 \in A$
따라서 $0 \in A, 1 \in A$ 이고 집합 $A$ 는 뺄셈에 대하여 닫혀 있으므로 모든 정수는 집합 $A$ 의 원소이다.
    ㄷ. 집합 $A$ 의 원소는 유리수 $a, b$ 에 대하여 $a+b \sqrt{2} i$ 의 꼴이다.
임의의 $a+b \sqrt{2} i \in A, c+d \sqrt{2} i \in A$ 에 대하여
$$
(a+b \sqrt{2} i)+(c+d \sqrt{2} i)=(a+c)+(b+d) \sqrt{2} i \in A
$$
이므로 집합 $A$ 는 덧셈에 대하여 닫혀 있다.
이상에서 ㄱ, ㄴ, ㄷ 모두 옳다. 답 ⑤

---

#### 06. `TZ10-04-P06` (서술형 주관식)

##### 문제
두 복소수 $A=\overline{z_{1}} z_{2}+z_{1} \overline{z_{2}}, B=z_{1} \overline{z_{1}}+z_{2} \overline{z_{2}}$ 의 크기를 비교할 수 있다면 $A$, $B$ 의 대소 관계를 나타내고, 비교할 수 없다면 그 이유를 밝히시오.
(단, $\bar{z}$ 는 $z$ 의 켤레복소수이다.) [6점]

##### 정답
$A \leqq B$

##### 신사고 쌤의 KEY POINT
$A, B$ 가 실수이면 대소를 비교할 수 있다. 이 때, $A-B \geqq 0$ 이면 $A \geqq B$ 이다.

##### 풀이
$z_{1}=a+b i, z_{2}=c+d i(a, b, c, d$ 는 실수 $)$ 라 하면
$$
\begin{aligned}
A & =(a-b i)(c+d i)+(a+b i)(c-d i) \\
& =2(a c+b d) \\
B & =(a+b i)(a-b i)+(c+d i)(c-d i) \\
& =a^{2}+b^{2}+c^{2}+d^{2} \quad \cdots \cdots 2 \text { 점 }
\end{aligned}
$$
즉, $A, B$ 는 모두 실수이므로 $A, B$ 의 크기를 비교할 수 있다. ⋯⋯ 1점
$$
\begin{aligned}
B-A & =a^{2}+b^{2}+c^{2}+d^{2}-2(a c+b d) \\
& =(a-c)^{2}+(b-d)^{2} \geqq 0 \quad \cdots \cdots \text { 2점 } \\
\therefore A & \leqq B \quad \cdots \cdots \text { 1점 }
\end{aligned}
$$
답 $A \leqq B$

**신사고 쌤의 특별한 별해**

$\overline{\overline{z_{1}} z_{2}}=z_{1} \overline{z_{2}}$ 에서 $\overline{z_{1}} z_{2}$ 의 켤레복소수가 $z_{1} \overline{z_{2}}$ 이므로 $A=\overline{z_{1}} z_{2}+z_{1} \overline{z_{2}}$ 는 실수이다. 또, $z_{1}=a+b i(a, b$ 는 실수 $)$ 라 하면

$$
z_{1} \overline{z_{1}}=(a+b i)(a-b i)=a^{2}+b^{2}
$$

이므로 $B$ 도 실수이다. $\quad \cdots \cdots$ 2점
따라서 $A, B$ 의 크기를 비교할 수 있다. $\quad \cdots \cdots$ 1점

$$
\begin{aligned}
A-B & =\left(\overline{z_{1}} z_{2}+z_{1} \overline{z_{2}}\right)-\left(z_{1} \overline{z_{1}}+z_{2} \overline{z_{2}}\right) \\
& =\overline{z_{1}}\left(z_{2}-z_{1}\right)-\overline{z_{2}}\left(z_{2}-z_{1}\right) \\
& =-\left(z_{2}-z_{1}\right)\left(\overline{z_{2}}-\overline{z_{1}}\right) \\
& =-\left(z_{2}-z_{1}\right) \overline{\left(z_{2}-z_{1}\right)} \leqq 0 \quad \cdots \cdots \text { 2점 } \\
\therefore A & \leqq B \quad \cdots \cdots \text { 1점 }
\end{aligned}
$$

---

#### 07. `TZ10-04-P07` (서술형 주관식)

##### 문제
복소수 $z$ 의 제곱이 $12+16 i$ 일 때, $z^{3}-24 z+\frac{500}{z}$ 의 값을 구하시오.
(단, $i=\sqrt{-1}$ ) [8점]

##### 정답
$\pm 5(4-2 i)$

##### 풀이
$z=a+b i(a, b$ 는 실수 $)$ 라 하면
$$
z^{2}=(a+b i)^{2}=a^{2}-b^{2}+2 a b i=12+16 i
$$
이므로
$$
a^{2}-b^{2}=12 \quad \cdots \cdots \cdot(ㄱ), \quad a b=8
$$
2점
(ㄴ)에서 $b=\frac{8}{a}$ 을 (ㄱ)에 대입하면
$$
\begin{aligned}
& a^{2}-\frac{64}{a^{2}}=12, \quad a^{4}-12 a^{2}-64=0 \\
& \left(a^{2}+4\right)\left(a^{2}-16\right)=0 \quad \therefore a^{2}=16(\because a \text { 는 실수 }) \\
& \therefore a= \pm 4, b= \pm 2 \text { (복부호 동순) } \quad \cdots \cdots \text { 2점 }
\end{aligned}
$$
2점
한편, $z^{2}-12=16 i$ 의 양변을 제곱하여 정리하면
$$
\begin{aligned}
z^{4}-24 z^{2}+400 & =0 \quad \cdots \cdots \text { 2점 } \\
\therefore \text { (주어진 식) } & =\frac{z^{4}-24 z^{2}+500}{z}=\frac{\left(z^{4}-24 z^{2}+400\right)+100}{z} \\
& =\frac{100}{ \pm(4+2 i)}= \pm 5(4-2 i) \text { (복부호 동순) …… 2점 }
\end{aligned}
$$
답 $\pm 5(4-2 i)$

---

#### 08. `TZ10-04-P08` (서술형 주관식)

##### 문제
두 복소수 $\omega=a+b i, z=x+y i$ 에 대하여 다음 두 조건이 모두 성립할 때, $a, b$ 사이의 관계식을 구하시오. (단, $a, b, x, y$ 는 실수이고, $i=\sqrt{-1}$ 이다.)
[6점]
(가) $\omega=\frac{1}{2}\left(z+\frac{1}{z}\right)$
(나) $x^{2}+y^{2}=2$

##### 정답
$8 a^{2}+72 b^{2}=9$

##### 풀이
$\omega=\frac{1}{2}\left(z+\frac{1}{z}\right)$ 이므로
$$
\begin{aligned}
& a+b i=\frac{1}{2}\left(x+y i+\frac{1}{x+y i}\right)=\frac{1}{2}\left(x+y i+\frac{x-y i}{x^{2}+y^{2}}\right) \\
& =\frac{1}{2}\left(\frac{3}{2} x+\frac{1}{2} y i\right)\left(\because x^{2}+y^{2}=2\right) \\
& =\frac{3}{4} x+\frac{1}{4} y i \\
& \therefore a=\frac{3}{4} x, b=\frac{1}{4} y \quad \cdots \cdots \text { 3점 }
\end{aligned}
$$
3점
따라서 $x=\frac{4}{3} a, y=4 b$ 이므로 $x^{2}+y^{2}=2$ 에 대입하면
$$
\frac{16}{9} a^{2}+16 b^{2}=2
$$
2점
$$
\therefore 8 a^{2}+72 b^{2}=9
$$
1점 답 $8 a^{2}+72 b^{2}=9$

---

# II. 문자와 식

## 05 다항식의 연산과 나머지정리

### 핵심 개념 정리 (TEXT ZIP)

1 다항식의 나눗셈
다항식 $A$ 를 다항식 $B(B \neq 0)$ 로 나눌 때의 몫을 Q, 나머지를 $R$ 라 하면 $A=B Q+R^{\text {(1) }}$ (단, $(R$ 의 차수 $)<(B$ 의 차수 $\left.)\right)$

2 항등식 ${ }^{(2)}$ 의 성질

(1) $a x+b=0$ 이 $x$ 에 대한 항등식 $\Leftrightarrow a=0, b=0$
(2) $a x+b=a^{\prime} x+b^{\prime}$ 이 $x$ 에 대한 항등식 $\Longleftrightarrow a=a^{\prime}, b=b^{\prime}$
(3) $a x^{2}+b x+c=0$ 이 $x$ 에 대한 항등식 $\Longleftrightarrow a=0, b=0, c=0$
(4) $a x^{2}+b x+c=a^{\prime} x^{2}+b^{\prime} x+c^{\prime}$ 이 $x$ 에 대한 항등식 $\Longleftrightarrow a=a^{\prime}, b=b^{\prime}, c=c^{\prime}$
(5) $a x+b y+c=0$ 이 $x, y$ 에 대한 항등식 $\Longleftrightarrow a=0, b=0, c=0$

3 미정계수법
항등식의 성질을 이용하여 등식에서 정해지지 않은 계수를 구하는 방법

(1) 수치대입법 : 미지수에 적당한 수를 대입하여 미정계수를 구하는 방법
(2) 계수비교법 : 양변의 각 동류항의 계수가 같음을 이용하여 미정계수를 구하 는 방법

4 나머지정리와 인수정리

(1) 나머지정리 ${ }^{(3)}: x$ 에 대한 다항식 $f(x)$ 를 일차식 $x-\alpha$ 로 나누었을 때의 나 머지는 $f(\alpha)$ 이다.
(2) 인수정리 : $x$ 에 대한 다항식 $f(x)$ 가 일차식 $x-\alpha$ 로 나누어 떨어지기 위한 필요충분조건은 $f(\alpha)=0{ }^{\text {④ }}$ 이다.

5 조립제법
다항식 $a x^{3}+b x^{2}+c x+d$ 를 일차식
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_023.jpg)

(1) $R=0$ 이면 $A$ 는 $B$ 로 나누어 떨어진다고 한다.
(2) ' $x$ 에 대한 항등식'을 나타내는 표현
    (1) 임의의 $x$ 에 대하여 성립
    (2) 모든 $x$ 에 대하여 성립
    (3) $x$ 의 값에 관계없이 성립
    (4) $x$ 가 어떤 값을 갖더라도 항 상 성립
(3) $x$ 에 대한 다항식 $f(x)$ 를 일 차식 $a x+b$ 로 나누었을 때의 나머지는 $f\left(-\frac{b}{a}\right)$ 이다.
(4) $f(\alpha)=0$
⟺ 다항식 $f(x)$ 는 $x-\alpha$ 를 인수로 갖는다.
$$
\Longleftrightarrow f(x)=(x-\alpha) Q(x)
$$

$x$ 에 대한 다항식 $f(x)$ 를 일차식 $a x - b$ 로 나눌 때의 몫 $Q$ 와 나머지 $R$ 구하기

(i) 조립제법을 이용하여 $f(x)$ 를 $x-\frac{b}{a}$ 로 나눌 때의 몫 $Q^{\prime}$ 과 나머지를 구한다.
(ii) (i)의 결과를 이용하여 $f(x)$ 를 나타내면
$$
f(x)=\left(x-\frac{b}{a}\right) Q^{\prime}+f\left(\frac{b}{a}\right)=(a x-b) \cdot \frac{1}{a} Q^{\prime}+f\left(\frac{b}{a}\right)
$$
(i) , (ii)에서 $Q=\frac{1}{a} Q^{\prime}, R=f\left(\frac{b}{a}\right)$

### STEP 1. WARMING UP

#### 001. `TZ10-05-W01`

##### 문제
두 다항식 $\left(1+2 x+3 x^{2}\right)^{2},\left(1+2 x+3 x^{2}+4 x^{3}\right)^{2}$ 의 전개식에서 $x^{2}$ 의 계수를 각각 $a, b$ 라 할 때, $a+b$ 의 값은?
(1) 10
(2) 12
(3) 18
(4) 20
(5) 24

##### 풀이
$1+2 x+3 x^{2}=A$ 로 놓으면
$$
\begin{aligned}
& \left(1+2 x+3 x^{2}+4 x^{3}\right)^{2} \\
= & \left(A+4 x^{3}\right)^{2} \\
= & A^{2}+8 A x^{3}+16 x^{6}
\end{aligned}
$$
(ㄱ)에서 $x^{2}$ 의 계수는 $A^{2}$ 에서만 구할 수 있으므로 다항 식 $\left(1+2 x+3 x^{2}\right)^{2}$ 의 전개식에서 $x^{2}$ 의 계수와 같다. 한편, $\left(1+2 x+3 x^{2}\right)^{2}=\left(1+2 x+3 x^{2}\right)\left(1+2 x+3 x^{2}\right)$ 이므로 $x^{2}$ 의 계수는
$$
\begin{aligned}
& a=1 \cdot 3+2 \cdot 2+3 \cdot 1=10 \\
& \therefore a+b=10+10=20
\end{aligned}
$$
답 ④

---

#### 002. `TZ10-05-W02`

##### 문제
$x-y=3$ 을 만족하는 임의의 실수 $x, y$ 에 대하여 $a x^{2}+b x y+c y^{2}=18$ 일 때, $a^{2}+b^{2}+c^{2}$ 의 값을 구하시오.
항등식의 성질

##### 풀이
$x=y+3$ 을 주어진 식에 대입하면
$$
\begin{aligned}
& a(y+3)^{2}+b(y+3) y+c y^{2}=18 \\
& (a+b+c) y^{2}+(6 a+3 b) y+9 a=18
\end{aligned}
$$
이 식은 $y$ 에 대한 항등식이므로
$$
\begin{aligned}
& a+b+c=0,6 a+3 b=0,9 a=18 \\
& \therefore a=2, b=-4, c=2 \\
& \therefore a^{2}+b^{2}+c^{2}=4+16+4=24
\end{aligned}
$$
답 24

---

#### 003. `TZ10-05-W03`

##### 문제
다음 식의 분모를 0으로 하지 않는 모든 실수 $x$ 에 대하여
항등식의 성질

$$
\frac{1}{(x-1)(x-2) \cdots \cdot(x-10)}=\frac{a_{1}}{x-1}+\frac{a_{2}}{x-2}+\cdots+\frac{a_{10}}{x-10}
$$

이 성립할 때, $a_{1}+a_{2}+\cdots+a_{10}$ 의 값은?
(1) -10
(2) -1
(3) 0
(4) 1
(5) 10

##### 풀이
$$
\begin{aligned}
& \frac{a_{1}}{x-1}+\frac{a_{2}}{x-2}+\cdots+\frac{a_{10}}{x-10} \\
& =\frac{\left(a_{1}+a_{2}+\cdots+a_{10}\right) x^{9}+\cdots}{(x-1)(x-2) \cdots \cdots(x-10)} \\
& =\frac{1}{(x-1)(x-2) \cdots \cdot(x-10)}
\end{aligned}
$$
이 식은 $x$ 에 대한 항등식이므로
$$
a_{1}+a_{2}+\cdots+a_{10}=0
$$
답 ③

---

#### 004. `TZ10-05-W04`

##### 문제
$x$ 에 대한 다항식 $f(x)$ 를 이차식 $x^{2}-7 x+12$ 로 나누었을 때의 나머지가 $4 x+5$ 일 때, $x f(2 x-1)$ 을 $x-2$ 로 나누었을 때의 나머지를 구하시오.
나머지정리

##### 풀이
$f(x)$ 를 $x^{2}-7 x+12$ 로 나누었을 때의 몫을 $Q(x)$ 라 하면
$$
\begin{aligned}
f(x) & =\left(x^{2}-7 x+12\right) Q(x)+4 x+5 \\
& =(x-3)(x-4) Q(x)+4 x+5
\end{aligned}
$$
이므로
$$
f(3)=17, f(4)=21
$$
따라서 $x f(2 x-1)$ 을 $x-2$ 로 나누었을 때의 나머 지는
$$
2 f(2 \cdot 2-1)=2 f(3)=2 \times 17=34
$$
답 34

---

#### 005. `TZ10-05-W05`

##### 문제
임의의 실수 $x$ 에 대하여 $x^{3}+7=a(x-1)^{3}+b(x-1)^{2}+c(x-1)+d$ 가 성립할 때, $a^{2}+b^{2}+c^{2}+d^{2}$ 의 값은? (단, $a, b, c, d$ 는 상수이다.)
(1) 30
(2) 66
(3) 79
(4) 83
(5) 90

##### 풀이
$x^{3}+7=a(x-1)^{3}+b(x-1)^{2}+c(x-1)+d$ 의 양 변에
$x=1$ 을 대입하면 $8==d$
$x=0$ 을 대입하면 $\quad 7=-a+b-c+d$
$x=2$ 를 대입하면 $\quad 15=a+b+c+d$
$x=-1$ 을 대입하면 $\quad 6==-8 a+4 b-2 c+d$
(ㄱ) , (ㄴ), (ㄷ), (ㄹ)을 연립하여 풀면
$$
\begin{aligned}
& a=1, b=3, c=3, d=8 \\
& \therefore a^{2}+b^{2}+c^{2}+d^{2}=83
\end{aligned}
$$
답 ④

**신사고 쌤의 특별한 별해**

오른쪽 조립제법에서

$$
\begin{array}{l|llll}
1 & 1 & 0 & 0 & 7 \\
& & 1 & 1 & 1 \\
1 & 1 & 1 & 1 & 8
\end{array} \leftarrow d
$$

$$
\begin{aligned}
& a=1, b=3, \\
& c=3, d=8 \\
& \therefore a^{2}+b^{2}+c^{2}+d^{2} \\
& =1+9+9+64 \\
& =83
\end{aligned}
$$

---

### STEP 2. MAIN TRAINING

#### 예제 1 항등식과 미정계수의 결정 `TZ10-05-E1`

임의의 실수 $x$ 에 대하여 다음 등식이 성립할 때, $a-b+c-d+e$ 의 값을 구하시오.

$$
2(x+1)^{4}-(x+1)^{2}+4(x+1)-2=a(x-1)^{4}+b(x-1)^{3}+c(x-1)^{2}+d(x-1)+e
$$

(ㄱ) |구하는것은| $a-b+c-d+e$ 의 값
(주) |주어진조건| 항등식 $2(x+1)^{4}-(x+1)^{2}+4(x+1)-2=a(x-1)^{4}+b(x-1)^{3}+c(x-1)^{2}+d(x-1)+e$
(O) |알고있는것| 항등식의 문자에 임의의 값을 대입해도 등식은 성립한다.

주어진 식의 양변에 $x=0$ 를 대입하면

$$
\begin{aligned}
& 2-1+4-2=a-b+c-d+e \\
& \therefore a-b+c-d+e=3
\end{aligned}
$$

답 3
항등석에서 $x$ 에 특정한 수를 대입아는 것이 편리할 경우에 는 수치대입법을 사용한다.
$x+1=t$ 로 놓으면 $x=t-1$ 이므로

$$
2 t^{4}-t^{2}+4 t-2=a(t-2)^{4}+b(t-2)^{3}+c(t-2)^{2}+d(t-2)+e
$$

오른쪽 조립제법에서

$$
\begin{aligned}
& a=2, b=16, c=47, \\
& d=64, e=34 \\
& \therefore a-b+c-d+e=3
\end{aligned}
$$

![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_024.jpg)

어떤 다항식을 $x-\alpha$ 에 대한 내림차순으로 정리한 경우에 는 조립제법올 이용아여 $x-\alpha$ 로 계속 나눈다.

---

#### 유제 1-1 `TZ10-05-Y1-1`

##### 문제
모든 실수 $x$ 에 대하여 등식 $x^{4}+5 x^{3}+4 x^{2}+3 x+1=a(x+1)^{4}+b(x+1)^{3}+c(x+1)^{2}+d(x+1)+e$
가 성립할 때, $a+2 b+4 c+8 d+16 e$ 의 값을 구하시오.

##### 풀이
주어진 식의 양변에 $x=-\frac{1}{2}$ 을 대입하면

$$
\frac{1}{16}-\frac{5}{8}+1-\frac{3}{2}+1=\frac{1}{16} a+\frac{1}{8} b+\frac{1}{4} c+\frac{1}{2} d+e
$$

양변에 16을 곱하면

$$
\begin{aligned}
a+2 b+4 c+8 d+16 e & =1-10+16-24+16 \\
& =-1
\end{aligned}
$$

**신사고 쌤의 특별한 별해**
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_011.jpg)
$a=1, b=1, c=-5, d=6, e=-2$ 이므로

$$
a+2 b+4 c+8 d+16 e=-1
$$

---

#### 유제 1-2 `TZ10-05-Y1-2`

##### 문제
등식 $x^{10}=a_{1}(x+1)^{10}+a_{2}(x+1)^{9}+a_{3}(x+1)^{8}+\cdots+a_{10}(x+1)+a_{11}$ 이 $x$ 의 값에 관
계없이 항상 성립할 때, $a_{2}+a_{4}+a_{6}+a_{8}+a_{10}$ 의 값을 구하시오.

##### 풀이
주어진 항등식의 양변에
$x=0$ 을 대입하면

$$
a_{1}+a_{2}+a_{3}+\cdots+a_{10}+a_{11}=0
$$

$x=-2$ 을 대입하면

$$
a_{1}-a_{2}+a_{3}-a_{4}+\cdots-a_{10}+a_{11}=2^{10}
$$

(ㄱ)-(ㄴ)을 하면

$$
\begin{aligned}
& 2\left(a_{2}+a_{4}+a_{6}+a_{8}+a_{10}\right)=-2^{10} \\
& \therefore a_{2}+a_{4}+a_{6}+a_{8}+a_{10}=-2^{9}=-512
\end{aligned}
$$

답 -512

---

#### 예제 2 나머지정리 `TZ10-05-E2`

다항식 $x^{25}+x^{15}+x^{5}$ 을 $x+1$ 로 나누었을 때의 나머지를 $a, 120^{25}+120^{15}+120^{5}$ 을 121 로 나누었을 때의 나머지를 $b$ 라 할 때, $a, b$ 의 합 $a+b$ 의 값은?
(1) 6
(2) 36
(3) 72
(4) 115
(5) 118

(7) |구하는것은| 두 다항식의 나머지의 합
주 |주어진조건| $x^{25}+x^{15}+x^{5}$ 을 $x+1$ 로 나누었을 때의 나머지는 $a$ 이고, $120^{25}+120^{15}+120^{5}$ 을 121 로 나누었을 때의 나 머지는 $b$ 이다.
0 |알고있는것| 다항식 $f(x)$ 를 $x+1$ 로 나누었을 때의 나머지는 $f(-1)$ 이다.

$f(x)=x^{25}+x^{15}+x^{5}$ 으로 놓으면 다항식 $f(x)$ 를 $x+1$ 로 나누었을 때
의 나머지 $a$ 는

$$
a=f(-1)=-3
$$

이 때, $x=120$ 이라 하면 어떤 정수를 121 로 나누었을 때의 나머지는 0 이상 121 미만의 정수이므로

$$
\begin{aligned}
& -3=121 \times(-1)+118 \\
& \therefore b=118 \\
& \therefore a+b=(-3)+118=115
\end{aligned}
$$

답 ④
$f(x)$ 를 $x+1$ 로 나누었을
때의 몫을 $Q(x)$, 나머지를
$a$ 라 하면

$$
f(x)=(x+1) Q(x)+a
$$

정수를 정수로 나누었을 때 의 나머지는 0 이상의 정수 임에 유의한다.

---

#### 유제 2-1 `TZ10-05-Y2-1`

##### 문제
$x$ 에 대한 다항식 $f(x)$ 를 $x^{2}-3 x+2$ 로 나누었을 때의 나머지가 $x+4$ 이고, $x^{2}-4 x+3$ 으로 나누었을 때의 나머지가 $2 x+3$ 일 때, $f(x)$ 를 $(x-1)(x-2)(x-3)$ 으로 나누었 을 때의 나머지를 $R(x)$ 라 하자. 이 때, $R(12)$ 의 값은?
(1) 96
(2) 106
(3) 116
(4) 126
(5) 136

##### 풀이
다항식 $f(x)$ 를 $x^{2}-3 x+2=(x-1)(x-2)$
로 나누었을 때의 몫을 $Q_{1}(x)$ 라 하고,
$x^{2}-4 x+3=(x-1)(x-3)$ 으로 나누었을 때의 몫을
$Q_{2}(x)$ 라 하면

$$
\begin{aligned}
f(x) & =(x-1)(x-2) Q_{1}(x)+x+4 \\
& =(x-1)(x-3) Q_{2}(x)+2 x+3
\end{aligned}
$$

이므로

$$
f(1)=5, f(2)=6, f(3)=9
$$

다항식 $f(x)$ 를 $(x-1)(x-2)(x-3)$ 으로 나누었을 때
의 몫을 $Q_{3}(x)$, 나머지를 $R(x)=a x^{2}+b x+c$ 라 하면

$$
f(x)=(x-1)(x-2)(x-3) Q_{3}(x)+a x^{2}+b x+c
$$

위의 식에 $x=1, x=2, x=3$ 을 각각 대입하면

$$
\begin{aligned}
& f(1)=a+b+c=5 \\
& f(2)=4 a+2 b+c=6 \\
& f(3)=9 a+3 b+c=9
\end{aligned}
$$

(ㄱ), (ㄴ), (ㄷ)을 연립하여 풀면

$$
a=1, b=-2, c=6
$$

따라서 $R(x)=x^{2}-2 x+6$ 이므로

$$
R(12)=144-24+6=126
$$

답 ④

---

#### 유제 2-2 `TZ10-05-Y2-2`

##### 문제
다항식 $f(x)$ 를 $x-a$ 로 나누었을 때의 몫을 $Q_{1}(x), Q_{1}(x)$ 를 $x-a$ 로 나누었을 때의 몫을 $Q_{2}(x), \cdots, Q_{9}(x)$ 를 $x-a$ 로 나누었을 때의 몫을 $Q_{10}(x)$ 라고 한다. 다항식 $f(x)$ 를 다항식 $(x-a)^{10}$ 으로 나누었을 때의 나머지를 $R(x)$ 라 할 때, $R(a)$ 의 값은?
(1) $a$
(2) $f(a)$
(3) $a f(a)$
(4) $a+f(a)$
(5) $Q_{9}(a)$

##### 풀이
다항식 $f(x)$ 를 $x-a$ 로 나누었을 때의 나머
지를 $R_{1}(x), Q_{n}(x)$ 를 $x-a$ 로 나누었을 때의 나머지를
$R_{n}(x)$ (단, $n=2,3,4, \cdots, 9$ )라 하면

$$
\begin{aligned}
f(x)= & (x-a) Q_{1}(x)+R_{1}(x) \\
= & (x-a)^{2} Q_{2}(x)+(x-a) R_{2}(x)+R_{1}(x) \\
& \cdots \cdots \\
= & (x-a)^{10} Q_{10}(x)+(x-a)^{9} R_{10}(x) \\
& +(x-a)^{8} R_{9}(x)+\cdots+(x-a) R_{2}(x)+R_{1}(x)
\end{aligned}
$$

이므로

$$
\begin{aligned}
R(x)= & (x-a)^{9} R_{10}(x)+(x-a)^{8} R_{9}(x) \\
& +\cdots+(x-a) R_{2}(x)+R_{1}(x) \\
\therefore R(a) & =R_{1}(a)=f(a)
\end{aligned}
$$

답 ②

---

#### 예제 3 인수정리 `TZ10-05-E3`

두 다항식 $f(x), g(x)$ 에 대하여 $f(x)+g(x)$ 는 $x+2$ 로 나누어 떨어지고，$f(x)-g(x)$ 를 $x+2$ 로 나누 었을 때의 나머지는 4 이다．다음 〈보기〉의 다항식 중 $x+2$ 로 나누어 떨어지는 것을 모두 고르면？

보기
ㄱ．$x+f(x)$
ㄴ．$x^{2}+f(x) g(x)$
ㄷ．$x+f(g(x))$
（1）ᄀ
（2）ᄂ
（3）ㄱ，ㄴ
（4）ㄴ，ㄷ
（5）ᄀ，ᄂ，ᄃ

（ㄱ） ｜구하는 것은｜$x+2$ 로 나누어 떨어지는 다항식
（ᄌ） ｜주어진조건｜$f(x)+g(x)$ 와 $f(x)-g(x)$ 를 $x+2$ 로 나눈 나머지는 각각 0，4이다．
（O） ｜알고있는것｜다항식 $f(x)$ 가 $x-\alpha$ 로 나누어 떨어지기 위한 필요충분조건은 $f(\alpha)=0$ 이다．

풀

$$
f(x)+g(x)=F(x), f(x)-g(x)=G(x) \text { 로 놓으면 }
$$

$$
\begin{aligned}
\frac{F(-2)=0}{F(-2)} & =f(-2)+g(-2)=0 \\
G(-2) & =f(-2)-g(-2)=4
\end{aligned}
$$

$F(x)$ 는 $x+2$ 로 나누어 멀 어지므로 $F(-2)=0$ 이다．
（ㄱ），（ㄴ）을 연립하여 풀면

$$
f(-2)=2, g(-2)=-2
$$

〈보기〉의 식에 $x=-2$ 를 대입하면

ㄱ． $(-2)+f(-2)=(-2)+2=0$
ㄴ． $(-2)^{2}+f(-2) \cdot g(-2)=4+2 \cdot(-2)=0$
ㄷ． $(-2)+f(g(-2))=(-2)+f(-2)=(-2)+2=0$

이상에서 ᄀ，ᄂ，ᄃ 모두 $x+2$ 로 나누어 떨어진다． 답 ⑤

다항식 $f(x)$ 와 $g(x)$ 를 $x+2$ 로 나는 나머지는 각각 2와－2이다．

---

#### 유제 3-1 `TZ10-05-Y3-1`

##### 문제
$x$ 에 대한 다항식 $x^{4}+a x^{3}+b x^{2}+8 x+13$ 이 $x^{2}+1$ 로 나누어 떨어질 때，유리수 $a, b$ 의 합 $a+b$ 의 값을 구하시오．

##### 풀이
다항식 $x^{4}+a x^{3}+b x^{2}+8 x+13$ 을 $x^{2}+1$ 로 나누었을 때의 몫을 $Q(x)$ 라 하면

$$
x^{4}+a x^{3}+b x^{2}+8 x+13=\left(x^{2}+1\right) Q(x)
$$

위의 식에 $x=i$ 를 대입하면

$$
\begin{aligned}
& 1-a i-b+8 i+13=0 \\
& 14-b+(8-a) i=0
\end{aligned}
$$

$a, b$ 가 유리수이므로 복소수가 서로 같을 조건에 의하여

$$
\begin{aligned}
& 14-b=0,8-a=0 \quad \therefore a=8, b=14 \\
& \therefore a+b=22
\end{aligned}
$$

답 22

**신사고 쌤의 특별한 별해**

$$
\begin{aligned}
x^{4}+a x^{3}+b x^{2}+8 x+13 & =\left(x^{2}+1\right)\left(x^{2}+c x+13\right) \\
& =x^{4}+c x^{3}+14 x^{2}+c x+13
\end{aligned}
$$

으로 놓을 수 있고, 양변의 계수를 비교하면

$$
\begin{aligned}
& a=c, b=14, c=8 \\
& \therefore a+b=8+14=22
\end{aligned}
$$

---

#### 유제 3-2 `TZ10-05-Y3-2`

##### 문제
다음 중 다항식 $x^{2 n}+x^{n}+1$ 이 이차식 $x^{2}-x+1$ 로 나누어 떨어지도록 하는 자연수 $n$ 의 값으로 적당한 것은？
（1） 43
（2） 51
（3） 63
（4） 76
（5） 90

##### 풀이
방정식 $x^{2}-x+1=0$ 의 한 근을 $\alpha$ 라 하면

$$
\alpha^{2}-\alpha+1=0
$$

양변에 $\alpha+1$ 을 곱하면

$$
\begin{aligned}
& (\alpha+1)\left(\alpha^{2}-\alpha+1\right)=0 \quad \therefore \alpha^{3}+1=0 \\
& \therefore \alpha^{3}=-1, \alpha^{6}=1
\end{aligned}
$$

$f(x)=x^{2 n}+x^{n}+1$ 로 놓고 음이 아닌 정수 $k$ 에 대하여

(i) $n=6 k$ 일 때
$$
f(\alpha)=\alpha^{12 k}+\alpha^{6 k}+1=1+1+1=3
$$
(ii) $n=6 k+1$ 일 때
$$
f(\alpha)=\alpha^{12 k+2}+\alpha^{6 k+1}+1=\alpha^{2}+\alpha+1=2 \alpha
$$
(iii) $n=6 k+2$ 일 때
$$
\begin{aligned}
f(\alpha) & =\alpha^{12 k+4}+\alpha^{6 k+2}+1=\alpha^{4}+\alpha^{2}+1 \\
& =-\alpha+\alpha^{2}+1=0
\end{aligned}
$$
(iv) $n=6 k+3$ 일 때
$$
\begin{aligned}
f(\alpha) & =\alpha^{12 k+6}+\alpha^{6 k+3}+1=\alpha^{6}+\alpha^{3}+1 \\
& =1-1+1=1
\end{aligned}
$$
(v) $n=6 k+4$ 일 때
$$
\begin{aligned}
f(\alpha) & =\alpha^{12 k+8}+\alpha^{6 k+4}+1=\alpha^{8}+\alpha^{4}+1 \\
& =\alpha^{2}-\alpha+1=0
\end{aligned}
$$
(vi) $n=6 k+5$ 일 때
$$
\begin{aligned}
f(\alpha) & =\alpha^{12 k+10}+\alpha^{6 k+5}+1=\alpha^{10}+\alpha^{5}+1 \\
& =-\alpha-\alpha^{2}+1=-2 \alpha+2
\end{aligned}
$$

즉, $n=6 k+2$ 또는 $n=6 k+4$ 일 때, $f(\alpha)=0$ 이므로

$$
f(76)=0
$$

답 ④

---

### STEP 3. PERFECT EXERCISE

#### 01. `TZ10-05-P01`

##### 문제
$x^{98}+x-1$ 을 $x^{3}+x$ 로 나눈 나머지를 $R(x)$ 라 할 때, $R(11)$ 의 값은?
(1) 109
(2) 120
(3) 131
(4) 142
(5) 153

##### 정답
③

##### 신사고 쌤의 KEY POINT
$$
\begin{aligned}
& x^{98}+x-1 \\
& =\left(x^{3}+x\right) Q(x)+R(x)
\end{aligned}
$$
가 항등식임을 이용한다.

##### 풀이
$x^{98}+x-1$ 을 $x^{3}+x$ 로 나누었을 때의 몫을 $Q(x)$ 라 하면
$$
\begin{aligned}
x^{98}+x-1 & =\left(x^{3}+x\right) Q(x)+a x^{2}+b x+c \\
& =x\left(x^{2}+1\right) Q(x)+a x^{2}+b x+c
\end{aligned}
$$
위의 식의 양변에 $x=0$ 을 대입하면 $\quad c=-1$
$x=i$ 를 대입하면 $\quad-1+i-1=-a+b i-1$
$\therefore a=1, b=1(\because a, b$ 는 유리수 $)$
따라서 $R(x)=x^{2}+x-1$ 이므로
$$
R(11)=11^{2}+11-1=131
$$
답 ③

---

#### 02. `TZ10-05-P02` (단답형)

##### 문제
$x^{8}+35 x+39$ 가 $x^{2}-x+a$ 로 나누어 떨어질 때, 정수 $a$ 의 값을 구하시오.

##### 정답
3

##### 신사고 쌤의 KEY POINT
다항식 $f(x)$ 가 $g(x)$ 로 나누어 떨어지면 $f(x)=g(x) \cdot Q(x)$ 임 을 이용한다.

##### 풀이
$x^{8}+35 x+39=\left(x^{2}-x+a\right) Q(x)$
방정식 $x^{2}-x+a=0$ 의 두 근의 곱은 $a$ 이고 $a \leqq 0$ 이면 방정식 $x^{2}-x+a=0$ 은 적어도 하나의 양수인 근을 갖는다.
그런데 방정식 $x^{8}+35 x+39=0$ 은 양수인 근을 갖지 않으므로 $\quad a>0$ (ㄱ)의 양변에 $x=0, x=1, x=-1$ 을 각각 대입하면
$$
\begin{aligned}
& 39=a Q(0), 75=a Q(1) \\
& 5=(a+2) Q(-1)
\end{aligned}
$$
(ㄴ)에서 $a$ 는 39와 75의 양의 공약수이므로 $\quad a=1$ 또는 $a=3$ 그런데 $a=1$ 이면 (ㄷ)에서 $Q(-1)$ 은 정수가 아니므로 모순이다.
$$
\therefore a=3
$$
답 3

---

#### 03. `TZ10-05-P03`

##### 문제
임의의 실수 $x$ 에 대하여 다항식 $f(x)$ 가 $f\left(x^{2}+x\right)=x^{2} f(x)+2 x+3$ 을 만 족할 때, 다음 〈보기〉의 설명 중 옳은 것을 모두 고르면?
보기
ㄱ. $f(0)=4$
    ㄴ. 조건을 만족하는 다항식 $f(x)$ 는 2 개이다.
    ㄷ. 다항식 $f(x)$ 를 $x-2$ 로 나눈 나머지는 11이다.
(1) ᄀ
(2) ㄴ
(3) ᄃ
(4) ㄱ, ㄴ
(5) ㄴ, ㄷ

##### 정답
③

##### 신사고 쌤의 KEY POINT
주어진 조건을 이용하여 $f(x)$ 의 차수를 먼저 결정한다.

##### 풀이
다항식 $f(x)$ 의 차수를 $n$ 이라 하면 $f\left(x^{2}+x\right)$ 의 차수는 $2 n$ 이므로
$$
2 n=n+2 \quad \therefore n=2
$$
$f(x)=a x^{2}+b x+c(a \neq 0)$ 로 놓으면
$$
\begin{aligned}
& f\left(x^{2}+x\right)=x^{2} f(x)+2 x+3 \\
& a\left(x^{2}+x\right)^{2}+b\left(x^{2}+x\right)+c=x^{2}\left(a x^{2}+b x+c\right)+2 x+3 \\
& a x^{4}+2 a x^{3}+(a+b) x^{2}+b x+c=a x^{4}+b x^{3}+c x^{2}+2 x+3
\end{aligned}
$$
양변의 계수를 비교하면
$$
\begin{aligned}
& 2 a=b, a+b=c, b=2, c=3 \\
& \therefore a=1, b=2, c=3
\end{aligned}
$$
따라서 $f(x)=x^{2}+2 x+3$ 이다.
    ᄀ. $f(0)=3$
    ㄴ. 조건을 만족하는 $f(x)$ 는 1개뿐이다.
    ㄷ. $f(2)=4+4+3=11$
이상에서 옳은 것은 ㄷ뿐이다. 답 ③

---

#### 04. `TZ10-05-P04` (서술형 주관식)

##### 문제
모든 실수 $x$ 에 대하여 $f(3+x)=f(3-x)$ 를 만족하는 다항식 $f(x)$ 를 $x-5$ 로 나누었을 때의 나머지가 4일 때, 다항식 $f(x)$ 를 $(x-1)(x-5)$ 로 나누었 을 때의 나머지를 구하시오. [6점]

##### 정답
4

##### 신사고 쌤의 KEY POINT
$f(x)$ 를 $(x-1)(x-5)$ 로 나누 었을 때의 나머지의 차수는 일차 이하이어야 한다.

##### 풀이
다항식 $f(x)$ 를 $(x-1)(x-5)$ 로 나누었을 때의 몫을 $Q(x)$, 나머지를 $a x+b$ 라 하면
$$
f(x)=(x-1)(x-5) Q(x)+a x+b
$$
2점

다항식 $f(x)$ 는 $f(3+x)=f(3-x)$ 를 만족하고, $f(5)=4$ 이므로
$$
f(1)=f(5)=4
$$
(ㄱ)에 $x=1, x=5$ 를 각각 대입하면
$$
f(1)=a+b=4, \quad f(5)=5 a+b=4
$$
위의 두 식을 연립하여 풀면
$$
a=0, b=4
$$
따라서 구하는 나머지는 4 이다. 2점 답 4

---

#### 05. `TZ10-05-P05` (서술형 주관식)

##### 문제
세 정수 $a, b, c$ 에 대하여 $a c+b c$ 는 2 의 배수가 아니면 다항식 $x^{3}+a x^{2}+b x+c$ 는 일차식 $x+p$ 를 인수로 갖지 않음을 증명하시오.
(단, $p$ 는 정수이다.) [10점]

##### 정답
풀이 참조

##### 신사고 쌤의 KEY POINT
명제의 결론을 부정하여 가정에 모순이 됨을 보이는 귀류법을 이 용하여 증명한다.

##### 풀이
다항식 $x^{3}+a x^{2}+b x+c$ 가 일차식 $x+p$ 를 인수로 갖는다고 가정하면
1점
$$
\begin{aligned}
x^{3}+a x^{2}+b x+c & =(x+p)\left(x^{2}+q x+r\right) \\
& =x^{3}+(p+q) x^{2}+(p q+r) x+p r
\end{aligned}
$$
로 놓을 수 있다. 2점
양변의 계수를 비교하면
$$
\begin{aligned}
& p+q=a \\
& p q+r=b \\
& p r=c
\end{aligned}
$$
$a c+b c=(a+b) c$ 가 홀수이므로 $a+b$ 와 $c$ 모두 홀수이다. 2점
    (i) $a$ 는 짝수, $b$ 는 홀수, $c$ 는 홀수인 경우
        (ㄷ) 에서 $p r$ 는 홀수이므로 $p$ 와 $r$ 는 모두 홀수이다.
        (ㄱ) 에서 (홀수) $+q=$ (짝수)이므로 $q$ 는 홀수이다.
        (ㄴ) 에서 $p, q, r$ 가 모두 홀수이므로 $p q+r$ 는 짝수이다. 그런데 이것은 $b$ 가 홀수라는 사실에 모순이다. 2점
    (ii) $a$ 는 홀수, $b$ 는 짝수, $c$ 는 홀수인 경우
        (ㄷ) 에서 $p r$ 는 홀수이므로 $p$ 와 $r$ 는 모두 홀수이다.
        (ㄱ) 에서 (홀수) $+q=$ (홀수)이므로 $q$ 는 짝수이다.
        (ㄴ) 에서 $p$ 는 홀수, $q$ 는 짝수, $r$ 는 홀수이므로 $p q+r$ 는 홀수이다. 그런데 이것은 $b$ 가 짝수라는 사실에 모순이다. 2점
따라서 다항식 $x^{3}+a x^{2}+b x+c$ 는 일차식 $x+p$ 를 인수로 갖지 않는다.
-•••••1점
답 풀이 참조

---

## 06 인수분해, 약수와 배수

### 핵심 개념 정리 (TEXT ZIP)

1 인수분해

(1) 여러 개의 문자가 포함된 다항식의 인수분해
    (1) 차수가 가장 낮은 문자에 대하여 내림차순으로 정리한다. ${ }^{(1)}$
    (2) 차수가 모두 같으면 어느 한 문자에 대하여 내림차순으로 정리한다.
(2) 삼차 이상의 다항식 $f(x)$ 의 인수분해
    (i) $f(\alpha)=0$ 을 만족하는 상수 $\alpha$ 의 값 ${ }^{(2)}$ 을 구한다.
    (ii) 조립제법을 이용하여 $f(x)=(x-\alpha) Q(x)$ 의 꼴로 인수분해한다.

2 다항식의 약수와 배수

(1) 다항식 $A$ 가 다항식 $B(B \neq 0)$ 로 나누어 떨어질 때, 즉 $A=B Q$ (Q는 다항식) 일 때, $B$ 를 $A$ 의 약수, $A$ 를 $B$ 의 배수라고 한다.
(2) 최대공약수와 최소공배수 ${ }^{(3)}$
    (1) 두 개 이상의 다항식의 공통인 약수를 공약수라 하고, 공약수 중에서 차수 가 가장 높은 것을 최대공약수(G.C.D.)라 한다.
    (2) 두 개 이상의 다항식의 공통인 배수를 공배수라 하고, 공배수 중에서 차수 가 가장 낮은 것을 최소공배수(L.C.M.)라 한다.

3 최대공약수와 최소공배수의 관계
두 다항식 $A, B$ 의 최대공약수와 최소공배수를 각각 $G, L$ 이라 하면

(1) $A=a G, B=b G$ (단, $a, b$ 는 서로소 ${ }^{(4)}$ )
(2) $L=a b G=a B=b A$
(3) $A B=a b G^{2}=L G$
(4) $A, B$ 의 최대공약수 $G$ 는 $A+B, A-B$ 의 공약수이다.

4 자연수의 양의 약수의 개수와 총합
자연수 $N$ 이 $N=p^{l} q^{m} r^{n}$ ( $p, q, r$ 는 서로 다른 소수, $l, m, n$ 은 자연수)의 꼴 로 소인수분해될 때

(1) $N$ 의 양의 약수의 개수 ${ }^{(5)}:(l+1)(m+1)(n+1)$
(2) $N$ 의 양의 약수의 총합 : $\left(1+p+\cdots+p^{l}\right)\left(1+q+\cdots+q^{m}\right)\left(1+r+\cdots+r^{n}\right)$
(1) 주어진 다항식에서 공통인수 가 되는 다항식을 쉽게 찾기 위해 내림차순으로 정리한다.
(2) $f(\alpha)=0$ 을 만족하는 $\alpha$ 는 $\pm \frac{(f(x) \text { 의 상수항의 약수 })}{(f(x) \text { 의 최고차항의 계수의 약수 })}$ 중에서 찾을 수 있다.
(3) 다항식의 최대공약수, 최소공 배수에서 최대, 최소라는 말은 다항식의 차수에 대한 것이므 로 수의 인수(계수)를 무시할 수 있다.
(4) 상수 이외의 공약수를 갖지 않 는 두 다항식을 서로소라고 한 다.
(5) 양의 약수가 홀수 개인 자연수 는 $1,4,9,16,25, \cdots$ 과 같 은 완전제곱수이다.

문제 해결울 위한 교과서 뛰어넘기

유클리드 호제법
다항식 $A$ 를 다항식 $B$ 로 나누었을 때의 몫이 $Q$, 나머지가 $R$ 이면 두 다항식 $A, B$ 의 최대공 약수는 두 다항식 $B, R$ 의 최대공약수이다.

### STEP 1. WARMING UP

#### 001. `TZ10-06-W01`

##### 문제
가로의 길이, 세로의 길이, 높이가 각각 $a, b, c$ 인 직육면체에서 $a^{3}+b^{3}+c^{3}=3 a b c$ 가

인수분해 가로의 길이, 세로의 길이, 높이가 각각 $a, b, c$ 인 직육면체에서 $a^{3}+b^{3}+c^{3}=3 a b c$ 가 성립하고, 직육면체의 겉넓이는 54 라고 한다. 이 직육면체의 부피를 구하시오.

##### 풀이
$a^{3}+b^{3}+c^{3}-3 a b c=0$ 이므로
$$
(a+b+c)\left(a^{2}+b^{2}+c^{2}-a b-b c-c a\right)=0
$$
$a+b+c \neq 0$ 이므로
$$
\begin{aligned}
& a^{2}+b^{2}+c^{2}-a b-b c-c a=0 \\
& 2 a^{2}+2 b^{2}+2 c^{2}-2 a b-2 b c-2 c a=0 \\
& (a-b)^{2}+(b-c)^{2}+(c-a)^{2}=0 \\
& \therefore a=b=c
\end{aligned}
$$
이 직육면체의 겉넓이가 54이므로
$$
2(a b+b c+c a)=54
$$
(ㄱ),(ㄴ)에서 $\quad 6 a^{2}=54 \quad \therefore a=3(\because a>0)$
따라서 구하는 직육면체의 부피는
$$
3^{3}=27
$$
답 27

---

#### 002. `TZ10-06-W02`

##### 문제
세 실수 $x, y, z$ 에 대하여 $[x, y, z]=(x-y)(x-z)$ 로 정의할 때, 다음 중 $[x, y, z]+[y, z, x]+[z, x, y]=0$ 이기 위한 필요충분조건은?
(1) $x^{2}+y^{2}+z^{2}=0$
(2) $x y z=0$
(3) $x+y+z=0$
(4) $x y+y z+z x=0$
(5) $x=y=z$

##### 풀이
$[x, y, z]+[y, z, x]+[z, x, y]=0$ 에서
$$
\begin{aligned}
& \begin{aligned}
& (x-y)(x-z) \\
& +(y-z)(y-x) \\
& +(z-x)(z-y)=0
\end{aligned} \\
& x^{2}+y^{2}+z^{2}-x y-y z-z x=0 \\
& 2 x^{2}+2 y^{2}+2 z^{2}-2 x y-2 y z-2 z x=0 \\
& (x-y)^{2}+(y-z)^{2}+(z-x)^{2}=0 \\
& \therefore x=y=z
\end{aligned}
$$
답 ⑤

---

#### 003. `TZ10-06-W03`

##### 문제
이차항의 계수가 1인 두 이차식의 최대공약수가 $x+3$ 이고, 최소공배수가 $x^{3}+4 x^{2}+x-6$ 일 때, 두 이차식의 합은?
(1) $2 x^{2}+7 x-3$
(2) $2 x^{2}+7 x$
(3) $2 x^{2}+7 x+3$
(4) $2 x^{2}+5 x$
(5) $2 x^{2}+5 x+3$

최대공약수와 최소공배수

##### 풀이
최대공약수가 $x+3$ 이므로 두 이차식은
$$
(x+3)(x+a),(x+3)(x+b)
$$
로 놓을 수 있고, 최소공배수가
$$
\begin{aligned}
x^{3}+4 x^{2}+x-6 & =(x+3)\left(x^{2}+x-2\right) \\
& =(x+3)(x+2)(x-1)
\end{aligned}
$$
이므로 구하는 두 이차식은
$$
(x+3)(x+2),(x+3)(x-1)
$$
따라서 두 이차식의 합은
$$
\begin{aligned}
& (x+3)(x+2)+(x+3)(x-1) \\
= & (x+3)\{(x+2)+(x-1)\} \\
= & (x+3)(2 x+1) \\
= & 2 x^{2}+7 x+3
\end{aligned}
$$
답 ③

---

#### 004. `TZ10-06-W04`

##### 문제
다음 조건을 모두 만족하는 자연수 $n$ 을 구하시오.

자연수의 양의 약수의 개수

(가) $n$ 은 60 의 약수이다.
(나) $n$ 은 비가 $3: 7$ 인 두 자연수의 합이다.
(다) $n$ 의 양의 약수의 개수는 6이다.

##### 풀이
(나)에서 두 자연수를 $3 k, 7 k$ ( $k$ 는 자연수)로 놓으면
$$
n=3 k+7 k=10 k
$$
즉, $n$ 은 10의 배수이고 (가)에서 60의 약수이므로
$$
n=10,20,30,60
$$
이 때, (다)에서 $n$ 의 양의 약수의 개수가 6 이므로
$$
n=20
$$
답 20

---

#### 005. `TZ10-06-W05`

##### 문제
임의의 자연수 $n$ 에 대하여 $n$ 의 양의 약수들의 총합을 $f(n)$ 이라 하자. 예를 들면 $f(3)=4, f(4)=7$ 이다. 다음 〈보기〉 중 옳은 것을 모두 고르면?
자연수의 양의 약수의 총합

복 ㄱ. $f(10)=18$

ㄴ. $f(n)=n+1$ 이면 $n$ 은 소수이다.
ㄷ. 임의의 자연수 $m, n$ 에 대하여 $f(m n)=f(m) f(n)$ 이다.

(1) ᄀ
(2) ㄴ
(3) ㄱ, ㄴ
(4) ㄴ, ㄷ
(5) ㄱ, ㄴ, ㄷ

##### 풀이
ㄱ. 10의 양의 약수는 1, 2, 5, 10이므로
$$
f(10)=1+2+5+10=18
$$
    ㄴ. $f(n)=n+1$ 이면 $n$ 의 양의 약수가 1 과 $n$ 뿐이 므로 $n$ 은 소수이다.
    ㄷ. [반례] $m=2, n=4$ 이면 $m n=8$ 이고
$$
\begin{aligned}
& f(8)=1+2+4+8=15 \\
& f(2)=1+2=3 \\
& f(4)=1+2+4=7 \\
& \therefore f(8) \neq f(2) f(4)
\end{aligned}
$$
이상에서 옳은 것은 ᄀ, ᄂ이다.
답 ③

---

### STEP 2. MAIN TRAINING

#### 예제 1 인수분해 `TZ10-06-E1`

다항식 $x^{2}-x y-6 y^{2}+x+k y-2$ 가 $x, y$ 에 대한 두 일차식의 곱으로 인수분해되도록 하는 모든 실수 $k$ 의 값의 합은?
(1) -2
(2) -1
(3) 0
(4) 1
(5) 2

(ㄱ) |구하는것은 | 모든 실수 $k$ 의 값의 합
저 |주어진조건| $x^{2}-x y-6 y^{2}+x+k y-2$ 가 $x, y$ 에 대한 두 일차식의 곱으로 인수분해된다.
01 알고있는것| 문자가 여러 개인 다항식의 인수분해에서 모든 문자의 차수가 같으면 어느 한 문자에 대하여 내림차순으 로 정리한다.

다항식 $x^{2}-x y-6 y^{2}+x+k y-2$ 가 두 일차식의 곱으로 인수분해된다 는 것은 방정식 $x^{2}-x y-6 y^{2}+x+k y-2=0$ 의 해가 두 개의 직선을 나 타낸다는 의미이므로 주어진 식을 $x$ 에 대하여 내림차순으로 정리하면

$$
\begin{aligned}
& x^{2}-(y-1) x-\left(6 y^{2}-k y+2\right)=0 \\
& \therefore x=\frac{y-1 \pm \sqrt{(y-1)^{2}+4\left(6 y^{2}-k y+2\right)}}{2}
\end{aligned}
$$

근호 안의 식 $(y-1)^{2}+4\left(6 y^{2}-k y+2\right)$, 즉 $25 y^{2}-(4 k+2) y+9$ 가 완
전제곱식이 되어야 하므로

$$
\begin{aligned}
& 25 y^{2}-(4 k+2) y+9=(5 y \pm 3)^{2} \\
& 4 k+2= \pm 30 \quad \therefore k=7 \text { 또는 } k=-8
\end{aligned}
$$

근호 안의 식이 완전제곱식이
되어야 근호를 없앨 수 있다.
따라서 모든 $k$ 의 값의 합은 -1 이다. 답 ②

밥 $x=\frac{y-1 \pm \sqrt{(y-1)^{2}+4\left(6 y^{2}-k y+2\right)}}{2}$ 에서 $x=\frac{y-1 \pm \sqrt{A^{2}}}{2}$ 이면 $2 x=y-1 \pm A$ 이므로 다항식 $x^{2}-x y-6 y^{2}+x+k y-2$ 는

$$
\frac{1}{4}(2 x-y+1+A)(2 x-y+1-A)
$$

로 인수분해된다.

---

#### 유제 1-1 `TZ10-06-Y1-1`

##### 문제
$x$ 에 대한 다항식 $x^{5}+x+1$ 을 인수분해하면 $\left(x^{2}+a x+b\right)\left(x^{3}+c x^{2}+d x+e\right)$ 일 때, $a+b+c+d+e$ 의 값을 구하시오.

##### 풀이
$x^{5}+x+1=x^{5}-x^{2}+x^{2}+x+1$

$$
\begin{aligned}
= & x^{2}\left(x^{3}-1\right)+\left(x^{2}+x+1\right) \\
= & x^{2}(x-1)\left(x^{2}+x+1\right) \\
& +\left(x^{2}+x+1\right) \\
= & \left(x^{2}+x+1\right)\left(x^{3}-x^{2}+1\right)
\end{aligned}
$$

인수분해한 식과 $\left(x^{2}+a x+b\right)\left(x^{3}+c x^{2}+d x+e\right)$ 가 일치해야 하므로

$$
\begin{aligned}
& a=1, b=1, c=-1, d=0, e=1 \\
& \therefore a+b+c+d+e=2
\end{aligned}
$$

답 2

---

#### 유제 1-2 `TZ10-06-Y1-2`

##### 문제
세 실수 $a, b, c$ 에 대하여 $[a, b, c]=a^{2}(b-c)$ 로 정의할 때,$[a, b, c]-[b, a, c]+[c, a, b]$ 를 인수분해하시오.

##### 풀이
$[a, b, c]-[b, a, c]+[c, a, b]$

$$
\begin{aligned}
& =a^{2}(b-c)-b^{2}(a-c)+c^{2}(a-b) \\
& =a^{2}(b-c)-a b^{2}+b^{2} c+a c^{2}-b c^{2} \\
& =a^{2}(b-c)-a(b+c)(b-c)+b c(b-c) \\
& =(b-c)\{a(a-b)-c(a-b)\} \\
& =(b-c)(a-b)(a-c)
\end{aligned}
$$

답 $(a-b)(b-c)(a-c)$

---

#### 예제 2 최대공약수 `TZ10-06-E2`

두 다항식 $x^{3}+5 x^{2}+a x, x^{3}+6 x^{2}+b x+6$ 의 최대공약수가 $x$ 에 대한 이차식일 때, 두 상수 $a, b$ 의 합 $a+b$ 의 값은?
(1) 12
(2) 14
(3) 15
(4) 17
(5) 18
(ㄱ) |구하는것은| $a+b$ 의 값
(ㅈ) |주어진조건| 두 다항식 $x^{3}+5 x^{2}+a x, x^{3}+6 x^{2}+b x+6$ 의 최대공약수가 $x$ 에 대한 이차식이다.
⊙ |알고있는것| 두 다항식의 최대공약수는 두 다항식의 합과 차의 공약수이다.

$$
x^{3}+5 x^{2}+a x \quad \cdots \cdots(ㄱ), \quad x^{3}+6 x^{2}+b x+6
$$

(ㄴ)-(ㄱ)을 하면

$$
x^{2}+(b-a) x+6
$$

(ㄱ)+(ㄴ)을 하면

$$
2 x^{3}+11 x^{2}+(a+b) x+6
$$

두 다항식 $A=a G, B=b G$ ( $a, b$ 는 서로소)라 하면

$$
\begin{aligned}
& A+B=G(a+b) \\
& A-B=G(a-b)
\end{aligned}
$$

이므로 $G$ 는 $A+B, A-B$ 의 공약수이다.
이 때, (ㄱ), (ㄴ)의 최대공약수가 이차식이므로 (ㄷ)이 (ㄱ), (ㄴ)의 최대공약수 이고, (ㄷ)은 (ㄹ)의 약수이다. 즉,

$$
2 x^{3}+11 x^{2}+(a+b) x+6=\left\{x^{2}+(b-a) x+6\right\}(2 x+1)
$$

양변의 계수를 비교하면

$$
\begin{array}{ll}
1+2(b-a)=11 \text { 에서 } & b-a=5 \\
b-a+12=a+b \text { 에서 } & 2 a=12
\end{array}
$$

따라서 $a=6, b=11$ 이므로

$$
a+b=17
$$

답 ④

---

#### 유제 2-1 `TZ10-06-Y2-1`

##### 문제
두 다항식 $x^{3}+a x^{2}+a x+2, x^{3}+x^{2}-a x-2$ 의 최대공약수가 $x$ 에 대한 일차식일 때, 정수 $a$ 의 값을 구하시오.

##### 풀이
$x^{3}+a x^{2}+a x+2$

$$
x^{3}+x^{2}-a x-2
$$

(ㄱ)-(ㄴ)을 하면

$$
(a-1) x^{2}+2 a x+4
$$

(ㄱ)+(ㄴ)을 하면

$$
2 x^{3}+(a+1) x^{2}=x^{2}(2 x+a+1)
$$

이 때, (ㄱ), (ㄴ)의 최대공약수는 (ㄷ), (ㄹ)의 공약수이므로 (ㄷ)은 $2 x+a+1$ 을 인수로 갖는다. 즉, $x=-\frac{a+1}{2}$ 이 므로

$$
\begin{aligned}
& (a-1) \cdot \frac{(a+1)^{2}}{4}+2 a \cdot\left(-\frac{a+1}{2}\right)+4=0 \\
& a^{3}-3 a^{2}-5 a+15=0, \quad\left(a^{2}-5\right)(a-3)=0
\end{aligned}
$$

---

#### 유제 2-2 `TZ10-06-Y2-2`

##### 문제
두 다항식 $x^{3}+a x+b, 4 x^{2}+a$ 의 최대공약수가 $x$ 에 대한 일차식일 때, 상수 $a, b$ 에 대 하여 $\left(\frac{a}{4}\right)^{3}+\left(\frac{b}{3}\right)^{2}$ 의 값은?
(1) -2
(2) -1
(3) 0
(4) 1
(5) 2

##### 풀이
> *(원본 해설 OCR에서 풀이가 누락되었습니다.)*

---

### STEP 3. PERFECT EXERCISE

#### 01. `TZ10-06-P01`

##### 문제
$\frac{235^{3}+1}{234 \times 235+1}$ 의 값은?
(1) 233
(2) 236
(3) 238
(4) 240
(5) 241

##### 정답
②

##### 신사고 쌤의 KEY POINT
치환을 이용하여 주어진 식을 인 수분해한다.

##### 풀이
$235=a$ 로 놓으면
$$
\begin{aligned}
\frac{235^{3}+1}{234 \times 235+1} & =\frac{a^{3}+1}{(a-1) a+1}=\frac{(a+1)\left(a^{2}-a+1\right)}{a^{2}-a+1} \\
& =a+1=236
\end{aligned}
$$
답 ②

---

#### 02. `TZ10-06-P02` (단답형)

##### 문제
실수 $x, y, z$ 에 대하여
$$
\begin{aligned}
& 4(x-y)^{2}+4(y-z)^{2}+4(z-x)^{2} \\
= & (x+y-2 z)^{2}+(y+z-2 x)^{2}+(z+x-2 y)^{2}
\end{aligned}
$$
이 성립할 때, $\frac{(y z+1)\left(x^{2}+3\right)}{(x z+3)\left(z^{2}+1\right)}$ 의 값을 구하시오.

##### 정답
1

##### 신사고 쌤의 KEY POINT
식이 복잡할 때는 치환을 이용한 다.

##### 풀이
$x-y=a, y-z=b, z-x=c$ 라 하면
$$
\begin{aligned}
& x+y-2 z=y-z-(z-x)=b-c \\
& y+z-2 x=(z-x)-(x-y)=c-a \\
& z+x-2 y=(x-y)-(y-z)=a-b
\end{aligned}
$$
이므로 주어진 식은 $\quad 4 a^{2}+4 b^{2}+4 c^{2}=(b-c)^{2}+(c-a)^{2}+(a-b)^{2}$
$$
\begin{aligned}
& (a+b)^{2}+(b+c)^{2}+(c+a)^{2}=0 \\
& a+b=0, b+c=0, c+a=0
\end{aligned}
$$
이 때, $a=b=c=0$ 이므로 $\quad x=y=z$
$$
\therefore \frac{(y z+1)\left(x^{2}+3\right)}{(x z+3)\left(z^{2}+1\right)}=\frac{\left(x^{2}+1\right)\left(x^{2}+3\right)}{\left(x^{2}+3\right)\left(x^{2}+1\right)}=1
$$
답 1

---

#### 03. `TZ10-06-P03`

##### 문제
$\sqrt{206 \cdot 207 \cdot 208 \cdot 209+1}$ 을 5 로 나누었을 때의 나머지는?
(1) 0
(2) 1
(3) 2
(4) 3
(5) 4

##### 정답
①

##### 신사고 쌤의 KEY POINT
$206=x$ 로 놓고 주어진 수의 근 호 안을 인수분해한다.

##### 풀이
$206=x$ 로 놓으면
$($ 주어진 식 $)=\sqrt{x(x+1)(x+2)(x+3)+1}$
$$
=\sqrt{\left(x^{2}+3 x\right)\left(x^{2}+3 x+2\right)+1}
$$
$x^{2}+3 x=X$ 로 놓으면 $X+1>0(\because x>0)$ 이므로
$$
\begin{aligned}
& \sqrt{X(X+2)+1}=\sqrt{(X+1)^{2}}=X+1 \\
& \therefore X+1=x^{2}+3 x+1=206^{2}+3 \cdot 206+1 \\
& \quad=(205+1)^{2}+3(205+1)+1 \\
& \quad=205^{2}+2 \cdot 205+1+3 \cdot 205+3+1 \\
& \quad=205^{2}+5 \cdot 205+5 \\
& \quad=5(41 \cdot 205+205+1)
\end{aligned}
$$
따라서 주어진 식을 5 로 나눈 나머지는 0 이다. 답 (1)

---

#### 04. `TZ10-06-P04`

##### 문제
두 다항식 $A, B$ 의 최대공약수와 최소공배수를 각각 $G, L$ 이라 할 때, $(A, B)=G,[A, B]=L$ 로 나타내기로 하자. 이 때, $\left[\left(A B, B^{2}\right),\left(A^{2}, B^{2}\right)\right]$ 을 간단히 하면?
(1) $A L$
(2) $B L$
(3) $A G$
(4) $B G$
(5) $L G$

##### 정답
④

##### 신사고 쌤의 KEY POINT
$A=a G, B=b G$ 라 할 때
$L=a b G$ (단, $a, b$ 는 서로소)

##### 풀이
두 다항식 $A, B$ 를 $A=a G, B=b G$ ( $a, b$ 는 서로소)로 놓으면
$$
\begin{aligned}
A B=a b G^{2}, B^{2}=b^{2} G^{2}, A^{2} & =a^{2} G^{2} \\
\therefore\left[\left(A B, B^{2}\right),\left(A^{2}, B^{2}\right)\right] & =\left[b G^{2}, G^{2}\right]=b G^{2}=b G \cdot G \\
& =B G
\end{aligned}
$$
답 ④

---

#### 05. `TZ10-06-P05`

##### 문제
한 장의 신문지가 있다. 이 신문지를 적당한 크기의 6 조각으로 나눈다. 6 조각 중 몇 개를 각각 6 조각으로 나눈다. 이와 같은 방법으로 신문지를 계속 적당 한 크기의 6조각으로 나눌 때, 다음 중 나누어진 전체 조각의 개수가 될 수 있 는 것은?
(1) 561
(2) 723
(3) 854
(4) 922
(5) 990

##### 정답
①

##### 신사고 쌤의 KEY POINT
신문지 조각의 개수의 성질을 파 악한다.

##### 풀이
처음 6 개의 조각 중 $k$ 개를 6 개의 조각으로 나눌 때, 전체 조각의 개수는
$$
(6-k)+6 k=5 k+6=5(k+1)+1
$$
$(6-k)$ 개의 조각 중 $m$ 개를 택하고, $6 k$ 개의 조각 중에서 $n$ 개를 택하여 각각 6개의 조각으로 나눌 때, 전체 조각의 개수는
$$
\begin{aligned}
(6-k-m)+(6 k-n)+6(m+n) & =5 k+5 m+5 n+6 \\
& =5(k+m+n+1)+1
\end{aligned}
$$
따라서 이와 같은 방법으로 계속 조각을 낼 때 전체 조각의 개수는 5로 나누었을 때의 나머지가 1 인 수가 되므로 전체 조각의 개수가 될 수 있는 것은 561 이다. 답 ①

---

#### 06. `TZ10-06-P06`

##### 문제
자연수 $n$ 의 일의 자리의 숫자를 $R(n)$ 이라 할 때, 다음 〈보기> 중 옳은 것을 모두 고르면? (단, $a, b$ 는 자연수이다.)
보기 ㄱ. $R(a+b)=R(R(a)+R(b))$
ᄂ. $R(a b)=R(R(a) \cdot R(b))$
ᄃ. $R\left(a^{5}\right)=R(a)$
(1) ᄀ
(2) ㄱ, ㄴ
(3) ㄱ, ㄷ
(4) ㄴ,ㄷ
(5) ᄀ, ᄂ, ᄃ

##### 정답
⑤

##### 신사고 쌤의 KEY POINT
$R(n)$ 의 규칙을 찾는다.

##### 풀이
$R(a)=x, R(b)=y$ 라 하면
    ㄱ. (i) $x+y<10$ 일 때
$$
R(a+b)=x+y, R(R(a)+R(b))=R(x+y)=x+y
$$
        (ii) $x+y \geqq 10$ 일 때
$$
R(a+b)=x+y-10, R(R(a)+R(b))=R(x+y)=x+y-10
$$
ᄂ. (i) $x y<10$ 일 때
$$
R(a b)=x y, R(R(a) \cdot R(b))=R(x y)=x y
$$

    (ii) $x y \geqq 10$ 일 때 $\quad R(a b)=x y-10 n$ ( $n$ 은 자연수)
$R(R(a) \cdot R(b))=R(x y)=x y-10 n(n$ 은 자연수 $)$
ㄷ. $R(0)=0, R\left(1^{5}\right)=1, R\left(2^{5}\right)=2, \cdots, R\left(9^{5}\right)=9$
이상에서 ᄀ, ᄂ, ᄃ 모두 옳다. 답 ⑤

---

#### 07. `TZ10-06-P07` (서술형 주관식)

##### 문제
18000 의 모든 양의 약수의 곱이 $2^{a} 3^{b} 5^{c}$ 일 때, 세 자연수 $a, b, c$ 의 합 $a+b+c$ 의 값을 구하시오. [8점]

##### 정답
270

##### 신사고 쌤의 KEY POINT
자연수 $N$ 이
$N=p^{a} q^{b}(p, q$ 는 서로 다른 소수 $)$ 일 때, $N$ 의 양의 약수의 개수는
$$
(a+1)(b+1)
$$

##### 풀이
$18000=2^{4} \times 3^{2} \times 5^{3} \quad \cdots \cdots$ 1점
이므로 18000 의 약수 중 $2^{1}, 2^{2}, 2^{3}, 2^{4}$ 이 곱해진 것이 각각 $(2+1)(3+1)=12$ (개)씩 있다.
같은 방법으로 $3^{1}, 3^{2}$ 이 곱해진 것이 각각 $(4+1)(3+1)=20$ (개)씩, $5^{1}, 5^{2}, 5^{3}$ 이 곱해진 것이 각각 $(4+1)(2+1)=15$ (개)씩 있다. 3점 따라서 구하는 약수의 곱은
$$
\begin{aligned}
& \left(2^{1}\right)^{12} \cdot\left(2^{2}\right)^{12} \cdot\left(2^{3}\right)^{12} \cdot\left(2^{4}\right)^{12} \cdot\left(3^{1}\right)^{20} \cdot\left(3^{2}\right)^{20} \cdot\left(5^{1}\right)^{15} \cdot\left(5^{2}\right)^{15} \cdot\left(5^{3}\right)^{15} \\
= & \left(2^{1+2+3+4}\right)^{12} \cdot\left(3^{1+2}\right)^{20} \cdot\left(5^{1+2+3}\right)^{15}=2^{120} \cdot 3^{60} \cdot 5^{90} \quad \cdots \cdots \text { 3점 } \\
& \therefore a+b+c=120+60+90=270 \quad \text { 답 } 270 \text { 1점 }
\end{aligned}
$$
1점 답 270

---

#### 08. `TZ10-06-P08` (서술형 주관식)

##### 문제
다항식 $x^{8}+x+1$ 을 정수의 범위에서 인수분해하면 6차식인 $f(x)$ 와 2차식 인 $g(x)$ 의 곱으로 나타난다. 이 때, $f(2)$ 의 값을 구하시오. [6점]

##### 정답
37

##### 신사고 쌤의 KEY POINT
주어진 식을 적당히 변형하여 공 통부분을 찾는다.

##### 풀이
$x^{8}+x+1=\left(x^{8}-x^{5}\right)+\left(x^{5}-x^{2}\right)+x^{2}+x+1$
$$
\begin{aligned}
& =x^{5}\left(x^{3}-1\right)+x^{2}\left(x^{3}-1\right)+\left(x^{2}+x+1\right) \\
& =x^{5}(x-1)\left(x^{2}+x+1\right)+x^{2}(x-1)\left(x^{2}+x+1\right)+x^{2}+x+1 \\
& =\left(x^{2}+x+1\right)\left(x^{6}-x^{5}+x^{3}-x^{2}+1\right) \quad \cdots \cdots \text { 3점 }
\end{aligned}
$$
3점
이므로 $\quad f(x)=x^{6}-x^{5}+x^{3}-x^{2}+1$ 1점
$$
\therefore f(2)=2^{6}-2^{5}+2^{3}-2^{2}+1=37
$$
2점 답 37

---

## 07 유리식과 무리식

### 핵심 개념 정리 (TEXT ZIP)

1 유리식의 연산 ${ }^{(1)}$
다항식 $A, B, C, D(B \neq 0, C \neq 0, D \neq 0)$ 에 대하여

(1) $\frac{A}{C} \pm \frac{B}{C}=\frac{A \pm B}{C}, \frac{A}{C} \pm \frac{B}{D}=\frac{A D \pm B C}{C D}$ (복부호 동순)
(2) $\frac{A}{B} \times \frac{C}{D}=\frac{A C}{B D}, \frac{A}{B} \div \frac{C}{D}=\frac{A}{B} \times \frac{D}{C}=\frac{A D}{B C}$

2 비례식의 성질
(1) $a: b=c: d$, 즉 $\frac{a}{b}=\frac{c}{d}^{\text {(2) }}$ 일 때, 다음이 성립한다.

$$
\frac{a+b}{b}=\frac{c+d}{d}, \frac{a-b}{b}=\frac{c-d}{d}, \frac{a+b}{a-b}=\frac{c+d}{c-d} \text { (단, (분모) } \neq 0 \text { ) }
$$

(2) $\frac{a}{b}=\frac{c}{d}=\frac{e}{f}=\frac{a+c+e}{b+d+f}=\frac{p a+q c+r e}{p b+q d+r f}$ (단, (분모) $\neq 0$ )

3 제곱근의 성질
(1) $\sqrt{a^{2}}=|a|$
(2) ${\sqrt[3]{a^{3}}=a^{(4)}}$
(3) $a>0, b>0$ 일 때 $\quad \sqrt{a} \sqrt{b}=\sqrt{a b}, \frac{\sqrt{a}}{\sqrt{b}}=\sqrt{\frac{a}{b}}$
(4) $=\left\{\begin{aligned} a & (a \geqq 0) \\ -a & (a<0)\end{aligned}\right.$
(4) $a \leqq 0, b \leqq 0$ 일 때 $\quad \sqrt{a} \sqrt{b}=-\sqrt{a b}$
(5) $a \geqq 0, b<0$ 일 때 $\frac{\sqrt{a}}{\sqrt{b}}=-\sqrt{\frac{a}{b}}$

4 이중근호의 변형 ${ }^{(5)}$
두 양수 $a, b(a>b)$ 에 대하여
$\sqrt{a+b \pm 2 \sqrt{a b}}=\sqrt{a} \pm \sqrt{b}$ (복부호 동순)

5 무리수가 서로 같을 조건
$a, b, c, d$ 가 유리수이고, $\sqrt{m}$ 이 무리수일 때

(1) $a+b \sqrt{m}=0 \Longleftrightarrow a=0, b=0$
(2) $a+b \sqrt{m}=c+d \sqrt{m} \Longleftrightarrow a=c, b=d$
(1) (i) $\frac{\frac{A}{B}}{C}=\frac{A}{B C}$
    (ii) $\frac{A}{\frac{B}{C}}=\frac{A C}{B}$
    (iii) $\frac{\frac{A}{B}}{\frac{C}{D}}=\frac{A D}{B C}$
(2) 비례식 $a: b=c: d$ 가 주어 질 때는
$$
\frac{a}{b}=\frac{c}{d}=k \text { ( } k \text { 는 상수) }
$$
로 놓고 계산한다.
(3) 이 비례식을 '가비의 리'라고 한다. 이 식은 $b+d+f=0$ 일 때는 이용할 수 없다.
(4) $n$ 이 자연수일 때
$$
\left\{\begin{array}{l}
\sqrt[2 n]{a^{2 n}}=|a| \\
\sqrt[2 n+1]{a^{2 n+1}}=a
\end{array}\right.
$$
(5) 이중근호 $\sqrt{A \pm 2 \sqrt{B}}$ 는 합이 $A$, 곱이 $B$ 인 두 양수를 구하여
$$
\sqrt{(\text { 큰 수 })} \pm \sqrt{(\text { 작은 수 })}
$$
(복부호 동순) 와 같이 변형한다.

문제 해결을 위한 교과서 뛰어넘기

분수식의 변형

(1) $\frac{k}{A B}=\frac{k}{B-A}\left(\frac{1}{A}-\frac{1}{B}\right)$ (단, $A \neq B$ )
(2) $\frac{k}{A B C}=\frac{k}{C-A}\left(\frac{1}{A B}-\frac{1}{B C}\right)$ (단, $A \neq C$ )

### STEP 1. WARMING UP

#### 001. `TZ10-07-W01`

##### 문제
$\frac{41}{15}=a+\frac{1}{b+\frac{1}{c+\frac{1}{d+\frac{1}{e}}}}$ 일 때, 자연수 $a, b, c, d, e$ 의 합 $a+b+c+d+e$ 의 값
유리식의 연산
을 구하시오.

##### 풀이
$$
\begin{aligned}
& \frac{41}{15}=2+\frac{11}{15}=2+\frac{1}{\frac{15}{11}} \\
&=2+\frac{1}{1+\frac{4}{11}}=2+\frac{1}{1+\frac{1}{\frac{11}{4}}} \\
&=2+\frac{1}{1+\frac{1}{2+\frac{3}{4}}}=2+\frac{1}{1+\frac{1}{2+\frac{1}{\frac{4}{3}}}} \\
&=2+\frac{1}{1+\frac{1}{2+\frac{1}{1+\frac{1}{3}}}} \\
& \therefore a+b+c+d+e=2+1+2+1+3 \\
& \quad=9
\end{aligned}
$$
답 9

---

#### 002. `TZ10-07-W02`

##### 문제
$\frac{2}{4 x^{2}-1}+\frac{2}{4 x^{2}+8 x+3}+\frac{2}{4 x^{2}+16 x+15}+\frac{2}{4 x^{2}+24 x+35}$ 를 간단히 하시오.
유리식의 연산

##### 풀이
$$
\begin{aligned}
& \frac{2}{4 x^{2}-1}+\frac{2}{4 x^{2}+8 x+3}+\frac{2}{4 x^{2}+16 x+15} \\
+ & \frac{2}{4 x^{2}+24 x+35} \\
= & \frac{2}{(2 x-1)(2 x+1)}+\frac{2}{(2 x+1)(2 x+3)} \\
& +\frac{2}{(2 x+3)(2 x+5)}+\frac{2}{(2 x+5)(2 x+7)} \\
= & \left(\frac{1}{2 x-1}-\frac{1}{2 x+1}\right)+\left(\frac{1}{2 x+1}-\frac{1}{2 x+3}\right) \\
& +\left(\frac{1}{2 x+3}-\frac{1}{2 x+5}\right)+\left(\frac{1}{2 x+5}-\frac{1}{2 x+7}\right) \\
= & \frac{1}{2 x-1}-\frac{1}{2 x+7} \\
= & \frac{(2 x+7)-(2 x-1)}{(2 x-1)(2 x+7)} \quad \text { 답 } \frac{8}{4 x^{2}+12}- \\
= & \frac{8}{4 x^{2}+12 x-7} \quad-7
\end{aligned}
$$
답 $\frac{8}{4 x^{2}+12-7}$

---

#### 003. `TZ10-07-W03`

##### 문제
$3 x=2 y$ 일 때, $\frac{x^{2}+y^{2}}{(x+y)^{2}}$ 의 값은? (단, $x y \neq 0$ )
비례식의 성질
(1) $\frac{3}{5}$
(2) $\frac{4}{5}$
(3) $\frac{9}{25}$
(4) $\frac{11}{25}$
(5) $\frac{13}{25}$

##### 풀이
$3 x=2 y$ 에서 $\frac{x}{2}=\frac{y}{3}=k(k \neq 0)$ 로 놓으면
$$
\begin{aligned}
& x=2 k, y=3 k \\
& \therefore \frac{x^{2}+y^{2}}{(x+y)^{2}}=\frac{4 k^{2}+9 k^{2}}{(2 k+3 k)^{2}}=\frac{13}{25}
\end{aligned}
$$
답 ⑤

---

#### 004. `TZ10-07-W04`

##### 문제
$\frac{\sqrt{x+7}}{\sqrt{x-5}}=-\sqrt{\frac{x+7}{x-5}}$ 을 만족하는 정수 $x$ 의 개수는?
제곱근의 성질
(1) 10
(2) 11
(3) 12
(4) 13
(5) 14

##### 풀이
$\frac{\sqrt{x+7}}{\sqrt{x-5}}=-\sqrt{\frac{x+7}{x-5}}$ 에서
$x+7 \geqq 0, x-5<0$ 이므로 $\quad-7 \leqq x<5$
따라서 정수 $x$ 는 -7, -6, -5, ⋯, 4의 12개이 다. 답 ③

---

#### 005. `TZ10-07-W05`

##### 문제
이중근호의 변형 무리수가 서로 같을 조건

실수 $x$ 에 대하여 $\{x\}$ 를 $\{x\}=x-[x]$ 로 정의하자. $x=\sqrt{2+\sqrt{3}}+\sqrt{2-\sqrt{3}}$ 일 때, $[x]+\frac{a}{\{x\}}=b+3 \sqrt{6}$ 이 성립하도록 하는 정수 $a, b$ 의 합 $a+b$ 의 값은?
(단, $[x]$ 는 $x$ 보다 크지 않은 최대의 정수이다.)
(1) 6
(2) 8
(3) 10
(4) 12
(5) 14

##### 풀이
$$
\begin{aligned}
x & =\sqrt{2+\sqrt{3}}+\sqrt{2-\sqrt{3}} \\
& =\frac{\sqrt{4+2 \sqrt{3}}}{\sqrt{2}}+\frac{\sqrt{4-2 \sqrt{3}}}{\sqrt{2}} \\
& =\frac{\sqrt{3}+1}{\sqrt{2}}+\frac{\sqrt{3}-1}{\sqrt{2}} \\
& =\frac{2 \sqrt{3}}{\sqrt{2}}=\sqrt{6}
\end{aligned}
$$
이므로 $\quad[x]=2,\{x\}=\sqrt{6}-2$
따라서 주어진 등식은
$$
\begin{aligned}
& 2+\frac{a}{\sqrt{6}-2}=b+3 \sqrt{6} \\
& 2+\frac{a(\sqrt{6}+2)}{(\sqrt{6}-2)(\sqrt{6}+2)}=b+3 \sqrt{6} \\
& 2+\frac{a}{2} \sqrt{6}+a=b+3 \sqrt{6}
\end{aligned}
$$
$a, b$ 가 정수이므로 $\quad 2+a=b, \frac{a}{2}=3$
$$
\begin{aligned}
& \therefore a=6, b=8 \\
& \therefore a+b=14
\end{aligned}
$$
답 ⑤

---

### STEP 2. MAIN TRAINING

#### 예제 1 비례식의 성질 `TZ10-07-E1`

양수 $x, y, z$ 에 대하여 $\frac{x(y+z)}{35}=\frac{y(z+x)}{32}=\frac{z(x+y)}{27}$ 가 성립할 때, $x: y: z=5: m: n$ 이다. 이 때, 정수 $m, n$ 의 합 $m+n$ 의 값은?
(1) 5
(2) 6
(3) 7
(4) 8
(5) 9

(ㄱ) | 구하는것은| $x: y: z=5: m: n$ 일 때, 정수 $m, n$ 의 합 $m+n$ 의 값
(x) |주어진조건| $\frac{x(y+z)}{35}=\frac{y(z+x)}{32}=\frac{z(x+y)}{27}$ 가 성립한다.
이 |알고있는것| $\frac{a}{b}=\frac{c}{d}=\frac{e}{f}=\frac{a+c+e}{b+d+f}=\frac{p a+q c+r e}{p b+q d+r f}$ (단, $b+d+f \neq 0, p b+q d+r f \neq 0$ )
풀 $\frac{x(y+z)}{35}=\frac{y(z+x)}{32}=\frac{z(x+y)}{27}=k(k>0)$ 로 놓으면
$$
x y+z x=35 k, y z+x y=32 k, z x+y z=27 k
$$
세 식을 변끼리 더하면
$$
\begin{aligned}
& 2(x y+y z+z x)=94 k, \quad x y+y z+z x=47 k \\
& \therefore x y=20 k, y z=12 k, z x=15 k
\end{aligned}
$$
(ㄱ) 의 세 식을 변끼리 곱하면
$$
(x y z)^{2}=3600 k^{3} \quad \therefore x y z=60 k \sqrt{k}
$$
(ㄱ) ,(ㄴ)에서 $\quad x=5 \sqrt{k}, y=4 \sqrt{k}, z=3 \sqrt{k}$
$$
\therefore x: y: z=5: 4: 3
$$
따라서 $m=4, n=3$ 이므로 $\quad m+n=7$ 답 ③
해

이므로

$$
\begin{aligned}
& \text { 로 } \quad \frac{z x}{15} \cdot \frac{x y}{20} \cdot \frac{12}{y z}=\frac{y z}{12} \cdot \frac{x y}{20} \cdot \frac{15}{z x}=\frac{y z}{12} \cdot \frac{z x}{15} \cdot \frac{20}{x y} \\
& \frac{x^{2}}{25}=\frac{y^{2}}{16}=\frac{z^{2}}{9} \quad \therefore x^{2}: y^{2}: z^{2}=25: 16: 9
\end{aligned}
$$

그런데 $x, y, z$ 는 양수이므로 $\quad x: y: z=5: 4: 3$

$$
\therefore m+n=7
$$

조건이 비례식

$$
a: b=c: d=e: f
$$

로 주어지면

$$
\frac{a}{b}=\frac{c}{d}=\frac{e}{f}=k
$$

로농고 $a=b k, c=d k$, $e=f k$ 임을 이용한다.

---

#### 유제 1-1 `TZ10-07-Y1-1`

##### 문제
0 이 아닌 실수 $x, y, z$ 에 대하여 $\frac{2 y+3 z-x}{x}=\frac{x+3 z-2 y}{2 y}=\frac{x+2 y-3 z}{3 z}=m$
일 때, $m$ 의 값을 모두 구하시오.

##### 풀이
(i) $x+2 y+3 z \neq 0$ 일 때,

$$
\begin{aligned}
\frac{2 y+3 z-x}{x} & =\frac{x+3 z-2 y}{2 y}=\frac{x+2 y-3 z}{3 z} \\
& =\frac{x+2 y+3 z}{x+2 y+3 z}=1
\end{aligned}
$$

(ii) $x+2 y+3 z=0$ 일 때,
$$
\frac{-x-x}{x}=\frac{-2 y-2 y}{2 y}=\frac{-3 z-3 z}{3 z}=-2
$$
(i) , (ii)에서 $\quad m=1$ 또는 $m=-2$
답 -2, 1

**신사고 쌤의 특별한 별해**
주어진 등식에서

$$
2 y+3 z-x=m x
$$

$$
\begin{aligned}
& x+3 z-2 y=2 m y \\
& x+2 y-3 z=3 m z
\end{aligned}
$$

이므로 세 식을 변끼리 더하면

$$
x+2 y+3 z=m(x+2 y+3 z)
$$

(i) $x+2 y+3 z \neq 0$ 일 때, $\quad m=1$
(ii) $x+2 y+3 z=0$ 일 때,
$$
m=\frac{-2 x}{x}=\frac{-4 y}{2 y}=\frac{-6 z}{3 z}=-2
$$

---

#### 예제 2 비례식의 활용 `TZ10-07-E2`

A 가 혼자서 어떤 일을 끝마치는 데 걸리는 시간은 $B , C$ 가 함께 하여 이 일을 끝마치는 데 걸리는 시간 의 2 배이며, B 가 혼자서 이 일을 끝마치는 데 걸리는 시간은 $A , C$ 가 함께 하여 이 일을 끝마치는 데 걸 리는 시간의 3 배이다. 이 때, C가 혼자서 이 일을 끝마치는 데 걸리는 시간은 A, B 가 함께 하여 이 일 을 끝마치는 데 걸리는 시간의 몇 배인가?
(1) $\frac{4}{3}$
(2) $\frac{7}{5}$
(3) $\frac{3}{2}$
(4) $\frac{5}{3}$
(5) $\frac{9}{5}$

(ㄱ) |구하는것은 | C가 혼자서 이 일을 끝마치는 데 걸리는 시간과 A, B가 함께 하여 이 일을 끝마치는 데 걸리는 시간 의 비
주 |주어진조건| ① A가 혼자서 할 때와 B, C가 함께 할 때 걸리는 시간의 비
    (2) B 가 혼자서 할 때와 A, C가 함께 할 때 걸리는 시간의 비
잉 |해결전략은| 전체 일의 양을 1로 놓고 A, B, C가 각각 하루에 할 수 있는 일의 양을 구한다.
졸 전체 일의 양을 1로 놓고 A, B, C가 각각 하루에 할 수 있는 일의 양을
$a, b, c$ 라 하면 $\quad \frac{1}{a}=\frac{2}{b+c}, \frac{1}{b}=\frac{3}{a+c}$
$$
b+c=2 a, a+c=3 b
$$
$b, c$ 를 $a$ 에 대한 식으로 나타내면 $\quad b=\frac{3}{4} a, c=\frac{5}{4} a$
$\frac{1}{c}=\frac{x}{a+b}$ 에서 $\quad x=\frac{a+b}{c}=\frac{\frac{7}{4} a}{\frac{5}{4} a}=\frac{7}{5}$ $A , B , C$ 가 일을 끝마치는 뎨 걸리는 시간은 각각 $\frac{1}{a}$, $\frac{1}{b}, \frac{1}{c}$ 이다. 답 ②

---

#### 유제 2-1 `TZ10-07-Y2-1`

##### 문제
수입액에 대한 저축액의 비율을 저축 비율이라 한다. A, B 두 사람의 수입액의 비는 $3: 2$, 저축액의 비는 $3: 4$, 수입액 중 저축을 하고 남은 금액의 비는 $21: 8$ 일 때, A의 저축 비율은?
(1) $\frac{3}{20}$
(2) $\frac{3}{10}$
(3) $\frac{1}{3}$
(4) $\frac{2}{5}$
(5) $\frac{3}{7}$

##### 풀이
A, B의 수입액을 각각 $I_{ A }, I_{ B }$ 라 하면

$$
I_{A}: I_{B}=3: 2
$$

이므로 $I_{ A }=3 k(k \neq 0)$ 일 때 $I_{ B }=2 k$
$A , B$ 의 저축액을 각각 $S_{ A }, S_{ B }$ 라 하면

$$
S_{A}: S_{B}=3: 4
$$

이므로 $S_{ A }=3 l(l \neq 0)$ 일 때 $\quad S_{ B }=4 l$
$A , B$ 의 남은 돈을 각각 $R_{ A }, R_{ B }$ 라 하면

$$
R_{A}: R_{B}=21: 8
$$

이므로 $R_{ A }=21 m(m \neq 0)$ 일 때 $\quad R_{ B }=8 m$
이 때, $I_{ A }=S_{ A }+R_{ A }, I_{ B }=S_{ B }+R_{ B }$ 이므로

$$
3 k=3 l+21 m, 2 k=4 l+8 m
$$

위의 두 식을 연립하여 풀면

$$
l=3 m, k=10 m
$$

따라서 A의 저축 비율은

$$
\frac{S_{A}}{I_{A}}=\frac{3 l}{3 k}=\frac{9 m}{30 m}=\frac{3}{10}
$$

답 ②

---

#### 유제 2-2 `TZ10-07-Y2-2`

##### 문제
소득 중 저축을 제외한 나머지 금액에 대한 식비의 비율을 엥겔계수라고 한다. 어떤 사람 은 작년 소득 중 $40 \%$ 를 저축하였고, 작년의 엥겔계수는 $30 \%$ 였다. 작년에 비하여 이 사 람의 금년 소득은 $36 \%$, 저축은 $15 \%$, 식비는 $25 \%$ 가 각각 증가하였을 때, 금년의 엥겔 계수는 몇 \%인지 구하시오.

##### 풀이
작년의 소득을 $A$ 라 할 때,
저축은 $\quad 0.4 A$
식비는 $\quad 0.6 A \times 0.3=0.18 A$
금년의 소득은 $\quad 1.36 A$
저축은 $\quad 0.4 A \times 1.15=0.46 A$
식비는 $\quad 0.18 A \times 1.25=0.225 A$
따라서 금년의 엥겔계수는

$$
\frac{0.225 A}{1.36 A-0.46 A} \times 100=25(\%)
$$

답 25

---

#### 예제 3 무리식의 연산 `TZ10-07-E3`

자연수 $n$ 에 대하여 $\sqrt{n^{2}+n}$ 의 소수 부분을 $a_{n}$ 이라 할 때,

$$
\left(\frac{1-a_{4}}{a_{4}}\right) \times\left(\frac{1-a_{5}}{a_{5}}\right) \times\left(\frac{1-a_{6}}{a_{6}}\right) \times \cdots \times\left(\frac{1-a_{99}}{a_{99}}\right)
$$

의 값은?
(1) 1
(2) 2
(3) 3
(4) 4
(5) 5

(ㄱ) |구하는것은 | $\left(\frac{1-a_{4}}{a_{4}}\right) \times\left(\frac{1-a_{5}}{a_{5}}\right) \times\left(\frac{1-a_{6}}{a_{6}}\right) \times \cdots \times\left(\frac{1-a_{99}}{a_{99}}\right)$
(ㅈ) |주어진조건| $\sqrt{n^{2}+n}$ 의 소수 부분을 $a_{n}$ 이라 하자.
(O) |알고있는것| $n^{2}<n^{2}+n<(n+1)^{2}$
룰 $n^{2}<n^{2}+n<(n+1)^{2}$ 이므로 $\quad n<\sqrt{n^{2}+n}<n+1$
$0 \sqrt{n^{2}+n}$ 의 정수 부분이 $n$ 이므로 $a_{n}=\sqrt{n^{2}+n}-n$
$$
\begin{aligned}
& \therefore \frac{1-a_{n}}{a_{n}}=\frac{1}{a_{n}}-1=\frac{1}{\sqrt{n^{2}+n}-n}-1 \\
& \quad=\frac{\sqrt{n^{2}+n}+n}{n}-1=\sqrt{\frac{n+1}{n}} \\
& \therefore\left(\frac{1-a_{4}}{a_{4}}\right) \times\left(\frac{1-a_{5}}{a_{5}}\right) \times \cdots \times\left(\frac{1-a_{99}}{a_{99}}\right) \\
& =\sqrt{\frac{5}{4}} \times \sqrt{\frac{6}{5}} \times \sqrt{\frac{7}{6}} \times \cdots \times \sqrt{\frac{100}{99}} \\
& =\frac{\sqrt{100}}{\sqrt{4}}=\frac{10}{2}=5
\end{aligned}
$$
$$
\begin{aligned}
& \frac{1}{\sqrt{n^{2}+n}-n} \\
& =\frac{\sqrt{n^{2}+n}+n}{\left(\sqrt{n^{2}+n}-n\right)\left(\sqrt{n^{2}+n}+n\right)} \\
& =\frac{\sqrt{n^{2}+n}+n}{n}
\end{aligned}
$$
답 ⑤

---

#### 유제 3-1 `TZ10-07-Y3-1`

##### 문제
$\sqrt{x+1}-\sqrt{x}<\frac{1}{30}$ 을 만족하는 자연수 $x$ 의 최소값은?
(1) 224
(2) 225
(3) 226
(4) 227
(5) 228

##### 풀이
$\sqrt{x+1}-\sqrt{x}=\frac{(\sqrt{x+1}-\sqrt{x})(\sqrt{x+1}+\sqrt{x})}{\sqrt{x+1}+\sqrt{x}}$

$$
\begin{aligned}
&=\frac{1}{\sqrt{x+1}+\sqrt{x}}<\frac{1}{30} \\
& \therefore \sqrt{x+1}+\sqrt{x}>30
\end{aligned}
$$

$x=15^{2}=225$ 이면 $\sqrt{x}=15, \sqrt{x+1}>15$ 이므로

$$
\sqrt{x+1}+\sqrt{x}>30
$$

$x=224$ 이면 $\sqrt{x}<15, \sqrt{x+1}=15$ 이므로

$$
\sqrt{x}+\sqrt{x+1}<30
$$

따라서 $x$ 의 최소값은 225 이다. 답 ②

---

#### 유제 3-2 `TZ10-07-Y3-2`

##### 문제
$\sqrt{5}+2$ 의 정수 부분과 소수 부분을 각각 $a_{1}, b_{1}$ 이라 하자. 자연수 $n$ 에 대하여 $a_{n}+\frac{1}{b_{n}}$ 의 정수 부분과 소수 부분을 각각 $a_{n+1}, b_{n+1}$ 이라 할 때, $a_{20}$ 의 값은?
(1) 20
(2) 40
(3) 60
(4) 80
(5) 100

##### 풀이
$\sqrt{5}+2=4 . \times \times \times$ 이므로

$$
\begin{aligned}
& a_{1}=4, b_{1}=\sqrt{5}-2 \\
& \begin{aligned}
\therefore a_{1}+\frac{1}{b_{1}} & =4+\frac{1}{\sqrt{5}-2} \\
& =4+\sqrt{5}+2=6+\sqrt{5}
\end{aligned}
\end{aligned}
$$

이 때, $a_{2}=8, b_{2}=\sqrt{5}-2$ 이므로

$$
\begin{aligned}
& a_{2}+\frac{1}{b_{2}}=8+\frac{1}{\sqrt{5}-2} \\
& \quad=8+\sqrt{5}+2=10+\sqrt{5} \\
& \therefore a_{3}=12, b_{3}=\sqrt{5}-2
\end{aligned}
$$

따라서 $a_{1}=4 \times 1, a_{2}=4 \times 2, a_{3}=4 \times 3, \cdots$ 이므로

$$
a_{20}=4 \times 20=80
$$

답 ④

---

#### 예제 4 이중근호의 변형 `TZ10-07-E4`

자연수 $n$ 에 대하여 $f(n)=\frac{2}{\sqrt{4 n+\sqrt{16 n^{2}-4}}}$ 로 정의할 때, $f(1)+f(2)+f(3)+\cdots+f(n)>13$ 을 만족 하는 자연수 $n$ 의 최소값은?
(1) 98
(2) 99
(3) 100
(4) 197
(5) 198

(ㄱ) |구하는것은| $f(1)+f(2)+f(3)+\cdots+f(n)>13$ 을 만족하는 자연수 $n$ 의 최소값
(ㅈ) | 주어 진조건| $f(n)=\frac{2}{\sqrt{4 n+\sqrt{16 n^{2}-4}}}$
0 | 알고있는것| 두 양수 $a, b(a>b)$ 에 대하여 $\quad \sqrt{a+b \pm 2 \sqrt{a b}}=\sqrt{a} \pm \sqrt{b}$ (복부호 동순)

![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_026.jpg)

$$
\begin{aligned}
& \sqrt{4 n+\sqrt{16 n^{2}-4}}=\sqrt{4 n+2 \sqrt{4 n^{2}-1}} \\
& \quad=\sqrt{(2 n+1)+(2 n-1)+2 \sqrt{(2 n+1)(2 n-1)}} \\
& \quad=\sqrt{2 n+1}+\sqrt{2 n-1} \\
& \begin{aligned}
\therefore f(n)= & \frac{2}{\sqrt{2 n+1}+\sqrt{2 n-1}} \\
= & \frac{2(\sqrt{2 n+1}-\sqrt{2 n-1})}{(\sqrt{2 n+1})^{2}-(\sqrt{2 n-1})^{2}} \\
= & \sqrt{2 n+1}-\sqrt{2 n-1} \\
\therefore f(1)+ & f(2)+f(3)+\cdots+f(n)=(\sqrt{3}-1)+(\sqrt{5}-\sqrt{3})+(\sqrt{7}-\sqrt{5})+\cdots+(\sqrt{2 n+1}-\sqrt{2 n-1}) \\
& =\sqrt{2 n+1}-1
\end{aligned} \\
& \sqrt{2 n+1}-1>13 \text { 에서 } \quad \sqrt{2 n+1}>14, \quad 2 n+1>196 \\
& \therefore n>97.5
\end{aligned}
$$

따라서 자연수 $n$ 의 최소값은 98이다. 답 ①

---

#### 유제 4-1 `TZ10-07-Y4-1`

##### 문제
자연수 $x, y$ 가 $\sqrt{9 x+4 y+12 \sqrt{x y}}=8, \sqrt{9 x+4 y-12 \sqrt{x y}}=4$ 를 모두 만족할 때,
$x^{2}+y^{2}$ 의 값을 구하시오.

##### 풀이
$\sqrt{9 x+4 y+2 \sqrt{36 x y}}=8$

$$
\sqrt{9 x+4 y-2 \sqrt{36 x y}}=4
$$

(ㄱ)에서 $\quad 3 \sqrt{x}+2 \sqrt{y}=8$
(i) $9 x \geqq 4 y$ 일 때
(ㄴ)에서 $\quad 3 \sqrt{x}-2 \sqrt{y}=4$
(ㄷ), (ㄹ)을 연립하여 풀면 $\quad x=4, y=1$
(ii) $9 x<4 y$ 일 때
(ㄴ)에서 $\quad 2 \sqrt{y}-3 \sqrt{x}=4$
(ㄷ), (ㅁ)을 연립하여 풀면 $\quad x=\frac{4}{9}, y=9$
그런데 $x, y$ 가 자연수이므로

$$
\begin{aligned}
& x=4, y=1 \\
& \therefore x^{2}+y^{2}=17
\end{aligned}
$$

답 17

---

#### 유제 4-2 `TZ10-07-Y4-2`

##### 문제
두 실수 $a, b$ 에 대하여 연산 $\langle a, b\rangle$ 를 $\langle a, b\rangle=a+b+\sqrt{a b}$ 로 정의할 때,
$\langle\langle 1,2\rangle,\langle 2,4\rangle\rangle=m+n \sqrt{2}$ 이다. 이 때, $m+n$ 의 값을 구하시오.
(단, $m, n$ 은 유리수이다.)

##### 풀이
$\langle 1,2\rangle=1+2+\sqrt{1 \cdot 2}=3+\sqrt{2}$, $\langle 2,4\rangle=2+4+\sqrt{2 \cdot 4}=6+2 \sqrt{2}$ 이므로
$\langle\langle 1,2\rangle,\langle 2,4\rangle\rangle$
$=\langle 3+\sqrt{2}, 6+2 \sqrt{2}\rangle$
$=3+\sqrt{2}+6+2 \sqrt{2}+\sqrt{(3+\sqrt{2})(6+2 \sqrt{2})}$
$=9+3 \sqrt{2}+\sqrt{22+12 \sqrt{2}}$
$=9+3 \sqrt{2}+\sqrt{22+2 \sqrt{72}}$
$=9+3 \sqrt{2}+\sqrt{18}+\sqrt{4}$
$=11+6 \sqrt{2}$

$$
\therefore m+n=11+6=17
$$

답 17

---

### STEP 3. PERFECT EXERCISE

#### 01. `TZ10-07-P01`

##### 문제
자연수 $n$ 에 대하여 $n!=n \times(n-1) \times(n-2) \times \cdots \times 2 \times 1$ 로 정의할 때,
$$
\frac{1}{2!}+\frac{2}{3!}+\frac{3}{4!}+\cdots+\frac{19}{20!}=\frac{n}{m}
$$
을 만족한다. 이 때, $m-n$ 의 값은? (단, $m, n$ 은 서로소인 자연수이다.)
(1) 1
(2) 3
(3) 5
(4) 7
(5) 9

##### 정답
①

##### 신사고 쌤의 KEY POINT
$\frac{n-1}{n!}$ 을 부분분수로 나타낸다.

##### 풀이
$\frac{n-1}{n!}=\frac{n}{n!}-\frac{1}{n!}=\frac{1}{(n-1)!}-\frac{1}{n!}$ 이므로
$$
\begin{aligned}
& \frac{1}{2!}+\frac{2}{3!}+\frac{3}{4!}+\cdots+\frac{19}{20!} \\
= & \left(1-\frac{1}{2!}\right)+\left(\frac{1}{2!}-\frac{1}{3!}\right)+\left(\frac{1}{3!}-\frac{1}{4!}\right)+\cdots+\left(\frac{1}{19!}-\frac{1}{20!}\right) \\
= & 1-\frac{1}{20!}=\frac{20!-1}{20!} \\
& \therefore m-n=20!-(20!-1)=1
\end{aligned}
$$
답 ①

---

#### 02. `TZ10-07-P02`

##### 문제
자연수 $n$ 에 대하여 $x=\left(\frac{(2-\sqrt{3})^{n}-(2+\sqrt{3})^{n}}{2}\right)^{2}$ 일 때, $\sqrt{x}+\sqrt{x+1}$ 을 간 단히 하면?
(1) $(2-\sqrt{3})^{n}$
(2) $(2+\sqrt{3})^{n}$
(3) $\frac{(2-\sqrt{3})^{n}}{2}$
(4) $\frac{(2+\sqrt{3})^{n}}{2}$
(5) $\left(\frac{2-\sqrt{3}}{2}\right)^{n}$

##### 정답
②

##### 신사고 쌤의 KEY POINT
$a=(2-\sqrt{3})^{n}, b=(2+\sqrt{3})^{n}$ 으로 놓고, $x$ 와 $x+1$ 을 각각 $a, b$ 에 대한 식으로 나타낸다.

##### 풀이
$a=(2-\sqrt{3})^{n}, b=(2+\sqrt{3})^{n}$ 으로 놓으면
$$
\begin{aligned}
& x=\left(\frac{a-b}{2}\right)^{2} \\
& a b=(2-\sqrt{3})^{n}(2+\sqrt{3})^{n}=1 \\
& \therefore x+1=\left(\frac{a-b}{2}\right)^{2}+1=\frac{a^{2}-2 a b+b^{2}}{4}+a b \\
& \quad=\frac{a^{2}+2 a b+b^{2}}{4}=\left(\frac{a+b}{2}\right)^{2} \\
& \begin{aligned}
\therefore \sqrt{x}+\sqrt{x+1} & =-\frac{a-b}{2}+\frac{a+b}{2}\left(\because \frac{a-b}{2}<0\right) \\
& =b=(2+\sqrt{3})^{n}
\end{aligned}
\end{aligned}
$$
답 ②

---

#### 03. `TZ10-07-P03` (단답형)

##### 문제
자연수 $n$ 에 대하여 $\sqrt{n}$ 의 정수 부분과 소수 부분을 각각 $a, b$ 라 하자. $a^{3}-18 a b+b^{3}=0$ 을 만족하는 $a, b$ 에 대하여 $b^{2}+8 b+a^{2}$ 의 값을 구하시오.

##### 정답
24

##### 신사고 쌤의 KEY POINT
$\sqrt{n}=a+b(a, n$ 은 자연수 $)$ 에서
$$
b=\sqrt{n}-a
$$
로 나타내어 이를 이용한다.

##### 풀이
$\sqrt{n}=a+b$ ( $a, n$ 은 자연수)에서 $\quad b=\sqrt{n}-a$
한편, $a^{3}-18 a b+b^{3}=0$ 에서 $b=0$ 이면 $a=0$ 이므로 조건에 맞지 않는다. 즉, $b \neq 0$ 이므로 $\sqrt{n}$ 은 무리수이다.
$a^{3}-18 a b+b^{3}=0$ 에서
$$
\begin{aligned}
& a^{3}-18 a(\sqrt{n}-a)+(\sqrt{n}-a)^{3}=0 \\
& 3 a(6 a-n)+\left(3 a^{2}-18 a+n\right) \sqrt{n}=0
\end{aligned}
$$
즉, $3 a(6 a-n)=0,3 a^{2}-18 a+n=0$ 이므로
$$
\begin{aligned}
& n=6 a(\because a \neq 0) \\
& 3 a^{2}-18 a+6 a=0 \text { 에서 } \quad 3 a^{2}-12 a=0 \\
& \quad \therefore a=4, n=24
\end{aligned}
$$
따라서 $a=4, b=2 \sqrt{6}-4$ 이므로
$$
\begin{aligned}
b^{2}+8 b+a^{2} & =(b+4)^{2}-16+a^{2}=(2 \sqrt{6})^{2}-16+4^{2} \\
& =24
\end{aligned}
$$
답 24

---

#### 04. `TZ10-07-P04`

##### 문제
유리수 $p, q, r$ 에 대하여 $p r \sqrt{7}+q(r+\sqrt{7})=1+8 \sqrt{7}$ 이 성립하도록 하는 모든 $p$ 의 값의 합은? (단, $p>0$ )
(1) 19
(2) 23
(3) 34
(4) 43
(5) 50

##### 정답
⑤

##### 신사고 쌤의 KEY POINT
무리수가 서로 같을 조건을 이용 한다.

##### 풀이
$q r+(p r+q) \sqrt{7}=1+8 \sqrt{7}$ 에서 $p, q, r$ 가 유리수이므로
$$
q r=1, p r+q=8
$$
즉, $r=\frac{1}{q}$ 이므로 $\quad \frac{p}{q}+q=8$

$$
q^{2}-8 q+p=0 \quad \therefore q=4 \pm \sqrt{16-p}
$$
이 때, $q$ 가 유리수이므로 $16-p$ 는 0 또는 완전제곱수이다.
$$
\begin{aligned}
& 0 \leqq 16-p<16 \text { 이므로 } \quad 16-p=0,1,4,9 \\
& \quad \therefore p=16,15,12,7
\end{aligned}
$$
따라서 모든 $p$ 의 값의 합은 50이다. 답 (5)

---

#### 05. `TZ10-07-P05`

##### 문제
네 실수 $a, b, c, d$ 에 대하여
$$
\frac{1}{a}-\frac{1}{b}=\frac{1}{b}-\frac{1}{c}=\frac{1}{c}-\frac{1}{d}
$$
이 성립할 때, 다음 중 $a b+b c+c d$ 와 같은 것은? (단, $a b c d \neq 0$ )
(1) $2 a b$
(2) $3 a d$
(3) $2 b c$
(4) $3 b c d$
(5) $2 a b c d$

##### 정답
②

##### 신사고 쌤의 KEY POINT
비례식을 상수 $k$ 로 놓고 식을 변 형해 본다.

##### 풀이
$\frac{1}{a}-\frac{1}{b}=\frac{1}{b}-\frac{1}{c}=\frac{1}{c}-\frac{1}{d}=k(k \neq 0)$ 로 놓으면
$$
\begin{aligned}
& \frac{b-a}{a b}=\frac{c-b}{b c}=\frac{d-c}{c d}=k \\
& \therefore a b=\frac{b-a}{k}, b c=\frac{c-b}{k}, c d=\frac{d-c}{k} \\
& \therefore a b+b c+c d=\frac{b-a}{k}+\frac{c-b}{k}+\frac{d-c}{k}=\frac{d-a}{k}
\end{aligned}
$$
한편, $\frac{1}{a}-\frac{1}{d}=\left(\frac{1}{a}-\frac{1}{b}\right)+\left(\frac{1}{b}-\frac{1}{c}\right)+\left(\frac{1}{c}-\frac{1}{d}\right)=3 k$ 이므로
$$
\frac{d-a}{a d}=3 k \quad \therefore d-a=3 k a d
$$
(ㄱ)에 (ㄴ)을 대입하면
$$
a b+b c+c d=\frac{d-a}{k}=\frac{3 k a d}{k}=3 a d
$$
답 ②

---

#### 06. `TZ10-07-P06` (서술형 주관식)

##### 문제
실수 $x$ 에 대하여 $\{x\}$ 를 $\{x\}=x-[x]$ 로 정의하자. $a=\sqrt{6+\sqrt{16-8 \sqrt{3}}}$ 일 때, $[a]+\frac{1}{\{a\}}+\frac{1}{[a]-\{a\}}$ 을 간단히 하시오.
(단, $[x]$ 는 $x$ 보다 크지 않은 최대의 정수이다.) [6점]

##### 정답
$3+\frac{2}{3} \sqrt{3}$

##### 신사고 쌤의 KEY POINT
이중근호를 변형하여 $a,[a],\{a\}$ 의 값을 각각 구한다.

##### 풀이
$a=\sqrt{6+\sqrt{16-8 \sqrt{3}}}=\sqrt{6+\sqrt{16-2 \sqrt{48}}}$
$$
\begin{aligned}
& =\sqrt{6+2 \sqrt{3}-2}=\sqrt{4+2 \sqrt{3}} \\
& =\sqrt{3}+1 \quad \cdots \cdot \cdot 3 \text { 점 }
\end{aligned}
$$
이므로 $\quad[a]=2,\{a\}=\sqrt{3}+1-2=\sqrt{3}-1 \quad \cdots \cdots$ 1점
$$
\begin{aligned}
\therefore[a]+\frac{1}{\{a\}}+\frac{1}{[a]-\{a\}} & =2+\frac{1}{\sqrt{3}-1}+\frac{1}{2-(\sqrt{3}-1)} \\
& =2+\frac{\sqrt{3}+1}{2}+\frac{3+\sqrt{3}}{6} \\
& =3+\frac{2}{3} \sqrt{3} \quad \cdots \cdots \text { 2점 }
\end{aligned}
$$
답 $3+\frac{2}{3} \sqrt{3}$

---

#### 07. `TZ10-07-P07` (서술형 주관식)

##### 문제
자연수 $n$ 에 대하여 $f(n)=\frac{4}{n(n+1)(n+2)}$ 일 때, $f(1)+f(2)+\cdots+f(9)$ 의 값을 구하시오. [6점]

##### 정답
$\frac{54}{55}$

##### 신사고 쌤의 KEY POINT
$f(n)$ 을 부분분수로 나타낸다.

##### 풀이
$f(n)=\frac{4}{n(n+1)(n+2)}$
$$
\begin{aligned}
& =2\left\{\frac{1}{n(n+1)}-\frac{1}{(n+1)(n+2)}\right\} \quad \cdots \cdots \text { 3점 } \\
& \therefore f(1)+f(2)+\cdots+f(9) \\
& =2\left\{\left(\frac{1}{1 \cdot 2}-\frac{1}{2 \cdot 3}\right)+\left(\frac{1}{2 \cdot 3}-\frac{1}{3 \cdot 4}\right)+\cdots+\left(\frac{1}{9 \cdot 10}-\frac{1}{10 \cdot 11}\right)\right\} \\
& =2\left(\frac{1}{1 \cdot 2}-\frac{1}{10 \cdot 11}\right) \\
& =2 \cdot \frac{54}{110}=\frac{54}{55} \cdots \cdots \text { 3점 } \quad \text { 답 } \frac{54}{55}
\end{aligned}
$$

---

#### 08. `TZ10-07-P08` (서술형 주관식)

##### 문제
서로 다른 세 실수 $x, y, z$ 에 대하여
$$
\frac{x+y-1}{x-y}=\frac{y+z-1}{y-z}=\frac{z+x-1}{z-x}
$$
이 성립할 때, $x^{2}+y^{2}+z^{2}$ 의 값을 구하시오. [8점]

##### 정답
$\frac{3}{4}$

##### 신사고 쌤의 KEY POINT
비례식을 상수 $k$ 로 놓고 $x, y, z$ 사이의 관계식을 구한다.

##### 풀이
$\frac{x+y-1}{x-y}=\frac{y+z-1}{y-z}=\frac{z+x-1}{z-x}=k(k \neq 0)$ 로 놓으면
$$
\begin{aligned}
& x+y-1=k(x-y) \\
& y+z-1=k(y-z) \\
& z+x-1=k(z-x)
\end{aligned}
$$
(ㄱ) +(ㄴ)+(ㄷ)을 하면 $\quad 2(x+y+z)-3=0$
$$
x+y+z=\frac{3}{2} \quad \cdots \cdots \text { 2점 }
$$
한편, $\frac{x+y-1}{x-y}=\frac{y+z-1}{y-z}$ 에서
$$
\begin{gathered}
2 y^{2}-2 x z+x-2 y+z=0 \\
\frac{y+z-1}{y-z}=\frac{z+x-1}{z-x} \text { 에서 } \\
2 z^{2}-2 x y+x+y-2 z=0 \\
\frac{x+y-1}{x-y}=\frac{z+x-1}{z-x} \text { 에서 } \\
2 x^{2}-2 y z-2 x+y+z=0
\end{gathered}
$$
(ㄹ) +(ㅁ)+(ㅂ)을 하면
$$
\begin{aligned}
& 2\left(x^{2}+y^{2}+z^{2}\right)-2(x y+y z+z x)=0 \\
& \therefore x^{2}+y^{2}+z^{2}=x y+y z+z x \quad \cdots \cdots \text { 4점 }
\end{aligned}
$$
$x^{2}+y^{2}+z^{2}=(x+y+z)^{2}-2(x y+y z+z x)$ 이므로
$$
\begin{aligned}
& 3\left(x^{2}+y^{2}+z^{2}\right)=\left(\frac{3}{2}\right)^{2} \\
& \therefore x^{2}+y^{2}+z^{2}=\frac{3}{4} \quad \cdots \cdots \text { 2점 }
\end{aligned}
$$
답 $\frac{3}{4}$

---

## 08 방정식

### 핵심 개념 정리 (TEXT ZIP)

1 이차방정식의 판별식

(1) $a, b, c$ 가 실수인 이차방정식 $a x^{2}+b x+c=0$ 의 판별식을 $D=b^{2}-4 a c{ }^{(1)}$ 라 하면
    (1) $D>0 \Longleftrightarrow$ 서로 다른 두 실근을 갖는다.
    (2) $D=0 \Longleftrightarrow$ 중근(서로 같은 두 실근)을 갖는다.
    (3) $D<0 \Longleftrightarrow$ 서로 다른 두 허근을 갖는다.
(2) 실근의 부호 : 계수가 실수인 이차방정식의 두 실근을 $\alpha, \beta$ 라 하면
    (1) 두 근이 모두 양수 $\Longleftrightarrow D \geqq 0, \alpha+\beta>0, \alpha \beta>0$
    (2) 두 근이 모두 음수 $\Longleftrightarrow D \geqq 0, \alpha+\beta<0, \alpha \beta>0$
    (3) 두 근이 서로 다른 부호 $\Longleftrightarrow \alpha \beta<0^{(2)}$

2 이차방정식의 켤레근 ${ }^{(3)}$

(1) $a, b, c$ 가 유리수일 때, 이차방정식 $a x^{2}+b x+c=0$ 의 한 근이 $p+\sqrt{q}$ 이면 다른 한 근은 $p-\sqrt{q}$ 이다. (단, $p$ 는 유리수, $\sqrt{q}$ 는 무리수)
(2) $a, b, c$ 가 실수일 때, 이차방정식 $a x^{2}+b x+c=0$ 의 한 근이 $p+q i$ 이면 다 른 한 근은 $p-q i$ 이다. (단, $p, q$ 는 실수, $i=\sqrt{-1}$ )

3 근과 계수의 관계

(1) 이차방정식 $a x^{2}+b x+c=0$ 의 두 근을 $\alpha, \beta$ 라 하면
$$
\alpha+\beta=-\frac{b}{a}, \alpha \beta=\frac{c}{a}
$$
(2) 삼차방정식 $a x^{3}+b x^{2}+c x+d=0$ 의 세 근을 $\alpha, \beta, \gamma$ 라 하면
$$
\alpha+\beta+\gamma=-\frac{b}{a}, \alpha \beta+\beta \gamma+\gamma \alpha=\frac{c}{a}, \alpha \beta \gamma=-\frac{d}{a}
$$

4 미지수가 2 개인 연립이차방정식

(1) 일차식과 이차식의 연립방정식 : 일차방정식을 어느 한 문자에 대하여 정리 한 다음 이차방정식에 대입하여 푼다.
(2) 이차식과 이차식의 연립방정식 : 인수분해, 이차항 또는 상수항 소거 등을 이 용하여 $($ 일차식 $)=0$ 의 꼴로 고쳐서 푼다.

5 부정방정식

(1) 정수 조건의 부정방정식
$($ 일차식 $) \times($ 일차식 $)=($ 정수 $)$ 의 꼴로 변형한 후 약수와 배수의 성질을 이용한다.
(2) 실수 조건의 부정방정식
    (1) 실수 $x, y$ 에 대한 이차방정식의 경우 한 문자에 대하여 정리한 후 판별식 $D \geqq 0$ 임을 이용한다.
    (2) $A^{2}+B^{2}=0$ ( $A, B$ 가 실수)의 꼴이면 $A=0, B=0$ 임을 이용한다.
(1) $b=2 b^{\prime}$ 이면 $\frac{D}{4}=b^{\prime 2}-a c$ 를 이용한다.
(2) 두 근의 부호가 서로 다르면
$\alpha \beta=\frac{c}{a}<0$ 에서 $\quad a c<0$
따라서 항상 $b^{2}-4 a c>0$ 이므 로 판별식의 부호를 알아볼 필 요가 없다.
(3) 삼차방정식의 켤레근
삼차방정식에서
    (i) 계수가 유리수일 때,
한 근이 $p+q \sqrt{m}$ 이면 다 른 한 근은 $p-q \sqrt{m}$ 이다.
(단, $p, q$ 는 유리수,
$\sqrt{m}$ 은 무리수)
    (ii) 계수가 실수일 때,
한 근이 $p+q i$ 이면 다른 한 근은 $p-q i$ 이다.
(단, $p, q$ 는 실수, $i=\sqrt{-1}$ )
    - $a x^{4}+b x^{3}+c x^{2}+b x+a=0$
과 같이 각 항의 계수가 좌우 대칭인 사차방정식은 다음과 같이 푼다.
    (i) 양변을 $x^{2}$ 으로 나눈다.
    (ii) $x+\frac{1}{x}=t$ 로 치환한다.
    (iii) $t$ 의 값을 구한 후
$x+\frac{1}{x}=t$ 에 대입하여 $x$ 의 값을 구한다.

### STEP 1. WARMING UP

#### 001. `TZ10-08-W01`

##### 문제
예각삼각형의 세 변의 길이를 각각 $a, b, c$ 라 할 때, $x$ 에 대한 이차방정식 $x^{2}-2 a x+b^{2}+c^{2}=0$ 의 실근의 개수를 구하시오.
이차방정식의 판별식

##### 풀이
예각삼각형이므로 $\quad a^{2}<b^{2}+c^{2}$
$x^{2}-2 a x+b^{2}+c^{2}=0$ 의 판별식을 $D$ 라 할 때,
$$
\frac{D}{4}=a^{2}-\left(b^{2}+c^{2}\right)<0
$$
따라서 방정식은 서로 다른 두 허근을 갖는다.
답 0

---

#### 002. `TZ10-08-W02`

##### 문제
사차방정식 $x^{4}-(m-1) x^{2}+m+3=0$ 이 서로 다른 두 실근과 서로 다른 두 허근을 가 질 때, 실수 $m$ 의 값의 범위는?
이차방정식의 실근의 부호
(1) $m<-3$
(2) $m<1$
(3) $-3<m<1$
(4) $-1<m<3$
(5) $m<-3$ 또는 $m>1$

##### 풀이
$x^{2}=X$ 로 놓으면
$$
X^{2}-(m-1) X+m+3=0
$$
방정식 (ㄱ)의 두 근의 부호가 서로 다르면 주어진 사 차방정식은 서로 다른 두 실근과 서로 다른 두 허근 을 갖는다. 즉, (두 근의 곱) $=m+3<0$ 이므로
$$
m<-3
$$
답 ①

---

#### 003. `TZ10-08-W03`

##### 문제
삼차방정식 $x^{3}+a x^{2}+7 x+b=0$ 의 한 근이 $1+2 i$ 일 때, 실수 $a, b$ 의 곱 $a b$ 의 값은? (단, $i=\sqrt{-1}$ )
삼차방정식
(1) 6
(2) 8
(3) 10
(4) 12
(5) 15

##### 풀이
주어진 방정식에 $x=1+2 i$ 를 대입하면
$$
\begin{aligned}
& (1+2 i)^{3}+a(1+2 i)^{2}+7(1+2 i)+b=0 \\
& (-11-2 i)+a(-3+4 i)+7(1+2 i)+b=0 \\
& (-3 a+b-4)+(4 a+12) i=0
\end{aligned}
$$
$a, b$ 가 실수이므로
$$
\begin{aligned}
& -3 a+b-4=0,4 a+12=0 \\
& \therefore a=-3, b=-5 \\
& \therefore a b=(-3) \cdot(-5)=15
\end{aligned}
$$
답 ⑤

**신사고 쌤의 특별한 별해 1**
$x=1+2 i$ 에서 $\quad x-1=2 i$
양변을 제곱하면

$$
\begin{aligned}
& x^{2}-2 x+1=-4, \quad x^{2}-2 x+5=0 \\
& \left(x^{2}-2 x+5\right)(x+k)=0
\end{aligned}
$$

(ㄱ)의 전개식에서 일차항의 계수가 7이므로

$$
-2 k+5=7 \quad \therefore k=-1
$$

즉, $\left(x^{2}-2 x+5\right)(x-1)=0$ 이므로

$$
\begin{aligned}
& x^{3}-3 x^{2}+7 x-5=0 \\
& \therefore a b=(-3) \cdot(-5)=15
\end{aligned}
$$

**신사고 쌤의 특별한 별해 2**
한 근이 $1+2 i$ 이므로 다른 한 근은 $1-2 i$ 이다.
따라서 삼차방정식의 세 근을 $1+2 i, 1-2 i, \alpha$ 라 하면
삼차방정식의 근과 계수의 관계에 의하여

$$
\begin{aligned}
& (1+2 i)+(1-2 i)+\alpha=-a \\
& (1+2 i)(1-2 i)+(1+2 i) \alpha+(1-2 i) \alpha=7 \\
& (1+2 i)(1-2 i) \alpha=-b
\end{aligned}
$$

이므로

$$
2+\alpha=-a, 5+2 \alpha=7,5 \alpha=-b
$$

따라서 $\alpha=1, a=-3, b=-5$ 이므로

$$
a b=(-3) \cdot(-5)=15
$$

---

#### 004. `TZ10-08-W04`

##### 문제
사차방정식 $x^{4}-5 x^{2}-176=0$ 의 모든 실근의 곱은?
사차방정식
(1) -20
(2) -16
(3) -12
(4) 12
(5) 16

##### 풀이
$x^{2}=t$ 로 놓으면 $\quad t^{2}-5 t-176=0$
$$
(t+11)(t-16)=0
$$
이 때, 주어진 방정식이 실근을 가지려면 $t \geqq 0$ 이어 야 하므로 $\quad t=16$
즉, $x^{2}=16$ 이므로 $\quad x= \pm 4$
따라서 모든 실근의 곱은 -16 이다. 답 ②

---

#### 005. `TZ10-08-W05`

##### 문제
삼차방정식 $x^{3}-3 x^{2}-9 x+2=0$ 의 세 근을 $\alpha, \beta, \gamma$ 라 할 때, $(\alpha-2)(\beta-2)(\gamma-2)$ 의 값은?
근과 계수의 관계
(1) 16
(2) 18
(3) 20
(4) 22
(5) 24

##### 풀이
삼차방정식의 근과 계수의 관계에 의하여
$$
\begin{aligned}
& \alpha+\beta+\gamma=3, \alpha \beta+\beta \gamma+\gamma \alpha=-9, \alpha \beta \gamma=-2 \\
& \therefore(\alpha-2)(\beta-2)(\gamma-2) \\
& =\alpha \beta \gamma-2(\alpha \beta+\beta \gamma+\gamma \alpha)+4(\alpha+\beta+\gamma)-8 \\
& =-2-2 \cdot(-9)+4 \cdot 3-8 \\
& =20
\end{aligned}
$$
답 ③

**신사고 쌤의 특별한 별해**
주어진 방정식의 세 근이 $\alpha, \beta, \gamma$ 이므로

$$
x^{3}-3 x^{2}-9 x+2=(x-\alpha)(x-\beta)(x-\gamma)
$$

(ㄱ)의 양변에 $x=2$ 를 대입하면

$$
\begin{aligned}
& (2-\alpha)(2-\beta)(2-\gamma)=8-12-18+2=-20 \\
& \therefore(\alpha-2)(\beta-2)(\gamma-2)=20
\end{aligned}
$$

---

### STEP 2. MAIN TRAINING

#### 예제 1 방정식의 근의 판별 `TZ10-08-E1`

$x$ 에 대한 사차방정식 $x^{4}+a x^{2}+a^{4}-18 a^{2}+b^{2}-8 b+97=0$ 이 두 개의 허근과 한 개의 중근을 갖도록 하 는 실수 $a, b$ 의 합 $a+b$ 의 값은?
(1) 1
(2) 3
(3) 5
(4) 7
(5) 9
(7) |구하는 것은 | 사차방정식이 두 개의 허근과 한 개의 중근을 갖도록 하는 $a, b$ 의 값의 합
(ㅈ) |주어진조건| 사차방정식 $x^{4}+a x^{2}+a^{4}-18 a^{2}+b^{2}-8 b+97=0$
0 | 알고있는것| 이차방정식 $a x^{2}+b x+c=0$ 이 서로 다른 부호의 두 근을 가지면 $\frac{c}{a}<0$ 이다.

풀 $x^{2}=t$ 로 놓으면

$$
t^{2}+a t+a^{4}-18 a^{2}+b^{2}-8 b+97=0
$$

방정식 (ㄱ)의 두 근을 $\alpha, \beta(\alpha<\beta)$ 라 할 때, 주어진 방정식이 두 개의 허 근과 한 개의 중근을 가지려면 $\quad \alpha<0, \beta=0$
(i) $\alpha+\beta=-a<0$ 이므로 $\quad a>0$
(ii) $\alpha \beta=a^{4}-18 a^{2}+b^{2}-8 b+97=0$ 이므로

$$
\begin{aligned}
& \left(a^{2}-9\right)^{2}+(b-4)^{2}=0 \\
& a^{2}=9, b=4
\end{aligned}
$$

(i), (ii)에서 $\quad a=3, b=4$

$$
\therefore a+b=3+4=7
$$

답 ④
$\beta>0$ 이면 $x^{2}=\beta$ 인 $x$ 는 $x= \pm \sqrt{\beta}$ 이므로 서로 다른 두 실근을 갖게 된다.
$a, b$ 가 실수이므로
$A^{2}+B^{2}=0$ 의 끌로 벼형하여 $A=0, B=0$ 임을 이용한다. $\square$

---

#### 유제 1-1 `TZ10-08-Y1-1`

##### 문제
사차방정식 $x^{4}+(a+b) x^{2}-2 a^{2}-b^{2}-3 a b+8 a+5 b-6=0$ 이 서로 다른 두 실근과 서 로 다른 두 허근을 갖도록 실수 $a, b$ 의 값을 정할 때, 다음 중 순서쌍 $(a, b)$ 가 될 수 없 는 것은?
(1) $(1,1)$
(2) $(1,3)$
(3) $(2,3)$
(4) $(3,1)$
(5) $(3,3)$

##### 풀이
$x^{2}=X$ 로 놓으면

$$
X^{2}+(a+b) X-2 a^{2}-b^{2}-3 a b+8 a+5 b-6=0
$$

이 방정식의 두 근의 부호가 서로 달라야 하므로
$($ 두 근의 곱 $)=-\left(2 a^{2}+b^{2}+3 a b-8 a-5 b+6\right)<0$

$$
\begin{aligned}
& 2 a^{2}+(3 b-8) a+(b-2)(b-3)>0 \\
& (a+b-3)(2 a+b-2)>0
\end{aligned}
$$

보기의 순서쌍 중에서 위의 부등식을 만족하지 않는 것은 $(1,1)$ 이다. 답 (1)

---

#### 유제 1-2 `TZ10-08-Y1-2`

##### 문제
$x$ 에 대한 삼차방정식 $x^{3}+(2 m+1) x-4 m-10=0$ 이 중근을 갖도록 하는 모든 실수 $m$ 의 값의 곱은?
(1) 1
(2) 3
(3) 5
(4) 8
(5) 13

##### 풀이
$x^{3}+(2 m+1) x-4 m-10=0$ 에서 $x=2$ 일 때, 등식이 성립하므로

$$
(x-2)\left(x^{2}+2 x+2 m+5\right)=0
$$

따라서 주어진 삼차방정식이 중근을 가지려면

(i) $x^{2}+2 x+2 m+5=0$ 이 중근을 갖는 경우 판별식 $D$ 라 하면
$$
\frac{D}{4}=1-2 m-5=0 \quad \therefore m=-2
$$
(ii) $x=2$ 가 방정식 $x^{2}+2 x+2 m+5=0$ 의 근인 경우 $x=2$ 를 $x^{2}+2 x+2 m+5=0$ 에 대입하면
$$
4+4+2 m+5=0 \quad \therefore m=-\frac{13}{2}
$$
(i) , (ii)에서 모든 $m$ 의 값의 곱은
$$
(-2) \times\left(-\frac{13}{2}\right)=13
$$
답 ⑤

---

#### 예제 2 공통인 실근 `TZ10-08-E2`

두 이차방정식 $x^{2}+p x+3 q=0, x^{2}+q x+3 p=0$ 이 공통인 실근을 가질 때, 실수 $p, q$ 의 합 $p+q$ 의 값 은? (단, $p \neq q$ )
(1) -3
(2) -1
(3) 1
(4) 3
(5) 5
(ㄱ) |구하는것은| $p+q$ 의 값
(ㅈ) |주어진조건| 두 이차방정식 $x^{2}+p x+3 q=0, x^{2}+q x+3 p=0$ 이 공통인 실근을 갖는다.
(O) | 알고있는것| 두 방정식 $f(x)=0$ 과 $g(x)=0$ 의 공통인 실근이 $\alpha$ 이면 $\quad f(\alpha)=0, g(\alpha)=0$

풀 공통인 실근을 $\alpha$ 라 하면
01

$$
\begin{aligned}
& \alpha^{2}+p \alpha+3 q=0 \\
& \alpha^{2}+q \alpha+3 p=0
\end{aligned}
$$

(ㄱ)-(ㄴ)을 하면

$$
\begin{aligned}
& (p-q) \alpha-3(p-q)=0 \\
& (p-q)(\alpha-3)=0
\end{aligned}
$$

$p \neq q$ 이므로 $\quad \alpha=3$
이차식과 이차식의 연립방정 식은 인수분해하거나 이차항 또는 상수항을 소거하여 푼 다.

I
이를 (ㄱ)에 대입하면

$$
\begin{aligned}
& 9+3 p+3 q=0 \\
& \therefore p+q=-3
\end{aligned}
$$

답 (1)

---

#### 유제 2-1 `TZ10-08-Y2-1`

##### 문제
두 이차방정식 $x^{2}+a x-3=0$ 과 $x^{2}-3 x+a=0$ 이 공통인 실근을 갖도록 하는 모든 실 수 $a$ 의 값의 합은?
(1) -3
(2) -2
(3) -1
(4) 1
(5) 2

##### 풀이
공통인 실근을 $\alpha$ 라 하면

$$
\begin{aligned}
& \alpha^{2}+a \alpha-3=0 \\
& \alpha^{2}-3 \alpha+a=0
\end{aligned}
$$

(ㄱ)-(ㄴ)을 하면 $\quad(a+3) \alpha-(a+3)=0$

$$
(a+3)(\alpha-1)=0
$$

(i) $a+3 \neq 0$ 일 때 $\quad \alpha=1$ 이 때, (ㄱ)에서 $1+a-3=0$ 이므로 $\quad a=2$
(ii) $a+3=0$, 즉 $a=-3$ 일 때
두 방정식은 $x^{2}-3 x-3=0$ 으로 일치하고, 이 방정 식의 판별식 $D=(-3)^{2}+12>0$ 이므로 서로 다른 두 실근을 갖는다. 즉, 공통인 실근이 존재한다.
(i) , (ii)에서 모든 $a$ 의 값의 합은
$$
2+(-3)=-1
$$
답 ③

---

#### 유제 2-2 `TZ10-08-Y2-2`

##### 문제
두 이차방정식 $x^{2}-\frac{1}{p} x-q=1, x^{2}-\frac{1}{q} x-p=1$ 이 공통인 실근을 가질 때, $\
p q\
$ 의 값 은? (단, $p \neq q$ )
(1) $\frac{1}{3}$
(2) $\frac{1}{2}$
(3) 1
(4) 2
(5) 3

##### 풀이
공통인 실근을 $\alpha$ 라 하면

$$
\begin{aligned}
& \alpha^{2}-\frac{1}{p} \alpha-q=1 \\
& \alpha^{2}-\frac{1}{q} \alpha-p=1
\end{aligned}
$$

(ㄱ)-(ㄴ)을 하면 $\quad-\left(\frac{1}{p}-\frac{1}{q}\right) \alpha-(q-p)=0$

$$
\begin{aligned}
& \frac{q-p}{p q} \alpha+(q-p)=0 \\
& (q-p)\left(\frac{1}{p q} \alpha+1\right)=0
\end{aligned}
$$

$p \neq q$ 이므로 $\quad \alpha=-p q$
이를 (ㄱ)에 대입하면

$$
\begin{aligned}
& (-p q)^{2}-\frac{1}{p} \cdot(-p q)-q=1 \\
& p^{2} q^{2}=1 \quad \therefore|p q|=1
\end{aligned}
$$

답 ③

---

#### 예제 3 근과 계수의 관계 `TZ10-08-E3`

이차방정식 $x^{2}+x+1=0$ 의 두 근을 $\alpha, \beta$ 라 하자. $f(\alpha)=\beta, f(\beta)=\alpha, f(1)=-1$ 을 만족하는 이차방 정식 $f(x)=0$ 에 대한 다음 〈보기〉의 설명 중 옳은 것을 모두 고르면?
보
기
ㄱ. 두 근의 합은 2 이다.
ㄴ. 두근의 곱은 -2 이다.
ㄷ. 두 근의 차는 $2 \sqrt{3}$ 이다.
(1) ᄀ
(2) ᄂ
(3) ᄃ
(4) ㄱ, ㄴ
(5) ㄱ, ㄴ, ㄷ

(ㅈ) |주어 진조건| 이차방정식 $x^{2}+x+1=0$ 의 두 근을 $\alpha, \beta$ 라 할 때, $\quad f(\alpha)=\beta, f(\beta)=\alpha, f(1)=-1$
0 | 알고 있는것| 이차방정식 $a x^{2}+b x+c=0$ 의 두 근을 $\alpha, \beta$ 라 할 때, $\quad \alpha+\beta=-\frac{b}{a}, \alpha \beta=\frac{c}{a}$
글 근과 계수의 관계에 의하여 $\alpha+\beta=-1, \alpha \beta=1$
$f(x)=a x^{2}+b x+c(a \neq 0)$ 로 놓으면
$$
\begin{aligned}
& f(\alpha)=\beta \text { 에서 } \quad a \alpha^{2}+b \alpha+c=\beta \\
& f(\beta)=\alpha \text { 에서 } \quad a \beta^{2}+b \beta+c=\alpha \\
& f(1)=-1 \text { 에서 } \quad a+b+c=-1
\end{aligned}
$$
(ㄱ)-(ㄴ)에서 $\quad a\left(\alpha^{2}-\beta^{2}\right)+b(\alpha-\beta)=-(\alpha-\beta)$
$$
a(\alpha+\beta)+b=-1 \quad \therefore-a+b=-1
$$
(ㄱ)+(ㄴ)에서 $\quad a\left(\alpha^{2}+\beta^{2}\right)+b(\alpha+\beta)+2 c=\alpha+\beta$
$$
-a-b+2 c=-1
$$
(ㄷ), (ㄹ), (ㅁ)을 연립하여 풀면 $\quad a=\frac{1}{3}, b=-\frac{2}{3}, c=-\frac{2}{3}$ 즉, $f(x)=\frac{1}{3} x^{2}-\frac{2}{3} x-\frac{2}{3}=0$ 이므로
ㄱ. 두 근의 합은 2 이다.
ㄴ. 두 근의 곱은 -2 이다.
ㄷ. 두 근의 차는 $2 \sqrt{3}$ 이다.
이상에서 ㄱ, ㄴ, ㄷ 모두 옳다. 답 ⑤
$$
\begin{aligned}
\alpha^{2}+\beta^{2} & =(\alpha+\beta)^{2}-2 \alpha \beta \\
& =(-1)^{2}-2=-1,
\end{aligned}
$$
방정식 $\frac{1}{3} x^{2}-\frac{2}{3} x-\frac{2}{3}=0$ 의 두 근을 $\gamma, \delta(\gamma>\delta)$ 라 하 면
$$
\begin{aligned}
& \gamma+\delta=2, \gamma \delta=-2 \\
& \therefore(\gamma-\delta)^{2} \\
& =(\gamma+\delta)^{2}-4 \gamma \delta \\
& =4+8=12 \\
& \therefore \gamma-\delta=2 \sqrt{3} \\
& \quad(\because \gamma-\delta>0)
\end{aligned}
$$

---

#### 유제 3-1 `TZ10-08-Y3-1`

##### 문제
이차방정식 $x^{2}+x+1=0$ 의 한 허근을 $\alpha$ 라 할 때, 복소수 $z$ 를 $z=\frac{3 \alpha+1}{\alpha+1}$ 이라 하자. 이 때, $z \bar{z}$ 의 값은? (단, $\bar{z}$ 는 $z$ 의 켤레복소수이다.)
(1) 5
(2) 7
(3) 9
(4) 11
(5) 13

##### 풀이
이차방정식의 두 근은 $\alpha, \bar{\alpha}$ 이므로 근과 계수 의 관계에 의하여

$$
\begin{aligned}
\alpha+\bar{\alpha} & =-1, \alpha \bar{\alpha}=1 \\
\therefore z \bar{z} & =\left(\frac{3 \alpha+1}{\alpha+1}\right) \overline{\left(\frac{3 \alpha+1}{\alpha+1}\right)} \\
& =\frac{(3 \alpha+1)(3 \bar{\alpha}+1)}{(\alpha+1)(\bar{\alpha}+1)} \\
& =\frac{9 \alpha \bar{\alpha}+3(\alpha+\bar{\alpha})+1}{\alpha \bar{\alpha}+(\alpha+\bar{\alpha})+1} \\
& =\frac{9 \cdot 1+3 \cdot(-1)+1}{1+(-1)+1}=7
\end{aligned}
$$

답 ②

---

#### 예제 4 방정식 $x^{3}=1$ 의 허근 $\omega$ `TZ10-08-E4`

방정식 $x^{3}=1$ 의 한 허근 $\omega$ 에 대하여 $f(n)=\frac{\omega^{n}+1}{\bar{\omega}^{n}}(n$ 은 자연수 $)$ 로 정의할 때, $f(1)+f(2)+f(3)+\cdots+f(50)$ 의 값을 구하시오. (단, $\bar{\omega}$ 는 $\omega$ 의 켤레복소수이다.)
(ㄱ) |구하는것은| $f(1)+f(2)+f(3)+\cdots+f(50)$ 의 값
(x) | 주어 진조건| 방정식 $x^{3}=1$ 의 한 허근 $\omega$ 에 대하여 $f(n)=\frac{\omega^{n}+1}{\bar{\omega}^{n}}$
(O) | 알고 있는 것 | 계수가 실수인 이차방정식 $a x^{2}+b x+c=0$ 의 한 허근이 $\omega$ 이면 다른 한 근은 $\bar{\omega}$ 이다.

룰 $x^{3}-1=0$ 에서 $\quad(x-1)\left(x^{2}+x+1\right)=0$
$\omega$ 와 $\bar{\omega}$ 는 이차방정식 $x^{2}+x+1=0$ 의 두 근이므로

$$
\omega^{2}+\omega+1=0, \omega^{3}=\bar{\omega}^{3}=1, \omega \bar{\omega}=1 \text {, 즉 } \bar{\omega}=\omega^{2}
$$

따라서 정수 $k$ 에 대하여 $\omega^{3}=\omega \bar{\omega}$ 이므로

(i) $n=3 k$ 일 때, $\omega^{n}=\left(\omega^{3}\right)^{k}=1, \bar{\omega}^{n}=\omega^{2 n}=\left(\omega^{3}\right)^{2 k}=1$ 이므로
$$
\begin{aligned}
& \omega\left(\omega^{2}-\bar{\omega}\right)=0 \\
& \therefore \omega^{2}=\bar{\omega}
\end{aligned}
$$
$$
f(n)=\frac{1+1}{1}=2
$$
(ii) $n=3 k+1$ 일 때, $\omega^{n}=\left(\omega^{3}\right)^{k} \omega=\omega, \bar{\omega}^{n}=\omega^{2 n}=\left(\omega^{3}\right)^{2 k} \omega^{2}=\omega^{2}$ 이므로
$$
f(n)=\frac{\omega+1}{\omega^{2}}=\frac{\omega+1}{-(\omega+1)}=-1
$$
(iii) $n=3 k+2$ 일 때, $\omega^{n}=\left(\omega^{3}\right)^{k} \omega^{2}=\omega^{2}, \bar{\omega}^{n}=\omega^{2 n}=\left(\omega^{3}\right)^{2 k} \omega^{4}=\omega$ 이므로
$$
f(n)=\frac{\omega^{2}+1}{\omega}=\frac{-\omega}{\omega}=-1
$$
$$
\begin{aligned}
& \therefore f(1)+f(2)+f(3)+\cdots+f(50) \\
& =16\{f(1)+f(2)+f(3)\}+f(49)+f(50) \\
& =16 \times 0+(-1)+(-1)=-2
\end{aligned}
$$
답 -2

---

#### 유제 4-1 `TZ10-08-Y4-1`

##### 문제
방정식 $x+\frac{1}{x}=-1$ 의 한 근을 $\omega$ 라 할 때, 다음 〈보기〉의 설명 중 옳은 것을 모두 고르 면?
보기
ㄱ. $\omega^{6}=1$ ㄴ. $\omega^{2 n}+\omega^{n}+1=0$ ( $n$ 은 자연수)
ㄷ. $(\omega+1)(\bar{\omega}+1)=1$ ( $\bar{\omega}$ 는 $\omega$ 의 켤레복소수)
(1) ᄀ  (2) ㄱ, ㄴ  (3) ㄱ, ㄷ  (4) ㄴ, ㄷ

##### 풀이
$x+\frac{1}{x}=-1$ 의 양변에 $x$ 를 곱하여 정리하면

$$
x^{2}+x+1=0
$$

양변에 $x-1$ 을 곱하면

$$
(x-1)\left(x^{2}+x+1\right)=0 \quad \therefore x^{3}-1=0
$$

$\omega$ 는 이 방정식의 한 허근이므로

$$
\omega^{2}+\omega+1=0, \omega^{3}=1
$$

ㄱ. $\omega^{6}=\left(\omega^{3}\right)^{2}=1$
ㄴ. [반례] $n=3$ 이면
$$
\omega^{2 n}+\omega^{n}+1=\omega^{6}+\omega^{3}+1=3 \neq 0
$$
ㄷ. 방정식 $x^{2}+x+1=0$ 의 두 근이 $\omega, \bar{\omega}$ 이므로
$$
\begin{aligned}
& \omega+\bar{\omega}=-1, \omega \bar{\omega}=1 \\
& \begin{aligned}
\therefore(\omega+1)(\bar{\omega}+1) & =\omega \bar{\omega}+\omega+\bar{\omega}+1 \\
& =1+(-1)+1=1
\end{aligned}
\end{aligned}
$$

이상에서 옳은 것은 ᄀ, ᄃ 이다.
답 ③

---

#### 예제 5 고차방정식 `TZ10-08-E5`

사차방정식 $2 x^{4}+3 x^{3}-x^{2}+3 x+2=0$ 의 모든 실근의 합을 $a$, 모든 실근의 곱을 $b$ 라 할 때, $a+b$ 의 값은?
(1) $-\frac{5}{2}$
(2) $-\frac{3}{2}$
(3) $-\frac{1}{2}$
(4) $\frac{1}{2}$
(5) $\frac{3}{2}$
(ㄱ) |구하는 것은| 사차방정식의 모든 실근의 합을 $a$, 곱을 $b$ 라 할 때, $a+b$ 의 값
(ㅈ) |주어진조건| 사차방정식 $2 x^{4}+3 x^{3}-x^{2}+3 x+2=0$
(O) | 알고있는것| $a x^{4}+b x^{3}+c x^{2}+b x+a=0$ 꼴의 사차방정식은 양변을 $x^{2}$ 으로 나눈다.

풀 $x \neq 0$ 이므로 양변을 $x^{2}$ 으로 나누면
$$
\frac{2 x^{2}+3 x-1+\frac{3}{x}+\frac{2}{x^{2}}=0}{2\left(x^{2}+\frac{1}{x^{2}}\right)+3\left(x+\frac{1}{x}\right)-1}=0
$$
$x+\frac{1}{x}=t$ 로 놓으면
$$
\begin{array}{ll}
2\left(t^{2}-2\right)+3 t-1=0, & 2 t^{2}+3 t-5=0 \\
(2 t+5)(t-1)=0 & \therefore t=-\frac{5}{2} \text { 또는 } t=1
\end{array}
$$
    (i) $t=-\frac{5}{2}$ 일 때, $x+\frac{1}{x}=-\frac{5}{2}$ 에서
$$
2 x^{2}+5 x+2=0
$$
이 때, 판별식 $D=5^{2}-4 \cdot 2 \cdot 2=9>0$ 이므로 이 방정식은 실근을 갖 는다.
    (ii) $t=1$ 일 때, $x+\frac{1}{x}=1$ 에서
$$
x^{2}-x+1=0
$$
이 때, 판별식 $D=(-1)^{2}-4 \cdot 1 \cdot 1=-3<0$ 이므로 이 방정식은 허 근을 갖는다.
(i) , (ii)에서 $2 x^{4}+3 x^{3}-x^{2}+3 x+2=0$ 의 실근은 $2 x^{2}+5 x+2=0$ 의 실 근과 일치하므로
$$
a=-\frac{5}{2}, b=1 \quad \therefore a+b=-\frac{3}{2}
$$
답 ②

내림차순 또는 오름차순으로 정리하였을 때, 계수가 좌우 대칭인 방정식울 상바방정식 이라고 한다.

(1) $a x^{4}+b x^{3}+c x^{2}+b x+a=0$ 꼴의 사차방정식은 $x^{2}$ 으 로양벼올ㄴㄴ눈후 $x+\frac{1}{x}=t$ 로 치환아여 방 정식을 푼다.
(2) $a x^{5}+b x^{4}+c x^{3}+c x^{2}$ $+b x+a=0$ 꼴의 오차방 정식은 $x=-1$ 을 바드시 근으로 갖는다.
따라서 인수분해를 이용 하여 사차방정식을 이끌 어낸 호 (1)과 같은 방법으 로 방정식을 푼다.

---

#### 유제 5-1 `TZ10-08-Y5-1`

##### 문제
사차방정식 $x(x+1)(x+2)(x+3)=24$ 의 모든 실근의 합은?
(1) -3  (2) -2  (3) -1  (4) 0

##### 풀이
$x(x+3)(x+1)(x+2)=24$ 에서

$$
\left(x^{2}+3 x\right)\left(x^{2}+3 x+2\right)=24
$$

$x^{2}+3 x=t$ 로 놓으면

$$
\begin{aligned}
& t(t+2)=24, \quad t^{2}+2 t-24=0 \\
& (t+6)(t-4)=0 \\
& \therefore t=-6 \text { 또는 } t=4
\end{aligned}
$$

(i) $x^{2}+3 x=-6$, 즉 $x^{2}+3 x+6=0$ 은 허근을 갖는다.
(ii) $x^{2}+3 x=4$, 즉 $x^{2}+3 x-4=0$ 은 실근을 갖고, 근과 계수의 관계에서 두 근의 합은 -3 이다.
(i) , (ii)에서 모든 실근의 합은 -3 이다.
답 ①

---

#### 예제 6 연립방정식 `TZ10-08-E6`

연립방정식 $\left\{\begin{array}{l}x y=k \\ x^{2}+y^{2}-x y^{2}-x^{2} y+12=0\end{array}\right.$ 을 만족하는 모든 $x, y$ 의 값이 항상 양수가 되도록 하는 실수 $k$ 의 값의 범위가 $a \leqq k<b$ 일 때, $a, b$ 의 합 $a+b$ 의 값은?
(1) 8
(2) 10
(3) 12
(4) 14
(5) 16
(7) | 구하는 것은 | 연립방정식이 양수인 근을 갖도록 하는 $k$ 의 값의 범위
(x) | 주어 진조건| 연립방정식 $\left\{\begin{array}{l}x y=k \\ x^{2}+y^{2}-x y^{2}-x^{2} y+12=0\end{array}\right.$
(O) | 알고있는것| 이차방정식의 두 근 $\alpha, \beta$ 가 모두 양수이면 $\quad D \geqq 0, \alpha+\beta>0, \alpha \beta>0$

롤 $x+y=t(t>0)$ 로 놓으면 $\quad x^{2}+y^{2}=(x+y)^{2}-2 x y=t^{2}-2 k$
$01 x^{2}+y^{2}-x y(x+y)+12=0$ 에 대입하면

$$
t^{2}-k t-2 k+12=0
$$

$t$ 에 대한 이차방정식 (ㄱ)의 두 근이 모두 양수이다.
(i)

$$
\begin{aligned}
D= & (-k)^{2}-4(-2 k+12) \geqq 0, \quad k^{2}+8 k-48 \geqq 0 \\
& (k+12)(k-4) \geqq 0 \\
& \therefore k \leqq-12 \text { 또는 } k \geqq 4
\end{aligned}
$$

(ii) (두 근의 합) $=k>0$
(iii) (두 근의 곱) $=-2 k+12>0$

$$
\therefore k<6
$$

이상에서 $k$ 의 값의 범위는 $\quad 4 \leqq k<6$

$$
\therefore a+b=4+6=10
$$

답 ② 이차방정식 $a x^{2}+b x+c=0$ 의 두 근 $\alpha, \beta$ 가 모두 양수인 경우는 다음 조건올 모두 만 족한다.
(1) $D=b^{2}-4 a c \geqq 0$
(2) $\alpha+\beta=-\frac{b}{a}>0$
(3) $\alpha \beta=\frac{c}{a}>0$

---

#### 유제 6-1 `TZ10-08-Y6-1`

##### 문제
서로 다른 세 수 $x, y, z$ 에 대한 연립방정식 $\left\{\begin{array}{l}x+a y=a \\ y+a z=a \\ z+a x=a\end{array}\right.$ 의 해가 존재하도록 하는 상수
$a$ 의 값을 모두 구하시오.

##### 풀이
$a \neq 0$ 이므로 두 번째 식에는 $a$ 를, 세 번째 식 에는 $a^{2}$ 을 곱하면

$$
\begin{aligned}
& x+a y=a \\
& a y+a^{2} z=a^{2} \\
& a^{2} z+a^{3} x=a^{3}
\end{aligned}
$$

(ㄱ)-(ㄴ)+(ㄷ)을 하면

$$
\begin{aligned}
& x+a^{3} x=a-a^{2}+a^{3} \\
& (a+1)\left(a^{2}-a+1\right) x=a\left(a^{2}-a+1\right) \\
& \left(a^{2}-a+1\right)\{(a+1) x-a\}=0 \\
& \therefore(a+1) x=a \text { 또는 } a^{2}-a+1=0
\end{aligned}
$$

(i) $(a+1) x=a$ 에서 $a=-1$ 이면 해가 없다.
즉, $a \neq-1$ 이므로 $\quad x=\frac{a}{a+1}$
그런데 $z+a x=a$ 에서 $z=a-\frac{a^{2}}{a+1}=-\frac{a}{a+1}$ 이므 로 $x=z$ 가 되어 조건에 모순이다.
(ii) $a^{2}-a+1=0$ 에서
$$
a=\frac{1 \pm \sqrt{3} i}{2}
$$
답 $\frac{1 \pm \sqrt{3} i}{2}$

[참고] 위의 방정식에서 $a=\frac{1 \pm \sqrt{3} i}{2}$ 일 때, 연립방정식의 해 는 $x=\frac{1 \pm \sqrt{3} i}{2}, y=0, z=1$ 이다.

---

#### 유제 6-2 `TZ10-08-Y6-2`

##### 문제
연립방정식 $\left\{\begin{array}{l}k x+y=0 \\ k y+z=0 \\ x+y+z=0\end{array}\right.$ 이 $x=y=z=0$ 이외의 해를 가질 때, $k-k^{2}$ 의 값을 구하시오.

##### 풀이
$x+y+z=0$ 에서

$$
z=-x-y
$$

이를 두 번째 식에 대입하면

$$
\left\{\begin{array}{l}
k x+y=0 \\
-x+(k-1) y=0
\end{array}\right.
$$

연립방정식이 $x=y=z=0$ 이외의 해를 가지므로 이 연 립방정식의 해는 무수히 많다. 즉,

$$
\begin{aligned}
& \frac{k}{-1}=\frac{1}{k-1}, \quad k^{2}-k=-1 \\
& \therefore k-k^{2}=1
\end{aligned}
$$

답 1
**신사고 쌤의 특별한 별해**
$y=-k x, z=-k y=k^{2} x$ 를 $x+y+z=0$ 에 대입하면

$$
x+(-k x)+k^{2} x=0, \quad x\left(k^{2}-k+1\right)=0
$$

$x=0$ 이외의 해를 가지므로

$$
k^{2}-k+1=0 \quad \therefore k-k^{2}=1
$$

---

#### 예제 7 부정방정식 `TZ10-08-E7`

방정식 $x^{2}-x y+y+11=0$ 을 만족하는 정수 $x, y$ 의 순서쌍 $(x, y)$ 의 개수는?
(1) 3
(2) 4
(3) 6
(4) 8
(5) 12
(ㄱ) |구하는것은| 부정방정식의 해의 개수
(ᄌ) |주어진조건| 정수 $x, y$ 에 대한 방정식 $x^{2}-x y+y+11=0$
(O) | 알고있는것| 정수인 조건의 부정방정식은 (일차식)×(일차식)=(정수)의 꼴로 나타내어 약수와 배수의 성질을 이용한다.

풀
$x^{2}-x y+y+11=0$ 에서

$$
\begin{aligned}
& x^{2}-1-x y+y=-12 \\
& (x-1)(x+1)-y(x-1)=-12 \\
& (x-1)(x+1-y)=-12
\end{aligned}
$$

이 때, $x, y$ 가 정수이므로 $x-1, x+1-y$ 도 정수이다.
따라서 $|x-1|$ 이 12 의 양의 약수이므로

$$
x-1= \pm 1, \pm 2, \pm 3, \pm 4, \pm 6, \pm 12
$$

이 때, $x$ 의 값이 정해지면 $y$ 의 값도 정해지므로 구하는 순서쌍의 개수는 12 이다.

답 ⑤ 방정식의 해는 다음과 같다. $(-11,-11),(-5,-6)$, $(-3,-5),(-2,-5)$, (-1, -6), (0, -11), (2, 15), (3, 10), (4, 9), (5, 9), (7, 10), $(13,15)$
밯

$$
\begin{aligned}
& x y-y=x^{2}+11 \text { 에서 } \quad(x-1) y=x^{2}+11 \\
& \therefore y=\frac{x^{2}+11}{x-1}=\frac{(x-1)(x+1)+12}{x-1} \\
& =x+1+\frac{12}{x-1}
\end{aligned}
$$

이 때, $x, y$ 가 정수이므로 $|x-1|$ 은 12의 양의 약수이고, $x$ 가 정해지면 $y$ 의 값도 정해지므로 주어진 방정식의 해는 모두 12개이다.

---

#### 유제 7-1 `TZ10-08-Y7-1`

##### 문제
방정식 $5 x^{2}-12 x y+10 y^{2}-6 x-4 y+13=0$ 을 만족하는 실수 $x, y$ 의 합 $x+y$ 의 값은?
(1) 5
(2) 6
(3) 7
(4) 8
(5) 9

##### 풀이
$5 x^{2}-12 x y+10 y^{2}-6 x-4 y+13=0$ 에서

$$
\begin{aligned}
& \left(x^{2}-6 x+9\right)+\left(y^{2}-4 y+4\right)+\left(4 x^{2}-12 x y+9 y^{2}\right)=0 \\
& (x-3)^{2}+(y-2)^{2}+(2 x-3 y)^{2}=0
\end{aligned}
$$

$x, y$ 가 실수이므로 $\quad x=3, y=2,2 x=3 y$

$$
\therefore x+y=3+2=5
$$

답 ①

---

### STEP 3. PERFECT EXERCISE

#### 01. `TZ10-08-P01`

##### 문제
이차방정식 $2 x^{2}+(6 a+5) x+4=0$ 의 두 근을 $\alpha, \beta$ 라 할 때, $\left(\alpha^{2}+3 a \alpha+2\right)\left(\beta^{2}+3 a \beta+2\right)$ 의 값은?
(1) $\frac{5}{4}$
(2) $\frac{5}{2}$
(3) 5
(4) $\frac{25}{4}$
(5) $\frac{25}{2}$

##### 정답
⑤

##### 신사고 쌤의 KEY POINT
방정식 $f(x)=0$ 의 근이 $x=\alpha$ 이 면 $f(\alpha)=0$ 이다.

##### 풀이
$\alpha$ 가 주어진 방정식의 근이므로
$$
2 \alpha^{2}+6 a \alpha+5 \alpha+4=0
$$
양변을 2로 나누면 $\quad \alpha^{2}+3 a \alpha+2=-\frac{5}{2} \alpha$
마찬가지 방법으로 $\quad \beta^{2}+3 a \beta+2=-\frac{5}{2} \beta$
$$
\begin{aligned}
\therefore\left(\alpha^{2}+3 a \alpha+2\right)\left(\beta^{2}+3 a \beta+2\right) & =\left(-\frac{5}{2} \alpha\right)\left(-\frac{5}{2} \beta\right) \\
& =\frac{25}{4} \alpha \beta
\end{aligned}
$$
이차방정식의 근과 계수의 관계에서 $\quad \alpha \beta=2$
$\therefore($ 주어진 식 $)=\frac{25}{4} \alpha \beta=\frac{25}{4} \times 2=\frac{25}{2}$ 답 (5)

---

#### 02. `TZ10-08-P02`

##### 문제
0 이 아닌 두 실수 $a, b$ 에 대하여 $\frac{\sqrt{b}}{\sqrt{a}}=-\sqrt{\frac{b}{a}}$ 가 성립할 때, 다음 〈보기〉의 방정식 중 항상 실근이 존재하는 것을 모두 고르면?
보기
ㄱ. $x^{2}+a x+b=0$
ㄴ. $x^{2}+b x+a=0$
ㄷ. $b x^{2}+a x+b=0$
(1) ᄀ
(2) ᄂ
(3) ㄱ, ㄴ
(4) ㄴ,ㄷ
(5) ㄱ, ㄴ, ㄷ

##### 정답
②

##### 신사고 쌤의 KEY POINT
이차방정식 $a x^{2}+b x+c=0$ 의 판 별식 $D=b^{2}-4 a c$ 에 대하여 $D \geqq 0$ 이면 실근을 갖는다.

##### 풀이
$\frac{\sqrt{b}}{\sqrt{a}}=-\sqrt{\frac{b}{a}}$ 이므로 $\quad a<0, b>0$
    ㄱ. $D=a^{2}-4 b$ 이므로 항상 $D \geqq 0$ 이라고 할 수 없다.
    ㄴ. $D=b^{2}-4 a>0$
    ㄷ. $D=a^{2}-4 b^{2}$ 이므로 항상 $D \geqq 0$ 이라고 할 수 없다.
이상에서 항상 실근이 존재하는 것은 ㄴ뿐이다. 답 ②

---

#### 03. `TZ10-08-P03`

##### 문제
오른쪽 그림의 직각삼각형 ABC 의 넓이는 2 이고, 내
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_027.jpg)
접원의 반지름의 길이는 $r, \overline{ AD }=a, \overline{ CD }=b$ 이다. $a$, $b$ 를 두 근으로 하는 이차방정식을 $r x^{2}+m x+n=0$ 이 라 할 때, $m+n$ 을 $r$ 에 대한 식으로 나타내면?
(1) $2 r^{2}-4$
(2) $r^{2}+2 r-2$
(3) $r^{2}-2 r$
(4) $r^{2}-2 r-2$
(5) $2 r^{2}+4$

##### 정답
②

##### 신사고 쌤의 KEY POINT
원의 접선의 길이와 피타고라스 의 정리를 이용하여 $a, b, r$ 에 대 한 식을 세운다.

##### 풀이
$\overline{ AB }=a+r, \overline{ BC }=b+r$ 이고 삼각형 ABC의 넓이가 2이므로
$$
\begin{aligned}
& (a+r)(b+r)=4 \\
& \therefore r^{2}+(a+b) r+a b=4
\end{aligned}
$$
한편, 피타고라스의 정리에 의하여
$$
\begin{aligned}
& (a+r)^{2}+(b+r)^{2}=(a+b)^{2} \\
& r^{2}+(a+b) r-a b=0
\end{aligned}
$$
(ㄱ)+(ㄴ)을 하면 $\quad a+b=\frac{2-r^{2}}{r}$
(ㄱ)-(ㄴ)을 하면 $\quad a b=2$
이므로 $a, b$ 를 두 근으로 하는 이차방정식은
$$
r x^{2}+\left(r^{2}-2\right) x+2 r=0
$$
따라서 $m=r^{2}-2, n=2 r$ 이므로
$$
m+n=r^{2}+2 r-2
$$
답 ②

---

#### 04. `TZ10-08-P04`

##### 문제
이차방정식 $x^{2}-a x+b=0$ 이 양의 정수인 해를 갖는다. $a, b$ 가 소수일 때, $a, b$ 의 합 $a+b$ 의 값은?
(1) 5
(2) 7
(3) 8
(4) 9
(5) 10

##### 정답
①

##### 신사고 쌤의 KEY POINT
이차방정식 $x^{2}-a x+b=0$ 의 두 근을 $\alpha, \beta$ 라 할 때, $\alpha+\beta=a$, $\alpha \beta=b$ 이다.

##### 풀이
이차방정식 $x^{2}-a x+b=0$ 의 두 근을 $\alpha, \beta(\alpha<\beta)$ 라 할 때, 근과 계수 의 관계에 의하여
$$
\alpha+\beta=a
$$
$$
\alpha \beta=b
$$
$\alpha, \beta$ 는 자연수이고 $b$ 는 소수이므로 (ㄴ)에서
$$
\alpha=1, \beta=b
$$
따라서 (ㄱ)에서 $\quad a=b+1$
즉, $a$ 와 $b$ 는 연속한 두 자연수이므로 $a, b$ 모두 소수인 경우는
$$
\begin{aligned}
& a=3, b=2 \\
& \therefore a+b=5
\end{aligned}
$$
답 ①

---

#### 05. `TZ10-08-P05` (단답형)

##### 문제
삼차방정식 $x^{3}-10 x^{2}+m x+1-m=0$ 의 세 근이 모두 양의 정수일 때, 상 수 $m$ 의 값을 구하시오.

##### 정답
31

##### 신사고 쌤의 KEY POINT
근과 계수의 관계와 세 근이 모두 자연수임을 이용하여 세 근을 구 한다.

##### 풀이
삼차방정식의 세 근을 $\alpha, \beta, \gamma(\alpha \leqq \beta \leqq \gamma)$ 라고 하면 근과 계수의 관계에서
$$
\alpha+\beta+\gamma=10, \alpha \beta+\beta \gamma+\gamma \alpha=m, \alpha \beta \gamma=m-1
$$
세 근 중 $\alpha$ 의 값이 제일 작으므로 $\alpha$ 의 값은 1 또는 2 또는 3이다.
    (i) $\alpha=1$ 일 때,
$$
\begin{aligned}
& \beta+\gamma=9, \beta+\gamma+\beta \gamma=m, \beta \gamma=m-1 \\
& \therefore 9+m-1=m
\end{aligned}
$$
그런데 위의 방정식을 만족하는 $m$ 의 값은 존재하지 않는다.
    (ii) $\alpha=2$ 일 때,
$$
\beta+\gamma=8,2 \beta+2 \gamma+\beta \gamma=m, 2 \beta \gamma=m-1
$$
따라서 $2(m-16)=m-1$ 이므로 $\quad m=31$
이 때, $\beta \gamma=15$ 이므로 $\quad \alpha=2, \beta=3, \gamma=5$

    (iii) $\alpha=3$ 일 때,
$$
\beta+\gamma=7,3 \beta+3 \gamma+\beta \gamma=m, 3 \beta \gamma=m-1
$$
따라서 $3(m-21)=m-1$ 이므로 $\quad m=31$
이 때, $\beta \gamma=10$ 이므로 $\quad \alpha=3, \beta=2, \gamma=5$
이것은 $\alpha \leqq \beta \leqq \gamma$ 에 모순이다.
이상에서 $\quad m=31$ 답 31

---

#### 06. `TZ10-08-P06`

##### 문제
방정식 $x^{3}+1=0$ 의 한 허근 $\omega$ 에 대하여 함수 $f(n)$ 을
$$
f(n)=\omega^{n}+\frac{1}{\omega^{n}}(n \text { 은 자연수 })
$$
로 정의할 때, $f(1)+f(2)+f(3)+\cdots+f(125)$ 의 값은?
(1) -2
(2) -1
(3) 0
(4) 1
(5) 2

##### 정답
①

##### 신사고 쌤의 KEY POINT
방정식 $x^{3}+1=0$ 의 두 허근 $\omega$, $\bar{\omega}$ 에 대하여 다음이 성립한다.
    (1) $\omega^{3}=\bar{\omega}^{3}=-1$
    (2) $\omega^{2}-\omega+1=0$
$$
\bar{\omega}^{2}-\bar{\omega}+1=0
$$
    (3) $\omega+\bar{\omega}=1$
$$
\omega \bar{\omega}=1
$$

##### 풀이
$x^{3}+1=0$ 에서 $(x+1)\left(x^{2}-x+1\right)=0$ 이므로
$$
\omega^{3}=-1, \omega^{2}-\omega+1=0
$$
$\omega^{6}=1$ 이므로 정수를 6으로 나눌 때의 나머지를 기준으로 분류하면 정수 $k$ 에 대하여
    (i) $n=6 k+1$ 일 때,
$$
f(n)=\omega^{6 k+1}+\frac{1}{\omega^{6 k+1}}=\omega+\frac{1}{\omega}=\frac{\omega^{2}+1}{\omega}=\frac{\omega}{\omega}=1
$$
    (ii) $n=6 k+2$ 일 때,
$$
f(n)=\omega^{2}+\frac{1}{\omega^{2}}=\frac{\omega^{4}+1}{\omega^{2}}=\frac{-\omega+1}{\omega^{2}}=\frac{-\omega^{2}}{\omega^{2}}=-1
$$
    (iii) $n=6 k+3$ 일 때,
$$
f(n)=\omega^{3}+\frac{1}{\omega^{3}}=-1+(-1)==-2
$$
    (iv) $n=6 k+4$ 일 때,
$$
f(n)=\omega^{4}+\frac{1}{\omega^{4}}=-\left(\omega+\frac{1}{\omega}\right)=-1
$$
    (v) $n=6 k+5$ 일 때,
$$
f(n)=\omega^{5}+\frac{1}{\omega^{5}}=-\left(\omega^{2}+\frac{1}{\omega^{2}}\right)=1
$$
    (vi) $n=6 k$ 일 때,
$$
f(n)=\left(\omega^{6}\right)^{k}+\frac{1}{\left(\omega^{6}\right)^{k}}=1+1=2
$$
이상에서 $f(1)+f(2)+f(3)+f(4)+f(5)+f(6)=0$ 이므로
$$
\begin{aligned}
& f(1)+f(2)+f(3)+\cdots+f(125) \\
= & 21\{f(1)+f(2)+\cdots+f(6)\}-f(126) \\
= & 0-2=-2
\end{aligned}
$$
답 (1)

---

#### 07. `TZ10-08-P07`

##### 문제
$x, y$ 에 대한 연립방정식 $\left\{\begin{array}{l}2 x-y=5 \\ x^{2}+y^{2}=k\end{array}\right.$ 를 만족하는 $x, y$ 의 순서쌍 $(x, y)$ 가 오직 한 쌍 존재하도록 하는 실수 $k$ 의 값은?
(1) 1
(2) 2
(3) 3
(4) 4
(5) 5

##### 정답
⑤

##### 신사고 쌤의 KEY POINT
이차방정식 $a x^{2}+b x+c=0$ 이 오 직 하나의 실근을 갖는다.
$$
\Longleftrightarrow b^{2}-4 a c=0
$$

##### 풀이
$2 x-y=5$ 에서 $\quad y=2 x-5$
이를 $x^{2}+y^{2}=k$ 에 대입하면
$$
x^{2}+(2 x-5)^{2}=k, \quad 5 x^{2}-20 x+25-k=0
$$
이 방정식이 오직 하나의 실근을 가져야 하므로
$$
\begin{aligned}
& \frac{D}{4}=(-10)^{2}-5(25-k)=0 \\
& 100-125+5 k=0 \\
& \therefore k=5
\end{aligned}
$$
답 ⑤

---

#### 08. `TZ10-08-P08` (단답형)

##### 문제
$x \leqq y \leqq z$ 인 세 양의 정수 $x, y, z$ 에 대하여 방정식 $x+y+z=x y z$ 의 해 $x$, $y, z$ 의 순서쌍 $(x, y, z)$ 의 개수를 구하시오.

##### 정답
1

##### 신사고 쌤의 KEY POINT
주어진 방정식의 양변을 $x y z$ 로 나누어 본다.

##### 풀이
방정식의 양변을 $x y z$ 로 나누면
$$
\frac{1}{x y}+\frac{1}{y z}+\frac{1}{z x}=1
$$
이 때, $0<x y \leqq z x \leqq y z$ 이므로
$$
\begin{aligned}
& -\frac{1}{x y} \geqq \frac{1}{z x} \geqq \frac{1}{y z} \\
& 1=\frac{1}{x y}+\frac{1}{z x}+\frac{1}{y z} \leqq \frac{3}{x y} \\
& \therefore x y \leqq 3
\end{aligned}
$$
이를 만족하는 $x, y$ 의 순서쌍은
$$
(1,1),(1,2),(1,3)
$$
(ㄱ)은 각각 방정식 $x+y+z=x y z$ 의 해이므로
$$
\begin{aligned}
& 2+z=z, 3+z=2 z, 4+z=3 z \\
& \therefore z=3 \text { 또는 } z=2
\end{aligned}
$$
그런데 $x \leqq y \leqq z$ 이어야 하므로 구하는 순서쌍은 (1, 2, 3)의 1개뿐이다.
답 1

---

#### 09. `TZ10-08-P09` (서술형 주관식)

##### 문제
$x$ 에 대한 방정식 $\frac{x^{2}-a x}{b x-c}=\frac{m+1}{m-1}$ 의 두 근이 절대값이 같고 부호가 반대일 때, $m$ 을 $a, b$ 에 대한 식으로 나타내시오. (단, $a \neq-b$ ) [6점]

##### 정답
$\frac{a-b}{a+b}$

##### 신사고 쌤의 KEY POINT
절대값이 같고, 부호가 반대인 두 근은 $\alpha,-\alpha$ 로 놓을 수 있다.

##### 풀이
$\frac{x^{2}-a x}{b x-c}=\frac{m+1}{m-1}$ 에서
$$
\begin{aligned}
& (m-1) x^{2}-a(m-1) x=b(m+1) x-c(m+1) \\
& (m-1) x^{2}+(-a m-b m+a-b) x+c(m+1)=0
\end{aligned}
$$
2점
이 방정식의 두 근이 절대값이 같고 부호가 반대이므로 두 근을 $\alpha,-\alpha$ 라 하면
$$
\begin{aligned}
& \alpha+(-\alpha)=\frac{a m+b m-a+b}{m-1}=0 \\
& m(a+b)=a-b \\
& \therefore m=\frac{a-b}{a+b} \quad \cdots \cdots \text { 2점 }
\end{aligned}
$$
2점
답 $\frac{a-b}{a+b}$

---

#### 10. `TZ10-08-P10` (서술형 주관식)

##### 문제
$x, y, z$ 에 대한 연립방정식 $\left\{\begin{array}{l}x y+x+y=1 \\ y z+y+z=7 \\ x z+x+z=3\end{array}\right.$ 의 해를 구하시오.
(단, $x<y<z$ ) [8점]

##### 정답
$x=0, y=1, z=3$

##### 신사고 쌤의 KEY POINT
주어진 방정식을 변형하여
$($ 일차식 $) \times($ 일차식 $)=($ 정수 $)$ 의 꼴로 나타낸다.

##### 풀이
$x y+x+y=1$ 에서 $x y+x+y+1=2$ 이므로
$$
(x+1)(y+1)=2
$$
이와 같은 방법으로 다른 방정식도 변형하면
$$
\begin{aligned}
& (y+1)(z+1)=8 \\
& (z+1)(x+1)=4
\end{aligned}
$$
2점
(ㄱ), (ㄴ), (ㄷ)을 모두 곱하면
$$
\begin{aligned}
& (x+1)^{2}(y+1)^{2}(z+1)^{2}=8^{2} \\
& \therefore(x+1)(y+1)(z+1)= \pm 8
\end{aligned}
$$
1점
    (i) $(x+1)(y+1)(z+1)=8$ 일 때
$$
\begin{aligned}
& x+1=1, y+1=2, z+1=4 \\
& \therefore x=0, y=1, z=3 \quad \cdots \cdots \text { 2점 }
\end{aligned}
$$

(ii) $(x+1)(y+1)(z+1)=-8$ 일 때
$$
\begin{aligned}
& x+1=-1, y+1=-2, z+1=-4 \\
& \therefore x=-2, y=-3, z=-5
\end{aligned}
$$
이는 $x<y<z$ 에 모순이다. $\quad \cdots \cdots$ 2점
따라서 구하는 해는 $x=0, y=1, z=3$ 이다. $\cdots \cdots$ 1점
답 $x=0, y=1, z=3$

---

#### 11. `TZ10-08-P11` (서술형 주관식)

##### 문제
정수 $x, y$ 에 대하여 방정식 $\frac{1}{x+1}+\frac{1}{y}+\frac{1}{(x+1) y}=\frac{1}{2}$ 을 만족하는 $x, y$ 의 순서쌍 $(x, y)$ 의 개수를 구하시오. [8점]

##### 정답
6

##### 신사고 쌤의 KEY POINT
$($ 일차식 $) \times($ 일차식 $)=($ 정수 $)$ 의 꼴 로 나타낸다.

##### 풀이
$y(x+1) \neq 0$ 이므로 양변에 $2 y(x+1)$ 을 곱하면
$$
\begin{aligned}
& 2 y+2(x+1)+2=y(x+1) \\
& x y-y-2 x=4 \\
& y(x-1)-2(x-1)=6 \\
& \therefore(x-1)(y-2)=6 \quad \cdots \cdots \text { 3점 }
\end{aligned}
$$
$x, y$ 가 정수이므로 이를 만족하는 순서쌍 $(x, y)$ 를 모두 구하면
$$
\begin{aligned}
& (2,8),(3,5),(4,4),(7,3) \\
& (0,-4),(-1,-1),(-2,0),(-5,1) \quad \text { ⋯⋯ 3점 }
\end{aligned}
$$
이 중 $x=-1$ 인 경우와 $y=0$ 인 경우는 분모를 0이 되게 하므로 이것을 제외하면 구하는 순서쌍의 개수는 6이다. \_\_\_\_ 2점 답 6

---

## 09 부등식

### 핵심 개념 정리 (TEXT ZIP)

1 이차부등식의 해 ${ }^{(1)}$
이차방정식 $a x^{2}+b x+c=0(a>0)$ 이 서로 다른 두 실근 $\alpha, \beta(\alpha<\beta)$ 를 가질 때

(1) $a x^{2}+b x+c>0$ 의 해는 $\quad x<\alpha$ 또는 $x>\beta$
(2) $a x^{2}+b x+c \leqq 0$ 의 해는 $\quad \alpha \leqq x \leqq \beta$

2 특수한 해를 갖는 이차부등식
이차방정식 $a x^{2}+b x+c=0(a>0)$ 의 판별식을 $D=b^{2}-4 a c$ 라 할 때

|  | $D=0$ 일 때 | $D<0$ 일 때 |
| :--- | :--- | :--- |
| $a x^{2}+b x+c>0$ 의 해 | $x \neq \alpha$ 인 모든 실수 | 모든 실수 |
| $a x^{2}+b x+c<0$ 의 해 | 해는 없다. | 해는 없다. |
| $a x^{2}+b x+c \geqq 0$ 의 해 | 모든 실수 | 모든 실수 |
| $a x^{2}+b x+c \leqq 0$ 의 해 | $x=\alpha$ | 해는 없다. |

(단, $\alpha$ 는 $a x^{2}+b x+c=0$ 의 중근)

3 부등식의 증명에 이용되는 실수의 성질
임의의 실수 $a, b$ 에 대하여
(1) $a>b \Longleftrightarrow a-b>0$
(2) $a^{2} \geqq 0$
(3) $a^{2}+b^{2}=0 \Longleftrightarrow a=0, b=0$
(4) $|a|^{2}=a^{2},|a b|=|a||b|$
(5) $a>0, b>0$ 일 때, $a>b \Longleftrightarrow a^{2}>b^{2}$
(6) $-|a| \leqq a \leqq|a|$

4 절대부등식

(1) 산술평균, 기하평균, ${ }^{(2)}$ 조화평균의 관계
$a>0, b>0$ 일 때, $\quad \frac{a+b}{2} \geqq \sqrt{a b} \geqq \frac{2 a b}{a+b}$ (단, 등호는 $a=b$ 일 때 성립)
(2) 코시-슈바르츠의 부등식 ${ }^{(3)}$
$a, b, x, y$ 가 실수일 때,
$\left(a^{2}+b^{2}\right)\left(x^{2}+y^{2}\right) \geqq(a x+b y)^{2}$ (단, 등호는 $\frac{x}{a}=\frac{y}{b}$ 일 때 성립)
(1) ![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_028.jpg)
위의 그래프에서 이차부등식 $a x^{2}+b x+c \leqq 0$ 을 만족하는 $x$ 의 값의 범위는
$$
\alpha \leqq x \leqq \beta
$$
(2) 양수 조건이 주어지고 최대값 또는 최소값을 구하는 경우에 는 산술평균과 기하평균의 관 계를 이용한다.
(3) 실수 조건이 주어지고 최대값 또는 최소값을 구하는 경우에 는 코시-슈바르츠의 부등식을 이용한다.

절대부등식

(1) $a>0, b>0, c>0$ 일 때,
$\frac{a+b+c}{3} \geqq \sqrt[3]{a b c}$ (단, 등호는 $a=b=c$ 일 때 성립)
(2) $a, b, c, x, y, z$ 가 실수일 때,
$\left(a^{2}+b^{2}+c^{2}\right)\left(x^{2}+y^{2}+z^{2}\right) \geqq(a x+b y+c z)^{2}$ (단, 등호는 $\frac{x}{a}=\frac{y}{b}=\frac{z}{c}$ 일 때 성립)

### STEP 1. WARMING UP

#### 001. `TZ10-09-W01`

##### 문제
두 집합 $A=\left\{x \mid x^{2}-8 x+15 \leqq 0\right\}, B=\left\{x \mid x^{2}-(a+1) x+a \leqq 0\right\}$ 에 대하여 집합 $A \cap B$ 에 속하는 정수가 2 개뿐이기 위한 상수 $a$ 의 값의 범위는?
이차부등식의 해
(1) $3 \leqq a<4$
(2) $3<a \leqq 4$
(3) $4<a<5$
(4) $4 \leqq a<5$
(5) $4<a \leqq 5$

##### 풀이
집합 $A$ 에서 $\quad(x-3)(x-5) \leqq 0$
$$
\therefore 3 \leqq x \leqq 5
$$
집합 $B$ 에서 $\quad(x-a)(x-1) \leqq 0$
오른쪽 그림에서
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_012.jpg)
$A \cap B$ 의 원소가 존재하 려면 $a \geqq 3$ 이어야 하고, $A \cap B$ 에 속하는 정수가 2개뿐이려면
$$
4 \leqq a<5
$$
답 ④

---

#### 002. `TZ10-09-W02`

##### 문제
$x^{2}, x+4,-2 x+8$ 이 삼각형의 세 변의 길이일 때, $x$ 의 값의 범위는?
이차부등식의 해
(1) $0<x<2$
(2) $0<x<4$
(3) $1<x<3$
(4) $1<x<4$
(5) $2<x<4$

##### 풀이
삼각형의 세 변의 길이는 양수이므로
$$
\begin{aligned}
& x^{2}>0, x+4>0,-2 x+8>0 \\
& \therefore-4<x<0,0<x<4
\end{aligned}
$$
또, 삼각형의 두 변의 길이의 합은 다른 한 변의 길이 보다 크므로
    (i) $x^{2}<(x+4)+(-2 x+8)$ 에서
$$
\begin{aligned}
& x^{2}+x-12<0,(x+4)(x-3)<0 \\
& \therefore-4<x<3
\end{aligned}
$$
    (ii) $x+4<x^{2}-2 x+8$ 에서
$$
x^{2}-3 x+4=\left(x-\frac{3}{2}\right)^{2}+\frac{7}{4}>0
$$
이므로 항상 성립한다.
    (iii) $-2 x+8<x^{2}+x+4$ 에서
$$
\begin{aligned}
& x^{2}+3 x-4>0,(x+4)(x-1)>0 \\
& \therefore x<-4 \text { 또는 } x>1
\end{aligned}
$$
이상에서 구하는 $x$ 의 값의 범위는
$$
1<x<3
$$
답 ③

---

#### 003. `TZ10-09-W03`

##### 문제
모든 실수 $x$ 에 대하여 부등식 $0 \leqq-\frac{a x+b}{x^{2}+2 x+4} \leqq 1$ 을 만족하는 점 $(a, b)$ 를 좌표평면
특수한 해를 갖는 이차부등식 위에 나타낼 때, 점 $(a, b)$ 의 자취의 길이를 구하시오.

##### 풀이
$x^{2}+2 x+4=(x+1)^{2}+3>0$ 이므로 주어진 부등식 의 각 변에 $x^{2}+2 x+4$ 를 곱하면
$$
0 \leqq a x+b \leqq x^{2}+2 x+4
$$
    (i) 모든 실수 $x$ 에 대하여 $0 \leqq a x+b$ 가 성립하므로
$$
a=0, b \geqq 0
$$
    (ii) 모든 실수 $x$ 에 대하여 $a x+b \leqq x^{2}+2 x+4$, 즉 $x^{2}+2 x+4-b \geqq 0$ 이 성립하므로 $x^{2}+2 x+4-b=0$ 의 판별식을 $D$ 라 하면
$$
\frac{D}{4}=1-(4-b) \leqq 0 \quad \therefore b \leqq 3
$$
    (i) , (ii)에서 $\quad a=0,0 \leqq b \leqq 3$
따라서 구하는 자취의 길이는 3 이다. 답 3

---

#### 004. `TZ10-09-W04`

##### 문제
$x>0, y>0$ 일 때, $(x+6 y)\left(\frac{2}{x}+\frac{3}{y}\right)$ 의 최소값은?
절대부등식
(1) 18
(2) 20
(3) 24
(4) 28
(5) 32

##### 풀이
$$
\begin{aligned}
(x+6 y)\left(\frac{2}{x}+\frac{3}{y}\right) & =2+18+\frac{12 y}{x}+\frac{3 x}{y} \\
& \geqq 20+2 \sqrt{\frac{12 y}{x} \cdot \frac{3 x}{y}}=32
\end{aligned}
$$
(단, 등호는 $\frac{12 y}{x}=\frac{3 x}{y}$ 일 때 성립) 따라서 구하는 최소값은 32 이다.
답 ⑤

---

#### 005. `TZ10-09-W05`

##### 문제
오른쪽 그림과 같이 가로, 세로의 길이와 높이가 각각 $a, b, c$
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_029.jpg)
인 직육면체의 대각선의 길이가 3일 때, $2 a+6 b+3 c$ 의 최대 값을 구하시오.

##### 풀이
$a>0, b>0, c>0$ 이고 $\sqrt{a^{2}+b^{2}+c^{2}}=3$ 이므로
$$
a^{2}+b^{2}+c^{2}=9
$$
코시-슈바르츠의 부등식에 의하여
$$
\begin{aligned}
& (2 a+6 b+3 c)^{2} \leqq\left(a^{2}+b^{2}+c^{2}\right)\left(2^{2}+6^{2}+3^{2}\right) \\
& (2 a+6 b+3 c)^{2} \leqq 9 \cdot 49 \\
& \therefore 0<2 a+6 b+3 c \leqq 21
\end{aligned}
$$
(단, 등호는 $\frac{a}{2}=\frac{b}{6}=\frac{c}{3}$ 일 때 성립) 따라서 구하는 최대값은 21 이다. 답 21

---

### STEP 2. MAIN TRAINING

#### 예제 1 이차부등식의 해 `TZ10-09-E1`

$1<x<3$ 인 실수 $x$ 에 대하여 이차부등식 $x(x-a)>2 a^{2}$ 이 성립하도록 하는 실수 $a$ 의 최대값은?
(1) -1
(2) $-\frac{1}{2}$
(3) $\frac{1}{2}$
(4) 1
(5) 2
(7) |구하는것은| 조건을 만족하는 실수 $a$ 의 최대값
(ᄌ) |주어진조건| $1<x<3$ 인 실수 $x$ 에 대하여 $x(x-a)>2 a^{2}$ 이 성립한다.
(ㅇ) |해결전략은| $A=\{x \mid 1<x<3\}, B=\left\{x \mid x(x-a)>2 a^{2}\right\}$ 으로 놓고 두 집합 $A, B$ 의 포함 관계를 생각한다.
$A=\{x \mid 1<x<3\}, B=\left\{x \mid x^{2}-a x-2 a^{2}>0\right\}$ 이라 할 때, 주어진 조건이 성립하려면 $A \subset B$ 이어야 한다.
$B=\{x \mid(x+a)(x-2 a)>0\}$ 이므로

(i) $a \geqq 0$ 일 때
$$
B=\{x \mid x<-a \text { 또는 } x>2 a\}
$$
이므로 오른쪽 그림에서
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_030.jpg)
$$
\begin{aligned}
& 0 \leqq 2 a \leqq 1 \\
& \therefore 0 \leqq a \leqq \frac{1}{2}
\end{aligned}
$$
(ii) $a<0$ 일 때
$$
B=\{x \mid x<2 a \text { 또는 } x>-a\}
$$
이므로 오른쪽 그림에서
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_031.jpg)
$$
\begin{aligned}
& 0<-a \leqq 1 \\
& \therefore-1 \leqq a<0
\end{aligned}
$$
(i) , (ii)에서 $\quad-1 \leqq a \leqq \frac{1}{2}$
따라서 $a$ 의 최대값은 $\frac{1}{2}$ 이다. 답 ③

---

#### 유제 1-1 `TZ10-09-Y1-1`

##### 문제
$x$ 에 대한 이차방정식 $x^{2}-2(m-1) x-m^{2}+2 m+3=0$ 이 서로 다른 두 실근을 갖고 두 근이 모두 양수일 때, $m$ 의 값의 범위는 $a<m<b$ 이다. 이 때, 상수 $a, b$ 의 합 $a+b$ 의 값은?
(1) 2
(2) $2+\sqrt{2}$
(3) 4
(4) $4+\sqrt{2}$
(5) 6

##### 풀이
이차방정식의 두 근이 모두 양수이려면

(i) $$
\begin{aligned}
\frac{D}{4} & =(m-1)^{2}-\left(-m^{2}+2 m+3\right)>0 \text { 에서 } \\
& m^{2}-2 m-1>0 \\
& \therefore m<1-\sqrt{2} \text { 또는 } m>1+\sqrt{2}
\end{aligned}
$$
(ii) (두 근의 합) $=2(m-1)>0$ 에서 $\quad m>1$
(iii) (두 근의 곱) $=-m^{2}+2 m+3>0$ 에서
$$
\begin{aligned}
& (m+1)(m-3)<0 \\
& \therefore-1<m<3
\end{aligned}
$$

이상에서 $m$ 의 값의 범위는

$$
\begin{aligned}
& 1+\sqrt{2}<m<3 \\
& \therefore a+b=(1+\sqrt{2})+3=4+\sqrt{2}
\end{aligned}
$$

답 ④

---

#### 예제 2 특수한 해를 갖는 이차부등식 `TZ10-09-E2`

모든 실수 $x, y$ 에 대하여 이차부등식 $a x^{2}+2 b x y+a y^{2} \geqq 0$ 이 성립할 때, $a^{2}+b^{2}-8 b+17$ 의 최소값은?
(1) 1
(2) 5
(3) 9
(4) 13
(5) 17
(ㄱ) |구하는것은| $a^{2}+b^{2}-8 b+17$ 의 최소값
(ᄌ) |주어진조건| 모든 실수 $x, y$ 에 대하여 $a x^{2}+2 b x y+a y^{2} \geqq 0$ 이 성립한다.
(O) | 알고있는것 | 모든 실수 $x$ 에 대하여 이차부등식 $a x^{2}+b x+c \geqq 0$ 이 성립한다. $\Longleftrightarrow a>0, b^{2}-4 a c \leqq 0$

풀 모든 실수 $x, y$ 에 대하여 $a x^{2}+2 b x y+a y^{2} \geqq 0$ 이려면

(i) $a>0$
(ii) $x$ 에 대한 이차방정식 $a x^{2}+2 b x y+a y^{2}=0$ 의 판별식을 $D$ 라 할 때,
$$
\begin{aligned}
& \frac{D}{4}=(b y)^{2}-a \cdot a y^{2} \leqq 0 \\
& b^{2} y^{2}-a^{2} y^{2} \leqq 0, \quad\left(b^{2}-a^{2}\right) y^{2} \leqq 0
\end{aligned}
$$
그런데 $y^{2} \geqq 0$ 이므로 $\quad b^{2}-a^{2} \leqq 0$
$$
\begin{aligned}
\therefore a^{2} & \geqq b^{2} \\
\therefore a^{2}+b^{2}-8 b+17 & \geqq 2 b^{2}-8 b+17 \\
& =2(b-2)^{2}+9
\end{aligned}
$$
따라서 구하는 최소값은 9이다. 답 ③

찹 주어진 부등식은 모든 실수 $x, y$ 에 대하여 성립하므로 $y$ 에 대한 부등식으로 놓고 풀어도 그 결과는 같다.

주어진 부등식은 모든 실수 $x, y$ 에 대하여 성립하므로 $y$ 에 대한 부등식으로 놓고 풀어도 그 결과는 같다.

---

#### 유제 2-1 `TZ10-09-Y2-1`

##### 문제
모든 실수 $x$ 에 대하여 부등식 $(a-5) x^{2}-2(a-5) x-(a-9) \geqq 0$ 이 성립하도록 하는 정수 $a$ 의 개수는?
(1) 2
(2) 3
(3) 4
(4) 5
(5) 6

##### 풀이
(i) $a-5=0$, 즉 $a=5$ 일 때,

$$
0 \cdot x^{2}-2 \cdot 0 \cdot x+4 \geqq 0
$$

이므로 주어진 부등식은 모든 실수 $x$ 에 대하여 성립 한다.

(ii) $a>5$ 일 때, $(a-5) x^{2}-2(a-5) x-(a-9)=0$ 의 판별식을 $D$ 라 하면

$$
\begin{aligned}
& \frac{D}{4}=(a-5)^{2}+(a-5)(a-9) \leqq 0 \\
& (a-5)(a-5+a-9) \leqq 0 \\
& (a-5)(2 a-14) \leqq 0, \quad(a-5)(a-7) \leqq 0 \\
& \therefore 5<a \leqq 7(\because a>5)
\end{aligned}
$$

(i), (ii)에서 $\quad 5 \leqq a \leqq 7$

따라서 정수 $a$ 는 5, 6, 7의 3개이다. 답 ②

---

#### 유제 2-2 `TZ10-09-Y2-2`

##### 문제
임의의 실수 $x$ 에 대하여 이차부등식 $x^{2}-2(a-4) x+8 a+12 b-b^{2}-84 \geqq 0$ 이 성립하 도록 하는 실수 $a, b$ 의 곱 $a b$ 의 값을 구하시오.

##### 풀이
이차방정식
$x^{2}-2(a-4) x+8 a+12 b-b^{2}-84=0$ 의 판별식을 $D$ 라 하면

$$
\begin{aligned}
& \frac{D}{4}=(a-4)^{2}-\left(8 a+12 b-b^{2}-84\right) \leqq 0 \\
& a^{2}+b^{2}-16 a-12 b+100 \leqq 0 \\
& \left(a^{2}-16 a+64\right)+\left(b^{2}-12 b+36\right) \leqq 0 \\
& \therefore(a-8)^{2}+(b-6)^{2} \leqq 0
\end{aligned}
$$

그런데 $(a-8)^{2} \geqq 0,(b-6)^{2} \geqq 0$ 이므로 (ㄱ)이 성립하려 면

$$
\begin{aligned}
& a-8=0, b-6=0 \quad \therefore a=8, b=6 \\
& \therefore a b=8 \cdot 6=48
\end{aligned}
$$

답 48

---

#### 예제 3 산술평균과 기하평균 `TZ10-09-E3`

오른쪽 그림과 같이 $\overline{ AD } / / \overline{ BC }$ 인 사다리꼴 ABCD에 반지름의 길이가 1인 원
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_032.jpg)
이 내접하고 있다. $\overline{ AD }=x, \overline{ BC }=y$ 일 때, 다음 〈보기〉 중 옳은 것을 모두 고 르면?

보기
ᄀ. $x+y \geqq 4$
ㄴ. $x y \geqq 4$
ㄷ. $x+y=4$ 이면 사각형 ABCD는 정사각형이다.
ㄹ. $x y=4$ 이면 사각형 ABCD는 정사각형이다.
(1) ㄱ, ㄴ
(2) ㄱ, ㄷ
(3) ㄱ, ㄴ, ㄷ
(4) ㄱ, ㄴ, ᄅ
(5) ㄱ, ㄴ, ㄷ, ㄹ
(ㅈ) |주어진조건| $\overline{ AD } / / \overline{ BC }$ 인 사다리꼴 ABCD에 반지름의 길이가 1인 원이 내접하고 있고, $\overline{ AD }=x, \overline{ BC }=y$ 이다.
(O) |알고있는것| $x>0, y>0$ 일 때, $\quad x+y \geqq 2 \sqrt{x y}$ (단, 등호는 $x=y$ 일 때 성립)

오른쪽 그림에서 $\overline{ AB }, \overline{ CD }$ 의 중점을 각각 $E , F$ 라 하면
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_033.jpg)

ᄀ. $\overline{ EF }=\frac{1}{2}(x+y)$ 에서 $\quad \frac{1}{2}(x+y) \geqq 2 \quad \therefore x+y \geqq 4$
ㄴ. 점 A에서 선분 BC에 내린 수선의 발을 K라 하면 $\triangle ABK$ 에서
$$
\begin{array}{ll}
\overline{AB}^{2}=\overline{AK}^{2}+\overline{BK}^{2} & \\
(a+b)^{2}=2^{2}+(b-a)^{2} & \therefore a b=1
\end{array}
$$
마찬가지로 $\quad c d=1$
$$
\begin{aligned}
\therefore x y=(a+d)(b+c) & =a b+a c+b d+c d=2+a c+b d \\
& \geqq 2+2 \sqrt{a b c d}=4 \text { (단, 등호는 } a c=b d \text { 일 때 성립) }
\end{aligned}
$$
ㄷ. $x+y=4$ 이면 $\overline{ EF }=\frac{1}{2}(x+y)=2$ 이므로 점 E, F는 각각 $\overline{ AB }, \overline{ CD }$ 와 원의 접점이다. 따라서 사각형 ABCD 는 한 변의 길이가 2 인 정사각형이다.
ㄹ. [반례] $x=1, y=4$ 이면 사각형 ABCD는 정사각형이 아니다.

이상에서 옳은 것은 ᄀ, ᄂ, ᄃ이다. 답 ③

---

#### 유제 3-1 `TZ10-09-Y3-1`

##### 문제
폭이 5cm, 길이가 120 cm 인 판자를 잘라서 오른쪽 그림과
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_034.jpg)
같이 가로, 세로의 길이와 높이가 각각 $x cm, y cm, 5 cm$ 인 직육면체 모양의 공구함의 옆면을 만들려고 한다. 공구 함의 부피가 최대가 되도록 할 때, $x+y$ 의 값을 구하시오.

##### 풀이
공구함의 가로, 세로의 길이는 각각 $x cm$, $y cm$ 이고 판자의 길이는 120 cm 이므로

$$
3 x+4 y=120
$$

$x>0, y>0$ 이므로 산술평균과 기하평균의 관계에서

$$
3 x+4 y \geqq 2 \sqrt{12 x y}
$$

이 때, $3 x=4 y=60$ 일 때, 공구함의 부피 $5 x y$ 가 최대가 되므로

$$
x=20, y=15 \quad \therefore x+y=35
$$

답 35
[참고] $3 x+4 y \geqq 2 \sqrt{12 x y}$ 에서 $3 x+4 y=120$ 이므로

$$
\sqrt{12 x y} \leqq 60, \quad 12 x y \leqq 3600 \quad \therefore x y \leqq 300
$$

즉, 공구함의 부피의 최대값은 $300 \times 5=1500\left(cm^{3}\right)$ 이다.

---

#### 예제 4 코시-슈바르츠의 부등식 `TZ10-09-E4`

네 실수 $a, b, c, d$ 에 대하여 $a+b+c+d=8, a^{2}+b^{2}+c^{2}+d^{2}=124$ 가 성립할 때, 실수 $d$ 의 최소값과 최대값의 합은?
(1) 4
(2) 7
(3) 11
(4) 15
(5) 19
(ㄱ) |구하는것은| 실수 $d$ 의 최소값과 최대값의 합
(ㅈ) |주어진조건| 네 실수 $a, b, c, d$ 에 대하여 $a+b+c+d=8, a^{2}+b^{2}+c^{2}+d^{2}=124$
(O) | 알고 있는것| 실수 $a, b, c, x, y, z$ 에 대하여 $\quad\left(a^{2}+b^{2}+c^{2}\right)\left(x^{2}+y^{2}+z^{2}\right) \geqq(a x+b y+c z)^{2}$

풀 $a, b, c, d$ 가 실수이므로 코시-슈바르츠의 부등식에 의하여
01

$$
\begin{aligned}
& \frac{3\left(a^{2}+b^{2}+c^{2}\right) \geqq(a+b+c)^{2}}{3\left(124-d^{2}\right) \geqq(8-d)^{2}} \\
& 3 \times 124-3 d^{2} \geqq d^{2}-16 d+64 \\
& 4 d^{2}-16 d+64-3 \times 124 \leqq 0 \\
& d^{2}-4 d+16-3 \times 31 \leqq 0 \\
& d^{2}-4 d-77 \leqq 0, \quad(d+7)(d-11) \leqq 0 \\
& \therefore-7 \leqq d \leqq 11
\end{aligned}
$$

$$
\begin{aligned}
& \left(a^{2}+b^{2}+c^{2}\right)\left(x^{2}+y^{2}+z^{2}\right) \\
& \geqq(a x+b y+c z)^{2} \\
& \text { 에 } x=y=z=1 \text { 을 대입하면 } \\
& \quad 3\left(a^{2}+b^{2}+c^{2}\right) \\
& \geqq(a+b+c)^{2}
\end{aligned}
$$

따라서 $d$ 의 최소값과 최대값의 합은 $\quad(-7)+11=4$ 답 ①

별 $a+b+c=8-d$ 의 양변을 제곱하면

$$
\begin{aligned}
& a^{2}+b^{2}+c^{2}+2(a b+b c+c a)=(8-d)^{2} \\
& 2(a b+b c+c a)=(8-d)^{2}-\left(124-d^{2}\right)\left(\because a^{2}+b^{2}+c^{2}=124-d^{2}\right)
\end{aligned}
$$

한편, $2\left(a^{2}+b^{2}+c^{2}\right) \geqq 2(a b+b c+c a)$ 에서

$$
\begin{aligned}
& 2\left(124-d^{2}\right) \geqq(8-d)^{2}-\left(124-d^{2}\right) \\
& d^{2}-4 d-77 \leqq 0, \quad(d+7)(d-11) \leqq 0 \\
& \therefore-7 \leqq d \leqq 11
\end{aligned}
$$

$$
\begin{aligned}
2 a^{2} & +2 b^{2}+2 c^{2} \\
- & 2 a b-2 b c-2 c a \\
= & \left(a^{2}-2 a b+b^{2}\right) \\
& +\left(b^{2}-2 b c+c^{2}\right) \\
& +\left(c^{2}-2 c a+a^{2}\right) \\
= & (a-b)^{2}+(b-c)^{2} \\
& +(c-a)^{2} \geqq 0 \\
& \therefore 2\left(a^{2}+b^{2}+c^{2}\right) \\
& \geqq 2(a b+b c+c a)
\end{aligned}
$$

---

#### 유제 4-1 `TZ10-09-Y4-1`

##### 문제
오른쪽 그림과 같이 $4,6,20, x, y$ 가 오각형의 인접한 변의길이가 되도록 $x, y$ 가 변할 때, $x^{2}+y^{2}$ 의 최소 정수 값은?
(단, 각 꼭지점의 내각의 크기는 $180^{\circ}$ 보다 작다.)
(1) 45
(2) 48
(3) 51
(4) 54
(5) 57
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_035.jpg)

##### 풀이
오각형에서 네 변의 길이의 합은 나머지 한 변의 길이보다 커야 하므로

$$
\begin{aligned}
& 4+6+x+y>20 \\
& \therefore x+y>10
\end{aligned}
$$

$x, y$ 가 실수이므로 코시-슈바르츠의 부등식에서

$$
\begin{aligned}
& 10^{2}<(x+y)^{2} \leqq\left(x^{2}+y^{2}\right)\left(1^{2}+1^{2}\right) \\
& \therefore x^{2}+y^{2}>50
\end{aligned}
$$

따라서 $x^{2}+y^{2}$ 의 최소 정수 값은 51이다. 답 ③

**신사고 쌤의 특별한 별해**
$x+y>10$ 에서 $\quad y>10-x$

$$
\begin{aligned}
\therefore x^{2}+y^{2} & >x^{2}+(10-x)^{2} \\
& =2 x^{2}-20 x+100 \\
& =2(x-5)^{2}+50 \geqq 50
\end{aligned}
$$

---

### STEP 3. PERFECT EXERCISE

#### 01. `TZ10-09-P01`

##### 문제
$x$ 에 대한 부등식 $2[x]^{2}-7[x]-15<0$ 의 해는?
(단, $[x]$ 는 $x$ 보다 크지 않은 최대의 정수이다.)
(1) $-2 \leqq x<4$
(2) $-2 \leqq x<5$
(3) $-1 \leqq x<4$
(4) $-1 \leqq x<5$
(5) $0 \leqq x<5$

##### 정답
④

##### 신사고 쌤의 KEY POINT
정수 $n$ 에 대하여 $[x]=n$ 이면

$$
n \leqq x<n+1
$$

##### 풀이
$[x]=t(t$ 는 정수 $)$ 로 놓으면

$$
2 t^{2}-7 t-15<0, \quad(2 t+3)(t-5)<0 \quad \therefore-\frac{3}{2}<t<5
$$

즉, $[x]=-1,0,1,2,3,4$ 이므로

(i) $[x]=-1$ 일 때, $\quad-1 \leqq x<0$
(ii) $[x]=0$ 일 때, $\quad 0 \leqq x<1$
(iii) $[x]=1$ 일 때, $\quad 1 \leqq x<2$
(iv) $[x]=2$ 일 때, $\quad 2 \leqq x<3$
(v) $[x]=3$ 일 때, $\quad 3 \leqq x<4$
(vi) $[x]=4$ 일 때, $\quad 4 \leqq x<5$

이상에서 주어진 부등식의 해는 $\quad-1 \leqq x<5$ 답 ④

---

#### 02. `TZ10-09-P02` (단답형)

##### 문제
$x^{2}+y^{2}=a+1, x y=1-a^{2}$ 을 만족하는 서로 다른 두 실수 $x, y$ 가 존재할 때, 실수 $a$ 의 값의 범위는 $p<a \leqq q$ 이다. 이 때, 상수 $p, q$ 의 합 $p+q$ 의 값을 구 하시오.

##### 정답
2

##### 신사고 쌤의 KEY POINT
$x, y$ 가 실수이면 $x+y, x-y$ 도 실수이므로
$$
(x+y)^{2} \geqq 0, \quad(x-y)^{2} \geqq 0
$$

##### 풀이
$x, y$ 가 실수이고, $x^{2}+y^{2}=a+1, x y=1-a^{2}$ 이므로
$$
\begin{aligned}
& (x+y)^{2}=x^{2}+y^{2}+2 x y=(a+1)+2\left(1-a^{2}\right) \geqq 0 \\
& 2 a^{2}-a-3 \leqq 0, \quad(a+1)(2 a-3) \leqq 0 \\
& \therefore-1 \leqq a \leqq \frac{3}{2}
\end{aligned}
$$
또, $(x-y)^{2}=x^{2}+y^{2}-2 x y=(a+1)-2\left(1-a^{2}\right)>0$ 에서
$$
\begin{aligned}
& 2 a^{2}+a-1>0, \quad(a+1)(2 a-1)>0 \\
& \therefore a<-1 \text { 또는 } a>\frac{1}{2}
\end{aligned}
$$
    (ㄱ) , (ㄴ)에서 $\frac{1}{2}<a \leqq \frac{3}{2}$
$$
\therefore p+q=\frac{1}{2}+\frac{3}{2}=2
$$
답 2

---

#### 03. `TZ10-09-P03`

##### 문제
실수 $a, b, c$ 에 대하여 다음 〈보기〉 중 옳은 것을 모두 고르면?
보 ㄱ. $a^{2}+b^{2} \geqq a b$
기
    ㄴ. $a^{3}+b^{3}+c^{3} \geqq 3 a b c$
    ᄃ. $|a|+|b| \geqq|a+b|$
    ㄹ. $\left(a+\frac{1}{b}\right)\left(\frac{4}{a}+b\right) \geqq 9$ (단, $a>0, b>0$ )
(1) ㄱ, ㄴ
(2) ㄱ, ㄷ
(3) ㄱ, ㄴ, ㄷ
(4) ᄀ, ᄃ, ᄅ
(5) ᄀ, ᄂ, ᄃ, ᄅ

##### 정답
④

##### 신사고 쌤의 KEY POINT
실수의 대소 관계를 비교하는 여 러 가지 방법을 이용한다.

##### 풀이
ᄀ. $a^{2}+b^{2}-a b=\left(a-\frac{1}{2} b\right)^{2}+\frac{3}{4} b^{2} \geqq 0$ 이므로 $\quad a^{2}+b^{2} \geqq a b$
    ㄴ. [반례] $a=1, b=-1, c=-1$ 이면 $a^{3}+b^{3}+c^{3}=-1$ 이지만
$$
3 a b c=3 \text { 이므로 } \quad a^{3}+b^{3}+c^{3}<3 a b c
$$
    ᄃ. $(|a|+|b|)^{2}-|a+b|^{2}=\left(a^{2}+2|a||b|+b^{2}\right)-\left(a^{2}+2 a b+b^{2}\right)$
$$
=2(|a b|-a b) \geqq 0
$$
이므로 $\quad|a|+|b| \geqq|a+b|$
ㄹ. $\left(a+\frac{1}{b}\right)\left(\frac{4}{a}+b\right)=4+1+a b+\frac{4}{a b} \geqq 5+2 \sqrt{a b \cdot \frac{4}{a b}}=9$
이상에서 옳은 것은 ᄀ, ᄃ, ㄹ이다. 답 ④

---

#### 04. `TZ10-09-P04`

##### 문제
오른쪽 그림과 같이 한 변의 길이가 4 인 정사각형의 내
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_036.jpg)
부에 서로 외접하는 두 원을 그려 넣었다. 이 두 원이 각각 정사각형의 이웃하는 두 변과 접할 때, 두 원의 넓 이의 합의 최소값은?
(1) $4(3-2 \sqrt{2}) \pi$
(2) $6(3-2 \sqrt{2}) \pi$
(3) $8(3-2 \sqrt{2}) \pi$
(4) $12(3-2 \sqrt{2}) \pi$
(5) $16(3-2 \sqrt{2}) \pi$

##### 정답
⑤

##### 신사고 쌤의 KEY POINT
두 원의 넓이의 합이 최소인 경우 는 두 원의 반지름의 길이가 같을 때이다.

##### 풀이
두 원의 반지름의 길이를 각각 $R, r$ 라 하면 두 원의 넓이의 합은
$$
\pi\left(R^{2}+r^{2}\right)
$$
산술평균과 기하평균의 관계에서
$$
\pi\left(R^{2}+r^{2}\right) \geqq 2 \pi \sqrt{R^{2} \cdot r^{2}}=2 \pi R r
$$
$R=r$ 일 때, 두 원의 넓이의 합은 최소이다.
한 변의 길이가 4 인 정사각형의 대각선의 길이는 $4 \sqrt{2}$ 이므로
$$
R+\sqrt{2} R+r+\sqrt{2} r=4 \sqrt{2}, \quad(\sqrt{2}+1)(R+r)=4 \sqrt{2}
$$
$R=r$ 이므로 $\quad R=\frac{2 \sqrt{2}}{\sqrt{2}+1}=2 \sqrt{2}(\sqrt{2}-1)=4-2 \sqrt{2}$
따라서 구하는 두 원의 넓이의 합의 최소값은
$$
2 \pi R^{2}=2 \pi(4-2 \sqrt{2})^{2}=16(3-2 \sqrt{2}) \pi
$$
답 ⑤

---

#### 05. `TZ10-09-P05`

##### 문제
$x<0$ 인 실수 $x$ 에 대하여 $f(x)$ 가 $3 f(x)-2 f\left(\frac{1}{x}\right)=x$ 를 만족할 때, $f(x)$ 의 최대값은?
(1) $-\frac{3 \sqrt{6}}{5}$
(2) $-\frac{2 \sqrt{6}}{5}$
(3) $-\frac{\sqrt{6}}{5}$
(4) $\frac{\sqrt{6}}{5}$
(5) $\frac{2 \sqrt{6}}{5}$

##### 정답
②

##### 신사고 쌤의 KEY POINT
주어진 식에 $x$ 대신 $\frac{1}{x}$ 을 대입하 여 $f(x)$ 를 구한다.

##### 풀이
$3 f(x)-2 f\left(\frac{1}{x}\right)=x$
(ㄱ) 의 $x$ 대신에 $\frac{1}{x}$ 을 대입하면
$$
3 f\left(\frac{1}{x}\right)-2 f(x)=\frac{1}{x}
$$

(ㄱ) $\times 3+$ (ㄴ) $\times 2$ 를 하면 $\quad 5 f(x)=3 x+\frac{2}{x}$
$3 x+\frac{2}{x}=t$ 로 놓으면 방정식 $3 x^{2}-t x+2=0$ 이 음수인 실근을 가져야 하므로 판별식을 $D$ 라 할 때
$D=t^{2}-24 \geqq 0$, (두 근의 합) $=\frac{t}{3}<0$
$$
\therefore t \leqq-2 \sqrt{6}
$$
따라서 $5 f(x) \leqq-2 \sqrt{6}$ 이므로 $f(x)$ 의 최대값은 $-\frac{2 \sqrt{6}}{5}$ 이다.
답 ②

**신사고 쌤의 특별한 별해**

$5 f(x)=3 x+\frac{2}{x}$ 에서 $\quad f(x)=\frac{3 x}{5}+\frac{2}{5 x}$
$x<0$ 이므로

$$
\frac{3 x}{5}<0, \frac{2}{5 x}<0
$$

이 때, $-\frac{3 x}{5}>0,-\frac{2}{5 x}>0$ 이므로

$$
-\frac{3 x}{5}+\left(-\frac{2}{5 x}\right) \geqq 2 \sqrt{\left(-\frac{3 x}{5}\right) \cdot\left(-\frac{2}{5 x}\right)}=\frac{2 \sqrt{6}}{5}
$$

(단, 등호는 $\frac{3 x}{5}=\frac{2}{5 x}$ 일 때 성립)

$$
\therefore \frac{3 x}{5}+\frac{2}{5 x} \leqq-\frac{2 \sqrt{6}}{5}
$$

따라서 $f(x)$ 의 최대값은 $-\frac{2 \sqrt{6}}{5}$ 이다.

---

#### 06. `TZ10-09-P06` (서술형 주관식)

##### 문제
직선 $y=-4 x+2$ 위의 점 중 $x y>0$ 을 만족하는 점 $(x, y)$ 에 대하여 $\frac{1}{x}+\frac{1}{y}$ 은 $x=a, y=b$ 에서 최소값 $c$ 를 갖는다고 한다. 이 때, $a, b, c$ 의 곱 $a b c$ 의 값을 구하시오. [8점]

##### 정답
1

##### 풀이
직선 $y=-4 x+2$ 는 제1, 2, 4사분면을 지나므로 $x y>0$ 을 만족하는 $x, y$ 는 $x>0, y>0$ 이다. $\cdots \cdots$ 2점
한편, $4 x+y=2$ 이므로
$$
\begin{aligned}
\frac{1}{x}+\frac{1}{y} & =\frac{1}{2} \times 2 \times\left(\frac{1}{x}+\frac{1}{y}\right) \\
& =\frac{1}{2}(4 x+y)\left(\frac{1}{x}+\frac{1}{y}\right) \\
& =\frac{1}{2}\left(4+1+\frac{y}{x}+\frac{4 x}{y}\right) \\
& \geqq \frac{5}{2}+\frac{1}{2} \cdot 2 \sqrt{\frac{y}{x} \cdot \frac{4 x}{y}}=\frac{9}{2} \quad \cdots \cdots \text { 2점 }
\end{aligned}
$$
이 때, 등호는 $\frac{y}{x}=\frac{4 x}{y}$ 일 때 성립하므로
$$
y^{2}=4 x^{2} \quad \therefore y=2 x(\because x>0, y>0)
$$
1점
$y=2 x$ 와 $y=-4 x+2$ 를 연립하여 풀면
$$
x=\frac{1}{3}, y=\frac{2}{3}
$$
1점

따라서 $\frac{1}{x}+\frac{1}{y}$ 은 $x=\frac{1}{3}, y=\frac{2}{3}$ 에서 최소값 $\frac{9}{2}$ 를 갖는다. 1점
$$
\therefore a b c=\frac{1}{3} \cdot \frac{2}{3} \cdot \frac{9}{2}=1
$$
1점 답 1

---

#### 07. `TZ10-09-P07` (서술형 주관식)

##### 문제
$x>0$ 일 때, $x^{2}+\frac{128}{x}$ 은 $x=a$ 에서 최소값 $b$ 를 갖는다. 이 때, $a, b$ 의 합 $a+b$ 의 값을 구하시오. [6점]

##### 정답
52

##### 신사고 쌤의 KEY POINT
산술평균과 기하평균의 관계를 이용할 수 있도록 주어진 식을 변 형한다.

##### 풀이
$$
\begin{aligned}
x^{2}+\frac{128}{x} & =x^{2}+\frac{64}{x}+\frac{64}{x} \geqq 3 \sqrt[3]{x^{2} \cdot \frac{64}{x} \cdot \frac{64}{x}} \\
& =3 \sqrt[3]{4^{3} \cdot 4^{3}}=3 \cdot 4 \cdot 4=48
\end{aligned}
$$
등호는 $x^{2}=\frac{64}{x}$ 일 때, 즉 $x=4$ 일 때 성립하므로
$$
\begin{aligned}
& a=4, b=48 \quad \cdots \cdots 2 \text { 점 } \\
& \therefore a+b=4+48=52 \quad \cdots \cdots \text { 1점 }
\end{aligned}
$$
답 52

---

#### 08. `TZ10-09-P08` (서술형 주관식)

##### 문제
어느 회사에서 공장을 세우려고 하는데 공장을 세우려는 곳의 땅값은 회사에 서 공장까지의 거리에 반비례하고, 생산품의 운반비는 거리에 비례한다고 한 다. 회사에서 5km 떨어진 곳에 공장을 세울 경우 땅값은 1200만 원, 운반비 는 75만 원이 든다고 할 때, 공장을 세울 곳의 땅값과 운반비의 합이 최소가 되는 곳은 회사에서 몇 km 만큼 떨어진 지점인지 구하시오. [8점]

##### 정답
20

##### 신사고 쌤의 KEY POINT
회사에서 공장까지의 거리를 $x km$ 라 하고 땅값과 운반비를 $x$ 에 대한 식으로 나타낸다.

##### 풀이
회사에서 공장까지의 거리를 $x km$, 공장을 세우는 곳의 땅값을 $A$ 만 원 이라 하면
$$
\begin{aligned}
& x A=5 \times 1200=6000 \\
& \therefore A=\frac{6000}{x} \quad \cdots \cdots \text { 2점 }
\end{aligned}
$$
(ㄱ)
운반비를 $B$ 만 원이라 하면 $\quad x: B=5: 75$
$$
5 B=75 x \quad \therefore B=15 x \quad \cdots \cdots \text { 2점 }
$$
⋯⋯ (ㄴ)
(ㄱ), (ㄴ)에서
$$
A+B=\frac{6000}{x}+15 x \geqq 2 \sqrt{\frac{6000}{x} \cdot 15 x}
$$
이 때, 등호가 성립하려면 $\quad \frac{6000}{x}=15 x \quad \cdots \cdots$ 2점
$$
\begin{aligned}
& 15 x^{2}=6000, \quad x^{2}=400 \\
& \therefore x=20 \quad \cdots \cdots \text { 2점 }
\end{aligned}
$$
답 20

---

# III. 통계

## 10 산포도와 표준편차

### 핵심 개념 정리 (TEXT ZIP)

1 평균

(1) $n$ 개의 변량 $x_{1}, x_{2}, x_{3}, \cdots, x_{n}$ 에 대하여
$$
(\text { 평균 })=\frac{(\text { 변량의 총합 })}{(\text { 변량의 개수 })}=\frac{x_{1}+x_{2}+x_{3}+\cdots+x_{n}}{n}
$$
(2)도수분포표에서의 평균

| 계급값 | $x_{1}$ | $x_{2}$ | $x_{3}$ | ⋯ | $x_{n}$ | 합계 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 도수 | $f_{1}$ | $f_{2}$ | $f_{3}$ | ... | $f_{n}$ | $N$ |

$$
(\text { 평균 })=\frac{\left\{\left(\text { 계급값 }{ }^{ 1 } \times(\text { 도수 })\right\}\right. \text { 의 총합 }}{\text { (도수)의 총합 }}=\frac{x_{1} f_{1}+x_{2} f_{2}+x_{3} f_{3}+\cdots+x_{n} f_{n}}{N}
$$

2 분산과 표준편차

(1) 편차
    (1) $($ 편차 $)=($ 변량 $)-(\text { 평균 })^{(2)}$
    (2) 편차의 총합은 항상 0이다.
(2) $n$ 개의 변량 $x_{1}, x_{2}, x_{3}, \cdots, x_{n}$ 의 평균이 $m$ 일 때
    (1) $(\text { 분산 })^{(3)}=\frac{(\text { 편차 })^{2} \text { 의 총합 }}{(\text { 변량의 개수 })}=\frac{\left(x_{1}-m\right)^{2}+\left(x_{2}-m\right)^{2}+\cdots+\left(x_{n}-m\right)^{2}}{n}$
$$
=\frac{x_{1}^{2}+x_{2}^{2}+\cdots+x_{n}^{2}}{n}-m^{2}
$$
    (2) (표준편차) (3) $=\sqrt{\text { (분산) }}$
(3)도수분포표에서의 분산과 표준편차

| 계급값 | $x_{1}$ | $x_{2}$ | $x_{3}$ | ⋯ | $x_{n}$ | 합계 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 도수 | $f_{1}$ | $f_{2}$ | $f_{3}$ | ... | $f_{n}$ | $N$ |

    (1) $($ 분산 $)=\frac{\left\{(\text { 편차 })^{2} \times(\text { 도수 })\right\} \text { 의 총합 }}{(\text { 도수 }) \text { 의 총합 }}$
$$
\begin{aligned}
& =\frac{\left(x_{1}-m\right)^{2} f_{1}+\left(x_{2}-m\right)^{2} f_{2}+\cdots+\left(x_{n}-m\right)^{2} f_{n}}{N} \\
& =\frac{x_{1}^{2} f_{1}+x_{2}^{2} f_{2}+\cdots+x_{n}^{2} f_{n}}{N}-m^{2}
\end{aligned}
$$
    (2) $($ 표준편차 $)=\sqrt{(\text { 분산 })}$
(1) 도수분포표로 주어진 경우는 각 계급에 속하는 실제의 값을 알 수 없으므로 계급값을 이용 한다.
(2) 평균보다 큰 변량의 편차는 양 수이고 평균보다 작은 변량의 편차는 음수이다.
(3) 분산과 표준편차는 변량이 평 균 주변에 흩어져 있는 정도를 나타내는 산포도의 한 종류로 서 분산과 표준편차가 작을수 록 변량은 평균 주위에 밀집되 어 있다.

| 문제 해결울 위한 교과서 뛰어넘기 |
| :--- |
| ![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_038.jpg) |

평균과 분산의 성질
변량 $x_{1}, x_{2}, x_{3}, \cdots, x_{n}$ 의 평균이 $m$ 이고, 분산이 $s^{2}$, 표준편차가 $s$ 일 때, 변량 $a x_{1}+b, a x_{2}+b, a x_{3}+b, \cdots, a x_{n}+b$ 의 평균과 분산, 표준편차는 각각

$$
a m+b, a^{2} s^{2},|a| s
$$

### STEP 1. WARMING UP

#### 001. `TZ10-10-W01`

##### 문제
5 개의 변량 $a, b, c, d, e$ 의 평균이 8 일 때, $2 a+3,2 b+3,2 c+3,2 d+3,2 e+3$ 의 평균은?
평균
(1) 15
(2) 17
(3) 19
(4) 21
(5) 23

##### 풀이
$$
\begin{aligned}
& \frac{a+b+c+d+e}{5}=8 \text { 이므로 } \\
& \quad a+b+c+d+e=40 \\
& \therefore \frac{(2 a+3)+(2 b+3)+(2 c+3)+(2 d+3)+(2 e+3)}{5} \\
& =\frac{2(a+b+c+d+e)+15}{5} \\
& =\frac{95}{5}=19
\end{aligned}
$$
답 ③

**신사고 쌤의 특별한 별해**
$a, b, c, d, e$ 의 평균이 8 이므로 $2 a+3,2 b+3,2 c+3$, $2 d+3,2 e+3$ 의 평균은

$$
2 \times 8+3=19
$$

---

#### 002. `TZ10-10-W02`

##### 문제
지호네 학교에서는 총 5회의 자유투 던지기 시험을 치러서 얻은 점수의 평균으로 체육 실기 점수를 부여한다고 한다. 지호가 총 4 회의 시험에서 얻은 점수의 평균이 11 점일
평균 때, 체육 실기 점수가 12 점이 되려면 마지막 시험에서 몇 점을 얻어야 하는지 구하시오.

##### 풀이
총 4회의 시험에서 얻은 점수의 평균이 11점이므로 4 회까지 얻은 점수의 총점은 44점이다.
마지막 시험의 점수를 $x$ 점이라 하면
$$
\begin{aligned}
& \frac{44+x}{5}=12, \quad 44+x=60 \\
& \therefore x=16
\end{aligned}
$$
답 16

---

#### 003. `TZ10-10-W03`

##### 문제
예희는 어느 놀이동산의 사격 게임에서 모두 10 발을 사격하여 차례로 $6,8,2,5,1$, 9,5,9,1,4점을 얻었다. 예희의 사격 점수에 대한 분산은?
분산
(1) 8.0
(2) 8.2
(3) 8.4
(4) 8.6
(5) 8.8

##### 풀이
$$
\begin{aligned}
(\text { 평균 }) & =\frac{6+8+2+5+1+9+5+9+1+4}{10} \\
& =5(\text { 점 })
\end{aligned}
$$
분산은 편차의 제곱의 평균이므로
$$
\begin{aligned}
(\text { 분산 }) & =\frac{1+9+9+0+16+16+0+16+16+1}{10} \\
& =8.4
\end{aligned}
$$
답 ③

---

#### 004. `TZ10-10-W04`

##### 문제
10 개의 변량 $x_{1}, x_{2}, \cdots, x_{10}$ 의 평균은 12, 분산은 16이었다. 이 때, 변량 $3 x_{1}+2,3 x_{2}+2, \cdots, 3 x_{10}+2$ 의 분산은?
(1) 96
(2) 112
(3) 128
(4) 144
(5) 176

##### 풀이
$$
\begin{gathered}
\frac{x_{1}+x_{2}+\cdots+x_{10}}{10}=12 \text { 에서 } \\
x_{1}+x_{2}+\cdots+x_{10}=120 \\
\frac{x_{1}^{2}+x_{2}^{2}+\cdots+x_{10}^{2}}{10}-12^{2}=16 \text { 에서 } \\
x_{1}^{2}+x_{2}^{2}+\cdots+x_{10}^{2}=1600
\end{gathered}
$$
변량 $3 x_{1}+2,3 x_{2}+2, \cdots, 3 x_{10}+2$ 의 평균은
$$
\frac{3\left(x_{1}+x_{2}+\cdots+x_{10}\right)+20}{10}=\frac{380}{10}=38
$$
이므로 분산은
$$
\begin{aligned}
& \frac{\left(3 x_{1}+2\right)^{2}+\left(3 x_{2}+2\right)^{2}+\cdots+\left(3 x_{10}+2\right)^{2}}{10}-38^{2} \\
= & \frac{9\left(x_{1}^{2}+\cdots+x_{10}^{2}\right)+12\left(x_{1}+\cdots+x_{10}\right)+40}{10}-38^{2} \\
= & \frac{9 \times 1600+12 \times 120+40}{10}-38^{2} \\
= & 144
\end{aligned}
$$
답 ④

**신사고 쌤의 특별한 별해**
$x_{1}, x_{2}, \cdots, x_{10}$ 의 분산이 16 이므로 $3 x_{1}+2,3 x_{2}+2$, $\cdots, 3 x_{10}+2$ 의 분산은

$$
3^{2} \times 16=144
$$

---

#### 005. `TZ10-10-W05`

##### 문제
변량 $a, b, c, d, e$ 의 평균과 표준편차가 각각 4,3 일 때, 변량 $4 a^{2}, 4 b^{2}, 4 c^{2}, 4 d^{2}$, $4 e^{2}$ 의 평균을 구하시오.

##### 풀이
$$
\begin{array}{r}
\frac{a+b+c+d+e}{5}=4 \text { 에서 } \\
a+b+c+d+e=20
\end{array}
$$
표준편차가 3 이므로 분산은 9 이다.
즉,
$$
\begin{aligned}
& \frac{a^{2}+b^{2}+c^{2}+d^{2}+e^{2}}{5}-4^{2}=9 \text { 에서 } \\
& a^{2}+b^{2}+c^{2}+d^{2}+e^{2}=125 \\
& \therefore \frac{4\left(a^{2}+b^{2}+c^{2}+d^{2}+e^{2}\right)}{5}=\frac{500}{5}=100
\end{aligned}
$$
답 100

---

### STEP 2. MAIN TRAINING

#### 예제 1 평균과 표준편차 `TZ10-10-E1`

10 개의 변량의 평균과 표준편차는 각각 6 과 5 이다. 그 중 5 개의 변량의 평균과 표준편차가 각각 5 와 4 일 때, 나머지 5개의 변량의 평균과 표준편차를 구하시오.

(ㄱ) |구하는 것은| 10개의 변량 중 5개의 변량의 평균과 표준편차
(ㅈ) |주어진조건| 10개의 변량의 평균과 표준편차는 각각 6과 5이고, 그 중 5개의 변량의 평균과 표준편차가 각각 5 와 4 이다.
0 | 알고있는것| (분산) $=\left\{(\text { 변량 })^{2}\right.$ 의 평균 $\}-(\text { 평균 })^{2},($ 표준편차 $)=\sqrt{(\text { 분산 })}$
풀 먼저 평균과 표준편차가 각각 5와 4인 5개의 변량을 $x_{1}, x_{2}, \cdots, x_{5}$ 라 하고, 나머지 5개의 변량을 $y_{1}, y_{2}$, $\cdots, y_{5}$ 라 하면
$\frac{x_{1}+x_{2}+\cdots+x_{5}}{5}=5$ 에서 $\quad x_{1}+x_{2}+\cdots+x_{5}=25$
$\frac{x_{1}{ }^{2}+x_{2}{ }^{2}+\cdots+x_{5}{ }^{2}}{5}-5^{2}=16$ 에서 $\quad x_{1}{ }^{2}+x_{2}{ }^{2}+\cdots+x_{5}{ }^{2}=205$
한편, 10 개의 변량의 평균이 6 이므로
$\frac{x_{1}+x_{2}+\cdots+x_{5}+y_{1}+y_{2}+\cdots+y_{5}}{10}=6$ 에서 $\quad x_{1}+x_{2}+\cdots+x_{5}+y_{1}+y_{2}+\cdots+y_{5}=60$
$$
y_{1}+y_{2}+\cdots+y_{5}=35 \quad \therefore \frac{y_{1}+y_{2}+\cdots+y_{5}}{5}=7
$$
10 개의 변량의 표준편차가 5 이므로
$\frac{x_{1}{ }^{2}+{x_{2}}^{2}+\cdots+{x_{5}}^{2}+{y_{1}}^{2}+{y_{2}}^{2}+\cdots+y_{5}{ }^{2}}{10}-6^{2}=25$ 에서 $\quad x_{1}{ }^{2}+{x_{2}}^{2}+\cdots+{x_{5}}^{2}+y_{1}{ }^{2}+y_{2}{ }^{2}+\cdots+y_{5}{ }^{2}=610$
$$
y_{1}^{2}+y_{2}^{2}+\cdots+y_{5}^{2}=405 \quad \therefore \frac{y_{1}^{2}+y_{2}^{2}+\cdots+y_{5}^{2}}{5}-7^{2}=32
$$
따라서 나머지 5 개의 변량의 표준편차는 $\quad \sqrt{32}=4 \sqrt{2}$
답 평균 : 7 , 표준편차 : $4 \sqrt{2}$

---

#### 유제 1-1 `TZ10-10-Y1-1`

##### 문제
변량 $a_{1}, a_{2}, a_{3}, a_{4}, a_{5}$ 의 평균이 3 이고, 변량 $a_{1}{ }^{2}, a_{2}{ }^{2}, a_{3}{ }^{2} a_{4}{ }^{2}, a_{5}{ }^{2}$ 의 평균이 20 일 때, 변량 $a_{1}, a_{2}, a_{3}, a_{4}, a_{5}$ 의 분산은?
(1) 3
(2) 5
(3) 7
(4) 9
(5) 11

##### 풀이
$$
\begin{aligned}
& \frac{a_{1}+a_{2}+a_{3}+a_{4}+a_{5}}{5}=3 \\
& \frac{a_{1}^{2}+a_{2}^{2}+a_{3}^{2}+a_{4}^{2}+a_{5}^{2}}{5}=20
\end{aligned}
$$

따라서 구하는 분산은

$$
\begin{aligned}
& \frac{a_{1}^{2}+a_{2}^{2}+a_{3}^{2}+a_{4}^{2}+a_{5}^{2}}{5}-\left(\frac{a_{1}+a_{2}+a_{3}+a_{4}+a_{5}}{5}\right)^{2} \\
= & 20-9=11
\end{aligned}
$$

답 ⑤

---

#### 유제 1-2 `TZ10-10-Y1-2`

##### 문제
$n$ 개의 선분의 길이의 평균과 분산은 모두 20 이다. 각 선분을 사등분하여 $n$ 개의 정사각 형을 만들 때, 정사각형의 넓이의 평균을 구하시오.

##### 풀이
$n$ 개의 선분의 길이를 각각 $a_{1}, a_{2}, \cdots, a_{n}$ 이 라 하면 평균 $m$ 과 분산 $s^{2}$ 은

$$
m=\frac{a_{1}+a_{2}+\cdots+a_{n}}{n}=20
$$

$$
\begin{aligned}
& s^{2}=\frac{a_{1}^{2}+a_{2}^{2}+\cdots+a_{n}^{2}}{n}-20^{2}=20 \\
& \therefore \frac{a_{1}^{2}+a_{2}^{2}+\cdots+a_{n}^{2}}{n}=420
\end{aligned}
$$

한편, $n$ 개의 선분으로 만든 정사각형의 한 변의 길이는 각각 $\frac{1}{4} a_{1}, \frac{1}{4} a_{2}, \cdots, \frac{1}{4} a_{n}$ 이므로 그 넓이는 각각 $-\frac{1}{16} a_{1}^{2}, \frac{1}{16} a_{2}^{2}, \cdots, \frac{1}{16} a_{n}^{2}$ 이다.
따라서 넓이의 평균은

$$
\begin{aligned}
\frac{\frac{1}{16}\left(a_{1}^{2}+a_{2}^{2}+\cdots+a_{n}^{2}\right)}{n} & =\frac{1}{16} \times 420 \\
& =\frac{105}{4}
\end{aligned}
$$

답 $\frac{105}{4}$

---

#### 예제 2 평균과 분산의 성질 `TZ10-10-E2`

오른쪽 도수분포표에서 변량은 모두 2할씩 증가하고 도수는 2배씩 증 가하면 평균은 $p \%$, 표준편차는 $q \%$ 증가한다. 이 때, $p+q$ 의 값은?

| 변량 | $a$ | $b$ | $c$ |
| :--- | :--- | :--- | :--- |
| 도수 | 1 | 3 | 1 |

(1) 20
(2) 24
(3) 28
(4) 36
(5) 40

(ㄱ) |구하는것은| 평균과 표준편차의 증가율
(x) |주어진조건| 변량은 2할씩 증가하고 도수는 2 배씩 증가한다.
(0) | 알고있는것| (분산) $=\left\{(\text { 변량 })^{2}\right.$ 의 평균 $\}-(\text { 평균 })^{2}$
풀 처음 자료의 평균과 표준편차를 각각 $m, s$ 라 하면
$\frac{a+3 b+c}{5}=m$ 에서 $\quad a+3 b+c=5 m$
$\frac{a^{2}+3 b^{2}+c^{2}}{5}-m^{2}=s^{2}$ 에서 $\quad a^{2}+3 b^{2}+c^{2}=5\left(m^{2}+s^{2}\right)$
변량은 2할씩 증가하고 도수는2 배씩 증가한 자료의 평균과 표준편차를 각각 $m^{\prime}, s^{\prime}$ 이라 하면
$$
\begin{aligned}
m^{\prime} & =\frac{\frac{12}{10} a \times 2+\frac{12}{10} b \times 6+\frac{12}{10} c \times 2}{10} \\
& =\frac{\frac{24}{10}(a+3 b+c)}{10}=\frac{12}{10} m \\
s^{\prime 2} & =\frac{\left(\frac{12}{10} a\right)^{2} \times 2+\left(\frac{12}{10} b\right)^{2} \times 6+\left(\frac{12}{10} c\right)^{2} \times 2}{10}-\left(\frac{12}{10} m\right)^{2} \\
& =\frac{2\left(\frac{12}{10}\right)^{2}\left(a^{2}+3 b^{2}+c^{2}\right)}{10}-\left(\frac{12}{10}\right)^{2} \cdot m^{2} \\
& =\frac{1}{5} \cdot\left(\frac{12}{10}\right)^{2} \cdot 5\left(m^{2}+s^{2}\right)-\left(\frac{12}{10}\right)^{2} \cdot m^{2}=\left(\frac{12}{10}\right)^{2} \cdot s^{2}=\left(\frac{12}{10} s\right)^{2} \\
\therefore & s^{\prime}=\frac{12}{10} s
\end{aligned}
$$
따라서 평균과 표준편차는 모두 $20 \%$ 씩 증가하므로
$$
p+q=20+20=40
$$
답 ⑤

---

#### 유제 2-1 `TZ10-10-Y2-1`

##### 문제
변량 $x, y, z$ 의 평균과 표준편차가 각각 5,2 일 때, $4 x-y, 4 y-z, 4 z-x$ 의 분산을 구 하시오.

##### 풀이
$\frac{x+y+z}{3}=5, \frac{x^{2}+y^{2}+z^{2}}{3}-5^{2}=4$ 이므로

$$
x+y+z=15, x^{2}+y^{2}+z^{2}=87
$$

$4 x-y, 4 y-z, 4 z-x$ 의 평균을 $m$ 이라 하면

$$
\begin{aligned}
m & =\frac{(4 x-y)+(4 y-z)+(4 z-x)}{3} \\
& =x+y+z=15
\end{aligned}
$$

한편, $x^{2}+y^{2}+z^{2}=87$ 에서

$$
\begin{aligned}
2(x y+y z+z x) & =(x+y+z)^{2}-\left(x^{2}+y^{2}+z^{2}\right) \\
& =15^{2}-87=138 \\
\therefore x y+y z+z x & =69
\end{aligned}
$$

$4 x-y, 4 y-z, 4 z-x$ 의 분산을 $s^{2}$ 이라 하면

$$
\begin{aligned}
s^{2} & =\frac{(4 x-y)^{2}+(4 y-z)^{2}+(4 z-x)^{2}}{3}-15^{2} \\
& =\frac{17\left(x^{2}+y^{2}+z^{2}\right)}{3}-\frac{8(x y+y z+z x)}{3}-15^{2} \\
& =17 \times 29-8 \times 23-225=84
\end{aligned}
$$

---

### STEP 3. PERFECT EXERCISE

#### 01. `TZ10-10-P01`

##### 문제
어떤 고등학교 3학년 남학생 수는 여학생 수의 1.5 배이다. 대학수학능력시험 모의고사 성적의 통계에 따르면 이 학교의 남학생의 평균 점수는 400 점 만점 에 225 점이고, 여학생의 평균 점수는 235 점이다. 3 학년 전체 학생의 평균은?
(1) 229점
(2) 230점
(3) 231점
(4) 232 점
(5) 233점

##### 정답
①

##### 신사고 쌤의 KEY POINT
여학생 수를 $2 n$ 이라 하면 남학생 수는 $3 n$ 이다.

##### 풀이
이 고등학교 3학년 여학생 수를 $2 n$ 이라 하면 남학생 수는 $3 n$ 이므로 전 체 평균은
$$
\frac{235 \cdot 2 n+225 \cdot 3 n}{2 n+3 n}=\frac{(470+675) n}{5 n}=229 \text { (점) }
$$
답 ①

---

#### 02. `TZ10-10-P02` (단답형)

##### 문제
오른쪽 표는 한국시리즈에서 두 야구팀의 1차전부터 5차 전까지에서 얻은 점수의 합 의 편차를 나타낸 것이다. 1 차전부터 5차전까지 두 팀이 얻은 점수의 합의 분산을 구하시오.

##### 정답
6

##### 신사고 쌤의 KEY POINT
편차의 총합이 0임을 이용하여 $x$ 의 값을 구한다.

##### 풀이
편차의 총합이 0 이므로 $\quad-2+x+4+0+1=0$
$$
\therefore x=-3
$$
분산은 편차의 제곱의 평균이므로
$$
(\text { 분산 })=\frac{(-2)^{2}+(-3)^{2}+4^{2}+0^{2}+1^{2}}{5}=6
$$
답 6

---

#### 03. `TZ10-10-P03`

##### 문제
세 자료
A : 1 부터 50 까지의 자연수
B : 51 부터 100 까지의 자연수
C : 1 부터 100 까지의 짝수
의 표준편차를 순서대로 $a, b, c$ 라 할 때, $a, b, c$ 의 대소 관계를 바르게 나타 낸 것은?
(1) $a=b=c$
(2) $a=b<c$
(3) $a<b=c$
(4) $a<b<c$
(5) $a<c<b$

##### 정답
②

##### 신사고 쌤의 KEY POINT
표준편차는 변량이 평균 주변에 흩어져 있는 정도를 나타낸다.

##### 풀이
$A, B , C$ 모두 변량의 개수는 50 개이다.
이 때, A, B는 모두 1 만큼의 간격을 두고 떨어져 있으므로 A, B의 표 준편차는 같다.
한편, C는 2만큼의 간격을 두고 떨어져 있으므로 A, B보다 표준편차가 크다.
$$
\therefore a=b<c
$$
답 ②

---

#### 04. `TZ10-10-P04` (단답형)

##### 문제
길이가 40 인 선분이 5 개 있다. 각 선분을 이용하여 가로의 길이가 각각 1,2 , 3,4,5인 직사각형을 만들 때, 이들 직사각형들의 넓이의 평균을 구하시오.

##### 정답
49

##### 신사고 쌤의 KEY POINT
$($ 가로의 길이 $)+($ 세로의 길이 $)=20$ 임을 이용하여 세로의 길이를 구 한다.

##### 풀이
가로의 길이가 1일 때, 세로의 길이는 19
가로의 길이가 2 일 때, 세로의 길이는 18 가로의 길이가 3 일 때, 세로의 길이는 17 가로의 길이가 4일 때, 세로의 길이는 16 가로의 길이가 5일 때, 세로의 길이는 15 따라서 이 직사각형의 넓이의 평균을 $m$ 이라 하면
$$
\begin{aligned}
m & =\frac{1 \times 19+2 \times 18+3 \times 17+4 \times 16+5 \times 15}{5} \\
& =\frac{245}{5}=49
\end{aligned}
$$
답 49

**신사고 쌤의 특별한 별해**

가로의 길이를 $i$ 라 하면
$(i$ 의 평균 $)=\frac{1+2+3+4+5}{5}=3$
$\left(i^{2}\right.$ 의 평균 $)=\frac{1^{2}+2^{2}+3^{2}+4^{2}+5^{2}}{5}=11$
또, 세로의 길이는 $20-i$ 이므로 직사각형의 넓이는

$$
i(20-i)=20 i-i^{2}
$$

따라서 넓이의 평균은
$20 \times(i$ 의 평균 $)-\left(i^{2}\right.$ 의 평균 $)=60-11=49$

---

#### 05. `TZ10-10-P05`

##### 문제
주머니 속에 1, 2, 3, 4의 숫자가 각각 적힌 4개의 구슬이 있다. 주머니에서 2 개의 구슬을 꺼내어 그 숫자의 합을 $X$ 라 할 때, $X$ 의 분산은 $\frac{b}{a}$ 이다. 이 때, $a+b$ 의 값은? (단, $a, b$ 는 서로소인 자연수이다.)
(1) 7
(2) 8
(3) 9
(4) 11
(5) 13

##### 정답
②

##### 신사고 쌤의 KEY POINT
$X$ 에 대한 도수분포표를 만들어 평균과 분산을 구한다.

##### 풀이
구슬에 적힌 숫자의 순서쌍은
(1, 2), (1, 3), (1, 4), (2, 3), (2, 4), $(3,4)$
이므로 $X$ 가 될 수 있는 값은 3, 4, 5, 6, 7이고, 이를 도수분포표로 나타 내면 다음과 같다.

| $X$ | 3 | 4 | 5 | 6 | 7 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 도수 | 1 | 1 | 2 | 1 | 1 |

평균과 분산을 각각 $m, s^{2}$ 이라 하면

$$
\begin{aligned}
m & =\frac{3 \times 1+4 \times 1+5 \times 2+6 \times 1+7 \times 1}{6}=5 \\
s^{2} & =\frac{3^{2} \times 1+4^{2} \times 1+5^{2} \times 2+6^{2} \times 1+7^{2} \times 1}{6}-5^{2} \\
& =\frac{80}{3}-25=\frac{5}{3}
\end{aligned}
$$

따라서 $a=3, b=5$ 이므로

$$
a+b=3+5=8
$$

답 ②

---

#### 06. `TZ10-10-P06`

##### 문제
다음은 어느 고등학교 전체 학생의 수행평가 점수를 조사하여 만든 상대도수분 포표이다.

| 점수 | 2 | 4 | 6 | 8 | 10 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 상대도수 | 0.1 | 0.1 | $A$ | 0.2 | 0.3 |

전체 학생의 수행평가 점수의 분산을 V라 할 때, 100V의 값을 구하시오.
[6점]

##### 정답
660

##### 신사고 쌤의 KEY POINT
평균은 (점수) × (상대도수)의 총 합임을 이용한다.

##### 풀이
상대도수의 합은 1이므로
$$
A=1-(0.1+0.1+0.2+0.3)=0.3 \quad \cdots \cdots \text { 1점 }
$$
이 때, 평균 $m$ 은
$$
m=2 \times 0.1+4 \times 0.1+6 \times 0.3+8 \times 0.2+10 \times 0.3=7
$$
2점

$$
\begin{aligned}
& V=\left(2^{2} \times 0.1+4^{2} \times 0.1+6^{2} \times 0.3+8^{2} \times 0.2+10^{2} \times 0.3\right)-7^{2} \\
& \quad=55.6-49=6.6 \quad \cdots \cdots \text { 2점 } \\
& \therefore 100 V=660 \quad \cdots \cdots \text { 1점 }
\end{aligned}
$$
답 660

[참고] 계급값이 $x_{1}, x_{2}, x_{3}, \cdots, x_{n}$ 이고, 각 계급의 도수가 $f_{1}, f_{2}, f_{3}, \cdots$, $f_{n}$ 이라 할 때,
$($ 평균 $)=\frac{x_{1} f_{1}+x_{2} f_{2}+x_{3} f_{3}+\cdots+x_{n} f_{n}}{N}\left(\right.$ 단, $\left.N=f_{1}+f_{2}+f_{3}+\cdots+f_{n}\right)$ 이 때, $\frac{f_{1}}{N}, \frac{f_{2}}{N}, \cdots, \frac{f_{n}}{N}$ 은 각 계급의 상대도수이므로
$($ 평균 $)=\{($ 계급값 $) \times($ 상대도수 $)\}$ 의 총합

---

#### 07. `TZ10-10-P07`

##### 문제
삼차방정식 $x^{3}-9 x^{2}+6 x+a=0$ 의 세 근을 $\alpha, \beta, \gamma$ 라 할 때, $\alpha, \beta, \gamma$ 의 분 산을 구하시오. [6점]

##### 정답
14

##### 신사고 쌤의 KEY POINT
근과 계수의 관계를 이용하여 $\alpha$, $\beta, \gamma$ 사이의 관계식을 구한다.

##### 풀이
삼차방정식의 근과 계수의 관계에 의하여
$$
\begin{aligned}
& \alpha+\beta+\gamma=9, \alpha \beta+\beta \gamma+\gamma \alpha=6 \\
& \therefore \alpha^{2}+\beta^{2}+\gamma^{2}=(\alpha+\beta+\gamma)^{2}-2(\alpha \beta+\beta \gamma+\gamma \alpha) \\
& \quad=81-12=69 \quad \cdots \cdots \text { 3점 }
\end{aligned}
$$
$\alpha, \beta, \gamma$ 의 평균을 $m$, 분산을 $s^{2}$ 이라 하면
$$
\begin{aligned}
& m=\frac{\alpha+\beta+\gamma}{3}=3 \quad \cdots \cdots \text { 1점 } \\
& s^{2}=\frac{\alpha^{2}+\beta^{2}+\gamma^{2}}{3}-m^{2}=\frac{69}{3}-3^{2}=23-9=14 \quad \cdots \cdots \text { 2점 }
\end{aligned}
$$
답 14

---

#### 08. `TZ10-10-P08`

##### 문제
대각선의 길이가 $\sqrt{494}$ 인 직육면체의 가로, 세로의 길이와 높이의 표준편차 가 $\frac{\sqrt{186}}{3}$ 일 때, 직육면체의 모서리의 길이의 총합을 구하시오. [6점]

##### 정답
144

##### 신사고 쌤의 KEY POINT
가로, 세로의 길이와 높이가 각각 $a, b, c$ 인 직육면체의 대각선의 길이는
$$
\sqrt{a^{2}+b^{2}+c^{2}}
$$

##### 풀이
직육면체의 가로, 세로의 길이와 높이를 각각 $a, b, c$ 라 하면 대각선의 길이가 $\sqrt{494}$ 이므로
$$
\sqrt{a^{2}+b^{2}+c^{2}}=\sqrt{494} \quad \therefore a^{2}+b^{2}+c^{2}=494 \quad \cdots \cdots \text { 2점 }
$$
한편, 세 변의 길이의 평균을 $m$ 이라 하면 분산이 $\frac{186}{9}=\frac{62}{3}$ 이므로
$$
\begin{aligned}
& \frac{a^{2}+b^{2}+c^{2}}{3}-m^{2}=\frac{62}{3} \\
& m^{2}=\frac{494}{3}-\frac{62}{3}=144 \quad \therefore m=12(\because m>0)
\end{aligned}
$$
2점
즉, $\frac{a+b+c}{3}=12$ 이므로 $\quad a+b+c=36 \quad \cdots \cdots$ 1점
따라서 직육면체의 모서리의 길이의 총합은
$$
4(a+b+c)=4 \times 36=144 \quad \cdots \cdots \text { 1점 }
$$
답 144

---

# {수학 10-나}

# IV. 도형의 방정식

## 11 평면좌표와 직선의 방정식

### 핵심 개념 정리 (TEXT ZIP)

1 두 점 사이의 거리
좌표평면 위의 두 점 $A \left(x_{1}, y_{1}\right), B \left(x_{2}, y_{2}\right)$ 사이의 거리 $\overline{ AB }$ 는

$$
\overline{AB}=\sqrt{\left(x_{2}-x_{1}\right)^{2}+\left(y_{2}-y_{1}\right)^{2}}
$$

2 선분의 내분점과 외분점
좌표평면 위의 두 점 $A \left(x_{1}, y_{1}\right), B \left(x_{2}, y_{2}\right)$ 에 대하여 선분 AB 를 $m: n$
$(m>0, n>0)$ 으로 내분하는 점 ${ }^{(1)}$ 을 P , 외분하는 점을 Q 라 하면

$$
P\left(\frac{m x_{2}+n x_{1}}{m+n}, \frac{m y_{2}+n y_{1}}{m+n}\right), Q\left(\frac{m x_{2}-n x_{1}}{m-n}, \frac{m y_{2}-n y_{1}}{m-n}\right)(\text { 단, } m \neq n)
$$

3 직선의 방정식
(1) 기울기가 $m$ 이고, 점 $\left(x_{1}, y_{1}\right)$ 을 지나는 직선의 방정식 $\Rightarrow y-y_{1}=m\left(x-x_{1}\right)$
(2) 두 점 $\left(x_{1}, y_{1}\right),\left(x_{2}, y_{2}\right)$ 를 지나는 직선의 방정식

(1) $x_{1} \neq x_{2}$ 일 때, $y-y_{1}=\frac{y_{2}-y_{1}}{x_{2}-x_{1}}\left(x-x_{1}\right)$
(2) $x_{1}=x_{2}$ 일 때, $\quad x=x_{1}$

(3) $x$ 절편이 $a, y$ 절편이 $b$ 인 직선의 방정식 → $\frac{x}{a}+\frac{y}{b}=1$ (2) (단, $a b \neq 0$ )

4 두 직선의 위치 관계
두 직선 $a x+b y+c=0, a^{\prime} x+b^{\prime} y+c^{\prime}=0$ 에 대하여
(1) 한 점에서 만난다. $\Longleftrightarrow \frac{a}{a^{\prime}} \neq \frac{b}{b^{\prime}}$
(2) 평행하다. $\Longleftrightarrow \frac{a}{a^{\prime}}=\frac{b}{b^{\prime}} \neq \frac{c}{c^{\prime}}$
(3) 일치한다. $\Longleftrightarrow \frac{a}{a^{\prime}}=\frac{b}{b^{\prime}}=\frac{c}{c^{\prime}}$
(4) 수직이다. $\Longleftrightarrow a a^{\prime}+b b^{\prime}=0$

5 점과 직선 사이의 거리
점 $P \left(x_{1}, y_{1}\right)$ 과 직선 $a x+b y+c=0$ 사이의 거리를 $d$ 라 하면

$$
d=\frac{\left|a x_{1}+b y_{1}+c\right|}{\sqrt{a^{2}+b^{2}}}
$$

(1) (i) 선분 AB의 중점은 선분 AB 를 1 : 1로 내분하는 점이므로 선분 AB 의 중 점 M 은
$$
M\left(\frac{x_{1}+x_{2}}{2}, \frac{y_{1}+y_{2}}{2}\right)
$$
(ii) 세 점 $A \left(x_{1}, y_{1}\right)$, $B \left(x_{2}, y_{2}\right), C \left(x_{3}, y_{3}\right)$ 을 꼭지점으로 하는 삼각형 ABC의 무게중심 G는
$$
G\left(\frac{x_{1}+x_{2}+x_{3}}{3}, \frac{y_{1}+y_{2}+y_{3}}{3}\right)
$$
(2) $x$ 절편이 $a, y$ 절편이 $b$ 인 직선 은 두 점 $(a, 0),(0, b)$ 를 지 나는 직선과 같으므로
$$
\begin{aligned}
& y-b=\frac{b-0}{0-a}(x-0) \\
& \therefore \frac{b}{a} x+y=b
\end{aligned}
$$
양변을 $b$ 로 나누면
$$
\frac{x}{a}+\frac{y}{b}=1
$$
(3) 직선 $a x+b y+c=0$, $a^{\prime} x+b^{\prime} y+c^{\prime}=0$ 의 기울기는 각각 $-\frac{a}{b},-\frac{a^{\prime}}{b^{\prime}}$ 이고, 두 직선 이 수직이므로
$$
\begin{aligned}
& \left(-\frac{a}{b}\right)\left(-\frac{a^{\prime}}{b^{\prime}}\right)=-1 \\
& \frac{a a^{\prime}}{b b^{\prime}}=-1 \\
& \therefore a a^{\prime}+b b^{\prime}=0
\end{aligned}
$$

좌표가 주어진 세 점을 꼭지점으로 하는 삼각형의 넓이

(1) 세 점 $A \left(x_{1}, y_{1}\right), B \left(x_{2}, y_{2}\right), C \left(x_{3}, y_{3}\right)$ 을 꼭지점으로 하는 $\triangle ABC$ 의 넓이 $S$ 는
$$
S=\frac{1}{2}\left|\left(x_{1} y_{2}+x_{2} y_{3}+x_{3} y_{1}\right)-\left(x_{2} y_{1}+x_{3} y_{2}+x_{1} y_{3}\right)\right|
$$
(2) 세 점 $O (0,0), A \left(x_{1}, y_{1}\right), B \left(x_{2}, y_{2}\right)$ 를 꼭지점으로 하는 $\triangle OAB$ 의 넓이 $S$ 는
$$
S=\frac{1}{2}\left|x_{1} y_{2}-x_{2} y_{1}\right|
$$

### STEP 1. WARMING UP

#### 001. `TZ10-11-W01` — 선분의 내분점과 외분점

##### 문제
두 점 $A (-2,1), B (a, b)$ 를 이은 선분 AB 를 $3: 2$ 로 내분하는 점을 $P , 1: 2$ 로 외 분하는 점을 Q라 할 때, 선분 PQ의 중점 M의 좌표는 (-3, 0)이다. 이 때, 상수 $a$, $b$ 의 합 $a+b$ 의 값은?
(1) 1
(2) 3
(3) 5
(4) 7
(5) 9

##### 풀이
점 P, Q의 좌표를 각각 $\left(x_{1}, y_{1}\right),\left(x_{2}, y_{2}\right)$ 라 하면
$$
\begin{aligned}
& x_{1}=\frac{3 \cdot a+2 \cdot(-2)}{3+2}=\frac{3 a-4}{5} \\
& y_{1}=\frac{3 \cdot b+2 \cdot 1}{3+2}=\frac{3 b+2}{5} \\
& x_{2}=\frac{1 \cdot a-2 \cdot(-2)}{1-2}=-a-4 \\
& y_{2}=\frac{1 \cdot b-2 \cdot 1}{1-2}=2-b \\
& \therefore P\left(\frac{3 a-4}{5}, \frac{3 b+2}{5}\right), Q(-a-4,2-b)
\end{aligned}
$$
$\overline{ PQ }$ 의 중점 M 의 좌표가 (-3, 0)이므로
$$
\begin{aligned}
& \frac{3 a-4}{5}+(-a-4)=-3 \times 2 \quad \therefore a=3 \\
& \frac{3 b+2}{5}+2-b=0 \times 2 \quad \therefore b=6 \\
& \therefore a+b=9
\end{aligned}
$$
답 ⑤

---

#### 002. `TZ10-11-W02` — 직선의 방정식

##### 문제
오른쪽 그림과 같이 좌표평면 위에 세 점 $A (0,1)$,
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_041.jpg)
$B (6,0), C (18,1)$ 을 꼭지점으로 하는 삼각형 ABC 가 있다. 직선 $x=a$ 가 $\triangle ABC$ 의 두 변 BC, CA와 각 각 점 D, E에서 만나고 $\triangle CED =\frac{1}{6} \triangle ABC$ 일 때, 상 수 $a$ 의 값을 구하시오.

##### 풀이
직선 BC 의 방정식은
$$
\begin{aligned}
& y-0=\frac{1-0}{18-6}(x-6) \quad \therefore y=\frac{1}{12}(x-6) \\
& \therefore D\left(a, \frac{a-6}{12}\right)
\end{aligned}
$$
또, $E (a, 1)$ 이므로
$$
\begin{aligned}
\triangle CED & =\frac{1}{2} \overline{CE} \cdot \overline{DE}=\frac{1}{2}(18-a)\left(1-\frac{a-6}{12}\right) \\
& =\frac{1}{24}(18-a)^{2}
\end{aligned}
$$
$\triangle CED =\frac{1}{6} \triangle ABC$ 이므로
$$
\begin{aligned}
& \frac{1}{24}(18-a)^{2}=\frac{1}{6} \cdot \frac{1}{2} \cdot 18 \cdot 1 \\
& (18-a)^{2}=36, \quad 18-a= \pm 6
\end{aligned}
$$
$0<a<18$ 이므로 $\quad a=12$ 답 12

**신사고 쌤의 특별한 별해**
오른쪽 그림과 같이 꼭지점
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_013.jpg)
B에서 변 AC에 내린 수선 의 발을 F 라 하면
$\triangle CFB \backsim \triangle CED$ 이고
$\overline{ CF }: \overline{ CE }=\overline{ BF }: \overline{ DE }$ 이므로

$$
\begin{aligned}
& 12:(18-a)=1: \overline{DE} \\
& \therefore \overline{DE}=\frac{18-a}{12} \\
& \therefore \triangle CED=\frac{1}{2} \cdot(18-a) \cdot \frac{18-a}{12} \\
& \quad=\frac{1}{24}(18-a)^{2}
\end{aligned}
$$

$\triangle CED =\frac{1}{6} \triangle ABC$ 이므로

$$
\begin{aligned}
& \frac{1}{24}(18-a)^{2}=\frac{1}{6} \cdot \frac{1}{2} \cdot 18 \cdot 1 \\
& (18-a)^{2}=36, \quad 18-a= \pm 6
\end{aligned}
$$

$0<a<18$ 이므로 $\quad a=12$

---

#### 003. `TZ10-11-W03` — 두 직선의 위치 관계

##### 문제
오른쪽 그림과 같이 한 변의 길이가 2 인 정사각형 ABCD 에서
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_042.jpg)
$\overline{ AD }$ 의 중점을 E, 점 C에서 $\overline{ BE }$ 에 내린 수선의 발을 F라 할 때, $\square CDEF$ 의 넓이는?
(1) $\frac{9}{5}$
(2) 2
(3) $\frac{11}{5}$
(4) $\frac{12}{5}$
(5) $\frac{13}{5}$

##### 풀이
오른쪽 그림과 같이 좌표평
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_014.jpg)
면 위에 점 B 가 원점이 되도 록 $\square ABCD$ 를 놓으면 직선 BE의 방정식은
$$
y=2 x
$$
이고, 직선 CF 는 직선 BE 와 수직이므로 직선 CF 의 방정식은
$$
y=-\frac{1}{2}(x-2)
$$
(ㄱ), (ㄴ)을 연립하여 풀면 $x=\frac{2}{5}, y=\frac{4}{5}$ 이므로 점 F 의 좌표는 $\quad\left(\frac{2}{5}, \frac{4}{5}\right)$
$$
\begin{aligned}
\therefore \square CDEF & =\triangle DEF+\triangle CDF \\
& =\frac{1}{2} \cdot 1 \cdot\left(2-\frac{4}{5}\right)+\frac{1}{2} \cdot 2 \cdot\left(2-\frac{2}{5}\right) \\
& =\frac{11}{5}
\end{aligned}
$$
답 ③

**신사고 쌤의 특별한 별해**
직각삼각형 BAE에서 $\quad \overline{ BE }=\sqrt{2^{2}+1^{2}}=\sqrt{5}$
$\triangle CFB \backsim \triangle BAE$ 이고, 닮음비가 $\overline{ CB }: \overline{ BE }=2: \sqrt{5}$ 이 므로 넓이의 비는 $4: 5$ 이다.

$$
\begin{aligned}
& \therefore \triangle CFB=\frac{4}{5} \triangle BAE=\frac{4}{5} \cdot \frac{1}{2} \cdot 2 \cdot 1=\frac{4}{5} \\
& \begin{aligned}
\therefore \square CDEF & =\square ABCD-\triangle BAE-\triangle CFB \\
& =4-1-\frac{4}{5}=\frac{11}{5}
\end{aligned}
\end{aligned}
$$

---

#### 004. `TZ10-11-W04` — 점과 직선 사이의 거리

##### 문제
좌표평면 위의 두 점 $A (5,0), B \left(0, \frac{15}{4}\right)$ 를 지나는 직선 $l$
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_043.jpg) 위를 움직이는 점 P에 대하여 선분 OP의 길이의 최소값은?
(단, O는 원점이다.)
(1) 2
(2) $\frac{5}{2}$
(3) 3
④ $\frac{7}{2}$
(5) 4

##### 풀이
직선 $l$ 의 방정식은
$$
\frac{x}{5}+\frac{y}{\frac{15}{4}}=1 \quad \therefore 3 x+4 y-15=0
$$
선분 OP의 길이가 최소일 때는 직선 $l$ 과 $\overline{ OP }$ 가 수 직일 때이다.
즉, $\overline{ OP }$ 의 길이의 최소값은 원점 O와 직선 $l$ 사이의 거리이므로
$$
\frac{|-15|}{\sqrt{3^{2}+4^{2}}}=3
$$
답 ③

---

### STEP 2. MAIN TRAINING

#### 예제 1 도형과 산술평균, 기하평균의 관계 `TZ10-11-E1`

오른쪽 그림과 같이 $\overline{ AB }=2, \overline{ BC }=4$ 인 직사각형 ABCD가 있다. 이 직사각 형에 외접하는 직사각형 PQRS 의 넓이의 최대값은?
(1) 12
(2) 14
(3) 16
(4) 18
(5) 20
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_044.jpg)

(ㄱ) |구하는것은| 직사각형 PQRS의 넓이의 최대값
(x) |주어 진조건| ① 직사각형 ABCD의 가로, 세로의 길이 ② 직사각형 PQRS가 직사각형 ABCD에 외접한다.
0 |알고있는것| 산술평균과 기하평균의 관계: $a>0, b>0$ 일 때, $\frac{a+b}{2} \geqq \sqrt{a b}$ (단, 등호는 $a=b$ 일 때 성립)
풀 $\triangle APB \backsim \triangle BQC$ 이고, 덞음비는 $1: 2$ 이므로 $AP =a, BP =b$ 라 하면
$$
\overline{BQ}=2 a, \overline{CQ}=2 b
$$
직사각형 PQRS의 넓이를 $S$ 라 하면 $\quad S=2 \cdot \frac{1}{2} a b+2 \cdot \frac{1}{2} \cdot 2 a \cdot 2 b+2 \cdot 4=5 a b+8$
직각삼각형 APB에서 $a^{2}+b^{2}=4$ 이고 산술평균과 기하평균의 관계에서
$\frac{a^{2}+b^{2}}{2} \geqq \sqrt{a^{2} b^{2}}=a b$ (단, 등호는 $a=b$ 일 때 성립) $\quad \therefore a b \leqq 2$
$$
\therefore S=5 a b+8 \leqq 18
$$
따라서 직사각형 PQRS의 넓이의 최대값은 18 이다. 답 ④
$1 \overrightarrow{t_{2}} \overrightarrow{ AP }=a, BP =b, BQ =c, CQ =d$ 라 하면 $\quad a^{2}+b^{2}=4, c^{2}+d^{2}=16$
직사각형 PQRS의 넓이 $S$ 는 $\quad S=a b+c d+8$
이 때, $\frac{a^{2}+b^{2}}{2} \geqq \sqrt{a^{2} b^{2}}, \frac{c^{2}+d^{2}}{2} \geqq \sqrt{c^{2} d^{2}}$ (단, 등호는 $a=b, c=d$ 일 때 성립)이므로
$$
a b \leqq 2, c d \leqq 8 \quad \therefore S=a b+c d+8 \leqq 18
$$

---

#### 유제 1-1 `TZ10-11-Y1-1`

##### 문제
한 변의 길이가 1 인 정사각형이 있다. 서로 수직인 임의의 두 직선을 이

| $A$ | B |
| :--- | :--- |
| C | $D$ |

용하여 오른쪽 그림과 같이 네 개의 직사각형으로 나누었을 때, 이들의 넓이를 각각 $A, B, C, D$ 라 하자. 다음 〈보기〉 중 항상 옳은 것을 모두 고르면?

보기 ᄀ. $A>\frac{1}{4}$ 이면 $C<\frac{1}{4} \quad$ ᄂ. $A<\frac{1}{4}$ 이면 $D>\frac{1}{4} \quad$ ᄃ. $A>\frac{1}{4}$ 이면 $D<\frac{1}{4}$
(1) ᄀ
(2) ᄂ
(3) ᄃ
(4) ㄱ, ㄴ
(5) ㄴ, ㄷ

##### 풀이
오른쪽 그림과 같이 네 선
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_015.jpg)
분의 길이를 각각 $a, b, c, d$ 라 하면

$$
\begin{aligned}
& A=a c, B=b c, \\
& C=a d, D=b d
\end{aligned}
$$

ᄀ. [반례] $a=\frac{3}{4}, c=\frac{1}{2}$ 일 때
$$
\begin{aligned}
& A=\frac{3}{4} \cdot \frac{1}{2}=\frac{3}{8}>\frac{1}{4} \\
& C=\frac{3}{4} \cdot\left(1-\frac{1}{2}\right)=\frac{3}{8}>\frac{1}{4}
\end{aligned}
$$
ㄴ. [반례] $a=\frac{3}{4}, c=\frac{1}{4}$ 일 때
$$
\begin{aligned}
& A=\frac{3}{4} \cdot \frac{1}{4}=\frac{3}{16}<\frac{1}{4} \\
& D=\left(1-\frac{3}{4}\right)\left(1-\frac{1}{4}\right)=\frac{3}{16}<\frac{1}{4}
\end{aligned}
$$
ᄃ. $$
(a+b)+(c+d)=1+1=2
$$
$A>\frac{1}{4}$ 이므로 $\quad a c>\frac{1}{4}$
그런데 산술평균과 기하평균의 관계에서
$$
a+c \geqq 2 \sqrt{a c}>1
$$
즉, $a+c>1$ 이므로 (ㄱ)에서
$$
b+d<1
$$
산술평균과 기하평균의 관계에서
$b+d \geqq 2 \sqrt{b d}$ (단, 등호는 $b=d$ 일 때 성립)
즉, $b d \leqq\left(\frac{b+d}{2}\right)^{2}<\frac{1}{4} \quad \therefore D<\frac{1}{4}$
이상에서 옳은 것은 ㄷ뿐이다.
답 ③

---

#### 예제 2 직선의 방정식 `TZ10-11-E2`

오른쪽 그림과 같은 정사각형 ABCD 의 각 꼭지점에는 빛을 감지하는 감지기가 있 고, 네 변은 모든 빛을 완전하게 반사하는 거울이다. 정사각형 내부의 점 P 와 점 A 를 지나는 직선의 기울기가 $\frac{5}{17}$ 일 때, 점 A 에서 점 P 의 방향으로 빛을 발사하 면 어느 곳에 있는 감지기에 최초로 빛이 들어가는가?
(1) 점 A
(2) 점 B
(3) 점 C
(4) 점 D
(5) 감지되지 않고 무한히 반사된다.
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_045.jpg)

(7) |구하는것은| 최초로 빛이 들어가는 감지기의 위치
(x) |주어진조건|
(1) 사각형 ABCD는 정사각형이다.
(2) 직선 AP의 기울기는 $\frac{5}{17}$ 이다.
(O) |알고있는것| 빛의 입사각과 반사각의 크기는 서로 같다.

오른쪽 그림과 같이 한 변의 길이가 17 인 정사각형 ABCD 를 점 A 가 원점에 오도록 좌표평면 위에 나타내 면 반사각과 입사각의 크기가 서로 같고 빛의 경로를 나 타내는 직선의 기울기가 $\frac{5}{17}$ 이므로 이 직선과 $\overline{ BC }, \overline{ AD }$ 가 만나는 점의 좌표는 차례로

$$
(17,5),(0,10),(17,15),(0,20), \cdots
$$

따라서 점 (17, 5 17), 즉 점 C에 최초로 빛이 들어간다.

![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_046.jpg)
답 (3)

오른쪽 그림과 같이 한 변의 길이가 1 인 정사각형을 점 A가 원점에 오도록 좌표평 면 위에 나타내면 빛의 경로를 나타내는 직선의 방정식은 $y=\frac{5}{17} x$ 이고, 이 직선 이 $\overline{ BC }, \overline{ AD }$ 와 만나는 점의 좌표는 차례로

$$
\left(1, \frac{5}{17}\right),\left(2, \frac{5}{17} \cdot 2\right),\left(3, \frac{5}{17} \cdot 3\right), \cdots,\left(17, \frac{5}{17} \cdot 17\right), \cdots
$$

이므로 점 (17, 5), 즉 점 C에 최초로 빛이 들어간다.
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_047.jpg)

대수적인판계가 복잡아면좌 표축에 도입하여 조건을 수 식화한다.

음이 아닌 정수 $n$ 에 대하여

$$
\begin{aligned}
& A(0,17 \cdot 2 n) \\
& B(17,17 \cdot 2 n) \\
& C(17,17(2 n+1)) \\
& D(0,17(2 n+1))
\end{aligned}
$$

$y$ 좌표가 정수이어야 한다.

---

#### 유제 2-1 `TZ10-11-Y2-1`

##### 문제
오른쪽 그림과 같이 정사각형 ABCD의 꼭지점 B에서 발사된 빛이변 BC 와 이루는 각의 크기가 $\theta$ 일 때, 이 빛이 변에 5 번 반사되어꼭지점 A에 들어가도록 하는 모든 $\tan \theta$ 의 값의 합을 구하시오.
(단, $0^{\circ}<\theta<90^{\circ}$ )
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_048.jpg)

##### 풀이
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_016.jpg)
빛의 경로를 좌표평면에 펼쳐서 생각해 보면 빛이 5번 반사하여 점 A 로 들어가는 경로는 위의 그림과 같이 세 가지가 있다.
세 직선의 기울기가 각각 $\frac{5}{2}, \frac{3}{4}, \frac{1}{6}$ 이므로

$$
\tan \theta=\frac{5}{2}, \frac{3}{4}, \frac{1}{6}
$$

따라서 구하는 합은

$$
\frac{5}{2}+\frac{3}{4}+\frac{1}{6}=\frac{41}{12}
$$

답 $\frac{41}{12}$

---

#### 예제 3 점과 직선 사이의 거리 `TZ10-11-E3`

좌표평면 위의 세 점 $A (0,2), B (-1,0), C (1,0)$ 을 꼭지점으로 하는 삼
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_049.jpg)
각형 ABC 의 내부 또는 변 위의 점 P 에서 변 $AB , BC , CA$ 까지의 거리를 각각 $a, b, c$ 라 하자. $4 b=5(a+c)^{2}$ 일 때, 점 P의 자취는?
(1) 한 점
(2) $x$ 축에 평행한 선분
(3) $y$ 축에 평행한 선분
(4) 포물선의 일부인 곡선
(5) 원의 일부인 곡선

(7) |구하는것은| 점 P의 자취
(2) |주어진조건| $\triangle ABC$ 의 세 꼭지점의 좌표와 점 P에서 세 변까지의 거리 및 관계식
- |알고있는것| 점 $P \left(x_{1}, y_{1}\right)$ 과 직선 $a x+b y+c=0$ 사이의 거리를 $d$ 라 하면 $\quad d=\frac{\left|a x_{1}+b y_{1}+c\right|}{\sqrt{a^{2}+b^{2}}}$
직선 AB의 방정식은 $\quad y=2 x+2 \quad \therefore 2 x-y+2=0$
직선 AC의 방정식은 $\quad y=-2 x+2 \quad \therefore 2 x+y-2=0$
점 P 의 좌표를 $(X, Y)$ 라 하면 주어진 조건에서
$$
Y \leqq 2 X+2, Y \leqq-2 X+2,0 \leqq Y \leqq 2
$$
점 P 에서 세 변까지의 거리를 구하면
$$
\begin{aligned}
& a=\frac{|2 X-Y+2|}{\sqrt{2^{2}+(-1)^{2}}}=\frac{2 X-Y+2}{\sqrt{5}}, b=Y, \\
& c=\frac{|2 X+Y-2|}{\sqrt{2^{2}+1^{2}}}=\frac{-2 X-Y+2}{\sqrt{5}}
\end{aligned}
$$
점의 자취를 구할 때에는 먼 저 그 점의 좌표를 정해야 한 다. $\square$
이것을 $4 b=5(a+c)^{2}$ 에 대입하면 $\quad 4 Y=5\left(\frac{-2 Y+4}{\sqrt{5}}\right)^{2}$
$Y^{2}-5 Y+4=0, \quad(Y-1)(Y-4)=0 \quad \therefore Y=1$ 또는 $Y=4$
$Y=4$ 는 영역 (ㄱ)에 속하지 않으므로 $\quad Y=1$
따라서 점 P의 자취는 $x$ 축에 평행한 선분이다. 답 ②

---

#### 유제 3-1 `TZ10-11-Y3-1`

##### 문제
좌표평면 위의 세 점 O(0, 0), A(4, 2), B(1, k)를 꼭지점으로 하는 삼각형 OAB의 넓이가 4 일 때, 양수 $k$ 의 값은?
(1) $\frac{3}{2}$
(2) 2
(3) $\frac{5}{2}$
(4) 3
⑤ $\frac{7}{2}$

##### 풀이
직선 OA 의 방정식은 $\quad y=\frac{1}{2} x$
점 $B (1, k)$ 와 직선 $y=\frac{1}{2} x$, 즉 $x-2 y=0$ 사이의 거리 를 $d$ 라 하면

$$
d=\frac{|1-2 \times k|}{\sqrt{1^{2}+(-2)^{2}}}=\frac{|1-2 k|}{\sqrt{5}}
$$

$\overline{ OA }=\sqrt{4^{2}+2^{2}}=2 \sqrt{5}$ 이므로

$$
\begin{aligned}
& \triangle OAB=\frac{1}{2} \times 2 \sqrt{5} \times \frac{|1-2 k|}{\sqrt{5}}=4 \\
& |1-2 k|=4, \quad 1-2 k= \pm 4 \\
& \therefore k=-\frac{3}{2} \text { 또는 } k=\frac{5}{2}
\end{aligned}
$$

$k>0$ 이므로

$$
k=\frac{5}{2}
$$

답 (3)

**신사고 쌤의 특별한 별해**
$\triangle OAB$ 의 세 꼭지점이 $O (0,0), A (4,2), B (1, k)$ 이 므로

$$
\begin{gathered}
\triangle OAB=\frac{1}{2}|4 \cdot k-2 \cdot 1| \\
=|2 k-1|=4 \\
\therefore k=\frac{5}{2}(\because k>0)
\end{gathered}
$$

---

#### 예제 4 최단 거리 `TZ10-11-E4`

오른쪽 그림은 어느 도시의 도로망이다. 다음 중 소매 상점 $A , B , C$,
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_050.jpg)
$D , E$ 까지의 거리의 합이 최소가 되도록 하는 도매 상점의 위치는?
(단, 도로는 모두 수직으로 만난다.)
(1) 가
(2) 나
(3) 다
(4) 라
(5) 마
(ㄱ) |구하는것은 | 거리의 합이 최소가 되도록 하는 도매 상점의 위치
(ㅈ) |주어진조건| 도로는 모두 수직으로 만난다.

주어진 도로망에 좌표를 도입하여

$$
A\left(a_{1}, b_{1}\right), B\left(a_{2}, b_{2}\right), C\left(a_{3}, b_{3}\right), D\left(a_{4}, b_{4}\right), E\left(a_{5}, b_{5}\right)
$$

라 하자. 도매 상점의 위치를 점 P라 하고, 점 P의 좌표를 $(x, y)$ 라 하 면 점 P로부터 점 A, B, C, D, E까지의 거리의 합 $f(x)$ 는

$$
\begin{aligned}
f(x)= & \left|x-a_{1}\right|+\left|y-b_{1}\right|+\left|x-a_{2}\right|+\left|y-b_{2}\right|+\cdots \\
& +\left|x-a_{5}\right|+\left|y-b_{5}\right|
\end{aligned}
$$

그런데 $a_{2}<a_{1}<a_{5}<a_{3}<a_{4}, b_{2}<b_{3}<b_{4}<b_{5}<b_{1}$ 이므로 $f(x)$ 는 $x=a_{5}, y=b_{4}$ 일 때 최소값을 갖는다.
따라서 점 P의 좌표가 $\left(a_{5}, b_{4}\right)$ 일 때 $f(x)$ 가 최소값을 가지므로 도매 상점의 위치로 적당한 것은 라이다. 답 ④
$a<b<c<d<e$ 일때

$$
\begin{aligned}
f(x)= & |x-a|+|x-b| \\
& +|x-c|+|x-d| \\
& +|x-e|
\end{aligned}
$$

의 그래프의 개형은 다음과 같다.

![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_051.jpg)
따라서 $f(x)$ 는 $x=c$ 일 매 최소값을 갖는다.

---

#### 유제 4-1 `TZ10-11-Y4-1`

##### 문제
서울, 부산, 대구, 대전, 광주에 살고 있는 다섯 친구가 오른쪽 그림과 같은 고속도로를 이용하여 한 장소에 모이려고 한다. 교통비가 이동 거리에 비례한다고 할 때, 다섯 명의 교통비의 합이 최소가 되도록 하는 장소는?
(단, 광주에서 가장 가까운 곳에 위치한 도시는 대전이다.)![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_052.jpg)
(1) 서울과 부산의 중간 지점
(2) 대전
(3) 대전과 대구의 중간 지점
(4) 대구
(5) 대전과 부산의 중간 지점

##### 풀이
서울에서 대전, 대
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_017.jpg)
구, 부산까지의 거리를 각각 $a$, $b, c$ 라 하고, 서울에서 다섯 친 구가 모이는 장소까지의 거리 를 $x$ 라 하면 모이는 장소에서

네 지역까지의 거리의 합 $f(x)$ 는

$$
f(x)=|x|+|x-a|+|x-b|+|x-c|
$$

따라서 $a \leqq x \leqq b$ 에서 $f(x)$ 가 최소값을 갖는다.
이 때, 광주에서 가장 가까운 곳은 대전이므로 대전에서 모이면 교통비의 합이 최소가 된다. 답 ②

---

### STEP 3. PERFECT EXERCISE

#### 01. `TZ10-11-P01` (단답형)

##### 문제
오른쪽 그림과 같이 $\overline{ AB }=10, \overline{ AD }=6$ 인 직사각형
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_053.jpg)
ABCD가 있다. 이 직사각형의 변 AD의 중점에서 출발 하여 변 AB, BC를 거쳐 변 CD를 $1: 4$ 로 내분하는 점 에 이르는 최단 거리를 구하시오.

##### 정답
15

##### 신사고 쌤의 KEY POINT
세 선분의 길이의 합의 최소값을 구해야 하므로 점의 대칭이동을 이용하여 세 선분을 일직선으로 만드는 것이 핵심이다.

##### 풀이
오른쪽 그림과 같이 점 B가 원점에 오
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_018.jpg) 도록 하여 직사각형 ABCD 를 좌표 평면 위에 나타내면 선분 AD 의 중 점 P의 좌표는 (3, 10)이고, 선분 CD를 $1: 4$ 로 내분하는 점 S 의 좌표 는 $(6,2)$ 이다.
한편, 두 변 $AB , BC$ 위의 점을 각각 $Q , R$ 라 하고, 점 P 의 $y$ 축에 대한 대칭점을 $P ^{\prime}$,점 S 의 $x$ 축에 대한 대칭 점을 $S ^{\prime}$ 이라 하면
$$
\begin{aligned}
& \overline{PQ}=\overline{P^{\prime} Q}, \overline{RS}=\overline{RS^{\prime}} \\
& \therefore \overline{PQ}+\overline{QR}+\overline{RS}=\overline{P^{\prime} Q}+\overline{QR}+\overline{RS^{\prime}} \geqq \overline{P^{\prime} S^{\prime}}
\end{aligned}
$$
따라서 구하는 최단 거리는 두 점 $P ^{\prime}(-3,10), S ^{\prime}(6,-2)$ 사이의 거리 와 같으므로
$$
\sqrt{(6+3)^{2}+(--2-10)^{2}}=\sqrt{225}=15
$$
답 15

---

#### 02. `TZ10-11-P02`

##### 문제
오른쪽 그림과 같이 한 변의 길이가 10 인 정사각형
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_054.jpg)
OABC의 변 AB 위의 점 D에 대하여 직선 CD가 $x$ 축과 만나는 점을 E라 하자. 어두운 두 부분의 넓 이의 합이 사다리꼴 OADC의 넓이와 같을 때, 직 선 CD의 기울기는?
(1) $-\frac{1}{6}$
(2) $-\frac{1}{5}$
(3) $-\frac{1}{4}$
(4) $-\frac{1}{3}$
(5) $-\frac{1}{2}$

##### 정답
④

##### 신사고 쌤의 KEY POINT
직선 CD 의 기울기를 $a$ 라 하고 방정식을 구하여 점 $D , E$ 의 좌 표를 $a$ 에 대한 식으로 나타낸다.

##### 풀이
직선 CD의 방정식을 $y=a x+10(-1<a<0)$ 이라 하면
$$
\begin{aligned}
& D(10,10 a+10), E\left(-\frac{10}{a}, 0\right) \\
& \therefore \square OADC=\frac{\{(10 a+10)+10\} \cdot 10}{2}=50 a+100 \\
& \quad \Delta BCD=\frac{1}{2} \cdot(-10 a) \cdot 10=-50 a \\
& \quad \Delta DAE=\frac{1}{2}\left(-\frac{10}{a}-10\right)(10 a+10)=-100-50 a-\frac{50}{a}
\end{aligned}
$$
$\square OADC =\triangle BCD +\triangle DAE$ 이므로
$$
50 a+100=-100-100 a-\frac{50}{a}
$$
양변에 $a$ 를 곱하여 정리하면
$$
3 a^{2}+4 a+1=0, \quad(a+1)(3 a+1)=0
$$
$-1<a<0$ 이므로 $\quad a=-\frac{1}{3}$ 답 ④

**신사고 쌤의 특별한 별해**

오른쪽 그림과 같이 점 D 에서 선분 OC에 내린
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_019.jpg)
수선의 발을 F 라 하면 $\quad \triangle BCD =\triangle CFD$
따라서 $\square OADF =\triangle DAE$ 이므로

$$
\overline{OA} \cdot \overline{AD}=\frac{1}{2} \overline{AE} \cdot \overline{AD} \quad \therefore \overline{AE}=2 \overline{OA}
$$

$\overline{ OA }=10$ 이므로 $\quad \overline{ AE }=20$
즉, $E (30,0)$ 이므로 구하는 직선 CD 의 기울기는 $-\frac{1}{3}$ 이다.

---

#### 03. `TZ10-11-P03` (단답형)

##### 문제
오른쪽 그림과 같은 오각형 ABCDE 의 내부에 한
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_055.jpg)
점 P 가 있다. 점 P에서 네 꼭지점 $A , B , C , D$ 에 이르는 거리의 합이 최소가 될 때, 점 P는 점 A로 부터 동쪽으로 $a$, 북쪽으로 $b$ 만큼 떨어진 위치에 있다고 한다. 이 때, 상수 $a, b$ 의 합 $a+b$ 의 값을 구하시오.

##### 정답
400

##### 풀이
$\overline{ PA }+\overline{ PB }+\overline{ PC }+\overline{ PD }=(\overline{ PA }+\overline{ PC })+(\overline{ PB }+\overline{ PD }) \geqq \overline{ AC }+\overline{ BD }$
이므로 점 P 가 $\square ABCD$ 의 두 대각
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_020.jpg)
선 AC, BD 의 교점일 때, 네 점 A, B, C, D에서 점 P에 이르는 거리의 합이 최소가 된다. 오른쪽 그림과 같 이 점 A가 원점에 오도록 하여 오각형 ABCDE를 좌표평면 위에 나타내면 점 $B , C , D$ 는 $\quad B (400,0), C (400,200), D (100,300)$
이므로 두 직선 AC, BD 의 방정식은 각각
$$
y=\frac{1}{2} x, y=-x+400
$$
따라서 두 직선의 교점 P 의 좌표는 $\left(\frac{800}{3}, \frac{400}{3}\right)$ 이므로 점 P 는 점 A
로부터 동쪽으로 $\frac{800}{3}$, 북쪽으로 $\frac{400}{3}$ 만큼 떨어진 위치에 있다.
$$
\therefore a+b=\frac{800}{3}+\frac{400}{3}=400
$$
답 400

---

#### 04. `TZ10-11-P04`

##### 문제
좌표평면 위의 네 점 $A (2,10), B (2,2), C (8,4), D (a, b)$ 를 꼭지점으로 하는 사각형 ABCD가 있다. 사각형의 네 변 AB, BC, CD, DA의 중점을 연결한 사각형이 정사각형일 때, 양수 $a, b$ 의 합 $a+b$ 의 값은?
(1) 12
(2) 13
(3) 14
(4) 15
(5) 16

##### 정답
⑤

##### 신사고 쌤의 KEY POINT
사각형 ABCD 를 좌표평면 위에나타낸 후 $\triangle ABD$ 와 $\triangle ABC$ 에서 중점연결 정리를 이용하여$\overline{ BD }$ 와 $\overline{ AC }$ 의 길이와 위치 관계를조사한다.

##### 풀이
네 변의 중점을 각각 $E , F , G , H$ 라 하면
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_021.jpg)
$\triangle ABD$ 에서 삼각형의 중점연결 정리에 의하여
$$
\overline{EH} / / \overline{BD}, \overline{EH}=\frac{1}{2} \overline{BD}
$$
같은 방법으로 $\triangle ABC$ 에서
$$
\overline{EF} / / \overline{AC}, \overline{EF}==\frac{1}{2} \overline{AC}
$$
이 때, $\square EFGH$ 가 정사각형이므로
$$
\begin{array}{ll}
\overline{EH} \perp \overline{EF} & \therefore \overline{BD} \perp \overline{AC} \\
\overline{EH}=\overline{EF} & \therefore \overline{BD}=\overline{AC}
\end{array}
$$
$\overline{ AC }$ 의 기울기가 -1이므로 $\quad \frac{b-2}{a-2}=1 \quad \therefore a=b$
$\overline{ AC }^{2}=\overline{ BD }^{2}$ 이므로
$$
\begin{aligned}
& 72=(a-2)^{2}+(b-2)^{2}, \quad 72=2(a-2)^{2} \\
& (a-2)^{2}=36, \quad a-2= \pm 6
\end{aligned}
$$

$a>0$ 이므로 $\quad a=8, b=8$
$$
\therefore a+b=16
$$
답 ⑤

[참고] 삼각형의 두 변의 중점을 연결한 선분은 나머지 변과 평행하고, 그 길이 는 나머지 변의 길이의 $\frac{1}{2}$ 이다. (삼각형의 중점연결 정리)

**신사고 쌤의 특별한 별해**

![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_022.jpg)

네 변 $AB , BC , CD , DA$ 의 중점을 각각 $E , F$, $G , H$ 라 하면 $E (2,6), F (5,3)$ 이므로

$$
\overline{EF}=\sqrt{(5-2)^{2}+(3-6)^{2}}=3 \sqrt{2}
$$

직선 EF 의 기울기는 -1 이고 $\square EFGH$ 는 정사 각형이므로 직선 EH 의 기울기는 1 이다.
따라서 직선 EH 의 방정식은

$$
y-6=x-2 \quad \therefore y=x+4
$$

즉, 점 H 의 좌표는 $(k, k+4)(k>0)$ 의 꼴이다.
$\overline{ EH }=\overline{ EF }=3 \sqrt{2}$ 이므로

$$
(k-2)^{2}+(k+4-6)^{2}=18, \quad(k-2)^{2}=9 \quad \therefore k-2= \pm 3
$$

$k>0$ 이므로 $\quad k=5 \quad \therefore H (5,9)$
점 H 가 $\overline{ AD }$ 의 중점이므로 $\quad D (8,8)$

$$
\therefore a+b=16
$$

---

#### 05. `TZ10-11-P05`

##### 문제
좌표평면 위의 두 직선 $x+2 y-6=0, x-y=0$ 의 교점을 지나는 직선과 원 점 사이의 거리의 최대값은?
(1) 1
(2) $\sqrt{2}$
(3) 2
(4) $2 \sqrt{2}$
(5) 3

##### 정답
④

##### 신사고 쌤의 KEY POINT
점 $\left(x_{1}, y_{1}\right)$ 과 직선 $a x+b y+c=0$ 사이의 거리는
$$
\frac{\left|a x_{1}+b y_{1}+c\right|}{\sqrt{a^{2}+b^{2}}}
$$
임을 이용한다.

##### 풀이
주어진 두 직선의 교점을 지나는 직선의 방정식은 실수 $k$ 에 대하여
$$
\begin{aligned}
& (x+2 y-6)+k(x-y)=0 \\
& \therefore(1+k) x+(2-k) y-6=0
\end{aligned}
$$
이 직선과 원점 사이의 거리를 $f(k)$ 라 하면
$$
\begin{aligned}
f(k) & =\frac{|-6|}{\sqrt{(1+k)^{2}+(2-k)^{2}}}=\frac{6}{\sqrt{2 k^{2}-2 k+5}} \\
& =\frac{6}{\sqrt{2\left(k-\frac{1}{2}\right)^{2}+\frac{9}{2}}}
\end{aligned}
$$
따라서 $k=\frac{1}{2}$ 일 때 $f(k)$ 는 최대가 되므로 최대값은
$$
f\left(\frac{1}{2}\right)=\frac{6}{\sqrt{\frac{9}{2}}}=2 \sqrt{2}
$$
답 ④

**신사고 쌤의 특별한 별해**

주어진 두 직선의 교점을 P , 원점에서 점 P
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_023.jpg)
를 지나는 임의의 직선 $m$ 에 내린 수선의 발 을 H 라 하면

$$
\overline{OH} \leqq \overline{OP}
$$

오른쪽 그림과 같이 $\overline{ OP }$ 에 수직인 직선 $l$ 을 그으면 직선 $l$ 과 원점 사이의 거리, 즉 $\overline{ OP }$

의 길이가 구하는 최대 거리가 된다.
두 직선의 방정식을 연립하여 풀면 교점 P의 좌표는 $(2,2)$ 이므로 구하는 최대 값은

$$
\overline{OP}=\sqrt{2^{2}+2^{2}}=2 \sqrt{2}
$$

---

#### 06. `TZ10-11-P06`

##### 문제
좌표평면 위에 두 점 $A (2,2), B (5,1)$ 과 $x$ 축 위를 움직이는 점 $P (t, 0)$ 이 있다. 삼각형 ABP가 예각삼각형이 되도록 하는 정수 $t$ 의 개수를 구하시오.
[10점]

##### 정답
1

##### 신사고 쌤의 KEY POINT
$\triangle ABP$ 가 예각삼각형이려면
$$
\begin{aligned}
& \overline{AP}^{2}+\overline{BP}^{2}>\overline{AB}^{2} \\
& \overline{AP}^{2}+\overline{AB}^{2}>\overline{BP}^{2}, \\
& \overline{BP}^{2}+\overline{AB}^{2}>\overline{AP}^{2}
\end{aligned}
$$
이 동시에 성립해야 한다.

##### 풀이
(i) $\overline{ AP }^{2}+\overline{ BP }^{2}>\overline{ AB }^{2}$ 에서 $\quad(t-2)^{2}+4+(t-5)^{2}+1>10$
$$
(t-3)(t-4)>0 \quad \therefore t<3 \text { 또는 } t>4
$$
2점
    (ii) $$
\overline{AP}^{2}+\overline{AB}^{2}>\overline{BP}^{2} \text { 에서 } \quad(t-2)^{2}+4+10>(t-5)^{2}+1
$$
$$
6 t>8 \quad \therefore t>\frac{4}{3}
$$
2점
    (iii) $$
\begin{aligned}
& \overline{BP}^{2}+ \overline{AB}^{2}>\overline{AP}^{2} \text { 에서 } \quad(t-5)^{2}+1+10>(t-2)^{2}+4 \\
&-6 t>-28 \quad \therefore t<\frac{14}{3} \quad \text { ⋯⋯ 2점 }
\end{aligned}
$$
2점
(i) , (ii), (iii)을 동시에 만족하는 $t$ 의 값의 범위는
$$
\frac{4}{3}<t<3 \text { 또는 } 4<t<\frac{14}{3}
$$
2점
따라서 정수 $t$ 는 2뿐이다. 2점 답 1

---

#### 07. `TZ10-11-P07`

##### 문제
오른쪽 그림의 직사각형 ABCD에서 $\overline{ AB }=18$,
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_056.jpg)
$\overline{ AD }=12$ 이고, 점 M은 두 대각선의 교점이다. 삼각형 ABD 의 무게중심을 G , 삼각형 CDM 의 무게중심을 H 라 할 때, 두 점 G와 H 사이의 거리를 구하시오. [8점]

##### 정답
$3 \sqrt{5}$

##### 신사고 쌤의 KEY POINT
주어진 직사각형을 점 M 이 원점 에 오도록 좌표평면에 놓고, 삼각 형의 무게중심의 좌표와 두 점 사 이의 거리를 구하는 공식을 이용 한다.

##### 풀이
오른쪽 그림과 같이 점 M 이 원점에 오도록
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_024.jpg)
직사각형 ABCD 를 좌표평면에 놓으면
$$
\begin{aligned}
& A(-6,9), B(-6,-9) \\
& C(6,-9), D(6,9)
\end{aligned}
$$
2점
이므로 $\triangle ABD$ 의 무게중심 G 의 좌표는
$$
\begin{aligned}
& \left(\frac{-6+(-6)+6}{3}, \frac{9+(-9)+9}{3}\right), \\
& \text { 즉 }(-2,3) \quad \cdots \cdots \text { 2점 }
\end{aligned}
$$
2점
$\triangle CDM$ 의 무게중심 H 의 좌표는
$$
\left(\frac{6+6+0}{3}, \frac{-9+9+0}{3}\right), \text { 즉 }(4,0)
$$
2점
따라서 두 점 G와 H 사이의 거리는
$$
\overline{GH}=\sqrt{(4+2)^{2}+(0-3)^{2}}=3 \sqrt{5}
$$
2점 답 $3 \sqrt{5}$

---

#### 08. `TZ10-11-P08`

##### 문제
오른쪽 그림과 같이 점 $O (0,0), A (4,0)$,
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_057.jpg)
$B (4,2), C (1,2), D (1,4), E (0,4)$ 를 꼭지점 으로 하는 도형의 넓이를 직선 $y=a x$ 가 이등분할 때, 상수 $a$ 의 값을 구하시오. [6점]

##### 정답
$\frac{2}{3}$

##### 신사고 쌤의 KEY POINT
주어진 도형의 넓이를 직선 $y=a x$ 가 이등분하므로 주어진 도형과 직선 $y=a x$ 의 교점이 $\overline{ BC }$ 위에 있음을 알 수 있다.

##### 풀이
도형의 넓이가 10 이므로 직선 $y=a x$ 와 $\overline{ BC }$
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_025.jpg)
의 교점을 F 라 하고, 점 F 의 좌표를 $(k, 2)$ 라 하면 2점
사다리꼴 OABF의 넓이는
$$
\begin{aligned}
& \frac{1}{2}\{4+(4-k)\} \times 2=5 \\
& \therefore k=3 \quad \cdots \cdots \text { 2점 }
\end{aligned}
$$
2점
따라서 $F (3,2)$ 이므로 $\quad 2=3 a$
$$
\therefore a=\frac{2}{3}
$$
2점
답 $\frac{2}{3}$

---

## 12 원의 방정식

### 핵심 개념 정리 (TEXT ZIP)

1 원의 방정식

(1) 표준형 : $(x-a)^{2}+(y-b)^{2}=r^{2}$
(2) 일반형 : $x^{2}+y^{2}+A x+B y+C=0$ (단, $A^{2}+B^{2}-4 C>0{ }^{(1)}$ )

2 두 원의 위치 관계
두 원의 반지름의 길이를 각각 $R, r(R \geqq r)$ 라 하고 두 원의 중심거리를 $d$ 라 할 때

(1) $d>R+r \Longleftrightarrow$ 한 원이 다른 원의 외부에 있다.
(2) $d=R+r \Longleftrightarrow$ 두 원이 외접 ${ }^{(2)}$ 한다(한 점에서 만난다).
(3) $R-r<d<R+r \Longleftrightarrow$ 두 원이 서로 다른 두 점에서 만난다. ${ }^{(3)}$
(4) $d=R-r \Longleftrightarrow$ 두 원이 내접 ${ }^{(2)}$ 한다(한 점에서 만난다).
(5) $d<R-r \Longleftrightarrow$ 한 원이 다른 원의 내부에 있다.

3 원과 직선의 위치 관계

(1) 원 $f(x, y)=0$ 과 직선 $y=m x+n$ 에서 $y$ 를
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_058.jpg)
소거한 $x$ 에 대한 이차방정식
$f(x, m x+n)=0$ 의 판별식을 $D$ 라 하면 원 과 직선의 위치 관계는
    (1) $D>0 \Longleftrightarrow$ 서로 다른 두 점에서 만난다.
    (2) $D=0 \Longleftrightarrow$ 원과 직선은 접한다.

    (3) $D<0 \Longleftrightarrow$ 원과 직선은 만나지 않는다.
(2) 반지름의 길이가 $r$ 인 원에서 원의 중심과 직선 사이
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_059.jpg)
의 거리가 $d$ (4)일 때, 원과 직선의 위치 관계는
    (1) $d<r \Longleftrightarrow$ 서로 다른 두 점에서 만난다.
    (2) $d=r \Longleftrightarrow$ 한 점에서 만난다(접한다).
    (3) $d>r \Longleftrightarrow$ 만나지 않는다.

4 원의 접선의 방정식

(1) 원 $x^{2}+y^{2}=r^{2}$ 에 접하고 기울기가 $m$ 인 접선의 방정식 : $y=m x \pm r \sqrt{m^{2}+1}$
(2) 원 $x^{2}+y^{2}=r^{2}$ 위의 한 점 $\left(x_{1}, y_{1}\right)$ 에서의 접선의 방정식: $x_{1} x+y_{1} y=r^{2}$
(1) $x^{2}+y^{2}+A x+B y+C=0$ 은 $A^{2}+B^{2}-4 C=0$ 이면
한 점 $\left(-\frac{A}{2},-\frac{B}{2}\right)$ 를 나타 내고, $A^{2}+B^{2}-4 C<0$ 이면 점 $(x, y)$ 는 존재하지 않는다.
(2) 두 원의 접점은 중심선 위에 존 재한다.
(3) 두 원이 서로 다른 두 점에서 만날 때, 중심선은 공통현을 수직이등분한다.
(4) 원의 중심 $\left(x_{1}, y_{1}\right)$ 과 직선 $a x+b y+c=0$ 사이의 거리 $d$ 는 점과 직선 사이의 거리를 구하는 공식을 이용한다. 즉,
$$
d=\frac{\left|a x_{1}+b y_{1}+c\right|}{\sqrt{a^{2}+b^{2}}}
$$

두 원의 교점을 지나는 원의 방정식
두 점에서 만나는 두 원 $x^{2}+y^{2}+a x+b y+c=0, x^{2}+y^{2}+a^{\prime} x+b^{\prime} y+c^{\prime}=0$ 의 교점을 지나는 원의 방정식은
$x^{2}+y^{2}+a x+b y+c+k\left(x^{2}+y^{2}+a^{\prime} x+b^{\prime} y+c^{\prime}\right)=0$ (단, $k \neq-1$ 인 상수) 이 때, $k=-1$ 이면 두 원의 교점을 지나는 직선, 즉 공통현의 방정식이 된다.

### STEP 1. WARMING UP

#### 001. `TZ10-12-W01`

##### 문제
원 $(x+8)^{2}+(y-6)^{2}=10^{2}$ 위에 두 점 $A (-8,-4)$,
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_060.jpg) $B (2,6)$ 이 있다. $\triangle PAB$ 의 넓이가 최대가 되도록 하는 원 위의 한 점 P 와 원의 중심을 지나는 직선의 방정식을 $y=a x+b$ 라고 할 때, 상수 $a, b$ 의 합 $a+b$ 의 값은?
(1) 1
(2) 0
(3) -1
(4) -2
(5) -3

##### 풀이
$\triangle PAB$ 의 넓이가 최
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_026.jpg)
대가 될 때는 오른쪽 그림과 같이 점 P 에서 의 접선이 직선 AB와 평행할 때이다. 즉, 점 P 와 중심 $C (-8,6)$ 을 지나는 직선이 직선 AB와 수직일 때이다. 직선 AB의 기울기는 1이므로 구하는 직선의 방정 식은
$$
y=-(x+8)+6=-x-2
$$
즉, $a=-1, b=-2$ 이므로
$$
a+b=-3
$$
답 ⑤
[참고] 원에 내접하고 현 AB를 밑변으로 하는 삼각형 PAB의 넓이가 최대일 때는 $\triangle PAB$ 가 $\overline{ PA }=\overline{ PB }$ 인 이등 변삼각형일 때이다. 이등변삼각형의 꼭지각을 이등분한 선은 밑변을 수직이등분하고, 원에서 현의 수직이등분선 은 원의 중심을 지나므로 결국 구하는 직선은 선분 AB의 수직이등분선이다.

---

#### 002. `TZ10-12-W02`

##### 문제
원 $(x-1)^{2}+\left(y-\frac{a}{2}\right)=a^{2}$ 과 직선 $y=x-1$ 은 두 점 P, Q에서 만난다. 이 원의 중심 과 직선 $y=x-1$ 사이의 거리가 2 일 때, 현 PQ의 길이는? (단, $a>0$ )
(1) $3 \sqrt{5}$
(2) $3 \sqrt{7}$
(3) $4 \sqrt{5}$
(4) $4 \sqrt{7}$
(5) 12

##### 풀이
원의 중심 $\left(1, \frac{a}{2}\right)$ 와 직선 $y=x-1$, 즉 $x-y-1=0$ 사이의 거리가 2 이므로
$$
\frac{\left|1-\frac{a}{2}-1\right|}{\sqrt{1^{2}+(-1)^{2}}}=2 \quad \therefore a=4 \sqrt{2}(\because a>0)
$$
오른쪽 그림에서
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_027.jpg)
$$
\begin{aligned}
\overline{MP}^{2} & =\overline{CP}^{2}-\overline{CM}^{2} \\
& =a^{2}-2^{2} \\
& =32-4=28 \\
\therefore \overline{MP} & =2 \sqrt{7} \\
\therefore \overline{PQ} & =2 \overline{MP} \\
& =2 \times 2 \sqrt{7}=4 \sqrt{7}
\end{aligned}
$$
답 ④

---

#### 003. `TZ10-12-W03`

##### 문제
원 $x^{2}+y^{2}=4$ 에 접하고 $y$ 절편이 -4 인 두 직선의 기울기를 각각 $m_{1}, m_{2}$ 라 할 때, $m_{1}{ }^{2}+m_{2}{ }^{2}$ 의 값은?
(1) 4
(2) 6
(3) 8
(4) 10
(5) 12

##### 풀이
원 $x^{2}+y^{2}=4$ 에 접하고 기울기가 $m$ 인 접선의 방정 식은
$$
y=m x \pm 2 \sqrt{m^{2}+1}
$$
이 때, $y$ 절편이 -4 이므로
$$
\begin{aligned}
& 2 \sqrt{m^{2}+1}=4 \quad \therefore m= \pm \sqrt{3} \\
& \therefore m_{1}^{2}+m_{2}^{2}=(\sqrt{3})^{2}+(-\sqrt{3})^{2}=6
\end{aligned}
$$
답 ②
[참고] 원의 방정식과 직선의 방정식을 연립하여 판별식 을 이용하여 구할 수도 있다.

**신사고 쌤의 특별한 별해**

직선 $y=m x-4$ 가 원 $x^{2}+y^{2}=4$ 에 접하므로 원의 중심 $(0,0)$ 과 직선 $m x-y-4=0$ 사이의 거리는 원의 반지 름의 길이인 2 와 같다. 즉,

$$
\begin{aligned}
& \frac{|-4|}{\sqrt{m^{2}+(-1)^{2}}}=2, \quad \sqrt{m^{2}+1}=2 \\
& m^{2}+1=4 \quad \therefore m= \pm \sqrt{3} \\
& \therefore m_{1}^{2}+m_{2}^{2}=(\sqrt{3})^{2}+(-\sqrt{3})^{2}=6
\end{aligned}
$$

---

#### 004. `TZ10-12-W04`

##### 문제
원점 O를 중심으로 하고 반지름의 길이가 $\sqrt{5}$ 인 원의 외부의 점 $P (a, b)$ 에서 원에 그 은 접선의 접점을 Q라 하자. 두 점 P, Q가 다음의 두 조건을 만족할 때, 상수 $a, b$ 의 합 $a+b$ 의 값을 구하시오.

(가) 점 P는 제 1 사분면에 있고 $\overline{ OP }=5$ 이다.
(나) 점 Q는 제 4 사분면에 있고 $x$ 좌표가 2 이다.

##### 풀이
원의 방정식은
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_028.jpg)
$$
x^{2}+y^{2}=5
$$
조건 (나)에 의하여
$x=2$ 를 대입하면
$$
y^{2}=1
$$
그런데 점 Q는 제 4 사분면에 있으므로 점 Q의 좌표 는 $(2,-1)$ 이다.
점 Q에서 원에 그은 접선의 방정식은
$$
2 x-y=5 \quad \therefore y=2 x-5
$$
점 $P (a, b)$ 가 접선 위에 있으므로
$$
b=2 a-5
$$
조건 (가)에 의하여 $\quad a^{2}+b^{2}=25$
(ㄱ)을 (ㄴ)에 대입하여 정리하면
$$
a^{2}-4 a=0, \quad a(a-4)=0
$$
$a>0$ 이므로 $\quad a=4, b=3$
$$
\therefore a+b=4+3=7
$$
답 7

---

#### 005. `TZ10-12-W05`

##### 문제
$x$ 축에 접하는 서로 다른 두 원이 두 점 $A (2,5), B (4,1)$ 에서 만날 때, 두 원의 중심 을 지나는 직선과 공통외접선의 교점의 $x$ 좌표를 구하시오.

##### 풀이
두 원이 서로 다른 두
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_029.jpg)
점에서 만날 때, 두 원의 중심을 지나는 직선은 공통현을 수 직이등분한다.
직선 AB의 기울기가 -2 이므로 두 원의 중심을 지나는 직선은 선분 AB 의 중점 $M (3,3)$ 을 지나고 기울기가 $\frac{1}{2}$ 인 직선이 다. 즉,
$$
y-3=\frac{1}{2}(x-3)
$$
이 때, 두 공통외접선 중 하나는 $x$ 축이므로 (ㄱ)에 $y=0$ 을 대입하면
$$
-3=\frac{1}{2}(x-3) \quad \therefore x=-3
$$
답 -3

---

### STEP 2. MAIN TRAINING

#### 예제 1 좌표축에 접하는 원 `TZ10-12-E1`

중심이 $(a, b)$ 이고 $x$ 축에 접하는 원이 두 점 $A (0,5)$ 와 $B (8,1)$ 을 지날 때, 원의 중심 $(a, b)$ 와 직선 AB 사이의 거리는? (단, $0 \leqq a \leqq 8$ )
(1) $\sqrt{3}$
(2) $\sqrt{5}$
(3) $\sqrt{6}$
(4) $\sqrt{7}$
(5) $2 \sqrt{2}$

(ㄱ) |구하는것은| 원의 중심 $(a, b)$ 와 직선 AB 사이의 거리
(ㅈ) |주어진조건| ① 원의 중심은 $(a, b)$ 이고 $x$ 축에 접한다. ② 원이 두 점 (0, 5), (8, 1)을 지난다.
(O) | 알고있는것| 중심이 $(a, b)$ 이고 $x$ 축에 접하는 원의 방정식은 $(x-a)^{2}+(y-b)^{2}=b^{2}$ 이다.
풀 주어진 원이 $x$ 축에 접하므로 원의 방정식은
$$
\begin{aligned}
& (x-a)^{2}+(y-b)^{2}=b^{2} \\
& \therefore x^{2}+y^{2}-2 a x-2 b y+a^{2}=0
\end{aligned}
$$
이 원이 두 점 A(0, 5), B(8, 1)을 지나므로
$$
\begin{aligned}
& a^{2}-10 b+25=0 \\
& a^{2}-16 a-2 b+65=0
\end{aligned}
$$
(ㄴ) $\times 5-$ (ㄱ)을 하면
$$
4 a^{2}-80 a+300=0, \quad(a-5)(a-15)=0
$$
$0 \leqq a \leqq 8$ 이므로 $\quad a=5, b=5$
한편, 직선 AB 의 방정식은
$$
y-5=\frac{1-5}{8-0}(x-0) \quad \therefore x+2 y-10=0
$$
따라서 원의 중심 $(5,5)$ 와 직선 AB 사이의 거리는
$$
\frac{|5+2 \cdot 5-10|}{\sqrt{1^{2}+2^{2}}}=\sqrt{5}
$$
답 ②
두 점 $\left(x_{1}, y_{1}\right),\left(x_{2}, y_{2}\right)$ 를 지나는 직선의 방정식은
$$
y-y_{1}=\frac{y_{2}-y_{1}}{x_{2}-x_{1}}\left(x-x_{1}\right)
$$
(단, $x_{1} \neq x_{2}$ ) $\square$
점 $\left(x_{1}, y_{1}\right)$ 과 직선 $a x+b y+c=0$ 사이의 거리 는
$$
\frac{\left|a x_{1}+b y_{1}+c\right|}{\sqrt{a^{2}+b^{2}}}
$$

---

#### 유제 1-1 `TZ10-12-Y1-1`

##### 문제
점 (3, 3)을 지나고 $x$ 축과 $y$ 축에 동시에 접하는 원은 두 개가 있다. 이 때, 두 원의 중 심거리를 구하시오.

##### 풀이
$x$ 축과 $y$ 축에 동시
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_030.jpg)
에 접하는 원의 중심의 좌표를 $(a, a)$ 라 하면 원의 방정식은

$$
(x-a)^{2}+(y-a)^{2}=a^{2}
$$

점 (3, 3)을 지나므로

$$
\begin{aligned}
& (3-a)^{2}+(3-a)^{2}=a^{2} \\
& a^{2}-12 a+18=0
\end{aligned}
$$

이차방정식의 두 근을 $\alpha, \beta$ 라 하면 근과 계수의 관계에서

$$
\alpha+\beta=12, \alpha \beta=18
$$

따라서 두 원의 중심거리는

$$
\begin{aligned}
\sqrt{(\alpha-\beta)^{2}+(\alpha-\beta)^{2}} & =\sqrt{2(\alpha-\beta)^{2}} \\
& =\sqrt{2\left\{(\alpha+\beta)^{2}-4 \alpha \beta\right\}} \\
& =\sqrt{2\left(12^{2}-4 \cdot 18\right)} \\
& =\sqrt{144}=12
\end{aligned}
$$

답 12

---

#### 유제 1-2 `TZ10-12-Y1-2`

##### 문제
점 A(8, 6)을 지나고 $y$ 축에 접하는 원 중에서 반지름의 길이가 최소인 원의 방정식을 $(x-a)^{2}+(y-b)^{2}=c$ 라 할 때, 세 상수 $a, b, c$ 의 합 $a+b+c$ 의 값은?
(1) 20
(2) 22
(3) 24
(4) 26
(5) 28

##### 풀이
원이 $y$ 축에 접하므로 원의 방정식을

$$
(x-a)^{2}+(y-b)^{2}=a^{2}
$$

으로 놓으면 이 원이 점 $A (8,6)$ 을 지나므로

$$
\begin{aligned}
& (8-a)^{2}+(6-b)^{2}=a^{2} \\
& \therefore a=\frac{1}{16}(b-6)^{2}+4
\end{aligned}
$$

따라서 반지름의 길이 $a$ 는 $b=6$ 에서 최소값이 4이므로 구하는 원의 방정식은

$$
\begin{aligned}
& (x-4)^{2}+(y-6)^{2}=16 \\
& \therefore a+b+c=4+6+16=26
\end{aligned}
$$

답 ④

---

#### 예제 2 두 원의 위치 관계 `TZ10-12-E2`

반지름의 길이가 각각 2, 3, 10인 세 원이 오른쪽 그림과 같이 서로 외접하고 있다. 이 때, 세 원의 교점을 지나는 원의 넓이는?
(1) $2 \pi$
(2) $\frac{5}{2} \pi$
(3) $3 \pi$
(4) $\frac{7}{2} \pi$
(5) $4 \pi$
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_061.jpg)
(ㄱ) |구하는것은| 세 원의 교점을 지나는 원의 넓이
|주어진조건|
(1) 세 원의 반지름의 길이
(2) 세 원이 서로 외접하고 있다.
| 알고있는것| 외접하는 두 원의 중심거리는 두 원의 반지름의 길이의 합과 같다.
오른쪽 그림과 같이 세 원의 중심을 각각 A, B, C
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_062.jpg)
라 하면

$$
\overline{AB}=5, \overline{BC}=13, \overline{CA}=12
$$

$\triangle ABC$ 에서 $\angle A =90^{\circ}$ 이므로

$$
\triangle ABC=\frac{1}{2} \cdot 5 \cdot 12=30
$$

세 원의 교점을 지나는 원은 $\triangle ABC$ 의 내접
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_063.jpg)
원이므로 $\triangle ABC$ 의 내접원의 반지름의 길이 를 $r$ 라 하면 오른쪽 그림에서

$$
\triangle ABC=\frac{1}{2}(5+12+13) r=15 r
$$

$15 r=30$ 에서 $\quad r=2$
따라서 구하는 원의 넓이는 $4 \pi$ 이다. 답 ⑤

두 원의 바지름의 길이를 각 각 $R, r$ 라 하고 두원의 중심 거리를 $d$ 라 할 때, 두 원이 외접하면

$$
d=R+r
$$

$\triangle ABC$ 에서

$$
\overline{AB}^{2}+\overline{CA}^{2}=\overline{BC}^{2}
$$

이므로 $\angle A =90^{\circ}$

세변의 길이가 $a, b, c$ 인 $\triangle ABC$ 의 내접원의 반지름 의 길이를 $r$ 라 하면

$$
\triangle ABC=\frac{1}{2}(a+b+c) r
$$

---

#### 유제 2-1 `TZ10-12-Y2-1`

##### 문제
원 $(x-2)^{2}+(y-4)^{2}=r^{2}$ 이 원 $(x-1)^{2}+(y-1)^{2}=4$ 의 둘레를 이등분할 때, 반지름 의 길이 $r$ 의 값은?
(1) 3
(2) $2 \sqrt{3}$
(3) $\sqrt{14}$
(4) 4
(5) $\sqrt{17}$

##### 풀이
$(x-2)^{2}+(y-4)^{2}=r^{2}$

$$
(x-1)^{2}+(y-1)^{2}=4
$$

원 (ㄱ)이 원 (ㄴ)의 둘레를 이
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_031.jpg)
등분하려면 두 원의 공통현 이 원 (ㄴ)의 중심 $(1,1)$ 을 지나야 한다.
$\triangle CPC ^{\prime}$ 에서

$$
\begin{aligned}
& \overline{CC^{\prime}} \\
= & \sqrt{(2-1)^{2}+(4-1)^{2}} \\
= & \sqrt{10}
\end{aligned}
$$

$\overline{ CP }=2(\because$ 원 (ㄴ)의 반지름의 길이 $)$

$$
\therefore r=\overline{C^{\prime} P}=\sqrt{(\sqrt{10})^{2}+2^{2}}=\sqrt{14}
$$

답 ③

**신사고 쌤의 특별한 별해**

두 원의 공통현의 방정식은 (ㄱ)-(ㄴ)에서

$$
-2 x-6 y+18=r^{2}-4
$$

이 직선이 점 $(1,1)$ 을 지나므로 $x=1, y=1$ 을 대입하면

$$
r^{2}=14 \quad \therefore r=\sqrt{14}(\because r>0)
$$

---

#### 유제 2-2 `TZ10-12-Y2-2`

##### 문제
오른쪽 그림과 같이 외접하는 두 원의 공통외접선의 교점을 P라 하자. $\overline{ PA }=4, \overline{PB}=8$ 일 때, 두 원의 넓이의 합을 구하 시오. (단, 두 점 A, B는 접점이다.)![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_064.jpg)

##### 풀이
작은 원과 큰 원
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_032.jpg)
의 중심을 각각 $C , D$, 반지 름의 길이를 각각 $r, R$ 라 하 면 오른쪽 그림에서
$\triangle PAC \backsim \triangle PBD$ 이므로

$$
\frac{r}{R}=\frac{\overline{PC}}{\overline{PD}}=\frac{\overline{PA}}{\overline{PB}}=\frac{4}{8} \quad \therefore R=2 r
$$

또, $\overline{ PC }=\overline{ CD }=R+r=3 r$ 이므로 직각삼각형 PAC 에 서

$$
4^{2}+r^{2}=(3 r)^{2} \quad \therefore r^{2}=2, R^{2}=4 r^{2}=8
$$

따라서 두 원의 넓이의 합은

$$
\pi r^{2}+\pi R^{2}=2 \pi+8 \pi=10 \pi
$$

답 $10 \pi$

---

#### 예제 3 원의 접선의 성질 `TZ10-12-E3`

오른쪽 그림과 같이 중심이 C이고 반지름의 길이가 $r$ 인 원과 이 원 위의
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_065.jpg)
한 점 A 에서 접하는 직선 $l$ 이 있다. 점 P 가 직선 $l$ 위를 움직일 때, 다 음 중 $\overline{ CP } \cdot \overline{ CP ^{\prime}}=r^{2}$ 을 만족하는 선분 CP 위의 점 $P ^{\prime}$ 의 자취를 가장 옳 게 나타낸 것은? (단, 점선은 원 $C$ 를 나타낸 것이다.)
(1)
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_066.jpg)
(2)
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_067.jpg)
(3)
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_068.jpg)
④
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_069.jpg)
(5)
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_070.jpg)

(ㄱ) |구하는것은| 점 $P ^{\prime}$ 의 자취
(x) |주어진조건|
(1) 직선 $l$ 이 점 A 에서 원 $C$ 에 접한다.
(2) $\overline{ CP } \cdot \overline{ CP ^{\prime}}=r^{2}$
(O) |알고있는것| 두 닮은 삼각형에서 대응하는 변의 길이의 비는 일정하다.

점 A에서 직선 CP에 내린 수선의 발을 Q
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_071.jpg)
라 하면 $\triangle CAP$ 와 $\triangle CQA$ 에서

$$
\angle CAP=\angle CQA=90^{\circ}
$$

$\angle ACP$ 는 공통
이므로 $\triangle CAP \backsim \triangle CQA$ 이다.

$$
\therefore \overline{CP} \cdot \overline{CQ}=\overline{CA}^{2}=r^{2}
$$

그런데 $\overline{ CP } \cdot \overline{ CQ }=r^{2}$ 이고 두 점 $P ^{\prime}, Q$ 는 모두 선분 CP 위의 점이므로 두 점 $P ^{\prime}, Q$ 는 서로 일치한다.
$\angle CP ^{\prime} A =90^{\circ}$ 이므로 점 $P ^{\prime}$ 은 선분 CA 를 지름으로 하는 원 위의 점이 다.
따라서 점 $P ^{\prime}$ 의 자취는 (3)과 같다.
답 ③
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_072.jpg)

---

#### 유제 3-1 `TZ10-12-Y3-1`

##### 문제
평탄한 지면 위에 큰 구가 놓여 있고, 구의 그림자가 구와 지면의 접점으로부터 10 m 까 지 늘어져 있다. 같은 시각에 지면에 수직으로 세워진 1 m 길이의 막대기의 그림자의 길 이가 2 m 라고 할 때, 구의 반지름의 길이는?
(1) $(9-2 \sqrt{5}) m$
(2) $2(5-2 \sqrt{5}) m$
(3) $(8 \sqrt{10}-5) m$
(4) $10(\sqrt{5}-1) m$
(5) $10(\sqrt{5}-2) m$

##### 풀이
오른쪽 그림과
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_033.jpg)
같이 중심이 C인 구의 반지 름의 길이를 $r$ 라 하자. 또, 그림자의 끝점 D로부 터 구에 그은 두 접선의 접
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_034.jpg)
점을 각각 $B , E$ 라 하고, 구 의 중심을 지나면서 지면에 수직인 직선이 $\overline{ DE }$ 의 연장선과 만나는 점을 A라 하자. 길이가 1 m 인 막대기의 그림자의 길이가 2 m 이므로

$$
\begin{aligned}
& \overline{AB}: \overline{BD}=1: 2 \\
& \therefore \overline{AB}=\frac{1}{2} \overline{BD}=5(m)
\end{aligned}
$$

$\triangle ABD$ 에서 $\overline{ AD }=\sqrt{5^{2}+10^{2}}=5 \sqrt{5}(m)$
$\triangle CEA \backsim \triangle DBA$ 이므로

$$
\begin{aligned}
& \frac{\overline{CE}}{\overline{AC}}=\frac{\overline{BD}}{\overline{AD}}, \text { 즉 } \frac{r}{5-r}=\frac{10}{5 \sqrt{5}}=\frac{2}{\sqrt{5}} \\
& \sqrt{5} r=2(5-r) \\
& \therefore r=\frac{10}{2+\sqrt{5}}=10(\sqrt{5}-2)(m)
\end{aligned}
$$

답 ⑤

---

#### 예제 4 두 원의 공통접선 `TZ10-12-E4`

중심이 (2, 0)이고 반지름의 길이가 2인 원과 중심이 (5, 0)이고 반지름의 길이가 1인 원이 있다. 제1 사분면에서 두 원에 동시에 접하는 직선의 $y$ 절편은?
(1) $2 \sqrt{2}$
(2) 3
(3) $2 \sqrt{3}$
(4) 4
(5) $3 \sqrt{2}$
(ㄱ) |구하는것은| 제1사분면에서 주어진 두 원에 동시에 접하는 직선의 $y$ 절편
주 |주어진조건| ① 중심이 (2, 0)이고 반지름의 길이가 2인 원 ② 중심이 (5, 0)이고 반지름의 길이가 1인 원
(O) |알고있는것| 원의 중심과 접선 사이의 거리는 원의 반지름의 길이와 같다.

두 원에 동시에 접하는 직선의 방정식을
$y=a x+b$ 라 하면

$$
\begin{aligned}
& \frac{|2 a+b|}{\sqrt{a^{2}+1}}=2 \\
& \frac{|5 a+b|}{\sqrt{a^{2}+1}}=1
\end{aligned}
$$

![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_073.jpg)

두 원에 동시에 접하는 직선 을 두 원의 공통접선이라 한 다. 다음 각 그림에서 직선 $l$, $l^{\prime}$ 은 공통외접선이고, 직선 $m, m^{\prime}$ 은 공통내접선이다.
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_074.jpg)
(ㄱ), (ㄴ)에서 $\quad|2 a+b|=2|5 a+b|$

(i) $2 a+b=2(5 a+b)$ 일 때, $b=-8 a$ 이고 이것을 (ㄱ)에 대입하면
$$
|2 a-8 a|=2 \sqrt{a^{2}+1}, \quad 36 a^{2}=4 a^{2}+4
$$
$a<0$ 이므로 $\quad a=-\frac{1}{2 \sqrt{2}}, b=2 \sqrt{2}$
(ii) $2 a+b=-2(5 a+b)$ 일 때, $b=-4 a$ 이고 이것을 (ㄱ)에 대입하면
$$
|2 a-4 a|=2 \sqrt{a^{2}+1} \quad \therefore 4 a^{2}=4 a^{2}+4 \text { (모순) }
$$
(i) , (ii)에서 구하는 $y$ 절편은 $2 \sqrt{2}$ 이다. 답 (1)

![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_075.jpg)
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_076.jpg)
오른쪽 그림과 같이 두 원의 중심을
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_077.jpg)
각각 C, D, 접선이 $x$ 축, $y$ 축과 만 나는 점을 각각 A, B, 접점을 각각 $E , F$ 라 하고 $\overline{ AD }=k, \overline{ OB }=b$ 로 놓으면 $\triangle ADF \backsim \triangle ACE$ 이므로

$$
\frac{1}{k}=\frac{2}{k+3} \quad \therefore k=3 \quad \therefore \overline{AF}=\sqrt{3^{2}-1^{2}}=2 \sqrt{2}
$$

또, $\triangle ABO \backsim \triangle ADF$ 이므로 $\quad \frac{b}{8}=\frac{1}{2 \sqrt{2}} \quad \therefore b=2 \sqrt{2}$

---

#### 유제 4-1 `TZ10-12-Y4-1`

##### 문제
원 $C_{1}: x^{2}+y^{2}-4 x+3=0$ 이 원 $C_{2}$ 에 내접하고, 원 $C_{2}$ 는 점 $(7,-5)$ 에서 직선 $y=-5$ 에 접할 때, 두 원의 공통접선의 기울기를 구하시오.

##### 풀이
$C_{1}:(x-2)^{2}+y^{2}=1$ $C_{2}:(x-7)^{2}+(y-b)^{2}=(b+5)^{2}$
으로 놓으면 두 원 $C_{1}, C_{2}$ 의
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_035.jpg)
중심거리 $d$ 는

$$
\begin{aligned}
d & =\sqrt{(7-2)^{2}+b^{2}} \\
& =\sqrt{b^{2}+25}
\end{aligned}
$$

두 원이 내접하므로

$$
\sqrt{b^{2}+25}=(b+5)-1=b+4
$$

양변을 제곱하면

$$
b^{2}+25=b^{2}+8 b+16 \quad \therefore b=\frac{9}{8}
$$

원 $C_{1}$ 의 중심 $(2,0)$ 과 원 $C_{2}$ 의 중심 $\left(7, \frac{9}{8}\right)$ 를 지나는
직선의 기울기는

$$
\frac{\frac{9}{8}-0}{7-2}=\frac{9}{40}
$$

왼쪽 그림에서 공통접선은 두 원의 중심을 지나는 직선에 수직이므로 공통접선의 기울기는 $-\frac{40}{9}$ 이다.
답 $-\frac{40}{9}$

---

### STEP 3. PERFECT EXERCISE

#### 01. `TZ10-12-P01`

##### 문제
오른쪽 그림과 같이 한 변의 길이가 6인 정사각형을
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_078.jpg)
8개의 정사각형으로 나눈 후 각각의 사각형 안에 크 기가 같은 원들을 내접시켰다. 이 때, 원들의 내부를 제외한 어두운 부분의 넓이는?
(1) $36-7 \pi$
(2) $36-8 \pi$
(3) $36-9 \pi$
(4) $36-10 \pi$
(5) $36-11 \pi$

##### 정답
③

##### 신사고 쌤의 KEY POINT
정사각형의 넓이와 내접하는 원 의 넓이의 비가 일정함을 이용한 다.

##### 풀이
한 변의 길이가 $a$ 인 정사각형에 원을 내접시키면 정
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_036.jpg)
사각형의 넓이와 원의 넓이의 비는
$$
\frac{(\text { 원의 넓이 })}{(\text { 정사각형의 넓이 })}=\frac{\frac{1}{4} a^{2} \pi}{a^{2}}=\frac{\pi}{4}
$$
이므로 $a$ 의 값에 관계없이 일정하다.
8 개의 정사각형의 넓이를 각각 $R_{1}, R_{2}, \cdots, R_{8}$ 이라 하고 각 정사각형에 내접하는 원의 넓이 또는 내접하는 원들의 넓이의 합을 각각 $C_{1}, C_{2}, \cdots$, $C_{8}$ 이라 하면
$$
\frac{C_{1}}{R_{1}}=\frac{C_{2}}{R_{2}}=\cdots=\frac{C_{8}}{R_{8}}=\frac{\pi}{4}
$$
$\therefore \frac{C_{1}+C_{2}+\cdots+C_{8}}{R_{1}+R_{2}+\cdots+R_{8}}=\frac{\pi}{4}$ ( $\because$ 가비의 리)
$R_{1}+R_{2}+\cdots+R_{8}=36$ 이므로 $C_{1}+C_{2}+\cdots+C_{8}=C$ 라 하면
$$
\frac{C}{36}=\frac{\pi}{4} \quad \therefore C=9 \pi
$$
따라서 어두운 부분의 넓이는 $36-9 \pi$ 이다. 답 ③
[참고] 모든 정사각형과 모든 원은 각각 서로 닮은 도형이다.
따라서 정사각형에 내접하는 원이 정사각형에서 차지하는 비율은 그 크기와 관 계없이 항상 일정하다.

---

#### 02. `TZ10-12-P02` (단답형)

##### 문제
좌표평면 위에 세 점 $A (2,2), B (-3,1), P (0, t)$ 가 있다. 중심이 $x$ 축 위 에 있고 두 점 $A , P$ 를 지나는 원을 $C$, 중심이 $x$ 축 위에 있고 두 점 $B , P$ 를 지나는 원을 $C^{\prime}$ 이라 할 때, 점 P에서 두 원 $C, C^{\prime}$ 에 그은 접선이 직교하도록 하는 모든 양수 $t$ 의 값의 곱을 구하시오.

##### 정답
$4 \sqrt{5}$

##### 신사고 쌤의 KEY POINT
원의 접선은 접점을 한 끝점으로 하는 원의 반지름과 서로 수직이 다.

##### 풀이
원 $C$ 의 중심의 좌표를 $(a, 0)$, 반지름의
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_037.jpg)
길이를 $r$ 라 하면 $\quad C:(x-a)^{2}+y^{2}=r^{2}$ 원 $C$ 가 점 A 를 지나므로
$$
a^{2}-4 a+8=r^{2}
$$
또, 원 $C$ 가 점 P를 지나므로
$$
a^{2}+t^{2}=r^{2}
$$

(ㄱ)-(ㄴ)을 하여 정리하면 $\quad a=\frac{8-t^{2}}{4}$
직선 CP 의 기울기는 $\quad \frac{0-t}{a-0}=-\frac{t}{a}$
점 P에서 그은 원 $C$ 의 접선의 기울기를 $m$ 이라 하면
$$
m=\frac{a}{t}=\frac{8-t^{2}}{4 t}
$$
또, 원 $C^{\prime}$ 의 중심의 좌표를 $(b, 0)$, 반지름의 길이를 $r^{\prime}$ 이라 하면
$$
C^{\prime}:(x-b)^{2}+y^{2}=\left(r^{\prime}\right)^{2}
$$
원 $C^{\prime}$ 이 두 점 $(-3,1),(0, t)$ 를 지나므로
$$
(b+3)^{2}+1=\left(r^{\prime}\right)^{2}, b^{2}+t^{2}=\left(r^{\prime}\right)^{2}
$$
두 식을 연립하여 $r^{\prime}$ 을 소거하면 $\quad b=\frac{t^{2}-10}{6}$
직선 $C ^{\prime} P$ 의 기울기는 $\quad \frac{0-t}{b-0}=-\frac{t}{b}$
점 P에서 그은 원 $C^{\prime}$ 의 접선의 기울기를 $m^{\prime}$ 이라 하면
$$
m^{\prime}=\frac{b}{t}=\frac{t^{2}-10}{6 t}
$$
두 접선이 직교하므로
$$
\begin{aligned}
& m m^{\prime}=\frac{8-t^{2}}{4 t} \cdot \frac{t^{2}-10}{6 t}=-1, \quad-80+18 t^{2}-t^{4}=-24 t^{2} \\
& t^{4}-42 t^{2}+80=0, \quad\left(t^{2}-2\right)\left(t^{2}-40\right)=0
\end{aligned}
$$
$t>0$ 이므로 $\quad t=\sqrt{2}$ 또는 $t=2 \sqrt{10}$
따라서 모든 양수 $t$ 의 값의 곱은
$$
\sqrt{2} \cdot 2 \sqrt{10}=4 \sqrt{5}
$$
답 $4 \sqrt{5}$

---

#### 03. `TZ10-12-P03`

##### 문제
한 변의 길이가 1 인 정 $n$ 각형에 외접하는 원과 내접하는 원 사이의 넓이를 $S_{n}$ 이라 할 때, 다음 〈보기〉 중 옳은 것을 모두 고르면? (단, $n \geqq 3$ )
보기 ᄀ. $S_{3}<S_{4}$
ㄴ. $S_{4}<S_{5}$
ㄷ. $S_{6}=S_{12}$
① ᄀ
(2) ᄂ
(3) ᄃ
(4) ㄱ, ㄴ
(5) ㄱ, ㄷ

##### 정답
③

##### 신사고 쌤의 KEY POINT
원의 접선은 접점을 한 끝점으로 하는 원의 반지름과 수직임을 이 용한다.

##### 풀이
정 $n$ 각형에 외접하는 원의 반지름의 길이를
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_038.jpg)
$R$, 내접하는 원의 반지름의 길이를 $r$ 라 하면 오른쪽 그림의 직각삼각형에서
$$
R^{2}-r^{2}=\left(\frac{1}{2}\right)^{2}
$$
외접하는 원과 내접하는 원 사이의 넓이 $S_{n}$ 은
$$
S_{n}=\pi R^{2}-\pi r^{2}=\pi\left(R^{2}-r^{2}\right)=\frac{\pi}{4}
$$
로 항상 일정하다.
따라서 옳은 것은 ㄷ뿐이다. 답 ③

---

#### 04. `TZ10-12-P04`

##### 문제
어느 시각에 북위 $36^{\circ}$ 동경 $127^{\circ}$ 인 지점에서 관측한 헬리 혜성은 지상에서 $14^{\circ}$ 높이의 남쪽 하늘에 있었다. 같은 시각에 남위 $20^{\circ}$ 동경 $127^{\circ}$ 인 지점에서 관측한 헬리 혜성은 지상에서 몇 도 높이의 남쪽 하늘에 있겠는가?
(단, 헬리 혜성에서 지구의 두 지점에 도달한 빛은 평행하다고 가정한다.)
(1) 32°
(2) $44^{\circ}$
(3) $56^{\circ}$
(4) 70°
(5) $82^{\circ}$

##### 정답
④

##### 신사고 쌤의 KEY POINT
동경이 $127^{\circ}$ 로 같으므로 북위와 남위의 위치를 그림으로 나타낸 후 지구의 두 지점에 도달한 빛이 평행함을 이용한다.

##### 풀이
오른쪽 그림과 같이 관측 지점을 각각 $A , B$
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_039.jpg)
라 하고, $A , B$ 에서 그은 두 접선의 교점을 P 라 하면
$$
\begin{aligned}
& \angle APB=180^{\circ}-\left(36^{\circ}+20^{\circ}\right)=124^{\circ} \\
& \angle QPB=180^{\circ}-\angle APB=56^{\circ} \\
& \angle PQB=14^{\circ}(\because \text { 평행선의 엇각 })
\end{aligned}
$$

$$
\therefore \begin{aligned}
\angle x & =\angle QPB+\angle PQB \\
& =56^{\circ}+14^{\circ}=70^{\circ}
\end{aligned}
$$
답 ④

---

#### 05. `TZ10-12-P05`

##### 문제
좌표평면 위의 두 원 $O_{1}: x^{2}+y^{2}=1, O_{2}:(x-5)^{2}+y^{2}=4$ 의 공통접선이 점 P $(2, a)$ 를 지난다. 이 중 $a$ 가 양의 유리수일 때의 공통접선과 원 $O_{2}$ 의 접 점의 좌표를 $(p, q)$ 라 할 때, $5(p+q)$ 의 값은?
(1) 25
(2) 27
(3) 30
(4) 32
(5) 35

##### 정답
②

##### 신사고 쌤의 KEY POINT
기울기와 한 점의 좌표를 알면 공 통접선의 방정식을 세울 수 있다. 또, 원의 접선은 그 접점을 지나 는 반지름에 수직이다.

##### 풀이
점 $P (2, a)$ 를 지나고 $y$ 축에 평행한 직선
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_040.jpg)
은 두 원 $O_{1}, O_{2}$ 에 모두 접하지 않으므로 점 P를 지나고 두 원에 동시에 접하는 공 통접선의 방정식은 $y=m(x-2)+a$, 즉
$$
m x-y-2 m+a=0
$$
으로 놓을 수 있다.
원점과 직선 (ㄱ) 사이의 거리는 1이고, 점 A(5, 0)과 직선 (ㄱ) 사이의 거 리는 2이므로
$$
\frac{|-2 m+a|}{\sqrt{m^{2}+1}}=1 \quad \cdots \cdots \text { (ㄴ) } \quad \frac{|3 m+a|}{\sqrt{m^{2}+1}}=2
$$
(ㄷ)÷(ㄴ)을 하면 $\quad \frac{|3 m+a|}{|-2 m+a|}=2$
$$
\begin{aligned}
& |3 m+a|=2|-2 m+a|, \quad 3 m+a= \pm 2(-2 m+a) \\
& \therefore m=\frac{1}{7} a \text { 또는 } m=3 a
\end{aligned}
$$
(i) $m=\frac{1}{7} a$ 일 때, (ㄴ)에서
$$
\frac{\left|\frac{5}{7} a\right|}{\sqrt{\frac{a^{2}}{49}+1}}=1, \quad a^{2}=\frac{49}{24} \quad \therefore a= \pm \frac{7 \sqrt{6}}{12}
$$
(ii) $m=3 a$ 일 때, (ㄴ)에서
$$
\frac{|-5 a|}{\sqrt{9 a^{2}+1}}=1, \quad a^{2}=\frac{1}{16} \quad \therefore a= \pm \frac{1}{4}
$$
이 때, $a$ 가 양의 유리수이므로 $\quad a=\frac{1}{4}, m=\frac{3}{4}$
따라서 공통접선의 방정식은
$$
y=\frac{3}{4}(x-2)+\frac{1}{4}
$$
공통접선 (ㄹ)과 원 $O_{2}$ 의 접점은 점 A(5, 0)을 지나고 (ㄹ)에 수직인 직선 $y=-\frac{4}{3}(x-5)$ 와 (ㄹ)의 교점이므로 교점의 좌표는 $\quad\left(\frac{19}{5}, \frac{8}{5}\right)$
$$
\therefore 5(p+q)=5\left(\frac{19}{5}+\frac{8}{5}\right)=27
$$
답 ②

---

#### 06. `TZ10-12-P06`

##### 문제
좌표평면 위에 두 직선
$$
l: y=3 x-6, \quad m: y=-\frac{1}{3} x+4
$$
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_079.jpg)
가 있다. 직선 $l$ 과 $x$ 축의 교점을 A, 두 직선 $l$ 과 $m$ 의 교점을 B, 직선 $m$ 과 $y$ 축의 교점을 C라 하고, 세 점 A, B, C를 지나는 원을 $K$ 라 하자. 원 $K$ 에서 점 B와 반대쪽의 호 AC 위에 점 D를 잡을 때, 사각형 ABCD의 넓이의 최대 값을 구하시오. [8점]

##### 정답
10

##### 신사고 쌤의 KEY POINT
밑변의 길이가 일정한 삼각형의 넓이는 높이에 정비례한다.

##### 풀이
세 점 $A , B , C$ 는 각각
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_041.jpg)
A(2, 0), B(3, 3), C(0, 4) 1점 두 직선 $l, m$ 의 기울기의 곱은 -1 이므로 두 직선 $l, m$ 은 직교한다.
즉, $\angle ABC =90^{\circ}$ 이므로 원 $K$ 는 선분 AC를 지름으로 하는 원이다. $\quad$ ⋯⋯ 2점

$\triangle ABC$ 는 $\overline{ BA }=\overline{ BC }=\sqrt{10}$ 인 직각이등변삼각형이므로
$$
\triangle ABC=\frac{1}{2} \cdot \sqrt{10} \cdot \sqrt{10}=5
$$
2점
$\triangle ACD$ 의 넓이가 최대이려면 $\overline{ AC }$ 를 밑변으로 생각할 때 높이가 최대인 위치에 점 D 가 있어야 한다. 즉, 점 D 와 $\overline{ AC }$ 사이의 거리가 최대이어야 한다. 이 때, $\overline{ AC }=2 \sqrt{5}$ 에서 원의 반지름의 길이는 $\sqrt{5}$ 이므로
$$
\triangle ACD=\frac{1}{2} \cdot 2 \sqrt{5} \cdot \sqrt{5}=5
$$
2점
$$
\therefore \square ABCD=\triangle ABC+\triangle ACD=10
$$
1점 답 10

---

#### 07. `TZ10-12-P07`

##### 문제
직선 $x+y=t(t>0)$ 가 원 $x^{2}+y^{2}=1$ 에 접할 때의 $t$ 의 값을 $t_{0}$ 이라 하자. $t$ 의 값이 $0<t<t_{0}$ 일 때, 직선과 원이 만나는 두 점 A, B와 원점 O를 세 꼭지 점으로 하는 삼각형 AOB의 넓이의 최대값을 구하시오. [6점]

##### 정답
$\frac{1}{2}$

##### 신사고 쌤의 KEY POINT
원의 중심에서 현에 내린 수선은 현을 수직이등분한다.

##### 풀이
원점 O와 직선 $x+y-t_{0}=0$ 사이의 거리가 1이므로 $\quad \frac{\left|t_{0}\right|}{\sqrt{2}}=1$ $t_{0}>0$ 이므로
$$
t_{0}=\sqrt{2}
$$
1점
원점 O 와 직선 $x+y-t=0$ 사이의 거리는
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_042.jpg)
$\frac{t}{\sqrt{2}}$ 이므로 $\overline{ AB }$ 의 중점을 M 이라 하면
$$
\begin{aligned}
\overline{AB} & =2 \sqrt{\overline{OA}^{2}-\overline{OM}^{2}}=2 \sqrt{1-\frac{t^{2}}{2}} \\
& =\sqrt{4-2 t^{2}} \quad \cdots \cdots \text { 2점 }
\end{aligned}
$$
2점
$$
\begin{aligned}
\therefore \triangle AOB & =\frac{1}{2} \overline{AB} \cdot \overline{OM}=\frac{1}{2} \sqrt{4-2 t^{2}} \cdot \frac{t}{\sqrt{2}} \\
& =\frac{1}{2} \sqrt{2 t^{2}-t^{4}}=\frac{1}{2} \sqrt{-\left(t^{2}-1\right)^{2}+1}(0<t<\sqrt{2})
\end{aligned}
$$
2점
따라서 $t^{2}=1$, 즉 $t=1$ 일 때 $\triangle AOB$ 의 넓이의 최대값은 $\frac{1}{2}$ 이다.
…… 1점 답 $\frac{1}{2}$

---

#### 08. `TZ10-12-P08`

##### 문제
운동장에 좌표축을 그린 다음 원점 O를 중심으로
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_080.jpg)
하여 반지름의 길이가 15 m 인 원을 그렸다. 점 $P (-20,0)$ 에서 출발한 무선 조종 미니카가 오른 쪽 그림과 같이 $x$ 축의 양의 방향과 $45^{\circ}$ 의 각을 이루 는 직선 위를 $60 m /$ 분의 속력으로 움직일 때, 이 미 니카가 원의 둘레 및 그 내부에 있었던 시간은 몇 초인지 구하시오.
(단, 미니카의 크기는 무시한다.) [8점]

##### 정답
10

##### 신사고 쌤의 KEY POINT
기울기의 정의를 이용하여 직선의 방정식을 구하고, (시간) $=\frac{\text { (거리) }}{\text { (속력) }}$ 임을 이용한다.

##### 풀이
미니카의 처음 위치는 $P (-20,0)$ 이고 미니카가 $x$ 축의 양의 방향과 $45^{\circ}$ 의 각을 이루는 직선 위를 움직이므로 미니카의 자취의 방정식은
$$
\begin{aligned}
& y=x+20 \\
& \therefore x-y+20=0
\end{aligned}
$$
2점
오른쪽 그림과 같이 직선 $x-y+20=0$ 과
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_043.jpg)
원이 만나는 두 점을 각각 $A , B$, 원점에서 직선에 내린 수선의 발을 H라 하면
$$
\overline{OH}=\frac{|20|}{\sqrt{1^{2}+(-1)^{2}}}=10 \sqrt{2}(m)
$$
-••••• 2점
$$
\begin{aligned}
\therefore \overline{AB} & =2 \overline{HB}=2 \sqrt{\overline{OB}^{2}-\overline{OH}^{2}} \\
& =2 \sqrt{15^{2}-(10 \sqrt{2})^{2}}=10(m)
\end{aligned}
$$
2점
따라서 미니카의 속력이 60m/분이므로 미니카가 원의 둘레 및 그 내부 에 있었던 시간은 $\frac{10}{60}$ 분, 즉 10 초이다. \_\_\_\_ 2점 답 10

---

## 13 도형의 이동

### 핵심 개념 정리 (TEXT ZIP)

1 평행이동

(1) 점의 평행이동
좌표평면 위의 점 $P (x, y)$ 를 $x$ 축의 방향으로 $a$ 만큼, $y$ 축의 방향으로 $b$ 만 큼 평행이동한 점을 $P ^{\prime}$ 이라 하면 $\quad P ^{\prime}(x+a, y+b)$
(2) 도형의 평행이동
방정식 $f(x, y)=0$ 으로 나타내어지는 도형을 $x$ 축의 방향으로 $a$ 만큼, $y$ 축 의 방향으로 $b$ 만큼 평행이동한 도형의 방정식은
$$
f(x-a, y-b)=0^{(1)}
$$

2 점의 대칭이동

(1) $x$ 축에 대한 대칭이동 : $(x, y) \longrightarrow(x,-y)$
(2) $y$ 축에 대한 대칭이동 : $(x, y) \longrightarrow(-x, y)$
(3) 원점에 대한 대칭이동 : $(x, y) \longrightarrow(-x,-y)$
(4) 직선 $y=x$ 에 대한 대칭이동 : $(x, y) \longrightarrow(y, x)^{(2)}$

3 도형의 대칭이동
방정식 $f(x, y)=0$ 이 나타내는 도형을

(1) $x$ 축에 대하여 대칭이동한 도형의 방정식 : $f(x,-y)=0$
(2) $y$ 축에 대하여 대칭이동한 도형의 방정식 : $f(-x, y)=0$
(3) 원점에 대하여 대칭이동한 도형의 방정식 : $f(-x,-y)=0$
(4) 직선 $y=x$ 에 대하여 대칭이동한 도형의 방정식 : $f(y, x)=0$

4 점에 대한 대칭이동

(1) 두 점 $P , P ^{\prime}$ 이 점 A 에 대하여 대칭이면 점 A 는 선분 $PP ^{\prime}$ 의 중점이다.
(2) 점 $P (x, y)$ 를 점 $A (a, b)$ 에 대하여 대칭이동한 점 $P ^{\prime}$ 은
$$
P^{\prime}(2 a-x, 2 b-y)^{(3)}
$$
(3) 도형 $f(x, y)=0$ 을 점 $A (a, b)$ 에 대하여 대칭이동한 도형의 방정식은
$$
f(2 a-x, 2 b-y)=0
$$
(1) 점의 이동
$f:(x, y) \longrightarrow(x+a, y+b)$
에서 $x+a=x^{\prime}, y+b=y^{\prime}$ 으
로 놓으면 $x=x^{\prime}-a$,
$y=y^{\prime}-b$ 를 얻을 수 있다.
이것을 $f(x, y)=0$ 에 대입하
면 $f\left(x^{\prime}-a, y^{\prime}-b\right)=0$ 이다.
(2) 직선 $y=-x$ 에 대한 대칭이
동 : $(x, y) \longrightarrow(-y,-x)$
(3) 점 $P ^{\prime}$ 의 좌표를 $\left(x^{\prime}, y^{\prime}\right)$ 이라 하면 점 A 는 선분 $PP ^{\prime}$ 의 중 점이므로
$$
\begin{aligned}
& \frac{x+x^{\prime}}{2}=a, \frac{y+y^{\prime}}{2}=b \\
& \therefore x^{\prime}=2 a-x, y^{\prime}=2 b-y
\end{aligned}
$$

직선에 대한 대칭이동
점 $P (x, y)$ 를 직선 $l: a x+b y+c=0$ 에 대하여 대칭이동한 점 $P ^{\prime}\left(x^{\prime}, y^{\prime}\right)$ 을 구할 때에는 다 음의 두 가지 조건을 이용한다.

(1) 중점 조건 : $\overline{ PP ^{\prime}}$ 의 중점 $\left(\frac{x+x^{\prime}}{2}, \frac{y+y^{\prime}}{2}\right)$ 은 직선 $l$ 위의 점이다.
$$
\Rightarrow a\left(\frac{x+x^{\prime}}{2}\right)+b\left(\frac{y+y^{\prime}}{2}\right)+c=0
$$
(2) 수직 조건 : $\overline{ PP ^{\prime}}$ 은 직선 $l$ 과 수직이다. $\Rightarrow \frac{y-y^{\prime}}{x-x^{\prime}}=\frac{b}{a}$

### STEP 1. WARMING UP

#### 001. `TZ10-13-W01`

##### 문제
원 $x^{2}+y^{2}+2 k x-6 y+k^{2}=0$ 을 $x$ 축의 방향으로 1 만큼, $y$ 축의 방향으로 -2 만큼 평행 평행이동 이동하면 직선 $x-y+2=0$ 에 의하여 원의 둘레가 이등분된다. 이 때, 상수 $k$ 의 값을 구하시오.

##### 풀이
원 $(x+k)^{2}+(y-3)^{2}=9$ 를 $x$ 축의 방향으로 1 만큼, $y$ 축의 방향으로 -2만큼 평행이동하면
$$
(x+k-1)^{2}+(y-1)^{2}=9
$$
이 원이 직선 $x-y+2=0$ 에 의하여 이등분되려면 직선이 원의 중심 $(-k+1,1)$ 을 지나야 한다.
$x=-k+1, y=1$ 을 $x-y+2=0$ 에 대입하면
$$
-k+1-1+2=0 \quad \therefore k=2
$$
답 2

---

#### 002. `TZ10-13-W02`

##### 문제
원 $x^{2}+y^{2}=4$ 를 $x$ 축의 방향으로 $a$ 만큼, $y$ 축의 방향으로 $b$ 만큼 평행이동하면 원 평행이동 $x^{2}+y^{2}-10 x-12 y+57=0$ 과 일치한다고 할 때, 상수 $a, b$ 의 합 $a+b$ 의 값을 구하시오.

##### 풀이
원의 방정식 $x^{2}+y^{2}-10 x-12 y+57=0$ 을 표준형 으로 고치면
$$
(x-5)^{2}+(y-6)^{2}=4
$$
원 $(x-5)^{2}+(y-6)^{2}=4$ 는 원 $x^{2}+y^{2}=4$ 를 $x$ 축의 방향으로 5만큼, $y$ 축의 방향으로 6만큼 평행이동한 것이므로
$$
a=5, b=6 \quad \therefore a+b=11
$$
답 11

**신사고 쌤의 특별한 별해**

원 $x^{2}+y^{2}=4$ 를 $x$ 축의 방향으로 $a$ 만큼, $y$ 축의 방향으 로 $b$ 만큼 평행이동한 원의 방정식은

$$
\begin{aligned}
& (x-a)^{2}+(y-b)^{2}=4 \\
& x^{2}+y^{2}-2 a x-2 b y+a^{2}+b^{2}-4=0
\end{aligned}
$$

따라서 $2 a=10,2 b=12, a^{2}+b^{2}-4=57$ 이므로

$$
a=5, b=6 \quad \therefore a+b=11
$$

---

#### 003. `TZ10-13-W03`

##### 문제
직선 $y=\frac{1}{2} x+1$ 을 직선 $y=x$ 에 대하여 대칭이동한 직선을 $l$ 이라 할 때, 직선 $l$ 위의

도형의 대칭이동 서로 다른 두 점 $\left(x_{1}, y_{1}\right),\left(x_{2}, y_{2}\right)$ 에 대하여 $\frac{y_{2}-y_{1}}{x_{2}-x_{1}}$ 의 값은?
(1) $\frac{5}{4}$
(2) $\frac{4}{3}$
(3) $\frac{3}{2}$
(4) 2
(5) 3

##### 풀이
직선 $y=\frac{1}{2} x+1$ 을 직선 $y=x$ 에 대하여 대칭이동 한 직선 $l$ 의 방정식은
$$
x=\frac{1}{2} y+1 \quad \therefore y=2 x-2
$$
직선 $l$ 위의 서로 다른 두 점 $\left(x_{1}, y_{1}\right),\left(x_{2}, y_{2}\right)$ 에 대하여 $\frac{y_{2}-y_{1}}{x_{2}-x_{1}}$ 의 값은 직선 $l$ 의 기울기를 의미하 므로 구하는 값은 2 이다. 답 ④

---

#### 004. `TZ10-13-W04`

##### 문제
원 $(x-2)^{2}+y^{2}=4$ 를 직선 $y=x$ 에 대하여 대칭이동한 원의 중심이 직선 $y=2 x+k$ 위에 있을 때, 상수 $k$ 의 값은?
도형의 대칭이동
(1) -4
(2) -2
(3) 0
(4) 2
(5) 4

##### 풀이
원 $(x-2)^{2}+y^{2}=4$ 를 직선 $y=x$ 에 대하여 대칭이 동한 원의 방정식은
$$
(y-2)^{2}+x^{2}=4
$$
이므로 이 원의 중심의 좌표는 $(0,2)$ 이다.
점 $(0,2)$ 가 직선 $y=2 x+k$ 위에 있으므로
$$
2=2 \cdot 0+k \quad \therefore k=2
$$
답 ④

---

#### 005. `TZ10-13-W05`

##### 문제
꼭지점의 좌표가 $(h, k)$ 인 포물선 $y=a x^{2}+b x+c$ 를 직선 $y=k$ 에 대하여 대칭이동한 포물선의 방정식이 $y=d x^{2}+e x+f$ 일 때, $a+b+c+d+e+f$ 의 값은?
(단, $a, b, c, d, e, f$ 는 상수이다.)
(1) $3 k$
(2) $2 k$
(3) $k$
(4) $-k$
(5) $-2 k$

##### 풀이
포물선 $y=a x^{2}+b x+c$ 의 꼭지점의 좌표가 $(h, k)$ 이므로
$$
\begin{aligned}
y & =a x^{2}+b x+c=a(x-h)^{2}+k \\
& =a x^{2}-2 a h x+a h^{2}+k
\end{aligned}
$$
직선 $y=k$ 에 대하여 대칭이동한 포물선은 원래의 포 물선과 폭과 꼭지점의 좌표는 같고, 위로 볼록이면 아래로 볼록으로, 아래로 볼록이면 위로 볼록으로 그 상태만 바뀌므로 그 방정식은
$$
\begin{aligned}
y & =d x^{2}+e x+f=-a(x-h)^{2}+k \\
& =-a x^{2}+2 a h x-a h^{2}+k
\end{aligned}
$$
따라서 구하는 값은
$$
\begin{aligned}
& a+b+c+d+e+f \\
= & a+(-2 a h)+\left(a h^{2}+k\right)+(-a)+2 a h \\
& +\left(-a h^{2}+k\right) \\
= & 2 k
\end{aligned}
$$
답 ②

**신사고 쌤의 특별한 별해**

점 $(x, y)$ 를 직선 $y=k$ 에 대하여 대칭이동한 점은

$$
(x, 2 k-y)
$$

이므로 포물선 $y=a x^{2}+b x+c$ 를 직선 $y=k$ 에 대하여 대칭이동한 포물선의 방정식은

$$
\begin{aligned}
& 2 k-y=a x^{2}+b x+c \\
& y=2 k-\left(a x^{2}+b x+c\right)
\end{aligned}
$$

이 포물선의 방정식이 $y=d x^{2}+e x+f$ 와 일치하므로
$$
\begin{aligned}
& d x^{2}+e x+f=2 k-\left(a x^{2}+b x+c\right) \\
& d=-a, e=-b, f=-c+2 k \\
& \therefore a+b+c+d+e+f=2 k
\end{aligned}
$$

---

### STEP 2. MAIN TRAINING

#### 예제 1 평행이동 `TZ10-13-E1`

좌표평면 위의 두 집합 $A, B$ 가

$$
A=\left\{\left(t, \sqrt{1-t^{2}}\right) \mid t \text { 는 실수 }\right\}, B=\{(1,0),(-1,0)\}
$$

일 때，집합 $C=\left\{\left(a_{1}+a_{2}, b_{1}+b_{2}\right) \mid\left(a_{1}, b_{1}\right) \in A,\left(a_{2}, b_{2}\right) \in B\right\}$ 가 나타내는 도형의 개형은？
（1）
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_081.jpg)
（2）
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_082.jpg)
（3）
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_083.jpg)
（4）
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_084.jpg)
（5）
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_085.jpg)

（ㄱ） ｜구하는것은｜집합 $C$ 가 나타내는 도형의 개형
（ㅈ） ｜주어진조건｜두 집합 $A, B$
（O） ｜알고있는것｜점 $(x+a, y+b)$ 는 점 $(x, y)$ 를 $x$ 축의 방향으로 $a$ 만큼，$y$ 축의 방향으로 $b$ 만큼 평행이동한 것이다．
집합 $A$ 에서 $x=t, y=\sqrt{1-t^{2}}$ 이라 하면

$$
y=\sqrt{1-x^{2}} \quad \therefore y^{2}=1-x^{2}(y \geqq 0)
$$

즉，집합 $A$ 가 나타내는 도형은 원 $x^{2}+y^{2}=1$ 에서 $y \geqq 0$ 인 부분이다． 집합 $C=\left\{\left(a_{1}+1, b_{1}\right)\right.$ 또는 $\left.\left(a_{1}-1, b_{1}\right) \mid\left(a_{1}, b_{1}\right) \in A\right\}$ 이므로 집합 $C$ 의 원소는 집합 $A$ 의 모든 점을 $x$ 축의 방향으로 1 만큼 또는 $x$ 축의 방향 으로 -1 만큼 평행이동한 것이다．

![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_086.jpg)
〈집합 $A$ 〉

![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_087.jpg)
〈집합 $C$ 〉

따라서 집합 $C$ 가 나타내는 도형의 개형은（4）와 같다． 답 ④

두 변수 $x, y$ 의 함수 판계가 변수 $t$ 를 매개로 하여

$$
x=f(t), y=g(t)
$$

의 끌로 주어질 때，변수 $t$ 를 매개벼수라 하고（ㄱ）을 매개 변수로 나타내어진 함수라고 한다． $\square$

좌표평면 위의 점 $P (x, y)$ 를 $x$ 축의 방향으로 $a$ 만큼，$y$ 축의 방향으로 $b$ 만큼 평행이 동한 점을 $P ^{\prime}$ 이라 하면

$$
P^{\prime}(x+a, y+b)
$$

---

#### 유제 1-1 `TZ10-13-Y1-1`

##### 문제
좌표평면 위의 두 집합

$$
A=\left\{(x, y) \mid x^{2}+y^{2}=1\right\}, B=\{(0,1),(k, 2)\}
$$

에 대하여 집합 $P=\left\{\left(a_{1}+b_{1}, a_{2}+b_{2}\right) \mid\left(a_{1}, a_{2}\right) \in A,\left(b_{1}, b_{2}\right) \in B\right\}$ 는 두 개의 원을 나 타낸다．두 원이 외접할 때，양수 $k$ 의 값은？
（1） 1
（2）$\sqrt{2}$
（3）$\sqrt{3}$
（4） 2
（5）$\sqrt{5}$

##### 풀이
(i) $\left(b_{1}, b_{2}\right)$ 가 $(0,1)$ 일 때,
$P=\left\{\left(a_{1}, a_{2}+1\right) \mid\left(a_{1}, a_{2}\right) \in A\right\}$ 이므로 집합 $P$ 가 나 타내는 도형은 집합 $A$ 가 나타내는 도형을 $y$ 축의 방 향으로 1 만큼 평행이동한 것이다.

$$
\therefore P=\left\{(x, y) \mid x^{2}+(y-1)^{2}=1\right\}
$$

(ii) $\left(b_{1}, b_{2}\right)$ 가 $(k, 2)$ 일 때,
$P=\left\{\left(a_{1}+k, a_{2}+2\right) \mid\left(a_{1}, a_{2}\right) \in A\right\}$ 이므로 집합 $P$

가 나타내는 도형은 집합 $A$ 가 나타내는 도형을 $x$ 축 의 방향으로 $k$ 만큼, $y$ 축의 방향으로 2 만큼 평행이동 한 것이다.

$$
\therefore P=\left\{(x, y) \mid(x-k)^{2}+(y-2)^{2}=1\right\}
$$

이 때, 집합 $P$ 가 나타내는 두 원이 외접하므로

$$
\sqrt{k^{2}+1^{2}}=2, \quad k^{2}=3
$$

$k>0$ 이므로 $\quad k=\sqrt{3}$
답 ③

---

#### 예제 2 대칭이동 `TZ10-13-E2`

$a>b>0$ 을 만족하는 정수 $a, b$ 에 대하여 점 $A (a, b)$ 를 직선 $y=x$ 에 대하여 대칭이동한 점을 B, 점 B 를 $y$ 축에 대하여 대칭이동한 점을 C , 점 C 를 $x$ 축에 대하여 대칭이동한 점을 D , 점 D 를 $y$ 축에 대하여 대칭이동한 점을 E라 하자. 오각형 ABCDE의 넓이가 55일 때, $a, b$ 의 합 $a+b$ 의 값은?
(1) 1
(2) 3
(3) 5
(4) 7
(5) 9
(7) |구하는것은| $a+b$ 의 값
(x) |주어진조건|
(1) $a, b$ 는 양의 정수이다.
(2) 5 개의 점 $A , B , C , D , E$ 의 위치 관계
(3) 오각형 ABCDE 의 넓이가 55 이다.
(O) |알고있는것| 점 $(x, y)$ 를 (i) $x$ 축에 대하여 대칭이동하면 $\quad(x,-y)$
(ii) $y$ 축에 대하여 대칭이동하면 $\quad(-x, y)$
(iii) 직선 $y=x$ 에 대하여 대칭이동하면 $\quad(y, x)$

풀 점 B, C, D, E의 좌표는 각각

$$
\begin{aligned}
& B(b, a), C(-b, a), \\
& D(-b,-a), E(b,-a)
\end{aligned}
$$

오각형 ABCDE 를 사각형 BCDE 와 삼각 형 ABE 로 나누어 생각하면

$$
\begin{aligned}
& \square BCDE=2 b \cdot 2 a=4 a b \\
& \triangle ABE=\frac{1}{2} \cdot 2 a(a-b)=a^{2}-a b
\end{aligned}
$$

![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_088.jpg)
따라서 오각형 ABCDE 의 넓이는

$$
4 a b+\left(a^{2}-a b\right)=a(a+3 b)=55
$$

$a, b$ 는 $a>b>0$ 을 만족하는 정수이므로

(i) $a=1, a+3 b=55$ 일 때, $a=1, b=18$ 이것은 $a>b>0$ 을 만족하지 않는다.
(ii) $a=5, a+3 b=11$ 일 때, $a=5, b=2$ 이것은 $a>b>0$ 을 만족한다.
(i) , (ii)에서 $a+b=7$ 답 ④

정수 조건의 부정방정식은 $($ 일차식 $) \times($ 일차식 $)=($ 정수 $)$ 의 끌로 변형한 후 약수와 배 수의 성질을 이용하여 해를 구한다.

---

#### 유제 2-1 `TZ10-13-Y2-1`

##### 문제
원 $(x+3)^{2}+(y-4)^{2}=1$ 을 원점에 대하여 대칭이동한 원과 $x$ 축의 방향으로 $a$ 만큼, $y$ 축의 방향으로 $b$ 만큼 평행이동한 원이 일치할 때, 상수 $a, b$ 의 합 $a+b$ 의 값은?
(1) -14  (2) -2  (3) 0  (4) 2

##### 풀이
$(x+3)^{2}+(y-4)^{2}=1$ 을 원점에 대하여 대 칭이동한 원의 방정식은

$$
\begin{aligned}
& (-x+3)^{2}+(-y-4)^{2}=1 \\
& \therefore(x-3)^{2}+(y+4)^{2}=1
\end{aligned}
$$

$(x+3)^{2}+(y-4)^{2}=1$ 을 $x$ 축의 방향으로 $a$ 만큼, $y$ 축의 방향으로 $b$ 만큼 평행이동한 원의 방정식은

$$
(x-a+3)^{2}+(y-b-4)^{2}=1
$$

두 원 (ㄱ), (ㄴ)이 일치하므로

$$
\begin{aligned}
& a-3=3, b+4=-4 \quad \therefore a=6, b=-8 \\
& \therefore a+b=-2
\end{aligned}
$$

답 ②

---

#### 예제 3 임의의 직선에 대한 대칭이동 `TZ10-13-E3`

좌표평면 위에 원점 O와 점 A(4, -3)을 꼭지점으로 하는 직각삼각형 OAB가 있다. $\angle A =90^{\circ}$, $\overline{ AB }=2 \overline{ OA }$ 이고 점 B의 $y$ 좌표는 양수일 때, 직선 OB에 대한 점 A의 대칭점의 좌표는?
(1) (-1, 6)
(2) (-1, 5)
(3) $(0,5)$
(4) $(0,4)$
(5) $(1,4)$

(7) |구하는것은| 직선 OB에 대한 점 A의 대칭점의 좌표
- |주어진조건|
(1) $\triangle OAB$ 는 직각삼각형이다.
(2) 점 B의 $y$ 좌표는 양수이다.
(O) |알고있는것| 점 P를 직선 $l$ 에 대하여 대칭이동한 점을 $P ^{\prime}$ 이라 하면
(1) $\overline{ PP ^{\prime}}$ 의 중점은 직선 $l$ 위의 점이다.
(2) $\overline{ PP ^{\prime}}$ 은 직선 $l$ 과 수직이다.
점 B의 좌표를 $(a, b)$ 라 하면
$\overline{ AB }=2 \overline{ OA }=2 \cdot 5=10$ 이므로
$$
(a-4)^{2}+(b+3)^{2}=10^{2}
$$
$\overline{ OB }^{2}=\overline{ OA }^{2}+\overline{ AB }^{2}$ 이므로
$$
a^{2}+b^{2}=5^{2}+10^{2}=125
$$
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_089.jpg)
(ㄴ)-(ㄱ)을 하면 $\quad 8 a-6 b=50$
$$
\therefore a=\frac{3}{4} b+\frac{25}{4}
$$
(ㄷ)을 (ㄴ)에 대입하여 정리하면 $\quad b^{2}+6 b-55=0, \quad(b+11)(b-5)=0$ $b>0$ 이므로 $\quad b=5, a=10 \quad \therefore B(10,5)$
따라서 직선 OB의 방정식은 $y=\frac{1}{2} x$ 이므로 점 A의 직선 $y=\frac{1}{2} x$ 에 대 한 대칭점을 $C (c, d)$ 라 하면
(i) $\overline{ AC }$ 의 중점 $\left(\frac{c+4}{2}, \frac{d-3}{2}\right)$ 이 직선 $y=\frac{1}{2} x$ 위에 있으므로
$$
\frac{d-3}{2}=\frac{1}{2} \cdot \frac{c+4}{2} \quad \therefore c-2 d=-10
$$
(ii) 직선 AC와 직선 $y=\frac{1}{2} x$ 는 서로 수직이므로
$$
\frac{d+3}{c-4}=-2 \quad \therefore 2 c+d=5
$$
(ㄹ), (ㅁ)을 연립하여 풀면 $\quad c=0, d=5 \quad \therefore C (0,5)$
따라서 직선 OB에 대한 점 A의 대칭점의 좌표는 $(0,5)$ 이다. 답 (3)
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_090.jpg)

인수분해되지 않는 두 이차 방정식으로 이루어진 연립방 정식은 이차항을 소거하여 일차방정식올 만든 후 한 이 차방정식과 연립하여 푼다.

서로 대칭인 두 점올 이은 선 분의 중점은 대칭축 위에 있 다. $\square$

서로 대칭인 두 점을 지나는 직선은 대칭축과 수직이다.

---

#### 유제 3-1 `TZ10-13-Y3-1`

##### 문제
두 원 $(x+2)^{2}+(y-1)^{2}=1,(x-2)^{2}+(y-5)^{2}=1$ 은 직선 $l$ 에 대하여 서로 대칭이 다. 이 때, 직선 $l$ 의 방정식을 구하시오.

##### 풀이
두 원의 중심 $(-2,1),(2,5)$ 는 직선 $l$ 에 대하여 서로 대칭이므로 직선 $l$ 은 두 원의 중심을 연결한 선분의 수직이등분선이다.
직선 $l$ 의 방정식을 $y=a x+b$ 라 하면

(i) 두 원의 중심을 연결한 선분의 중점의 좌표는 $(0,3)$ 이므로 $\quad b=3$
(ii) 두 원의 중심을 지나는 직선의 기울기는 1 이므로
$$
a=-1
$$
따라서 직선 $l$ 의 방정식은 $\quad y=-x+3$
답 $y=-x+3$

---

### STEP 3. PERFECT EXERCISE

#### 01. `TZ10-13-P01`

##### 문제
좌표평면 위의 점 $(x, y)$ 를 점 $\left(x^{\prime}, y^{\prime}\right)$ 으로 옮기는 이동
$$
x^{\prime}=a x+b y, y^{\prime}=c x+d y
$$
에 의하여 점 (2, 1)은 점 (4, 2)로, 점 (3, -1)은 점 (1, -7)로 옮겨진 다고 한다. 이 이동에 의하여 직선 $y=m x$ 가 자기 자신으로 옮겨질 때, 모든 상수 $m$ 의 값의 합은?
(1) $\frac{1}{2}$
(2) 1
(3) $\frac{3}{2}$
(4) 2
(5) $\frac{5}{2}$

##### 정답
③

##### 신사고 쌤의 KEY POINT
직선 $y=m x$ 위의 임의의 점의 좌표를 $(t, m t)$ 로 놓고 항등식의 성질을 이용한다.

##### 풀이
점 (2, 1)이 점 (4, 2)로 옮겨지므로
$$
2 a+b=4,2 c+d=2
$$
점 $(3,-1)$ 이 점 (1, -7)로 옮겨지므로
$$
3 a-b=1,3 c-d=-7
$$
(ㄱ), (ㄴ)을 연립하여 풀면 $\quad a=1, b=2, c=-1, d=4$
직선 $y=m x$ 위의 임의의 점 $(t, m t)$ 는 주어진 이동에 의하여 점 $(t+2 m t,-t+4 m t)$ 로 옮겨진다.
이 때, 이 점도 직선 $y=m x$ 위의 점이므로
$$
-t+4 m t=m(t+2 m t) \quad \therefore t\left(2 m^{2}-3 m+1\right)=0
$$
이 식이 임의의 $t$ 에 대하여 항상 성립해야 하므로
$$
2 m^{2}-3 m+1=0 \quad \therefore m=\frac{1}{2} \text { 또는 } m=1
$$
따라서 구하는 합은 $\quad \frac{1}{2}+1=\frac{3}{2}$ 답 ③

---

#### 02. `TZ10-13-P02`

##### 문제
원 $(x-1)^{2}+(y-1)^{2}=2$ 의 제 1 사분면에 있는 부분을 $A$ 라 할 때, 곡선 $A$ 를 각각 $x$ 축, $y$ 축, 원점에 대하여 대칭이동한 세 곡선과 $A$ 로 둘러싸인 부분 의 넓이는?
(1) $4 \pi$
(2) $4(1+\pi)$
(3) $4(\sqrt{2}+\pi)$
(4) $4(2+\pi)$
(5) $2(5+2 \pi)$

##### 정답
④

##### 신사고 쌤의 KEY POINT
대칭이동한 각각의 곡선과 좌표 축으로 둘러싸인 부분의 넓이는 모두 같다.

##### 풀이
구하는 넓이는 오른쪽 그림의 어두운
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_044.jpg)
부분의 넓이의 4 배와 같다.
어두운 부분의 넓이는
$\triangle AOB +$ (반원의 넓이)
$$
=\frac{1}{2} \cdot 2 \cdot 2+\frac{1}{2} \cdot 2 \pi=2+\pi
$$
따라서 구하는 넓이는 $4(2+\pi)$ 이다.

---

#### 03. `TZ10-13-P03` (단답형)

##### 문제
직선 $y=x$ 에 대하여 대칭인 두 직선 $y=a x$ 와 $y=b x$ 가 이루는 각의 크기가 $30^{\circ}$ 일 때, $3\left(a^{2}+b^{2}\right)$ 의 값을 구하시오. (단, $a, b$ 는 $b>a>0$ 인 상수이다.)

##### 정답
10

##### 신사고 쌤의 KEY POINT
직선 $y=m x+n$ 이 $x$ 축의 양의 방향과 이루는 각의 크기를 $\theta$ 라 하면
$$
m=\tan \theta
$$

##### 풀이
직선 $y=x$ 가 $x$ 축의 양의 방향과 이루는 각의
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_045.jpg)
크기는 $45^{\circ}$ 이고, 두 직선 $y=a x$ 와 $y=b x$ 가 이루는 각의 크기는 30°이므로 오른쪽 그림과 같이 두 직선이 $x$ 축의 양의 방향과 이루는 각 의 크기는 각각 30°, 60°이다.
$$
\begin{aligned}
& \therefore a=\tan 30^{\circ}=\frac{1}{\sqrt{3}} \\
& \quad b=\tan 60^{\circ}=\sqrt{3} \\
& \therefore 3\left(a^{2}+b^{2}\right)=3\left(\frac{1}{3}+3\right)=10
\end{aligned}
$$
답 10

---

#### 04. `TZ10-13-P04`

##### 문제
좌표평면이 그려진 종이를 한 번 접었더니 점 $(0,2)$ 와 점 $(4,0)$ 이 일치하 고, 점 $(7,1)$ 과 점 $(m, n)$ 이 일치하였다. 이 때, $m, n$ 의 합 $m+n$ 의 값은?
(1) 2
(2) 3
(3) 4
(4) 5
(5) 6

##### 정답
③

##### 신사고 쌤의 KEY POINT
종이를 접는 선은 두 점 $(0,2)$, $(4,0)$ 을 연결한 선분의 수직이 등분선임을 이용하여 종이를 접 는 직선의 방정식을 구한다.

##### 풀이
종이를 접는 선은 두 점 (0, 2)와 (4, 0)을 연결한 선분의 수직이등분선 이다. 즉, 두 점 (0, 2)와 (4, 0)의 중점 (2, 1)을 지나고 기울기가 2인 직선이므로
$$
y-1=2(x-2) \quad \therefore y=2 x-3
$$
이 때, 두 점 $(7,1),(m, n)$ 을 연결한 선분의 중점 $\left(\frac{7+m}{2}, \frac{1+n}{2}\right)$ 이 직선 $y=2 x-3$ 위에 있고, 두 점을 지나는 직선의 기울기 $-\frac{1}{2}$ 이 므로
$$
\begin{aligned}
& \frac{1+n}{2}=2 \cdot \frac{7+m}{2}-3, \frac{n-1}{m-7}=-\frac{1}{2} \\
& 2 m-n=-7, m+2 n=9
\end{aligned}
$$
두 식을 연립하여 풀면 $\quad m=-1, n=5$
$$
\therefore m+n=4
$$
답 ③

---

#### 05. `TZ10-13-P05` (서술형 주관식)

##### 문제
점 $(2,2)$ 를 점 $(5,-1)$ 로 옮기는 평행이동에 의하여 직선 $y=x+1$ 을 평 행이동한 직선과 원 $x^{2}+y^{2}=16$ 이 만나는 두 점 사이의 거리를 구하시오.
[8점]

##### 정답
$\sqrt{14}$

##### 신사고 쌤의 KEY POINT
평행이동한 직선의 방정식을 구 하고, 점과 직선 사이의 거리 구 하는 공식을 이용한다.

##### 풀이
점 $(5,-1)$ 은 점 $(2,2)$ 를 $x$ 축의 방향
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_046.jpg)
으로 3 만큼, $y$ 축의 방향으로 -3 만큼 평 행이동한 것이다. $\quad \cdots \cdots$ 2점 따라서 직선 $y=x+1$ 을 $x$ 축의 방향으로 3 만큼, $y$ 축의 방향으로 -3 만큼 평행이 동한 직선의 방정식은
$$
\begin{aligned}
& y-(-3)=(x-3)+1 \\
& \therefore x-y-5=0 \quad \cdots \cdots 2 \text { 점 }
\end{aligned}
$$
원의 중심 (0, 0)과 이 직선 사이의 거리를 $d$ 라 하면
$$
d=\frac{|-5|}{\sqrt{1^{2}+(-1)^{2}}}=\frac{5}{\sqrt{2}}
$$
2점
따라서 원과 직선이 만나는 두 점 사이의 거리는
$$
2 \sqrt{4^{2}-d^{2}}=2 \sqrt{16-\frac{25}{2}}=2 \sqrt{\frac{7}{2}}=\sqrt{14}
$$
2점
답 $\sqrt{14}$

---

# V. 부등식의 영역

## 14 부등식의 영역

### 핵심 개념 정리 (TEXT ZIP)

$1 y>f(x)$ 또는 $y<f(x)$ 가 나타내는 영역

(1) $y>f(x)$ 의 영역은 곡선 $y=f(x)$ 의 윗부분 (1) 이다.
(2) $y<f(x)$ 의 영역은 곡선 $y=f(x)$ 의 아랫부분 이다.

2 원의 내부와 외부

(1) 부등식 $x^{2}+y^{2}<r^{2}$ 의 영역은 원 $x^{2}+y^{2}=r^{2}$ 의 내부이다.
(2) 부등식 $x^{2}+y^{2}>r^{2}$ 의 영역은 원 $x^{2}+y^{2}=r^{2}$ 의 외부이다.

$3 f(x, y)>0$ 또는 $f(x, y)<0$ 이 나타내는 영역 부등식 $f(x, y)>0$ 또는 $f(x, y)<0$ 이 나타내는 영역은 다음과 같이 구한다.

(1) $f(x, y)=0$ 의 그래프를 그린다.
(2) 경계선 $f(x, y)=0$ 위에 있지 않은 임의의 한 점의 좌표를 ${ }^{(2)}$ 부등식에 대입 한다.
(3) 부등식을 만족하면 그 점이 포함되어 있는 부분이 구하는 영역이 된다.
(4) 부등식을 만족하지 않으면 그 점이 포함되어 있지 않은 부분이 구하는 영역 이 된다.

4 연립부등식의 영역
$A=\{(x, y) \mid f(x, y)>0\}, B=\{(x, y) \mid g(x, y)<0\}$ 이라 할 때, 연립부등식 $\left\{\begin{array}{l}f(x, y)>0 \\ g(x, y)<0\end{array}\right.$ 의 영역은 $A \cap B^{\text {(3) }}$ 이다.

5 부등식의 영역과 최대 • 최소
조건이 $x, y$ 에 대한 부등식으로 주어질 때, $f(x, y)$ 의 최대값 또는 최소값은 다음과 같이 구한다.

(1) 조건의 부등식이 나타내는 영역을 좌표평면에 나타낸다.
(2) $f(x, y)=k$ ( $k$ 는 상수)로 놓고, 그 그래프를 부등식의 영역 안에서 움직여 본다.
(3) $k$ 의 최대값 또는 최소값을 구한다.

(1)

![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_093.jpg)
〈경계선 제외〉

(2) 경계선 위의 점의 좌표를 대입 하면 등호가 성립하게 되어 어 느 부분이 부등식을 만족하는 지 판단할 수 없다.
(3) 연립부등식의 영역은 각 부등 식의 영역의 공통 부분이다. 또, 두 다항식의 곱의 꼴로 나 타내어진 부등식의 영역을 구 할 때에는 다음 부등식의 성질 을 이용한다.

$$
A B>0 \Longleftrightarrow A>0, B>0
$$

또는 $A<0, B<0$

$$
A B<0 \Longleftrightarrow A>0, B<0
$$

또는 $A<0, B>0$

문제 해결을 위한 교과서 뛰어넘기

두 개 이상의 다항식의 곱의 꼴로 나타내어진 부등식의 영역 부등식 $f(x, y) g(x, y)>0$ 또는 $f(x, y) g(x, y)<0$ 의 영역은 다음과 같이 구한다.

(1) 도형의 방정식 $f(x, y)=0, g(x, y)=0$ 의 그래프를 각각 좌표평면에 나타낸다.
(2) 경계선 위에 있지 않고 계산이 간단히 되는 점의 좌표를 부등식에 대입한다.
(3) 부등식을 만족하면 그 점이 포함된 영역이 구하는 영역이 되고, 만족하지 않으면 그 점이 포 함된 영역과 경계선으로 이웃하는 영역이 구하는 영역이 된다.
(4) 한 경계선으로 이웃하는 두 영역에 대하여 한 영역이 부등식의 영역이면 다른 한 영역은 부 등식의 영역이 아님을 이용하여 좌표평면 전체에서 부등식의 영역을 구한다.

### STEP 1. WARMING UP

#### 001. `TZ10-14-W01`

##### 문제
부등식 $\frac{x}{6}+\frac{y}{4}<1$ 이 나타내는 영역 중 제 1 사분면에 있는 부분의 넓이를 구하시오.
$y > f ( x )$ 또는 $y < f ( x )$ 가 나타내는 영역

##### 풀이
부등식 $\frac{x}{6}+\frac{y}{4}<1$, 즉 $y<-\frac{2}{3} x+4$ 가 나타내는 영 역은 오른쪽 그림의 어두운 부 분(경계선 제외)이다.
따라서 제 1 사분면에 있는 부분의 넓이는
$$
\frac{1}{2} \cdot 6 \cdot 4=12
$$
답 12

---

#### 002. `TZ10-14-W02`

##### 문제
포물선 $y=x^{2}+2 a x+a^{2}+2 a$ 의 꼭지점이 원 $x^{2}+y^{2}-2 y-1=0$ 의 내부에 있을 때, 상 수 $a$ 의 값의 범위는?
(1) $-\frac{2}{3}<a<0$
(2) $-\frac{1}{3}<a<\frac{3}{2}$
(3) $-\frac{1}{5}<a<1$
(4) $0<a<\frac{5}{4}$
(5) $\frac{1}{2}<a<2$

##### 풀이
포물선 $y=x^{2}+2 a x+a^{2}+2 a$, 즉 $y=(x+a)^{2}+2 a$ 의 꼭지점의 좌표는 $\quad(-a, 2 a)$
이 때, 원의 내부를 나타내는 부등식은
$$
x^{2}+y^{2}-2 y-1<0
$$
이므로 꼭지점 $(-a, 2 a)$ 가 원의 내부에 있으려면
$$
\begin{aligned}
& (-a)^{2}+(2 a)^{2}-2 \cdot 2 a-1<0 \\
& 5 a^{2}-4 a-1<0, \quad(5 a+1)(a-1)<0 \\
& \therefore-\frac{1}{5}<a<1
\end{aligned}
$$
답 ③

---

#### 003. `TZ10-14-W03`

##### 문제
$f ( x , y )> 0$ 또는 $f ( x , y )< 0$ 이 나타내는 영역

실수 $x, y$ 에 대하여 세 조건 $p, q, r$ 가

$$
p:|x|+|y|<a, \quad q:|x|<b, \quad|y|<b, \quad r: x^{2}+y^{2}<c^{2}
$$

일 때, $q$ 는 $p$ 가 되기 위한 필요조건이고, $r$ 가 되기 위한 충분조건이다. 이 때, 다음 중 옳은 것은? (단, $a, b, c$ 는 양수이다.)
(1) $a \leqq b \leqq \frac{\sqrt{2}}{2} c$
(2) $b \leqq a \leqq c$
(3) $a \leqq c \leqq \sqrt{2} b$
(4) $a \leqq c \leqq 2 \sqrt{2} b$
(5) $b \leqq \sqrt{2} a \leqq c$

##### 풀이
세 조건 $p, q, r$ 를 만족하는 집합을 각각 $P, Q, R$ 라 하면
$$
\begin{aligned}
& P=\{(x, y)| | x|+|y|<a\} \\
& Q=\{(x, y)| | x|<b,|y|<b\} \\
& R=\left\{(x, y) \mid x^{2}+y^{2}<c^{2}\right\}
\end{aligned}
$$
이 때, $P \subset Q$ 이고, $Q \subset R$ 이므로 $\quad P \subset Q \subset R$ 세 집합이 나타내는 영
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_047.jpg)
역을 좌표평면에 나타 내면 오른쪽 그림과 같 으므로
(단, 경계선 제외)
$$
\begin{aligned}
& a \leqq b, \sqrt{2} b \leqq c \\
& \therefore a \leqq b \leqq \frac{\sqrt{2}}{2} c
\end{aligned}
$$
답 ①

---

#### 004. `TZ10-14-W04`

##### 문제
부등식 $\left(x^{2}+y^{2}-2\right)\left(x^{2}+y^{2}-4 x+2\right) \leqq 0$ 이 나타내는 영역의 넓이는?
(1) $\pi+4$
(2) $\pi+5$
(3) $2 \pi+3$
(4) $2 \pi+4$
(5) $2 \pi+5$

##### 풀이
$\left(x^{2}+y^{2}-2\right)\left(x^{2}+y^{2}-4 x+2\right) \leqq 0$ $\Longleftrightarrow\left\{\begin{array}{l}x^{2}+y^{2}-2 \geqq 0 \\ x^{2}+y^{2}-4 x+2 \leqq 0\end{array}\right.$ 또는
$$
\left\{\begin{array}{l}
x^{2}+y^{2}-2 \leqq 0 \\
x^{2}+y^{2}-4 x+2 \geqq 0
\end{array}\right.
$$
즉, 주어진 부등식
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_048.jpg)
의 영역은 오른쪽 그림의 어두운 부 분(경계선 포함)이 다.
$x^{2}+y^{2}=2$ 와 $x^{2}+y^{2}-4 x+2=0$ 을 연립하여 풀면
$$
\begin{aligned}
& x=1, y=1 \text { 또는 } x=1, y=-1 \\
& \therefore A(1,1), B(1,-1)
\end{aligned}
$$
원 $x^{2}+y^{2}=2$ 의 호 AB와 현 AB로 둘러싸인 활꼴 의 넓이는
(부채꼴 OAB의 넓이) - ( $\triangle OAB$ 의 넓이)
$$
\begin{aligned}
& =\frac{1}{4} \pi(\sqrt{2})^{2}-\frac{1}{2} \cdot \sqrt{2} \cdot \sqrt{2} \\
& =\frac{\pi}{2}-1
\end{aligned}
$$
따라서 구하는 넓이는
$$
2\left\{\pi(\sqrt{2})^{2}-2\left(\frac{\pi}{2}-1\right)\right\}=2 \pi+4
$$
답 ④

---

#### 005. `TZ10-14-W05`

##### 문제
부등식의 영역과 최대 ⋅ 최소

연립부등식 $x \geqq 0, y \geqq 0,4 \leqq x^{2}+y^{2} \leqq 9$ 가 나타내는 영역 위의 한 점 $(x, y)$ 에 대하여 $x+3 y$ 의 최대값과 최소값을 각각 $M, m$ 이라 할 때, $M^{2}+m^{2}$ 의 값을 구하시오.

##### 풀이
주어진 연립부등식이 나타내
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_049.jpg)
는 영역은 오른쪽 그림의 어 두운 부분(경계선 포함)이다. $x+3 y=k$ ( $k$ 는 상수)로 놓 으면 직선 $x+3 y-k=0$ 이 원 $x^{2}+y^{2}=9$ 에 접할 때 $k$ 의 값이 최대이므로
$$
\frac{|-k|}{\sqrt{1^{2}+3^{2}}}=3 \quad \therefore k=3 \sqrt{10}(\because k>0)
$$
또, 직선 $x+3 y-k=0$ 이 점 $(2,0)$ 을 지날 때 $k$ 의 값이 최소이므로 $\quad k=2$
$$
\therefore M^{2}+m^{2}=(3 \sqrt{10})^{2}+2^{2}=94
$$
답 94

---

### STEP 2. MAIN TRAINING

#### 예제 1 정점을 지나는 직선이 움직이는 영역 `TZ10-14-E1`

직선 $y=m(x-4)+3$ 이 두 점 $A (0,1), B (2,5)$ 를 이은 선분 AB와 한 점에서 만날 때, 상수 $m$ 의 최대값은?
(1) $\frac{1}{5}$
(2) $\frac{1}{4}$
(3) $\frac{1}{3}$
(4) $\frac{1}{2}$
(5) 1

(7) | 구하는것은 | 직선 $y=m(x-4)+3$ 이 주어진 조건을 만족할 때, 기울기 $m$ 의 최대값
(ㅈ) |주어진조건| 직선이 선분 AB와 한 점에서 만난다.
(O) | 알고있는것| 직선 $y-b=m(x-a)$ 가 항상 지나는 점의 좌표는 $\quad(a, b)$
줄 직선 $y=m(x-4)+3$ 은 $m$ 의 값에 관계없이 항상 점 $(4,3)$ 을 지난다.
$m$ 은 직선 $y=m(x-4)+3$ 의 기울기이므로 $m$ 의 값이 최대가 될 때는 오른쪽 그림에서 이 직 선이 점 A(0, 1)을 지날 때이다.
따라서 $m$ 의 최대값은
$$
\frac{3-1}{4-0}=\frac{1}{2}
$$
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_094.jpg)
답 ④

$m$ 의 값이 최소인 경우는 주 어진 직선이 점 B 를 지날 때 이므로 $m$ 의 최소값은

$$
\frac{3-5}{4-2}=-1
$$

볼 $y=m(x-4)+3$ 에서 $f(x, y)=m x-y-4 m+3$ 이라 하면 직선
$f(x, y)=0$ 이 선분 AB 와 한 점에서 만날 조건은
$$
\begin{aligned}
& f(0,1) \cdot f(2,5) \leqq 0 \\
& (-1-4 m+3)(2 m-5-4 m+3) \leqq 0 \\
& (m+1)(2 m-1) \leqq 0 \\
& \therefore-1 \leqq m \leqq \frac{1}{2}
\end{aligned}
$$
두점 $(a, b),(c, d)$ 가도형 $f(x, y)=0$ 을 경계로 서로 다른 영역에있으면
$$
f(a, b) \cdot f(c, d)<0
$$

---

#### 유제 1-1 `TZ10-14-Y1-1`

##### 문제
좌표평면 위의 두 점 A(-1, 4), B(2, 1)에 대하여 직선 $2 x-3 y+k=0$ 이 선분 AB 와 만나도록 하는 정수 $k$ 의 개수를 구하시오.
함수 $y=\
x-k\
+1$ 의 그래프를 경계로 두 점 $A (0,3), B (2,1)$ 이 서로 다른 영역에 속하도록 $k$ 의 값을 정할 때, 정수 $k$ 의 개수는?
(단, 두 점 중 어느 하나도 경계선 위에 있지 않다.)

##### 풀이
$2 x-3 y+k=0$, 즉 $y=\frac{2}{3} x+\frac{k}{3}$ 는 기울기 가 $\frac{2}{3}$ 인 직선이다.

(i) 주어진 직선이 점 A를 지 날 때 $k$ 의 값이 최대이므로
$$
\begin{aligned}
& 2 \cdot(-1)-3 \cdot 4+k \\
= & 0 \\
\therefore & k=14
\end{aligned}
$$
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_050.jpg)

(ii) 주어진 직선이 점 B를 지날 때 $k$ 의 값이 최소이므로

$$
2 \cdot 2-3 \cdot 1+k=0 \quad \therefore k=-1
$$

(i), (ii)에서 $k$ 의 값의 범위는 $\quad-1 \leqq k \leqq 14$ 따라서 구하는 정수 $k$ 는

$$
-1,0,1,2, \cdots, 13,14
$$

의 16 개이다. 답 16

**신사고 쌤의 특별한 별해**

$f(x, y)=2 x-3 y+k$ 라 하면 직선 $f(x, y)=0$ 이 $\overline{ AB }$ 와 만나므로 두 점 A, B는 직선 $f(x, y)=0$ 을 경계로 서로 다른 영역에 있다. 즉,

$$
\begin{aligned}
& f(-1,4) \cdot f(2,1) \leqq 0 \\
& (-2-12+k)(4-3+k) \leqq 0 \\
& (k-14)(k+1) \leqq 0 \\
& \therefore-1 \leqq k \leqq 14
\end{aligned}
$$

---

#### 유제 1-2 `TZ10-14-Y1-2`

##### 문제
(1) 1
(2) 2
(3) 3
(4) 4
(5) 5

##### 풀이
$f(x, y)=|x-k|-y+1$ 이라 하면 $f(0,3) \cdot f(2,1)<0$ 이어야 한다. 즉,

$$
(|k|-2)|2-k|<0
$$

$|2-k| \geqq 0$ 이므로 $\quad|k|-2<0$

$$
|k|<2 \quad \therefore-2<k<2
$$

따라서 정수 $k$ 는 $-1,0,1$ 의 3 개이다. 답 ③

---

#### 예제 2 부등식의 영역과 직선 `TZ10-14-E2`

좌표평면 위에 세 점 $P (1,0), Q (-1,0), R (0,1)$ 을 꼭지점으로 하는 삼각형이 있다．직선 $y=a x+b$ 가 $\triangle PQR$ 와 공유점을 가지도록 하는 상수 $a, b$ 의 순서쌍 $(a, b)$ 가 나타내는 영역의 넓이는？
（단，$-1 \leqq a \leqq 1$ ）
（1） 1
（2）$\frac{3}{2}$
（3） 2
（4）$\frac{5}{2}$
（5） 3
（ㄱ）｜구하는것은｜순서쌍 $(a, b)$ 가 나타내는 영역의 넓이
지｜주어 진조건｜① 삼각형의 세 꼭지점의 좌표 ② 직선 $y=a x+b$ 와 $\triangle PQR$ 가 공유점을 가진다．
－｜알고있는것｜부등식 $y \geqq f(x)$ 의 영역은 곡선 $y=f(x)$ 를 포함한 윗부분이고，부등식 $y \leqq f(x)$ 의 영역은 곡선 $y=f(x)$ 를 포함한 아랫부분이다．

（i）$0 \leqq a \leqq 1$ 일 때
〈그림 1〉과 같이 직선 $y=a x+b$ 가 점 P를 지 나는 직선 또는 그 위쪽에 있거나 점 R 를 지나 는 직선 또는 그 아래쪽에 있어야 하므로

$$
-a \leqq b \leqq 1
$$

![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_095.jpg)
〈그림 1〉

직선 $y=a x+b$ 에서 $a>0$ 이면 오른쪽 위로 향하는 직 선이고 $a<0$ 이면 오른쪽 아 래로 향하는 직선이다．
（ii）$-1 \leqq a \leqq 0$ 일 때
〈그림 2〉와 같이 직선 $y=a x+b$ 가 점 Q 를 지 나는 직선 또는 그 위쪽에 있거나 점 R 를 지나 는 직선 또는 그 아래쪽에 있어야 하므로

$$
a \leqq b \leqq 1
$$

![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_096.jpg)
〈그림 2〉

（i），（ii）에서 점 $(a, b)$ 의 영역은 오른쪽 그림의

![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_097.jpg)
답 ⑤

어두운 부분（경계선 포함）과 같으므로 구하는 넓 이는

$$
2 \cdot 2-\frac{1}{2} \cdot 2 \cdot 1=3
$$

---

#### 유제 2-1 `TZ10-14-Y2-1`

##### 문제
두 연립부등식 $\left\{\begin{array}{l}y-x+2<0 \\ 3 y-x>0\end{array},\left\{\begin{array}{l}y-x+2>0 \\ 3 y-x<0\end{array}\right.\right.$ 이 나타내는 영역을 각각 $X, Y$ 라 하고， 부등식 $(y-a x-b)(y-x+2)(3 y-x)>0$ 이 나타내는 영역을 $A$ 라 하자．
세 집합 $X, Y, A$ 사이에 $X \subset A, A \cap Y=\phi$ 인 관계가 성립할 때， $3 a+b$ 의 값을 구하 시오．（단，$a>1$ ）

##### 풀이
$X: y-x+2<0,3 y-x>0$
$Y: y-x+2>0,3 y-x<0$
$A:(y-a x-b)(y-x+2)(3 y-x)>0$

(i) $X \subset A$ 이므로
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_051.jpg)
$$
y-a x-b<0
$$
즉, 점 (3, 1)이
$y \leqq a x+b$ 를 만족하는 영역에 포함되어야 하므 로
$$
1 \leqq 3 a+b
$$
(ii) $A \cap Y=\phi$ 이므로
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_052.jpg)
$$
y-a x-b \geqq 0
$$
즉, 점 (3, 1)이
$y \geqq a x+b$ 를 만족하 는 영역에 포함되어 야 하므로
$$
1 \geqq 3 a+b
$$
(i) , (ii)에서 $\quad 3 a+b=1$ 답 1

---

#### 예제 3 부등식의 영역과 최대 • 최소 `TZ10-14-E3`

세 부등식 $x>0, y+x \geqq 0, y-2 x \leqq 0$ 을 동시에 만족하는 영역을 $D$ 라 하자. 영역 $D$ 에 속하는 두 점 $P (a, b), Q (c, d)$ 에 대하여 $\frac{b+d}{a+c}$ 의 최대값과 최소값의 차는?
(1) $\frac{4}{3}$
(2) $\frac{3}{2}$
(3) 2
(4) 3
(5) $\frac{10}{3}$

(7) |구하는것은| 두 점 $P (a, b), Q (c, d)$ 에 대하여 $\frac{b+d}{a+c}$ 의 최대값과 최소값의 차
(x) |주어진조건| 두 점 P, Q가 세 부등식을 동시에 만족하는 영역 $D$ 에 속한다.
- | 알고있는것| 부등식을 만족하는 영역의 점의 좌표를 부등식에 대입하면 그 부등식이 성립한다.
节 두 점 $P (a, b), Q (c, d)$ 가 영역 $D$ 에 속하므로
$$
\begin{aligned}
& a>0, c>0 \quad \therefore a+c>0 \\
& b \geqq-a, d \geqq-c \quad \therefore b+d \geqq-(a+c) \\
& b \leqq 2 a, d \leqq 2 c \quad \therefore b+d \leqq 2(a+c)
\end{aligned}
$$
(ㄱ), (ㄴ)의 양변을 $a+c$ 로 나누면 $\quad-1 \leqq \frac{b+d}{a+c} \leqq 2$
따라서 $\frac{b+d}{a+c}$ 의 최대값은 2 , 최소값은 -1 이므로 최대값과 최소값의 차는 3이다. 답 ④
열 영 $D$ 에 속하는 두 점 $P (a, b), Q (c, d)$ 의 중점을 $M \left(\frac{a+c}{2}, \frac{b+d}{2}\right)$ 라 하면
$\frac{b+d}{a+c}=\frac{(\text { 중점 } M \text { 의 } y \text { 좌표 })}{(\text { 중점 } M \text { 의 } x \text { 좌표 })}=($ 직선 OM 의 기울기 $)$
이므로 두 점 P, Q가 모두 직선 $y=2 x$ 위에 있을 때 $\frac{b+d}{a+c}$ 는 최대값 2 를 갖고, 두 점 $P , Q$ 가 모두 직선 $y=-x$ 위에 있을 때 $\frac{b+d}{a+c}$ 는 최소 값 -1을 갖는다.

영역 $D$ 를 좌표평면 위에 나 타내면 다음 그림과 같다.
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_098.jpg)

---

#### 유제 3-1 `TZ10-14-Y3-1`

##### 문제
부등식 $x^{2}+y^{2}-2 x+2 y \leqq 0$ 을 만족하는 영역에 속하는 점 $P (x, y)$ 에 대하여 $\frac{y+3}{x+1}$ 의 최대값과 최소값을 각각 $M, m$ 이라 할 때, $M+m$ 의 값을 구하시오.

##### 풀이
원의 방정식 $x^{2}+y^{2}-2 x+2 y=0$ 을 표준형 으로 고치면 $\quad(x-1)^{2}+(y+1)^{2}=2$
이므로 주어진 부등식을 만족하는 영역은 중심이 (1, -1) 이고, 반지름의 길이가 $\sqrt{2}$ 인 원의 둘레 및 내부이다.
$\frac{y+3}{x+1}=k(k$ 는 상수 $)$ 로 놓으면

$$
y+3=k(x+1)
$$

직선 (ㄱ)은 $k$ 의 값에 관계없이 점
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_053.jpg)
$(-1,-3)$ 을 지나므로 오른쪽 그림에서 직선 (ㄱ)이 원과 접할 때 기울기 $k$ 의 값은 최대 또는 최 소가 된다. 이 때, 원의 중심
(1, -1)과 직선
$k x-y+k-3=0$ 사이의 거리가 반지름의 길이 $\sqrt{2}$ 와 같으므로

$$
\frac{|k-(-1)+k-3|}{\sqrt{k^{2}+1}}=\sqrt{2}, \quad|2 k-2|=\sqrt{2\left(k^{2}+1\right)}
$$

양변을 제곱하면

$$
4 k^{2}-8 k+4=2 k^{2}+2, \quad k^{2}-4 k+1=0
$$

이 이차방정식의 두 근이 $M, m$ 이므로

$$
M+m=4
$$

답 4

---

#### 예제 4 부등식의 영역과 최대 • 최소의 활용 `TZ10-14-E4`

어느 공장에서 두 종류의 제품 A, B를 생산하고 있다. 오른쪽 표는 제품 $A , B$ 를 각각 1 개씩 생산할 때 필요 한 석유의 양과 전력량, 그리고 제품 A, B를 1개씩 생 산하여 팔 때의 이익을 나타낸 것이다. 60 kL 의 석유와 35kWh의 전력을 이용하여 얻을 수 있는 최대 이익은?

|  | 석유(kL) | 전력량 ( kWh ) | 이익(만 원) |
| :--- | :--- | :--- | :--- |
| A | 5 | 2 | 4 |
| B | 2 | 3 | 3 |

(1) 50 만 원
(2) 55 만 원
(3) 60 만 원
(4) 65만 원
(5) 70 만 원
| 구하는것은| 얻을 수 있는 최대 이익
|주어진조건|
(1) $A , B$ 를 각각 1 개씩 만드는 데 필요한 석유의 양과 전력량
(2) 사용할 수 있는 석유의 양과 전력량
| 알고있는것| $x, y$ 에 대한 부등식이 주어졌을 때, $f(x, y)$ 의 최대값과 최소값을 구하는 방법
$A , B$ 를 각각 $x$ 개, $y$ 개 생산한다고 하면

$$
\left\{\begin{array}{l}
x \geqq 0, y \geqq 0 \\
5 x+2 y \leqq 60 \\
2 x+3 y \leqq 35
\end{array}\right.
$$

세 부등식을 만족하는 영역은 오른 쪽 그림과 같다.
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_099.jpg)

한편, 두 종류의 제품을 생산하여 얻어지는 이익을 $k$ 만 원라 하면

$$
4 x+3 y=k
$$

직선 (ㄱ)이 두 직선 $5 x+2 y=60,2 x+3 y=35$ 의 교점 $(10,5)$ 를 지날 때 $k$ 의 값이 최대가 되므로 $x=10, y=5$ 를 (ㄱ)에 대입하면

$$
k=4 \cdot 10+3 \cdot 5=55
$$

이므로 얻을 수 있는 최대 이익은 55만 원이다. 답 ②

조건이 $x, y$ 에 대한 부등식 으로 주어졌을 때, $f(x, y)$ 의 최대값, 최소값은

(i) 조건의 부등식이 나타내 는 영역을 좌표평면 위에 나타낸다.
(ii) $f(x, y)=k$ 로 놈고, 그 그래프를 부등식의 영역 안에서 움직여 본다.
(iii) $k$ 의 최대값과 최소값을 구한다.

---

#### 유제 4-1 `TZ10-14-Y4-1`

##### 문제
어느 제과 회사에서 새로 개발한 과자와 쿠키를 생산하여 판매하려고 한다. 과자 한 봉지 의 판매 가격은 300 원, 쿠키 한 상자의 판매 가격은 200 원이고, 과자 한 봉지를 생산하 는 데 필요한 재료는 밀가루 200g, 설탕 200g, 땅콩 30g이며, 쿠키 한 상자를 생산하 는 데 필요한 재료는 밀가루 300g, 설탕 100g, 건포도 30g이다. 이 제과 회사에서 사 용할 수 있는 재료의 양이 밀가루 190 kg , 설탕 130 kg , 땅콩 18 kg , 건포도 12 kg 일 때, 총 판매액이 최대가 되도록 하려면 과자를 몇 봉지 생산해야 하는지 구하시오.
(단, 만든 과자와 쿠키는 모두 팔린다.)

##### 풀이
과자를 $x$ 봉지, 쿠키를 $y$ 상자 $(x \geqq 0, y \geqq 0)$ 생산한다고 하고 주어진 조건에 의하여 부등식을 만들면

$$
\left\{\begin{array} { l } 
{ 2 0 0 x + 3 0 0 y \leqq 1 9 0 0 0 0 } \\
{ 2 0 0 x + 1 0 0 y \leqq 1 3 0 0 0 0 } \\
{ 3 0 x \leqq 1 8 0 0 0 } \\
{ 3 0 y \leqq 1 2 0 0 0 }
\end{array} \text { , 즉 } \left\{\begin{array}{l}
2 x+3 y \leqq 1900 \\
2 x+y \leqq 1300 \\
x \leqq 600 \\
y \leqq 400
\end{array}\right.\right.
$$

이 부등식의 영역을
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_054.jpg)
좌표평면 위에 나타 내면 오른쪽 그림의 어두운 부분(경계선 포함)과 같다.
총 판매액은

$$
\begin{aligned}
& 300 x+200 y \\
= & 100(3 x+2 y)
\end{aligned}
$$

이므로 $3 x+2 y=k$ ( $k$ 는 상수)로 놓으면 $k$ 의 값이 최대 인 경우는 직선 $y=-\frac{3}{2} x+\frac{k}{2}$ 가 점 $(500,300)$ 을 지 날 때이다.
따라서 과자를 500봉지, 쿠키를 300상자 만들면 총 판매 액이 최대가 된다. 답 500

---

### STEP 3. PERFECT EXERCISE

#### 01. `TZ10-14-P01`

##### 문제
함수 $f(x)=x^{2}-4 x$ 에 대하여 좌표평면 위의 점 $(a, b)$ 가 부등식 $y>f(x)$ 의 영역에 속할 때, 다음 〈보기〉 중 항상 성립하는 것을 모두 고르면?
보기
ㄱ. $\frac{b}{2}>f\left(\frac{a}{2}\right)$
ㄴ. $2 b>f(2 a)$
ㄷ. $-b<f(-a)$
(1) ᄀ
(2) ᄂ
(3) ㄱ, ㄴ
(4) ㄱ, ㄷ
(5) ㄴ, ㄷ

##### 정답
④

##### 신사고 쌤의 KEY POINT
점 $(a, b)$ 가 부등식 $y>f(x)$ 의 영역에 속하면 $b>f(a)$ ，즉 부등 식 $b>a^{2}-4 a$ 가 성립한다．

##### 풀이
점 $(a, b)$ 가 부등식 $y>f(x)$ 를 만족하므로 $\quad b>a^{2}-4 a$
    ㄱ． $b>a^{2}-4 a$ 이므로 $\quad \frac{b}{2}>\frac{a^{2}}{2}-2 a$
이 때，$f\left(\frac{a}{2}\right)=\frac{a^{2}}{4}-2 a$ 이므로
$$
\frac{b}{2}>f\left(\frac{a}{2}\right)
$$
    ㄴ． ［반례］점（3，0）은 $b>f(a)$ 를 만족하지만 점（6，0）은 $b>f(a)$ 를 만족하지 않는다．
    ㄷ． $b>a^{2}-4 a$ 이므로 $\quad-b<-a^{2}+4 a$
이 때，$f(-a)=a^{2}+4 a$ 이므로
$$
-b<f(-a)
$$
이상에서 옳은 것은 ᄀ，ㄷ이다． 답 ④

**신사고 쌤의 특별한 별해**

점 $P (a, b)$ 에 대하여 점 $\left(\frac{a}{2}, \frac{b}{2}\right)$ 는 선분
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_055.jpg)
OP 의 중점이고，점 $(2 a, 2 b)$ 는 선분 OP를 $2: 1$ 로 외분하는 점이며，점 $(-a,-b)$ 는 점 P 의 원점에 대한 대칭점이므로 오른쪽 그림에 서 옳은 것은 ᄀ，ㄷ이다．

---

#### 02. `TZ10-14-P02` (단답형)

##### 문제
좌표평면 위의 두 집합
$$
\begin{aligned}
& A=\{(x, y)| | x|\leqq 1,|y| \leqq 1\} \\
& B=\left\{(x, y) \mid(x-a)^{2}+(y-a)^{2} \leqq 4\right\}
\end{aligned}
$$
에 대하여 $A \cap B=\phi$ 가 되도록 하는 자연수 $a$ 의 최소값을 구하시오.

##### 정답
3

##### 신사고 쌤의 KEY POINT
$A \cap B=\phi$ 라는 조건에서 두 집합 $A, B$ 가 나타내는 영역의 공통 부분이 없어야 한다．

##### 풀이
집합 $A$ 가 나타내는 영역은 한 변의 길이가 2
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_056.jpg)
인 정사각형의 내부（경계선 포함）이고，집합 $B$ 가 나타내는 영역은 중심이 $(a, a)$ 이고 반지 름의 길이가 2 인 원의 내부（경계선 포함）이다． $A \cap B=\phi$ 를 만족하려면 원점과 원의 중심 사 이의 거리가 원의 반지름의 길이와 선분 OP의 길이의 합보다 커야 하므로
$$
\sqrt{a^{2}+a^{2}}>\sqrt{2}+2, \quad \sqrt{2} a>\sqrt{2}+2 \quad \therefore a>1+\sqrt{2}
$$
따라서 자연수 $a$ 의 최소값은 3이다． 답 3

---

#### 03. `TZ10-14-P03`

##### 문제
연립부등식 $\left\{\begin{array}{l}2 x-y \geqq 0 \\ x+y-3 \leqq 0 \\ y \geqq 0\end{array}\right.$ 이 나타내는 영역을 $A$, 부등식 $x-y+a \leqq 0$ 이 나타내는 영역을 $B$ 라 하자. 두 영역 $A, B$ 의 공통부분 $A \cap B$ 의 넓이 $S$ 가 $A$ 의 넓이의 $\frac{1}{2}$ 일 때, 상수 $a$ 의 값은?
(1) $\sqrt{6}-3$
(2) -1
(3) $\sqrt{3}-3$
(4) $\sqrt{2}-3$
(5) -2

##### 정답
①

##### 신사고 쌤의 KEY POINT
영역 $A$ 를 좌표평면 위에 나타낸 후 영역 $A$ 의 넓이를 이용하여 영 역 $S$ 의 넓이를 구한다．

##### 풀이
영역 $A$ 는 〈그림 1〉의 어두운 부분（경계선 포함）과

![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_057.jpg)
〈그림 1〉

같으므로 그 넓이는

$$
\frac{1}{2} \cdot 3 \cdot 2=3
$$

또，영역 $B$ 는 직선 $y=x+a$ 의 윗부분（경계선 포함）을 나타낸다．

두 직선 $y=x+a$ 와 $x+y=3$ 의 교점을 C，두 직선 $y=x+a$ 와 $y=0$ 의 교점을 D 라 하면

$$
C\left(\frac{3-a}{2}, \frac{3+a}{2}\right), D(-a, 0)
$$

$S=\frac{1}{2} \cdot 3=\frac{3}{2}$ 이므로 $\triangle CDB$ 의 넓이는 $\frac{3}{2}$ 이

![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_058.jpg)
〈그림 2〉

다．즉，

$$
\begin{aligned}
& \frac{1}{2} \cdot(3+a) \cdot \frac{3+a}{2}=\frac{3}{2} \\
& (a+3)^{2}=6 \\
& \therefore a=-3 \pm \sqrt{6}
\end{aligned}
$$

〈그림 2〉에서 $a>-3$ 이어야 하므로

$$
a=-3+\sqrt{6}
$$

답（1）
［참고］직선 $y=x+a$ 에서 $a=-3$ 이면，즉 $y=x-3$ 이면 점 $(3,0)$ 을 지나므 로 $\triangle CDB$ 가 만들어지지 않는다．따라서 $a>-3$ 이어야 한다．

---

#### 04. `TZ10-14-P04`

##### 문제
$a$ 가 실수일 때, 직선 $y=-2 a x+4+a^{2}$ 이 지나는 영역 위의 한 점 $(x, y)$ 에 대하여 $x^{2}+y^{2}$ 의 최소값은?
(1) $\frac{7}{4}$
(2) $\frac{9}{4}$
(3) $\frac{11}{4}$
(4) $\frac{13}{4}$
(5) $\frac{15}{4}$

##### 정답
⑤

##### 신사고 쌤의 KEY POINT
$x^{2}+y^{2}=k(k \geqq 0)$ 로 놓으면 $\sqrt{k}$ 는 중심이 원점인 원의 반지름의 길이이다．

##### 풀이
$y=-2 a x+4+a^{2}$ 에서
$$
a^{2}-2 x a+4-y=0
$$
위의 $a$ 에 대한 이차방정식의 판별식을 $D$ 라 하면 $a$ 가 실수이므로
$$
\frac{D}{4}=x^{2}-(4-y) \geqq 0 \quad \therefore y \geqq-x^{2}+4
$$
따라서 점 $(x, y)$ 가 움직이는 영역은 오른쪽
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_059.jpg)
그림의 어두운 부분（경계선 포함）이다． $x^{2}+y^{2}=k(k \geqq 0)$ 로 놓으면 $k$ 는 중심이 원점 인 원의 반지름의 길이의 제곱이다． 원과 포물선 $y=-x^{2}+4$ 가 접할 때 $k$ 의 값이 최소이므로 방정식 $y=-\left(k-y^{2}\right)+4$ ，즉 $y^{2}-y-k+4=0$ 이 중근을 가질 때의 $k$ 의 값을 구하면 $D=(-1)^{2}-4(-k+4)=0$ 에서
$$
k=\frac{15}{4}
$$
따라서 $x^{2}+y^{2}$ 의 최소값은 $\frac{15}{4}$ 이다． 답 ⑤

**신사고 쌤의 특별한 별해**

$x^{2}+y^{2}=k(k \geqq 0)$ 로 놓으면 $k$ 는 원점 O 와 점 $(x, y)$ 사이의 거리의 제곱이 므로 점 $(x, y)$ 가 포물선 $y=-x^{2}+4$ 위에 있을 때 $k$ 의 값이 최소가 된다．즉，

$$
k=x^{2}+y^{2}=4-y+y^{2}=\left(y-\frac{1}{2}\right)^{2}+\frac{15}{4}
$$

이므로 $k$ 의 최소값은 $\frac{15}{4}$ 이다．

---

#### 05. `TZ10-14-P05`

##### 문제
좌표평면에서 부등식 $(x-3)^{2}+(y-4)^{2} \leqq 1$ 이 나타내는 영역에 속해 있는 두 점 $P (p, r), Q (q, s)$ 에 대하여 $\frac{r+s}{p+q}$ 의 최대값과 최소값을 각각 $M, m$ 이라 할 때, $M+m$ 의 값은?
(1) -1
(2) 0
(3) 1
(4) 2
(5) 3

##### 정답
⑤

##### 신사고 쌤의 KEY POINT
$\frac{r+s}{p+q}$ 가 나타내는 기하학적 의 미를 파악해 본다.

##### 풀이
$\frac{r+s}{p+q}=\frac{r-(-s)}{p-(-q)}$ 이므로 점 $Q (q, s)$ 의 원점에 대한 대칭점을 $Q ^{\prime}(-q,-s)$ 라 하면 점 $Q ^{\prime}$ 은 원 $(x+3)^{2}+(y+4)^{2}=1$ 의 내부(경계선 포함)에 있고, $\frac{r+s}{p+q}$ 의 값은 직선 PQ'의 기울기를 나타낸다. $\frac{r+s}{p+q}=k$ ( $k$ 는 상수)라 하면 $k$ 의 값이 최대
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_060.jpg)
또는 최소인 경우는 오른쪽 그림에서 원점을 지나는 직선 $y=k x$ 가 두 원의 공통내접선일 때, 즉 원 $(x-3)^{2}+(y-4)^{2}=1$ 의 중심 $(3,4)$ 와 직선 $k x-y=0$ 사이의 거리가 원 의 반지름의 길이 1 과 같을 때이므로
$$
\frac{|3 k-4|}{\sqrt{k^{2}+1}}=1, \quad|3 k-4|=\sqrt{k^{2}+1}
$$
양변을 제곱하면
$$
9 k^{2}-24 k+16=k^{2}+1, \quad 8 k^{2}-24 k+15=0
$$
이 이차방정식의 두 근이 $M, m$ 이므로
$$
M+m=\frac{24}{8}=3
$$
답 ⑤

---

#### 06. `TZ10-14-P06`

##### 문제
어느 공장에서 제품 A, B를 각각 1개 씩 만드는 데 필요한 원료의 양과 전력 량은 오른쪽 표와 같다. 이 공장에서 하 루 동안 사용할 수 있는 원료의 양은 40 kg, 전력량은 총 60kWh이고, 제품 A, B를 1개씩 만들어 팔 때의 이익은 각각 4 만 원, 3 만 원일 때, 이 공장에서 제품 A, B를 만들어 팔아 하루 동안 얻을 수 있는 최대 이익은? (단, 완제품만 판매한다.)
(1) 122 만 원
(2) 125 만 원
(3) 126 만 원
(4) 128 만 원
(5) 136 만 원

| 제품 | 원료 (kg) | 전력량(kWh) |
| :--- | :--- | :--- |
| A | 1 | 2 |
| B | 2 | 1 |

##### 정답
③

##### 신사고 쌤의 KEY POINT
조건을 만족하는 점 $(x, y)$ 의 영 역을 좌표평면에 나타낸 후 $f(x, y)=k$ 로 놓고 영역 안에서 움직여 본다.

##### 풀이
제품 $A , B$ 를 각각 $x$ 개, $y$ 개 만든다고 하면 이익은 $(4 x+3 y)$ 만 원이다. 하루 동안 사용할 수 있는 원료와 전력량은 각각 $40 kg, 60 kWh$ 이므로
$$
x+2 y \leqq 40
$$
$$
2 x+y \leqq 60
$$
이 때, $x, y$ 는 각각 제품 A, B의 개수이므로
$$
x \geqq 0, y \geqq 0
$$
(ㄱ), (ㄴ), (ㄷ)을 동시에 만족하는 영역은
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_061.jpg)
오른쪽 그림의 어두운 부분(경계선 포 함)이다.
$4 x+3 y=k(k$ 는 상수 $)$
라 하면 직선 (ㄹ)이 $x, y$ 좌표가 모두 자연수인 점 $(27,6)$ 을 지날 때 $k$ 의 값은 최대이다. 따라서 구하는 최대 이익은
$$
4 \cdot 27+3 \cdot 6=126 \text { (만 원) }
$$
답 ③

---

#### 07. `TZ10-14-P07` (서술형 주관식)

##### 문제
세 점 (-2, -3), (2, 5), (4, 3)을 지나는 원의 내부(경계선 포함)를 점 $(a, b)$ 가 임의로 움직일 때, $a-2 b+2$ 의 최대값과 최소값의 차를 구하시오.
[8점]

##### 정답
20

##### 신사고 쌤의 KEY POINT
원의 방정식을 일반형으로 놓고 세 점의 좌표를 대입하면 미정계 수를 구할 수 있다.
또, 원과 직선이 만나면 원의 중 심에서 직선까지의 거리가 반지 름의 길이 이하임을 이용한다.

##### 풀이
원의 방정식을 $x^{2}+y^{2}+A x+B y+C=0$ 이라 하고 세 점의 좌표를 각각 대입하면
$$
\begin{aligned}
& 4+9-2 A-3 B+C=0 \\
& 4+25+2 A+5 B+C=0 \\
& 16+9+4 A+3 B+C=0
\end{aligned}
$$
세 식을 연립하여 풀면
$$
A=0, B=-2, C=-19
$$

이므로 원의 방정식은
$$
\begin{aligned}
& x^{2}+y^{2}-2 y-19=0 \\
& \therefore x^{2}+(y-1)^{2}=20
\end{aligned}
$$
점 $(a, b)$ 가 이 원과 그 내부를 움직이므로
$$
a^{2}+(b-1)^{2} \leqq 20
$$

$a-2 b+2=k$ ( $k$ 는 상수)로 놓으면 직선 $a-2 b+2-k=0$ 이 원 (ㄱ)과 만나야 하므로 원의 중심 $(0,1)$ 과 직선 $a-2 b+2-k=0$ 사이의 거리 가 원의 반지름의 길이 $2 \sqrt{5}$ 이하이어야 한다. 즉,

$$
\begin{aligned}
\frac{|0-2+2-k|}{\sqrt{1^{2}+(-2)^{2}}} & \leqq 2 \sqrt{5} \\
|k| \leqq 10 \quad & \therefore-10 \leqq k \leqq 10
\end{aligned}
$$

따라서 최대값과 최소값의 차는 20이다. ⋯⋯1점
답 20

**신사고 쌤의 특별한 별해**

$a-2 b+2=k$ ( $k$ 는 상수)로 놓고 $a=2 b-2+k$ 를 (ㄱ)에 대입하면

$$
\begin{aligned}
& (2 b-2+k)^{2}+(b-1)^{2}=20 \\
& 5 b^{2}+2(2 k-5) b+\left(k^{2}-4 k-15\right)=0
\end{aligned}
$$

$b$ 는 실수이므로 (ㄴ)의 판별식을 $D$ 라 하면

$$
\begin{aligned}
& \frac{D}{4}=(2 k-5)^{2}-5\left(k^{2}-4 k-15\right) \geqq 0 \\
& k^{2}-100 \leqq 0, \quad(k+10)(k-10) \leqq 0 \\
& \therefore-10 \leqq k \leqq 10 \quad \cdots \cdots 2 \text { 점 }
\end{aligned}
$$

따라서 $k$ 의 최대값이 10 , 최소값이 -10 이므로 구하는 차는 20 이다.
1점

---

#### 08. `TZ10-14-P08` (서술형 주관식)

##### 문제
세 부등식 $x \geqq 0,2 x-3 y-6 \leqq 0, x+3 y-12 \leqq 0$ 을 동시에 만족하는 영역 을 $D$ 라 하자. 집합 $A=\left\{(x, y) \mid x^{2}+y^{2} \geqq r^{2}, r>0\right\}$ 에 대하여 $A \cap D \neq \phi$ 이 되도록 하는 $r$ 의 최대값을 구하시오. [8점]

##### 정답
$2 \sqrt{10}$

##### 신사고 쌤의 KEY POINT
$A \cap D \neq \phi$ 이려면 영역 $A$ 와 영역 $D$ 가 만나야 한다.

##### 풀이
주어진 세 부등식을 동시에 만족하는 영
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_062.jpg)
역 $D$ 는 오른쪽 그림의 색칠한 부분(경 계선 포함)과 같다. 2점
또, 집합 $A$ 의 영역은 원점을 중심으로 하고 반지름의 길이가 $r$ 인 원의 외부(경 계선 포함)이다. 2점
오른쪽 그림에서 $A \cap D \neq \phi$ 이기 위한 $r$ 의 최대값은 원 $x^{2}+y^{2}=r^{2}$ 이 두 직선 $2 x-3 y-6=0, x+3 y-12=0$ 의 교점 $P (6,2)$ 를 지날 때이므로 2점
$$
r \leqq \overline{OP}=\sqrt{6^{2}+2^{2}}=2 \sqrt{10}
$$
따라서 $r$ 의 최대값은 $2 \sqrt{10}$ 이다. 2점
답 $2 \sqrt{10}$

---

# VI. 함수

## 15 함수

### 핵심 개념 정리 (TEXT ZIP)

1 일대일 대응
다음 두 조건을 만족하는 함수 $f: X \rightarrow Y$ 를 일대일 대응이라 한다.

(i) 치역과 공역이 같다. 즉, $\{f(x) \mid x \in X\}=Y$
(ii) 정의역의 서로 다른 임의의 두 원소에 대한 함수값이 서로 다를 때, 즉 $X$ 의 임의의 두 원소 $x_{1}, x_{2}$ 에 대하여 $\quad x_{1} \neq x_{2}$ 이면 $f\left(x_{1}\right) \neq f\left(x_{2}\right){ }^{(1)}$

2 합성함수

(1) 두 함수 $f: X \longrightarrow Y, g: Y \longrightarrow Z$ 에
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_101.jpg)
대하여 합성함수 $g \circ f$ 는
$$
\begin{aligned}
& g \circ f: X \longrightarrow Z, \\
& (g \circ f)(x)=g(f(x))
\end{aligned}
$$
(2) 합성함수의 성질
(1) $g \circ f \neq f \circ g{ }^{(3)}$
(2) $h \circ(g \circ f)=(h \circ g) \circ f$
(3) $f: X \longrightarrow X$ 일 때, $f \circ I=I \circ f=f$ (단, $I$ 는 $X$ 에서의 항등함수이다.)

3 역함수

(1) 함수 $f: X \longrightarrow Y$ 가 일대일 대응이면 그 역함수 $f^{-1}: Y \longrightarrow X$ 가 존재한 다. ${ }^{(4)}$
    (1) 함수 $f^{-1}$ 의 정의역은 $f$ 의 치역, $f^{-1}$ 의 치역은 $f$ 의 정의역이다.
    (2) $y=f(x) \Longleftrightarrow x=f^{-1}(y)$
(2) 역함수의 성질
(1) $\left(f^{-1}\right)^{-1}=f$
(2) $(g \circ f)^{-1}=f^{-1} \circ g^{-1}$ (5)
(3) $f^{-1} \circ f=I_{X}, f \circ f^{-1}=I_{Y}$ (단, $I_{X}, I_{Y}$ 는 각각 $X, Y$ 에서의 항등함수이다.)
(3) 역함수의 그래프의 성질
함수 $y=f(x)$ 의 그래프와 그 역함수 $y=f^{-1}(x)$ 의 그래프는 직선 $y=x$ 에 대하여 대칭이다.
(1) 대우는
$f\left(x_{1}\right)=f\left(x_{2}\right)$ 이면 $\quad x_{1}=x_{2}$
(2) 합성함수가 정의되려면 함수 $f$ 의 치역이 함수 $g$ 의 정의역 의 부분집합이어야 한다.
(3) $f(x)=x^{2}, g(x)=-x$ 일 때,
$$
\begin{aligned}
(g \circ f)(x) & =g(f(x)) \\
& =g\left(x^{2}\right) \\
& =-x^{2} \\
(f \circ g)(x) & =f(g(x)) \\
& =f(-x) \\
& =(-x)^{2} \\
& =x^{2} \\
\therefore g \circ f \neq f & \circ g
\end{aligned}
$$
(4) 역함수가 존재하는 함수의 그 래프는 계속 증가하거나 계속 감소하는 모양이다.
(5) $$
\begin{aligned}
& (g \circ f) \circ\left(f^{-1} \circ g^{-1}\right) \\
& =g \circ f \circ f^{-1} \circ g^{-1} \\
& =g \circ I \circ g^{-1} \\
& =g \circ g^{-1}=I
\end{aligned}
$$
이므로
$$
(g \circ f)^{-1}=f^{-1} \circ g^{-1}
$$

절대값 기호가 포함된 식의 그래프

(1) $y=|f(x)|$ 의 그래프 : $y=f(x)$ 의 그래프를 그린 후 $y \geqq 0$ 인 부분은 그대로 두고 $y<0$ 인 부 분은 $x$ 축에 대하여 대칭이동한다.
(2) $y=f(|x|)$ 의 그래프 : $y=f(x)$ 의 그래프를 그린 후 $x \geqq 0$ 인 부분은 그대로 두고 $x<0$ 인 부분은 $x \geqq 0$ 인 부분을 $y$ 축에 대하여 대칭이동한다.
(3) $|y|=f(x)$ 의 그래프 : $y=f(x)$ 의 그래프를 그린 후 $y \geqq 0$ 인 부분은 그대로 두고 $y<0$ 인 부 분은 $y \geqq 0$ 인 부분을 $x$ 축에 대하여 대칭이동한다.
(4) $|y|=f(|x|)$ 의 그래프 : $x \geqq 0, y \geqq 0$ 일 때의 $y=f(x)$ 의 그래프를 그린 후 그 그래프를 각 각 $x$ 축, $y$ 축, 원점에 대하여 대칭이동한다.

### STEP 1. WARMING UP

#### 001. `TZ10-15-W01`

##### 문제
집합 $A=\{1,2,3,4\}$ 에 대하여 함수 $f: A \longrightarrow A$ 가 있다. 집합 $A$ 의 임의의 원소 $a$ 에 대하여 $a f(a)$ 가 짝수인 함수 $f$ 의 개수는?
(1) 32
(2) 64
(3) 96
(4) 128
(5) 256

함수의 개수

##### 풀이
$a f(a)$ 가 짝수가 되려면 $a$ 와 $f(a)$ 중 적어도 하나는 짝수이어야 한다.
    (i) $a$ 가 2, 4일 때는 함수값 $f(a)$ 가 1, 2, 3, 4중 어느 값이어도 $a f(a)$ 가 짝수가 된다.
    (ii) $a$ 가 1, 3일 때는 함수값 $f(a)$ 가 2 또는 4이어야 만 $a f(a)$ 가 짝수가 된다.
    (i) , (ii)에서 구하는 함수의 개수는
$$
4^{2} \times 2^{2}=64
$$
답 ②

---

#### 002. `TZ10-15-W02`

##### 문제
집합 $X=\{1,2,3,4,5,6\}$ 에 대하여 함수 $f: X \longrightarrow X$ 를 $f(x)=(x$ 의 양의 약수의 개수 $)$
함수의 치역
로 정의할 때, 함수 $f$ 의 치역의 모든 원소의 합을 구하시오.

##### 풀이
집합 $X=\{1,2,3,4,5,6\}$ 에 대하여 $x$ 의 함수값 $f(x)$ 는 다음 표와 같다.

| $x$ | 1 | 2 | 3 | 4 | 5 | 6 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| $x$ 의 약수 | 1 | 1, 2 | 1, 3 | 1, 2, 4 | 1, 5 | 1, 2, 3, 6 |
| $f(x)$ | 1 | 2 | 2 | 3 | 2 | 4 |

따라서 함수 $f$ 의 치역은 \{1, 2, 3, 4\}이므로 구하는 원소의 합은

$$
1+2+3+4=10
$$

답 10

---

#### 003. `TZ10-15-W03`

##### 문제
집합 $X$ 에서 집합 $Y$ 로의 함수 $f$ 를 오른쪽 그림과 같이 정의
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_102.jpg)

합성함수

$$
(g \circ f)(x)=x
$$

를 만족하는 함수 $g: Y \longrightarrow X$ 의 개수는?
(1) 1
(2) 3
(3) 6
(4) 9
(5) 27

##### 풀이
$$
\begin{aligned}
(g \circ f)(1) & =g(f(1)) \\
& =g(a)=1 \\
(g \circ f)(2) & =g(f(2)) \\
& =g(c)=2 \\
(g \circ f)(3) & =g(f(3)) \\
& =g(d)=3
\end{aligned}
$$
이 때, $g(b)$ 는 1, 2, 3에 모두 대응될 수 있으므로
$$
g(b)=1 \text { 또는 } g(b)=2 \text { 또는 } g(b)=3
$$
따라서 구하는 함수 $g$ 의 개수는 3 이다.
답 ②

---

#### 004. `TZ10-15-W04`

##### 문제
일차함수 $f(x)=a x+b$ 의 역함수가 $y=f(x)$ 일 때, 다음 중 실수 $a, b$ 의 순서쌍 $(a, b)$ 로 적당하지 않은 것은?
(1) $(1,0)$
(2) $(1,1)$
(3) $(-1,-5)$
(4) (-1, 0)
(5) (-1, 5)

##### 풀이
$f(x)=f^{-1}(x)=a x+b$ 이고 $f\left(f^{-1}(x)\right)=x$ 이므로
$$
a(a x+b)+b=x, \quad a^{2} x+a b+b=x
$$
이 식이 $x$ 에 대한 항등식이므로
$$
a^{2}=1, a b+b=0
$$
    (i) $a=1$ 일 때, $b=0$
    (ii) $a=-1$ 일 때, $b$ 는 임의의 실수
    (i) , (ii)에 의하여 적당하지 않은 순서쌍은 (2)이다.
답 ②

$y=a x+b$ 의 역함수는 $y=\frac{1}{a} x-\frac{b}{a}$ 이고, 두 함수가 서 로 같으므로

$$
a=\frac{1}{a}, b=-\frac{b}{a} \quad \therefore a^{2}=1, a b=-b
$$

(i) $a=1$ 일 때, $b=0$
(ii) $a=-1$ 일 때, $b$ 는 임의의 실수

---

#### 005. `TZ10-15-W05`

##### 문제
합성함수와 역함수 양의 실수 전체의 집합을 정의역으로 하는 두 함수 $f(x), g(x)$ 가

$$
f(x)=x^{2}+2, \quad g(x)=(3 x-1) f(x)
$$

를 만족할 때, $f^{-1}(g(1))$ 의 값을 구하시오.

##### 풀이
$g(x)=(3 x-1) f(x)$ 에서 $\quad g(1)=2 f(1)$
이 때, $f(1)=3$ 이므로 $\quad g(1)=2 f(1)=6$
$$
\therefore f^{-1}(g(1))=f^{-1}(6)
$$
$f^{-1}(6)=a$ 라 하면 $f(a)=6$ 이므로
$$
a^{2}+2=6 \quad \therefore a^{2}=4
$$
정의역이 양의 실수 전체의 집합이므로 $\quad a=2$
$$
\therefore f^{-1}(g(1))=2
$$
답 2

---

### STEP 2. MAIN TRAINING

#### 예제 1 일차함수의 그래프 `TZ10-15-E1`

함수 $f(x)=a x+b(a, b$ 는 상수)의 그래프는 오른쪽 그림과 같이 선분 AB ,
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_103.jpg)
CD와 모두 만난다. $f(3)$ 의 최대값과 최소값을 각각 $M, m$ 이라 할 때, $M+m$ 의 값은?
(1) -2
(2) -1
(3) 0
(4) 1
(5) 2

(5) |구하는것은| $f(3)$ 의 최대값과 최소값의 합
(3) |주어 진조건| $f(x)=a x+b$ 의 그래프가 선분 AB, CD와 모두 만난다.
61 알고있는것| 두 점 $\left(x_{1}, y_{1}\right),\left(x_{2}, y_{2}\right)$ 를 지나는 직선의 방정식은 $y-y_{1}=\frac{y_{2}-y_{1}}{x_{2}-x_{1}}\left(x-x_{1}\right)$
(i) 직선 $y=a x+b$ 가 두 점 B(1, 3), C(2, -1)을 지날 때 $f(3)$ 의 값이 최소이므로
$$
y+1=\frac{-1-3}{2-1}(x-2) \quad \therefore y=-4 x+7
$$
즉, $f(x)=-4 x+7$ 이므로 $\quad m=f(3)=-5$
(ii) 직선 $y=a x+b$ 가 두 점 A(1, 1), D(2, 2)를 지날 때 $f(3)$ 의 값이 최대이므로
$$
y=x \text {, 즉 } f(x)=x \quad \therefore M=f(3)=3
$$
(i) , (ii)에서 $\quad M+m=-2$ 답 ①

주어진 함수의 그래프가 $\overline{ AB }$ 와 만나므로 $\quad 1 \leqq f(1) \leqq 3$

$$
\therefore 1 \leqq a+b \leqq 3
$$

또, $\overline{ CD }$ 와 만나므로 $\quad-1 \leqq f(2) \leqq 2$

$$
\therefore-1 \leqq 2 a+b \leqq 2
$$

$f(3)=3 a+b$ 이므로 (ㄴ) $\times 2$-(ㄱ)을 하면 $\quad-5 \leqq 3 a+b \leqq 3$

$$
\therefore M+m=3+(-5)=-2
$$

---

#### 유제 1-1 `TZ10-15-Y1-1`

##### 문제
오른쪽 그림과 같이 일차함수 $y=f(x)$ 의 그래프와 그 역
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_104.jpg)
함수 $y=f^{-1}(x)$ 의 그래프가 $x$ 축, $y$ 축과 만나는 점을 각 각 $A , B , C , D$ 라 하자. 두 삼각형 AOD 와 BOC 의 넓이 의 합이 10이고, 둘레의 길이의 합이 $6(2+\sqrt{2})$ 일 때, 삼 각형 AOB 의 넓이는?
(1) $2 \sqrt{2}$
(2) 4
(3) $4 \sqrt{2}$
(4) 6
(5) $6 \sqrt{2}$

##### 풀이
두 함수
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_063.jpg)
$y=f(x)$ 와 $y=f^{-1}(x)$ 의 그래프는 직선 $y=x$ 에 대하 여 대칭이므로

$$
\begin{aligned}
& \overline{OA}=\overline{OD}=a, \\
& \overline{OB}=\overline{OC}=b
\end{aligned}
$$

로 놓으면

$$
\begin{aligned}
& \triangle AOD+\triangle BOC=\frac{1}{2} a^{2}+\frac{1}{2} b^{2}=10 \\
& \therefore a^{2}+b^{2}=20
\end{aligned}
$$

두 삼각형 $AOD , BOC$ 의 둘레의 길이의 합이 $6(2+\sqrt{2})$ 이므로

$$
\begin{aligned}
(2 a+\sqrt{2} a)+(2 b+\sqrt{2} b) & =(a+b)(2+\sqrt{2}) \\
& =6(2+\sqrt{2}) \\
\therefore a+b=6 &
\end{aligned}
$$

(ㄱ) ,(ㄴ)에서 $\quad a b=\frac{1}{2}\left\{(a+b)^{2}-\left(a^{2}+b^{2}\right)\right\}=8$
$$
\therefore \triangle AOB=\frac{1}{2} a b=4
$$
답 ②

---

#### 예제 2 가우스함수의 성질 `TZ10-15-E2`

함수 $f(x)=[x[x]]$ 에 대한 다음 〈보기〉의 설명 중 옳은 것을 모두 고르면？
（단，$[x]$ 는 $x$ 보다 크지 않은 최대의 정수이다．）

보 기
ᄀ． $f(x)=-1$ 을 만족하는 $x$ 는 존재하지 않는다．
ㄴ． 자연수 $n$ 에 대하여 집합 $\{f(x) \mid n \leqq x<n+1\}$ 의 원소의 개수는 $n$ 이다．
ㄷ． 자연수 $n$ 에 대하여 집합 $\{f(x) \mid-n \leqq x<-n+1\}$ 의 원소의 개수는 $n+1$ 이다．
① ᄀ
（2）ㄴ
（3）ㄱ，ㄴ
（4）ㄴ，ㄷ
（5）ᄀ，ᄂ，ᄃ
ㅈx｜주어진조건｜$[x]$ 는 $x$ 보다 크지 않은 최대의 정수
（O） ｜알고있는것｜정수 $n$ 에 대하여 $n \leqq x<n+1$ 이면 $\quad[x]=n$
풀 ㄱ．$x \geqq 0$ 일 때，$[x] \geqq 0$ 이므로 $\quad x[x] \geqq 0 \quad \therefore f(x)=[x[x]] \geqq 0$
$x<0$ 일 때，$[x]<0$ 이므로 $\quad x[x]>0 \quad \therefore f(x)=[x[x]]>0$
따라서 $f(x)=-1$ 을 만족하는 $x$ 는 존재하지 않는다．
ㄴ． 자연수 $n$ 에 대하여 $n \leqq x<n+1$ 일 때，$\quad[x]=n$
$$
\begin{aligned}
& n^{2} \leqq x[x]<n^{2}+n \\
& \therefore f(x)=[x[x]]=n^{2}, n^{2}+1, \cdots, n^{2}+n-1
\end{aligned}
$$
따라서 집합 $\{f(x) \mid n \leqq x<n+1\}$ 의 원소의 개수는 $n$ 이다．
ㄷ． 자연수 $n$ 에 대하여 $-n \leqq x<-n+1$ 일 때，$\quad[x]=-n$
$$
\begin{aligned}
& n^{2}-n<x[x] \leqq n^{2} \\
& \therefore f(x)=[x[x]]=n^{2}-n, n^{2}-n+1, \cdots, n^{2}-1, n^{2}
\end{aligned}
$$
따라서 집합 $\{f(x) \mid-n \leqq x<-n+1\}$ 의 원소의 개수는 $n+1$ 이다．
이상에서 ᄀ，ᄂ，ᄃ 모두 옳다． 답 ⑤

---

#### 유제 2-1 `TZ10-15-Y2-1`

##### 문제
두 함수 $f(x)=\left[x^{2}\right]$ 과 $g(x)=[x]^{2}$ 에 대한 다음 〈보기〉의 설명 중 옳은 것을 모두 고르 면？（단，$[x]$ 는 $x$ 보다 크지 않은 최대의 정수이다．）
보기 $\quad\urcorner . g(\sqrt{2})<f(\sqrt{2})$
ㄴ．$x$ 가 정수이면 $f(x)=g(x)$ 이다．
ㄷ．$f(x)=g(x)$ 이면 $x$ 는 정수이다．
（1）ᄀ
（2）ㄱ，ㄴ
（3）ㄱ，ㄷ
（4）ㄴ，ㄷ
（5）ㄱ，ㄴ，ㄷ

##### 풀이
ᄀ. $f(\sqrt{2})=[2]=2$

$$
g(\sqrt{2})=[\sqrt{2}]^{2}=1^{2}=1
$$

$$
\therefore g(\sqrt{2})<f(\sqrt{2})
$$

ㄴ． $x=n(n$ 은 정수）이면
$$
\begin{aligned}
& f(x)=\left[n^{2}\right]=n^{2}, g(x)=[n]^{2}=n^{2} \\
& \therefore f(x)=g(x)
\end{aligned}
$$
ㄷ． ［반례］$x=0.5$ 일 때
$$
\begin{aligned}
& f(x)=\left[0.5^{2}\right]=[0.25]=0 \\
& g(x)=[0.5]^{2}=0^{2}=0
\end{aligned}
$$
즉，$f(x)=g(x)$ 이지만 $x$ 는 정수가 아니다． 이상에서 옳은 것은 ᄀ，ᄂ이다． 답 ②

---

#### 예제 3 합성함수의 그래프 `TZ10-15-E3`

두 함수 $y=f(x)$ 와 $y=g(x)$ 의 그래프가 각각 오른쪽 그
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_105.jpg)
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_106.jpg)
림과 같을 때, 다음 중 함수 $y=(g \circ f)(x)$ 의 그래프의 개형은?
(1)
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_107.jpg)
(2)
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_108.jpg)
③
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_109.jpg)
(4)
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_110.jpg)
⑤
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_111.jpg)

- |구하는것은| 함수 $y=(g \circ f)(x)$ 의 그래프의 개형
주 |주어진조건| 두 함수 $y=f(x), y=g(x)$ 의 그래프
룽 (i) $x<1$ 일 때, $f(x)=1$ 이므로
0]
$$
y=(g \circ f)(x)=g(f(x))=g(1)=1
$$
(ii) $x \geqq 1$ 일 때, $f(x)=3$ 이므로
$$
y=(g \circ f)(x)=g(f(x))=g(3)=1
$$
(i), (ii)에서 모든 실수 $x$ 에 대하여 $\quad y=(g \circ f)(x)=1$
따라서 그래프의 개형은 (1) 과 같다. 답 ①
합성함수 $g \circ f$ 에서는 $f$ 의 치역이 $g$ 의 정의역이 되므로 $f$ 의 치역에 따라 $x$ 의 값의 범위를 나눈다.

---

#### 유제 3-1 `TZ10-15-Y3-1`

##### 문제
함수 $y=f(x)$ 의 그래프가 오른쪽 그림과 같을 때, 다음 중 합성
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_112.jpg)
함수 $y=(f \circ f)(x)$ 의 그래프는?
(1)
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_113.jpg)
(2)
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_114.jpg)
(3)
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_115.jpg)
(4)
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_116.jpg)
(5)
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_117.jpg)

##### 풀이
（i）$x<0$ 또는 $x>1$ 일 때，$f(x)=0$ 이므로

$$
(f \circ f)(x)=f(f(x))=f(0)=1
$$

（ii） $0 \leqq x \leqq 1$ 일 때，$f(x)=1$ 이므로
$$
(f \circ f)(x)=f(f(x))=f(1)=1
$$
（i） ，（ii）에서 모든 실수 $x$ 에 대하여
$$
(f \circ f)(x)=f(f(x))=1
$$
이므로 그래프의 개형은（1）과 같다． 답（1）

---

#### 예제 4 역함수 `TZ10-15-E4`

함수 $f(x)=\frac{x^{2}}{4}+a(x \geqq 0)$ 의 역함수를 $g(x)$ 라 할 때, 방정식 $f(x)=g(x)$ 가 음이 아닌 서로 다른 두 실근을 갖도록 하는 상수 $a$ 의 값의 범위는?
(1) $a<-\frac{1}{2}$
(2) $0<a<\frac{1}{2}$
(3) $a<\frac{1}{2}$
(4) $0 \leqq a<1$
(5) $a \geqq 1$

(ㄱ) |구하는것은| 방정식 $f(x)=g(x)$ 가 음이 아닌 서로 다른 두 실근을 갖도록 하는 $a$ 의 값의 범위
(ᄌ) | 주어진조건| 함수 $f(x)=\frac{x^{2}}{4}+a(x \geqq 0)$
(O) | 알고있는것| 함수 $f(x)$ 와 그 역함수 $g(x)$ 의 교점은 직선 $y=x$ 위에 있다.
를 함수 $f(x)$ 와 그 역함수 $g(x)$ 의 그래프의 교점은 함수 $f(x)$ 의 그래프 와 직선 $y=x$ 의 교점과 같으므로 방정식 $f(x)=g(x)$ 가 음이 아닌 서 로 다른 두 실근을 가질 조건은 방정식 $f(x)=x$ 가 음이 아닌 서로 다른 두 실근을 가질 조건과 같다.
$\frac{x^{2}}{4}+a=x$ 에서 $\quad x^{2}-4 x+4 a=0$
이 방정식의 판별식을 $D$ 라 하고, 두 근을 $\alpha, \beta$ 라 하면
$$
\frac{D}{4}=(-2)^{2}-4 a>0 \quad \therefore a<1
$$
또, $\alpha+\beta=4>0, \alpha \beta=4 a \geqq 0$ 에서 $\quad a \geqq 0$
따라서 구하는 $a$ 의 값의 범위는 $\quad 0 \leqq a<1$ 답 ④

방정식 $f(x)=g(x)$ 의 실근 은 두 함수 $y=f(x)$ 와 $y=g(x)$ 의 그래프의 교점의 $x$ 좌표와 같다.

함수 $f(x)=\frac{x^{2}}{4}+a$ 와 그 역함수 $y=g(x)$ 의 그래프는 직선 $y=x$ 에 대하여 대칭이므
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_118.jpg)
로 오른쪽 그림과 같이 $a<0$ 이면 두 함수의 그래프는 한 점에서 만난다. 즉, $a \geqq 0$ 이다. 또, 함수 $y=f(x)$ 의 그래프가 직선 $y=x$ 와 접하는 경우는 방정식 $x^{2}-4 x+4 a=0$ 이 중근을 가질 때이므로 $\quad \frac{D}{4}=(-2)^{2}-4 a=0$ 에서 $\quad a=1$
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_119.jpg)
한편, $a>1$ 이면 두 그래프가 만나지 않는다.
따라서 구하는 $a$ 의 값의 범위는 $\quad 0 \leqq a<1$

---

#### 유제 4-1 `TZ10-15-Y4-1`

##### 문제
함수 $f(x)=x^{2}-2 x+k(x \geqq 1)$ 의 그래프와 그 역함수 $y=f^{-1}(x)$ 의 그래프의 교점과 원점 사이의 거리가 $4 \sqrt{2}$ 일 때, 상수 $k$ 의 값은? (단, $k \leqq 0$ )
(1) -8
(2) -6
(3) -4
(4) -2
(5) 0

##### 풀이
함수 $y=f(x)$
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_064.jpg)
와 그 역함수 $y=f^{-1}(x)$ 의 그래프는 직선 $y=x$ 에 대 하여 대칭이므로 두 함수의 그래프의 교점은 함수 $y=f(x)$ 의 그래프와 직선 $y=x$ 의 교점과 일치한다． 따라서 교점의 좌표를 $(t, t)(t \geqq 1)$ 라 하면 이 점과 원 점 사이의 거리가 $4 \sqrt{2}$ 이므로

$$
\begin{aligned}
& \sqrt{t^{2}+t^{2}}=4 \sqrt{2}, \quad 2 t^{2}=32 \\
& \therefore t=4
\end{aligned}
$$

즉，교점의 좌표가 $(4,4)$ 이고，이 점은
$y=f(x)=x^{2}-2 x+k$ 의 그래프 위의 점이므로

$$
\begin{aligned}
& 4=4^{2}-2 \cdot 4+k \\
& \therefore k=-4
\end{aligned}
$$

답 ③

---

#### 예제 5 함수의 추정 `TZ10-15-E5`

자연수의 집합에서 정의된 함수 $f(n)$ 에 대하여 다음이 성립한다．
$f(1)=1, f(n)=1+f(m)$（단，$m$ 은 $n$ 이 아닌 $n$ 의 가장 큰 약수이다．）
예를 들면 $f(3)=1+f(1)=2$ 이다．다음 〈보기〉의 설명 중 옳은 것을 모두 고르면？

보
기
ᄀ．$p$ 와 $q$ 가 소수이면 $f(p)=f(q)$ 이다． ㄴ．$n$ 이 짝수이면 $f(n)=1+f\left(\frac{n}{2}\right)$ 이다．
ㄷ．$n$ 이 1 보다 큰 홀수이면 $f(n)=1+f\left(\frac{n-1}{2}\right)$ 이다．
（1）ᄀ
（2）ㄱ，ㄴ
（3）ㄱ，ㄷ
（4）ㄴ，ㄷ
（5）ㄱ，ㄴ，ㄷ

즈｜주어진조건｜$f(1)=1, f(n)=1+f(m)$（단，$m$ 은 $n$ 이 아닌 $n$ 의 가장 큰 약수）
（O）｜알고있는것｜세 정수 $a, b, q$ 사이에 $a=b q(q \neq 0)$ 인 관계가 성립할 때，$a$ 는 $b$ 의 배수，$b$ 는 $a$ 의 약수이다．

ᄀ． $p$ 와 $q$ 가 소수이면 $\quad f(p)=1+f(1)=2, f(q)=1+f(1)=2 \quad \therefore f(p)=f(q)$
ㄴ． $n=2 k$（ $k$ 는 자연수）일 때
    （i） $k=1$ 이면 $\quad n=2 \cdot 1=2 \quad \therefore f(n)=f(2)=1+f(1)=1+f\left(\frac{n}{2}\right)$
    （ii） $k \geqq 2$ 이면 $n=2 k$ 에서 $n$ 의 약수 중 $n$ 이 아닌 가장 큰 약수는 $k$ 이므로
$$
f(n)=f(2 k)=1+f(k)=1+f\left(\frac{n}{2}\right)
$$
    （i） ，（ii）에서 $\quad f(n)=1+f\left(\frac{n}{2}\right)$

ㄷ．［반례］$n=7$ 이면 $\quad f(7)=2, \quad 1+f\left(\frac{7-1}{2}\right)=1+f(3)=1+1+f(1)=3$

$$
\therefore f(n) \neq 1+f\left(\frac{n-1}{2}\right)
$$

이상에서 옳은 것은 ᄀ，ㄴ이다．
답（2）

---

#### 유제 5-1 `TZ10-15-Y5-1`

##### 문제
한 평면에 서로 다른 $n$ 개의 직선을 그려서 나누어진 영역의 수의 최소값을 $f(n)$ ，최대 값을 $g(n)$ 이라 할 때，다음 〈보기〉의 설명 중 옳은 것을 모두 고르면？
보기
ㄱ．$f(2)=3, g(2)=4$ 이다．
ㄴ．모든 $n$ 에 대하여 $f(n)=n+1$ 이다．
ㄷ．모든 $n$ 에 대하여 $g(n) \leqq f(n+1)$ 이다．
（1）ᄀ
（2）ㄴ
（3）ㄱ，ㄴ
（4）ㄱ，ㄷ
（5）ㄱ，ㄴ，ㄷ

##### 풀이
나누어진 영역의 수가 최소가 되려면 모든 직선들이 서로 평행해야 한다．

![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_065.jpg)
〈그림 1〉

〈그림 1〉로부터 나누어진 영역의 수의 최소값 $f(n)$ 은

$$
f(n)=n+1
$$

한편，나누어진 영역의 수가 최대가 되려면 임의의 두 직 선은 반드시 한 점에서 만나야 하고 어떤 세 직선도 한 점 에서 만나지 않아야 한다．

![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_066.jpg)
〈그림 2〉

〈그림 2〉로부터 나누어진 영역의 수의 최대값 $g(n)$ 은

$$
g(2)=4, g(3)=7, g(4)=11, \cdots
$$

따라서 옳은 것은 ᄀ，ㄴ이다．
답 ③
［참고］〈그림 2〉와 같이 $n$ 개의 직선이 그려져 있는 상태에서 $(n+1)$ 번째 직선이 $n$ 개의 모든 직선과 만나도록 그리면 새 로 생기는 영역의 수는 $n+1$ 이므로

$$
g(n+1)=g(n)+n+1
$$

이 성립한다．

---

### STEP 3. PERFECT EXERCISE

#### 01. `TZ10-15-P01` (단답형)

##### 문제
함수 $f(x)$ 가 다음 두 조건을 만족할 때，$f(88)$ 의 값을 구하시오．
    （가） $f(0)=2$
    （나） 임의의 실수 $x, y$ 에 대하여 $\quad f(x+y)=x+f(y)$

##### 정답
90

##### 신사고 쌤의 KEY POINT
$f(x+y)=x+f(y)$ 에 $y=0$ 을 대입하여 $f(x)$ 를 구한다．

##### 풀이
$f(x+y)=x+f(y)$ 에 $y=0$ 을 대입하면

$$
f(x+0)=x+f(0)
$$

$$
\begin{aligned}
& f(0)=2 \text { 이므로 } \quad f(x)=x+2 \\
& \therefore f(88)=90
\end{aligned}
$$

답 90

[참고] 함수 $f(x)=x+2$ 가 조건 (나)를 만족함을 다음과 같이 확인할 수 있다.

(나) $f(x+y)=x+y+2=x+(y+2)=x+f(y)$

**신사고 쌤의 특별한 별해**

$$
\begin{aligned}
& f(0)=f(-88+88)=-88+f(88)=2 \text { 이므로 } \\
& \quad f(88)=90
\end{aligned}
$$

---

#### 02. `TZ10-15-P02`

##### 문제
양의 실수 전체의 집합에서 정의된 함수 $f(x)$ 가 임의의 양수 $a, b$ 에 대하여 $f(a b)=f(a)+f(b)$ 를 만족할 때，다음 〈보기〉의 설명 중 옳은 것을 모두 고 르면？
보기
ㄱ．$f(1)=0$
ㄴ．$f\left(a^{3}\right)=3 f(a)$
ㄷ．$f(a)+f\left(\frac{1}{a}\right)=0$
（1）ᄂ
（2）ㄱ，ㄴ
（3）ㄱ，ㄷ
（4）ㄴ，ㄷ
（5）ㄱ，ㄴ，ㄷ

##### 정답
⑤

##### 신사고 쌤의 KEY POINT
$f(a b)=f(a)+f(b)$ 에 $a=1$, $b=1$ 을 대입하면 $f(1)$ 의 값이 얻어진다.

##### 풀이
ㄱ. $f(1)=f(1 \times 1)=f(1)+f(1)$
$$
\therefore f(1)=0
$$
    ㄴ. $$
\begin{aligned}
f\left(a^{3}\right) & =f\left(a^{2} \times a\right)=f\left(a^{2}\right)+f(a) \\
& =2 f(a)+f(a)=3 f(a)
\end{aligned}
$$
    ㄷ. $a \times \frac{1}{a}=1$ 이므로 $\quad f(1)=f\left(a \times \frac{1}{a}\right)=f(a)+f\left(\frac{1}{a}\right)=0$
이상에서 옳은 것은 ㄱ, ㄴ, ㄷ이다. 답 ⑤

---

#### 03. `TZ10-15-P03`

##### 문제
실수 전체의 집합에서 정의된 두 함수 $f(x)$ 와 $g(x)$ 에 대하여 함수 $h(x)$ 를
$$
h(x)=\frac{1}{3} f(x)+\frac{2}{3} g(x)
$$
로 정의할 때，다음 〈보기〉의 설명 중 옳은 것을 모두 고르면？
보기 ᄀ．$y=f(x)$ 와 $y=g(x)$ 의 그래프가 어떤 점에서 만나면 $y=h(x)$ 의 그래프도 그 교점을 지난다．
    ㄴ． $y=f(x)$ 와 $y=g(x)$ 의 그래프가 모두 $y$ 축에 대하여 대칭이면 $y=h(x)$ 의 그래프도 $y$ 축에 대하여 대칭이다．
    ㄷ． $y=f(x)$ 와 $y=g(x)$ 가 모두 일대일 대응이면 $y=h(x)$ 도 일대일 대응이다．

（1）ᄀ
（2）ㄱ，ㄴ
（3）ㄱ，ㄷ
（4）ㄴ，ㄷ
（5）ㄱ，ㄴ，ㄷ

##### 정답
②

##### 신사고 쌤의 KEY POINT
함수 $y=f(x)$ 의 그래프가 $y$ 축에 대하여 대칭이면 $f(-x)=f(x)$ 이다.

##### 풀이
ᄀ. $y=f(x), y=g(x)$ 의 그래프가 $x=a$ 인 점에서 만난다고 하면
$$
\begin{aligned}
& f(a)=g(a) \\
& \therefore h(a)=\frac{1}{3} f(a)+\frac{2}{3} g(a)=\frac{1}{3} f(a)+\frac{2}{3} f(a)=f(a)
\end{aligned}
$$
따라서 $y=h(x)$ 의 그래프도 그 교점을 지난다.
    ㄴ. $y=f(x), y=g(x)$ 의 그래프가 $y$ 축에 대하여 대칭이면
$$
\begin{aligned}
& f(-x)=f(x), g(-x)=g(x) \\
& \therefore h(-x)=\frac{1}{3} f(-x)+\frac{2}{3} g(-x) \\
& \quad=\frac{1}{3} f(x)+\frac{2}{3} g(x)=h(x)
\end{aligned}
$$
따라서 $y=h(x)$ 의 그래프도 $y$ 축에 대하여 대칭이다.
    ㄷ. [반례] $f(x)=2 x, g(x)=-x$ 로 놓으면 $y=f(x), y=g(x)$ 는 모 두 일대일 대응이지만 $h(x)=\frac{1}{3} f(x)+\frac{2}{3} g(x)=0$ 이므로 $y=h(x)$ 는 일대일 대응이 아니다.
이상에서 옳은 것은 ㄱ, ㄴ이다. 답 (2)

---

#### 04. `TZ10-15-P04`

##### 문제
실수 전체의 집합 $R$ 에서 $R$ 로의 함수
$$
f(x)=a|x-1|+(2-a) x+a
$$
가 일대일 대응이 되도록 하는 실수 $a$ 의 값의 범위는?
(1) $a<-1$
(2) $-1<a<1$
(3) $0<a<1$
(4) $a<1$
(5) $a<-1$ 또는 $a>1$

##### 정답
④

##### 신사고 쌤의 KEY POINT
일차함수 $f(x)$ 가 일대일 대응이 되려면 $y=f(x)$ 의 그래프가 오른 쪽 위로 향하는 직선이거나 오른쪽 아래로 향하는 직선이어야 한다.

##### 풀이
$f(x)= \begin{cases}2 x & (x \geqq 1) \\ -2(a-1) x+2 a & (x<1)\end{cases}$
$f(x)$ 가 일대일 대응이 되려면
$$
-2(a-1)>0, \quad 2 a<2 \quad \therefore a<1
$$
답 ④

---

#### 05. `TZ10-15-P05`

##### 문제
음이 아닌 정수 $n$ 에 대하여 $n$ 을 5로 나눈 나머지를 $f(n), 10$ 으로 나눈 나 머지를 $g(n)$ 이라 하자. 다음 〈보기〉 중 항상 옳은 것을 모두 고르면?
보
기
ㄱ. $f(f(n))=f(n)$
ㄴ. $g(f(n))=g(n)$
ㄷ. $f(g(n))=f(n)$
① ᄀ
(2) ㄴ
(3) ㄱ, ㄴ
(4) ㄱ, ㄷ
(5) ㄴ, ㄷ

##### 정답
④

##### 신사고 쌤의 KEY POINT
$k$ 로 나눈 나머지가 될 수 있는 수 는 $0,1,2, \cdots, k-1$ 이다.

##### 풀이
ᄀ. $n=5 k+r$ (단, $k$ 는 음이 아닌 정수, $r=0,1,2,3,4$ )로 놓으면
$$
\begin{aligned}
& f(n)=r, f(f(n))=f(r)=r \\
& \therefore f(f(n))=f(n)
\end{aligned}
$$
    ㄴ. [반례] $n=6$ 일 때, $f(6)=1$ 이므로
$$
g(f(6))=g(1)=1, g(6)=6
$$

$$
\therefore g(f(n)) \neq g(n)
$$
ᄃ. $n=10 k+s$ (단, $k$ 는 음이 아닌 정수, $s=0,1,2, \cdots, 9$ )로 놓으면
$$
\begin{aligned}
& f(g(n))=f(s) \\
& f(n)=f(10 k+s)=f(5 \times 2 k+s)=f(s) \\
& \therefore f(g(n))=f(n)
\end{aligned}
$$
이상에서 옳은 것은 ᄀ, ㄷ이다. 답 ④

---

#### 06. `TZ10-15-P06` (단답형)

##### 문제
정수 전체의 집합 $Z$ 에 대하여 함수 $f: Z \longrightarrow Z$ 를
$$
f(n)= \begin{cases}n+3 & (n \text { 이 홀수 }) \\ \frac{n}{2} & (n \text { 이 짝수 })\end{cases}
$$
으로 정의할 때, $f(f(f(k)))=27$ 을 만족하는 홀수 $k$ 의 값을 구하시오.

##### 정답
105

##### 신사고 쌤의 KEY POINT
$n$ 이 짝수이면 $f(n)=\frac{n}{2}$ 이다. 이 때, $\frac{n}{2}$ 이 홀수인 경우와 짝수인 경우로 나누어 생각한다.

##### 풀이
$k$ 가 홀수이므로 $f(k)=k+3$ 이고, 이 때 $k+3$ 은 짝수이므로
$$
f(f(k))=f(k+3)==\frac{k+3}{2}
$$
    (i) $\frac{k+3}{2}$ 이 홀수이면
$$
27=f(f(f(k)))=f\left(\frac{k+3}{2}\right)=\frac{k+3}{2}+3 \quad \therefore k=45
$$
그런데 $\frac{k+3}{2}=\frac{45+3}{2}=24$ 에서 $\frac{k+3}{2}$ 이 짝수이므로 모순이다.
    (ii) $\frac{k+3}{2}$ 이 짝수이면
$$
27=f(f(f(k)))=f\left(\frac{k+3}{2}\right)=\frac{k+3}{4} \quad \therefore k=105
$$
    (i) , (ii)에 의하여 $\quad k=105$ 답 105

---

#### 07. `TZ10-15-P07`

##### 문제
오른쪽 그림은 함수 $y=f(x)$ 의 그
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_120.jpg)
래프이다. 이 때, 함수 $y=f(f(x+2))-4$ 의 그래프가 $x$ 축과 만나는 점의 개수와 그 $x$ 좌표 의 합을 순서대로 나열하면?
(단, $x<2$ 또는 $x>19$ 일 때, $f(x)<0$ 이다.)
(1) 2, 20
(2) 2,22
(3) 3,20
(4) 4, 42
(5) 4,50

##### 정답
①

##### 신사고 쌤의 KEY POINT
$f(x+2)=t$ 로 놓고 조건을 만족 하는 $t$ 의 값을 구한다.

##### 풀이
$y=f(f(x+2))-4$ 에서 $f(x+2)=t(t \leqq 6)$ 라 하면
$$
f(t)-4=0 \quad \therefore t=6,11,15,17
$$
이 때, $t \leqq 6$ 이므로 $\quad t=6$
즉, $f(x+2)=6$ 이므로 주어진 그래프에서
$$
\begin{aligned}
& x+2=8 \text { 또는 } x+2=16 \\
& \therefore x=6 \text { 또는 } x=14
\end{aligned}
$$
따라서 $x$ 축과 2개의 점에서 만나고, 그 $x$ 좌표의 합은 20이다.
답 ①

---

#### 08. `TZ10-15-P08`

##### 문제
집합 $X=\{-1,0,1\}$ 에 대하여 $X$ 에서 $X$ 로의 함수 중 그 그래프가 원점에 대하여 대칭인 함수를 $f$ 라 한다. 다음 〈보기〉의 설명 중 옳은 것을 모두 고르면?
보기 ᄀ. $X$ 의 모든 원소에 대하여 $f(-x)=f(x)$ 이다.
ㄴ. 함수 $f$ 의 개수는 3개이다.
ㄷ. 함수 $f$ 는 역함수를 갖는다.
(1) ᄀ
(2) ㄴ
(3) ᄃ
(4) ㄱ, ㄴ
(5) ㄴ, ㄷ

##### 정답
②

##### 신사고 쌤의 KEY POINT
함수 $f(x)$ 가 역함수를 가지려면 $f(x)$ 가 일대일 대응이어야 한다.

##### 풀이
ㄱ. 함수 $f$ 의 그래프가 원점에 대하여 대칭이므로
$$
f(-x)=-f(x)
$$
    ㄴ. 조건을 만족하는 함수 $f$ 는 다음의 세 가지가 있다.

    (i) $f(-1)=-1, f(0)=0, f(1)=1$
    (ii) $f(-1)=0, f(0)=0, f(1)=0$
    (iii) $f(-1)=1, f(0)=0, f(1)=-1$

ㄷ. 위의 ㄴ 에서 (ii)는 일대일 대응이 아니므로 역함수를 갖지 않는다. 이상에서 옳은 것은 ㄴ이다. 답 ②

---

#### 09. `TZ10-15-P09`

##### 문제
$x \geqq 0$ 에서 함수 $f(x)$ 를
$f(x)=[3 x]-[5 x]$ (단, $[x]$ 는 $x$ 보다 크지 않은 최대의 정수) 로 정의하자. $f(x)=0$ 을 만족하는 $x$ 의 집합이
$$
\{x \mid a \leqq x<b \text { 또는 } c \leqq x<d\}
$$
일 때, 상수 $a, b, c, d$ 의 합 $a+b+c+d$ 의 값을 구하시오. [8점]

##### 정답
$\frac{14}{15}$

##### 신사고 쌤의 KEY POINT
$[x]$ 는 정수이므로 $[3 x]$ 와 $[5 x]$ 가 취할 수 있는 정수의 값을 각 각 조사해 본다.

##### 풀이
$f(x)=0$ 에서 $\quad[3 x]=[5 x]$
    (i) $[3 x]=[5 x]=0$ 일 때,
$$
0 \leqq 3 x<1 \text { 이고 } 0 \leqq 5 x<1 \text { 이므로 } \quad 0 \leqq x<\frac{1}{3} \text { 이고 } 0 \leqq x<\frac{1}{5}
$$

$$
\therefore 0 \leqq x<\frac{1}{5}
$$
2점
    (ii) $[3 x]=[5 x]=1$ 일 때,
$1 \leqq 3 x<2$ 이고 $1 \leqq 5 x<2$ 이므로
$$
\begin{aligned}
& \frac{1}{3} \leqq x<\frac{2}{3} \text { 이고 } \frac{1}{5} \leqq x<\frac{2}{5} \\
& \therefore \frac{1}{3} \leqq x<\frac{2}{5} \quad \cdots \cdots \text { 2점 }
\end{aligned}
$$
2점
    (iii) $[3 x]=[5 x] \geqq 2$ 를 만족하는 $x$ 의 값은 존재하지 않는다. ⋯⋯ 2점
이상에서 $f(x)=0$ 을 만족하는 $x$ 의 값의 범위는
$$
\begin{aligned}
& 0 \leqq x<\frac{1}{5} \text { 또는 } \frac{1}{3} \leqq x<\frac{2}{5} \\
& \therefore a+b+c+d=0+\frac{1}{5}+\frac{1}{3}+\frac{2}{5}=\frac{14}{15}
\end{aligned}
$$
1점
답 $\frac{14}{15}$

---

#### 10. `TZ10-15-P10`

##### 문제
두함수 $f(x)=x+1, g(x)=-x+5$ 에 대하여 함수 $h(x)$ 를 $h(x)=(g \circ f)(x)$ 로 정의하고
$h \circ h=h^{2}, h \circ h^{2}=h^{3}, \cdots, h \circ h^{n}=h^{n+1}(n$ 은 자연수 $)$ 이라 할 때, $h^{19}(1)$ 의 값을 구하시오. [6점]

##### 정답
3

##### 신사고 쌤의 KEY POINT
$g$ 와 $f$ 의 합성함수 $h$ 를 구한 후 $h(1), h^{2}(1), h^{3}(1), \cdots$ 의 값의 규칙을 알아본다.

##### 풀이
$f(x)=x+1, g(x)=-x+5$ 에 대하여
$$
\begin{aligned}
h(x) & =(g \circ f)(x)=g(f(x))=g(x+1) \\
& =-(x+1)+5=-x+4
\end{aligned}
$$
3점
$$
\therefore \begin{aligned}
& h(1)=3 \\
& h^{2}(1)=(h \circ h)(1)=h(h(1))=h(3)=1 \\
& h^{3}(1)=\left(h \circ h^{2}\right)(1)=h\left(h^{2}(1)\right)=h(1)=3 \\
& \quad \vdots
\end{aligned}
$$
즉, $h^{2 n+1}(1)=3, h^{2 n}(1)=1$ 이므로
$$
h^{19}(1)=h(1)=3
$$
3점
답 3

---

#### 11. `TZ10-15-P11`

##### 문제
실수 전체의 집합에서 정의된 두 함수 $f(x)=2 x-1, g(x)=p x+q$ 가 있다. 임의의 실수 $x$ 에 대하여
$$
(f \circ g)(x)=(g \circ f)(x)
$$
가 성립할 때, 함수 $y=g(x)$ 의 그래프가 항상 지나는 점의 $x$ 좌표와 $y$ 좌표의 곱을 구하시오. [8점]

##### 정답
1

##### 신사고 쌤의 KEY POINT
임의의 실수 $x$ 에 대하여
$$
(f \circ g)(x)=(g \circ f)(x)
$$
가 성립하므로 위의 식은 $x$ 에 대 한 항등식이다.

##### 풀이
$f(x)=2 x-1, g(x)=p x+q$ 에 대하여
$$
\begin{aligned}
& (f \circ g)(x)=f(g(x))=2(p x+q)-1=2 p x+2 q-1 \\
& (g \circ f)(x)=g(f(x))=p(2 x-1)+q=2 p x-p+q
\end{aligned}
$$
2점
$(f \circ g)(x)=(g \circ f)(x)$ 이므로
$$
2 p x+2 q-1=2 p x-p+q
$$
이 등식이 임의의 실수 $x$ 에 대하여 성립하므로
$$
\begin{aligned}
& 2 q-1=-p+q \\
& \therefore q=1-p \quad \cdots \cdots \text { 2점 }
\end{aligned}
$$
따라서 함수 $y=g(x)=p x+(1-p)$ 이므로
$$
p(x-1)+(1-y)=0
$$
(ㄱ)이 $p$ 의 값에 관계없이 항상 성립하려면
$$
\begin{aligned}
& x-1=0,1-y=0 \\
& \therefore x=1, y=1
\end{aligned} .
$$
2점
따라서 함수 $y=g(x)$ 의 그래프가 항상 지나는 점의 좌표는 $(1,1)$ 이므 로 구하는 $x$ 좌표와 $y$ 좌표의 곱은 1 이다. 2점
답 1

---

## 16 이차함수의 활용

### 핵심 개념 정리 (TEXT ZIP)

1 이차함수의 최대 • 최소
정의역이 $\{x \mid \alpha \leqq x \leqq \beta\}$ 인 이차함수 $f(x)=a(x-m)^{2}+n$ 에 대하여

(1) $\alpha \leqq m \leqq \beta$ 는다.
(2) $m<\alpha$ 또는 $m>\beta$ ${ }^{\text {(2) }}$ 이면 함수값 $f(\alpha), f(\beta)$ 중에서 최대값과 최소값을 갖 는다.

2 이차함수의 그래프와 직선의 위치 관계
이차함수 $y=a x^{2}+b x+c$ 의 그래프와 직선
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_121.jpg)
$y=m x+n$ 의 위치 관계는 이차방정식 $a x^{2}+(b-m) x+(c-n)=0$ 의 판별식을 $D$ 라 하면

(1) $D>0 \Longleftrightarrow$ 서로 다른 두 점에서 만난다.
(2) $D=0 \Longleftrightarrow$ 한 점에서 만난다 (접한다).
(3) $D<0 \Longleftrightarrow$ 만나지 않는다.

3 이차함수의 그래프와 이차부등식의 관계
이차방정식 $a x^{2}+b x+c=0(a>0)$ 의 두 근을 $\alpha, \beta(\alpha \leqq \beta)$, 판별식을 $D=b^{2}-4 a c$ 라 하면

| 판별식 | $D>0$ | $D=0$ | $D<0$ |
| :--- | :--- | :--- | :--- |
| $y=a x^{2}+b x+c$ <br> 의 그래프 | ![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_122.jpg) | ![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_123.jpg) | ![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_124.jpg) |
| $a x^{2}+b x+c=0$ 의 해 | 2개 | 1개 | 없다. |
| $a x^{2}+b x+c>0$ 의 해 | $x<\alpha$ 또는 $x>\beta$ | $x \neq \alpha$ 인 모든 실수 | 모든 실수 ${ }^{(3)}$ |
| $a x^{2}+b x+c<0$ 의 해 | $\alpha<x<\beta$ | 없다. | 없다. |

(1) $a>0$ 일 때
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_125.jpg)
(2) $a>0$ 일 때
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_126.jpg)
(3) 이차방정식 $a x^{2}+b x+c=0$ 의 판별식을 $D=b^{2}-4 a c$ 라 할 때
(1) 모든 실수 $x$ 에 대하여
$$
\begin{aligned}
& a x^{2}+b x+c>0 \\
& \Longleftrightarrow a>0, D<0
\end{aligned}
$$
(2) 모든 실수 $x$ 에 대하여
$$
\begin{aligned}
& a x^{2}+b x+c<0 \\
& \Longleftrightarrow a<0, D<0
\end{aligned}
$$

문제 해결을 위한 교과서 뛰어넘기

이차방정식의 근의 분리
이차방정식 $a x^{2}+b x+c=0(a>0)$ 에서 $f(x)=a x^{2}+b x+c, D=b^{2}-4 a c$ 라 할 때

(1) 두 근이 모두 $p$ 보다 크다. $\Longleftrightarrow D \geqq 0, f(p)>0,-\frac{b}{2 a}>p$
(2) 두 근이 모두 $p$ 보다 작다. $\Longleftrightarrow D \geqq 0, f(p)>0,-\frac{b}{2 a}<p$
(3) 두 근 사이에 $p$ 가 있다. $\Longleftrightarrow f(p)<0$
(4) 두 근이 모두 $p, q$ 사이에 있다. $\Longleftrightarrow D \geqq 0, f(p)>0, f(q)>0, p<-\frac{b}{2 a}<q$

### STEP 1. WARMING UP

#### 001. `TZ10-16-W01` — 이차함수의 최대 • 최소

##### 문제
$x^{2}+5 x+y^{2}=-4$ 를 만족하는 $x, y$ 에 대하여 $x+3-y^{2}$ 의 최대값과 최소값을 각각 $M, m$ 이라 할 때，$M^{2}+m^{2}$ 의 값을 구하시오．

##### 풀이
$x^{2}+5 x+y^{2}=-4$ 에서
$$
y^{2}=-x^{2}-5 x-4
$$
$y$ 가 실수이므로 $\quad-x^{2}-5 x-4 \geqq 0$
$$
\begin{aligned}
& x^{2}+5 x+4 \leqq 0, \quad(x+4)(x+1) \leqq 0 \\
& \therefore-4 \leqq x \leqq-1
\end{aligned}
$$
（ㄱ）을 $x+3-y^{2}$ 에 대입하면
$$
\begin{aligned}
x+3-y^{2} & =x+3-\left(-x^{2}-5 x-4\right) \\
& =x^{2}+6 x+7 \\
& =(x+3)^{2}-2
\end{aligned}
$$
$f(x)=(x+3)^{2}-2$ 로 놓
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_067.jpg)
으면 $-4 \leqq x \leqq-1$ 에서 함수 $y=f(x)$ 의 그래프는 오른쪽 그림과 같으므로 $x=-1$ 일 때 최대값이 2， $x=-3$ 일 때 최소값이 -2 이다．
$$
\therefore M^{2}+m^{2}=2^{2}+(-2)^{2}=8
$$
답 8

---

#### 002. `TZ10-16-W02` — 이차함수의 그래프와 직선의 위치 관계

##### 문제
직선 $y=-2 x+2$ 에 접하는 이차함수 $y=x^{2}+a x+b$ 의 그래프가 $x$ 축과 만나는 두 점 사이의 거리가 4 일 때，상수 $a$ 의 값을 구하시오．

##### 풀이
직선 $y=-2 x+2$ 와 이차함수 $y=x^{2}+a x+b$ 의 그 래프가 서로 접하므로
$$
\begin{aligned}
& -2 x+2=x^{2}+a x+b \\
& x^{2}+(a+2) x+(b-2)=0
\end{aligned}
$$
이 방정식의 판별식을 $D$ 라 하면
$$
\begin{aligned}
& D=(a+2)^{2}-4(b-2)=0 \\
& \therefore a^{2}+4 a-4 b+12=0
\end{aligned}
$$
함수 $y=x^{2}+a x+b$ 의 그래프와 $x$ 축과의 교점의 $x$ 좌표를 $\alpha, \beta$ 라 하면 이차방정식 $x^{2}+a x+b=0$ 의 두 근이 $\alpha, \beta$ 이므로 근과 계수의 관계에 의하여
$$
\alpha+\beta=-a, \alpha \beta=b
$$
$|\alpha-\beta|=4$ 이므로 $\quad(\alpha-\beta)^{2}=16$
즉，$(\alpha+\beta)^{2}-4 \alpha \beta=16$ 에서
$$
a^{2}-4 b=16
$$
이 식을（ㄱ）에 대입하면
$$
16+4 a+12=0 \quad \therefore a=-7
$$
답－7

---

#### 003. `TZ10-16-W03` — 이차함수의 그래프와 이차부등식의 관계

##### 문제
오른쪽 〈그림2〉의 이차함수의 그래프는〈그림1〉의 이차함수의 그래프를 $y$ 축의 방향으로 3 만큼 평행이동한 것이다．〈그림 2〉에서 $\triangle ABC$ 의 넓이는？
（1） 6
（2） 8
（3） 10
（4） 12
（4） 16

![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_127.jpg)
〈그림 1〉

![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_128.jpg)
〈그림 2〉

##### 풀이
〈그림 1〉의 이차함수의 식을 $y=a(x-3)^{2}+1$ 로 놓 으면 그래프가 점 $(4,0)$ 을 지나므로
$$
\begin{aligned}
& 0=a+1 \quad \therefore a=-1 \\
& \therefore y=-(x-3)^{2}+1
\end{aligned}
$$
〈그림 2〉의 이차함수의 그래
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_068.jpg)
프는（ㄱ）의 그래프를 $y$ 축의 방향으로 3만큼 평행이동 한 것이므로
$$
y=-(x-3)^{2}+4
$$
（ㄴ）의 그래프가 $x$ 축과 만나는 점의 $x$ 좌표는
$$
\begin{aligned}
& -(x-3)^{2}+4=0 \quad \therefore x=1 \text { 또는 } x=5 \\
& \therefore \triangle ABC=\frac{1}{2} \times 4 \times 4=8
\end{aligned}
$$
답 ②

---

#### 004. `TZ10-16-W04` — 이차함수의 그래프와 이차부등식의 관계

##### 문제
모든 실수 $x$ 에 대하여 $x^{2}+m x+(m+3)>0$ 이 성립하도록 하는 정수 $m$ 의 개수는？
（1） 3
（2） 4
（3） 5
（4） 6
（5） 7

##### 풀이
주어진 부등식이 모든 실수 $x$ 에 대하여 성립하려면 이차함수 $y=x^{2}+m x+(m+3)$ 의 그래프가 항상 $x$ 축보다 위에 있어야 한다．
이차방정식 $x^{2}+m x+(m+3)=0$ 의 판별식을 $D$ 라 하면
$$
\begin{aligned}
& D=m^{2}-4(m+3)<0 \\
& (m+2)(m-6)<0 \quad \therefore-2<m<6
\end{aligned}
$$
따라서 정수 $m$ 은 $-1,0,1,2,3,4,5$ 의 7 개이다．
답 ⑤

---

#### 005. `TZ10-16-W05` — 이차방정식의 근의 분리

##### 문제
직선 $y=x+1$ 이 포물선 $y=x^{2}-a x+3$ 과 만나는 두 점을 $A , B$ 라 할 때，선분 AB 위에 점（1，2）가 존재하도록 하는 상수 $a$ 의 값의 범위는？
（단，점 A，B의 $x$ 좌표는 1이 아니다．）
（1）$a<0$
（2）$a<1$
（3）$a<2$
（4）$a>1$
（5）$a>2$

##### 풀이
직선 $y=x+1$ 과 포물선
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_069.jpg)
$y=x^{2}-a x+3$ 의 교점의 $x$ 좌표는 이차방정식
$$
x^{2}-a x+3=x+1
$$
즉，$x^{2}-(a+1) x+2=0$ 의 두 근과 같다．
$f(x)=x^{2}-(a+1) x+2$ 로 놓고，$f(x)=0$ 의 두 근 을 $\alpha, \beta$ 라 하면 $\alpha<1<\beta$ 이어야 하므로
$$
\begin{aligned}
& f(1)=1-(a+1)+2<0 \\
& \therefore a>2
\end{aligned}
$$
답 ⑤

---

### STEP 2. MAIN TRAINING

#### 예제 1 이차함수의 그래프와 부등식의 영역 `TZ10-16-E1`

이차함수 $f(x)=x^{2}+a x+b(a, b$ 는 실수)의 그래프가 다음 두 조건을 만족한다고 한다.
(가) $y=f(x)$ 의 그래프와 $y=2 x^{2}+1$ 의 그래프의 교점의 개수는 0 또는 1 이다.
(나) $y=f(x)$ 의 그래프의 꼭지점은 부등식 $y \geqq x$ 의 영역에 속한다.
$y=f(x)$ 의 그래프의 꼭지점의 $x$ 좌표가 최대일 때, 상수 $a, b$ 의 합 $a+b$ 의 값을 구하시오.
|구하는것은| 꼭지점의 $x$ 좌표가 최대일 때의 상수 $a, b$ 의 합 $a+b$ 의 값
|주어진조건|
(1) 두 포물선의 교점의 개수
(2) 꼭지점이 속하는 영역
| 알고 있는 것 | 이차방정식 $a x^{2}+b x+c=0$ 이 중근 또는 허근을 가질 때

$$
b^{2}-4 a c \leqq 0
$$

(가)에 의하여 이차방정식 $x^{2}+a x+b=2 x^{2}+1$, 즉 $x^{2}-a x+1-b=0$ 의 판별식을 $D$ 라 하면

$$
D=a^{2}-4(1-b) \leqq 0
$$

$$
b \leqq-\frac{1}{4} a^{2}+1
$$

또, $f(x)=\left(x+\frac{1}{2} a\right)^{2}+b-\frac{1}{4} a^{2}$ 에서 $y=f(x)$ 의 그래프의 꼭지점의 좌표는 $\left(-\frac{1}{2} a, b-\frac{1}{4} a^{2}\right)$ 이므로 (나)에 의하여

$$
b-\frac{1}{4} a^{2} \geqq-\frac{1}{2} a \quad \therefore b \geqq \frac{1}{4} a^{2}-\frac{1}{2} a
$$

(ㄱ), (ㄴ)에서 두 조건 (가), (나)를 만족하는
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_129.jpg)
점 $(a, b)$ 가 존재하는 영역은 오른쪽 그 림의 어두운 부분(경계선 포함)과 같으므 로 $y=f(x)$ 의 그래프의 꼭지점의 $x$ 좌표 $-\frac{1}{2} a$ 가 최대이려면 $a$ 가 최소이어야 한다.

$$
\therefore a+b=-1+\frac{3}{4}=-\frac{1}{4}
$$

답 $-\frac{1}{4}$

---

#### 유제 1-1 `TZ10-16-Y1-1`

##### 문제
오른쪽 그림과 같이 한 변의 길이가 4 인 정사각형 ABCD 의 내부에 이차함수의 그래프의 일부를 나타내면 이 그래프는 변 AD와 점 P에서 접하고, 점 B와 변 CD 위의 점 Q를 지난다. 선분CQ 의 길이가 3 일 때, 선분 AP 의 길이를 구하시오.![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_130.jpg)

##### 풀이
오른쪽 그림과
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_070.jpg) 같이 점 B 가 원점에 오도록 하여 정사각형 ABCD 를 좌 표평면 위에 올려 놓고，이 차함수의 그래프의 꼭지점 을 $P (b, 4)$ 라 하면 주어진

이차함수는

$$
y=a(x-b)^{2}+4
$$

로 놓을 수 있다. 이 함수의 그래프가 두 점 (0, 0)과 $(4,3)$ 을 지나므로

$$
0=a b^{2}+4
$$

$$
3=a(4-b)^{2}+4
$$

(ㄱ)에서 $a=-\frac{4}{b^{2}}$ 를 (ㄴ)에 대입하여 정리하면

$$
3 b^{2}-32 b+64=0, \quad(b-8)(3 b-8)=0
$$

$0<b<4$ 이므로 $\quad b=\frac{8}{3}$
따라서 선분 AP의 길이는 $\frac{8}{3}$ 이다. 답 $\frac{8}{3}$

---

#### 예제 2 이차함수의 그래프와 이차부등식의 관계 `TZ10-16-E2`

두 함수 $f(x), g(x)$ 가

$$
f(x)=x^{2}-x-6, g(x)=x^{2}-a x+4
$$

일 때, 모든 실수 $x$ 에 대하여 $(f \circ g)(x) \geqq 0$ 이 성립하도록 하는 실수 $a$ 의 값의 범위는?
(1) $a \leqq-1$ 또는 $a \geqq 1$
(2) $-1 \leqq a \leqq 3$
(3) $a \leqq-2$ 또는 $a \geqq 2$
(4) $-2 \leqq a \leqq 2$
(5) $-4 \leqq a \leqq 4$
|구하는것은| 모든 실수 $x$ 에 대하여 부등식이 성립하도록 하는 $a$ 의 값의 범위
| 주어 진조건| 두 이차함수 $f(x)$ 와 $g(x)$
| 알고 있는 것 | 모든 $x$ 에 대하여 이차방정식 $a x^{2}+b x+c \geqq 0$ 이 항상 성립할 조건은 $\quad a>0, b^{2}-4 a c \leqq 0$

$$
\begin{aligned}
& f(x)=x^{2}-x-6=(x+2)(x-3), g(x)=x^{2}-a x+4 \text { 에 대하여 } \\
& \quad(f \circ g)(x)=f(g(x))=\{g(x)+2\}\{g(x)-3\} \geqq 0 \\
& \quad \therefore g(x) \leqq-2 \text { 또는 } g(x) \geqq 3
\end{aligned}
$$

(i) $g(x) \leqq-2$ 에서 $\quad x^{2}-a x+4 \leqq-2, \quad x^{2}-a x+6 \leqq 0$
$h(x)=x^{2}-a x+6$ 의 그래프는 아래로 볼록한 포물선이므로 모든 실 수 $x$ 에 대하여 $h(x) \leqq 0$ 일 수 없다.
(ii) $g(x) \geqq 3$ 에서 $\quad x^{2}-a x+4 \geqq 3, \quad x^{2}-a x+1 \geqq 0$
이 식이 모든 실수 $x$ 에 대하여 성립하려면 이차방정식 $x^{2}-a x+1=0$ 의 판별식 $D$ 에 대하여
$$
D=a^{2}-4 \leqq 0 \quad \therefore-2 \leqq a \leqq 2
$$
(i), (ii)에서 구하는 $a$ 의 값의 범위는
$$
-2 \leqq a \leqq 2
$$
답 ④
부등식 $a x^{2}+b x+c \geqq 0$ 이 모든 실수 $x$ 에 대하여 성립 할 조건은
(i) $a=0, b=0, c \geqq 0$
(ii) $a>0, D=b^{2}-4 a c \leqq 0$

---

#### 유제 2-1 `TZ10-16-Y2-1`

##### 문제
이차함수 $y=a x^{2}+b x+c$ 의 그래프와 두 직선 $y=p x+q$,$y=m x+n$ 이 오른쪽 그림과 같을 때, 연립부등식 $\left\{\begin{array}{l}a x^{2}+b x+c<p x+q \\ a x^{2}+b x+c>m x+n\end{array}\right.$ 의 해는?
(1) $\alpha<x<\beta$
(2) $\alpha<x<\gamma$
(3) $\beta<x<\gamma$
(4) $\beta<x<\delta$
(5) $\gamma<x<\delta$

##### 풀이
주어진 그래프에서
부등식 $a x^{2}+b x+c<p x+q$ 의 해는

$$
\beta<x<\delta
$$

부등식 $a x^{2}+b x+c>m x+n$ 의 해는

$$
x<\alpha \text { 또는 } x<\gamma
$$

따라서 연립부등식의 해는

$$
\gamma<x<\delta
$$

---

#### 예제 3 이차함수의 최대값과 최소값의 활용 `TZ10-16-E3`

일정한 속력으로 북쪽으로 항해하고 있는 배 A 는 바다 위의 부표가 있는 지점을 오전 10시에 통과하여 계속 항해하였고, 배 A의 2배의 속력으로 동쪽으로 항해하고 있는 배 B는 부표가 있는 지점을 같은 날 정오에 통과하여 계속 항해하였다. 두 배 $A , B$ 사이의 거리가 최소일 때의 시각은?
(1) 9 시 30 분
(2) 10 시 48 분
(3) 11 시 36 분
(4) 12 시 16 분
(5) 13시

(7) |구하는것은| 두 배 사이의 거리가 최소일 때의 시각
(x) |주어진조건|
(1) 두 배의 항해 방향과 속력의 비
(2) 두 배가 부표를 지난 시각
(O) |알고있는것| $a>0$ 일 때, 이차함수 $y=a(x-m)^{2}+n$ 은 $x=m$ 에서 최소값 $n$ 을 갖는다.
풀 배 A 의 속력을 시속 $v$ 라 하면 배 B 의 속력은 시
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_131.jpg)
속 $2 v$ 이다. 오른쪽 그림과 같이 부표의 위치를 원 점으로 하는 좌표평면 위에 (12 + $t$ )시일 때의 두 배 A, B의 위치를 나타내면
$$
\begin{aligned}
& A(0,(2+t) v), B(2 v t, 0) \\
& \overline{AB}^{2}=4 v^{2} t^{2}+(2+t)^{2} v^{2} \\
&=v^{2}\left(5 t^{2}+4 t+4\right) \\
&=v^{2}\left\{5\left(t+\frac{2}{5}\right)^{2}+\frac{16}{5}\right\}
\end{aligned}
$$

이 때, 두 배 $A , B$ 사이의 거리는 선분 AB 의 길이이고, $\overline{ AB }^{2}$ 이 최소일 때 선분 AB 의 길이도 최소이므로 $t=-\frac{2}{5}$ 일 때 두 배 A, B 사이의 거 리가 최소이다.
$\frac{2}{5}($ 시간 $)=\frac{2}{5} \cdot 60$ (분) $=24$ (분)이므로 구하는 시각은 11 시 36 분이다.
답 ③
완전제곱꼴로 변형한 이차함 수 $y=a(x-m)^{2}+n$ 은

(i) $a>0$ 이면 $x=m$ 에서 최 소값 $n$ 을 갖는다.
(ii) $a<0$ 이면 $x=m$ 에서 최 대값 $n$ 을 갖는다.

---

#### 유제 3-1 `TZ10-16-Y3-1`

##### 문제
어떤 상품의 단가 $x$ 원과 하루 판매량 $y$ 개 사이의 관계를 그래프로
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_132.jpg) 나타내면 오른쪽 그림과 같은 선분이 된다. 이 상품의 단가가 150 원 일 때는 하루에 1000 개가 판매되었고, 250 원일 때는 하루에 600 개 가 판매되었다고 할 때, 하루 매출액이 최대가 되도록 하는 단가는?
(1) 160 원
(2) 180 원
(3) 200 원
(4) 220 원
(5) 240 원

##### 풀이
주어진 그림의 직선의 방정식을 $y=a x+b$ 로 놓으면 직선이 두 점 (150, 1000), (250, 600)을 지 나므로

$$
150 a+b=1000,250 a+b=600
$$

두 식을 연립하여 풀면 $\quad a=-4, b=1600$

$$
\therefore y=-4 x+1600
$$

하루 매출액을 $Y$ 라 하면

$$
\begin{aligned}
Y & =x y=x(-4 x+1600)=-4 x^{2}+1600 x \\
& =-4(x-200)^{2}+160000
\end{aligned}
$$

따라서 하루 매출액이 최대가 되는 단가는 200 원이고, 최대 매출액은 16 만 원이다.

답 ③

---

#### 예제 4 이차함수의 활용 `TZ10-16-E4`

$A , B$ 두 사람이 오른쪽 그림과 같은 공원의 산책로를 따라 같은 방향으로 걸어가고
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_133.jpg)
있다. 같은 지점에서 동시에 출발하여 $A , B$ 가 $t$ 분 동안 걸은 거리가 각각 $\left(t^{2}+10 t\right) m , 30 t m$ 일 때, 출발한 후 30분 동안 두 사람이 만나는 총 횟수는? (단, 산책로의 둘레의 길이는 50 m 이다.)
(1) 7
(2) 8
(3) 9
(4) 10
(5) 11
(ㄱ) |구하는것은| 출발한 후 30 분 동안 두 사람이 만나는 횟수

(ㅈ) |주어진조건| ① 두 사람이 같은 방향으로 걷고 있다. ② $t$ 분 동안 두 사람이 각각 걸은 거리
0 | 알고 있는 것 $|~ y=|f(x)|$ 의 그래프는 $y=f(x)$ 의 그래프를 그린 후 $y \geqq 0$ 인 부분은 그대로 두고 $y<0$ 인 부분은 $x$ 축에 대하여 대칭이동한다.
풀 두 사람이 걸은 거리의 차를 $f(t)$ 라 하면
$$
\begin{aligned}
f(t) & =\left|t^{2}+10 t-30 t\right|=\left|t^{2}-20 t\right| \\
& =\left|(t-10)^{2}-100\right|
\end{aligned}
$$
이 때, 산책로의 둘레의 길이가 50 m 이고, 같은 방향으로 달리므로 두 사 람이 만나는 경우는 $f(t)$ 가 50 의 배수일 때이다.
$$
\therefore\left|(t-10)^{2}-100\right|=50 k(k=0,1,2, \cdots)
$$
$0<t \leqq 30$ 에서 $y=f(t)$ 의 그래프가 오른쪽 그
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_134.jpg) 림과 같으므로
    (i) $k=0$ 일 때 만나는 횟수는 1 회이다.
    (ii) $k=1$ 일 때 만나는 횟수는 3회이다.
    (iii) $k=2$ 일 때 만나는 횟수는 2 회이다.
    (iv) $k=3,4,5,6$ 일 때 만나는 횟수는 각각 1 회 씩 모두 4회이다.
따라서 출발한 후 30 분 동안 두 사람이 만나는 총 횟수는 10 이다.
답 ④

둘레의 길이가 $a$ 인 코스 위 에서 이동아는 두 사람이 만 나는 경우는 다음과 같다.

(i) 서로 같은 방향이면 두 사 람이 움직인 거리의 차가 $a$ 의 배수일 때만난다.
(ii) 서로 반대 방항이면 두 사 람이 움직인 거리의 합이 $a$ 의 배수일 때만난다.

---

#### 유제 4-1 `TZ10-16-Y4-1`

##### 문제
트랙의 길이가 200 m 인 운동장에서 $A , B$ 두 사람이 서로반대편에서 동시에 출발하여 같은 방향으로 달린다. A, B가$t$ 분 동안 달린 거리가 각각 $\left(2 t^{2}+60 t\right) m , 180 t m$ 일 때, 출![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_135.jpg)
발한 후 50 분 동안 두 사람이 만나는 총 횟수를 구하시오.

##### 풀이
트랙 위에서 두 사람의 거리의 차를 $f(t)$ 라 하면 출발 전에 A가 B보다 100 m 앞에 있으므로

$$
\begin{aligned}
f(t) & =\left|2 t^{2}+60 t+100-180 t\right| \\
& =\left|2 t^{2}-120 t+100\right| \\
& =\left|2(t-30)^{2}-1700\right|
\end{aligned}
$$

이 때, 운동장 트랙의 길이가 200 m 이므로 두 사람이 만 나는 경우는 $f(t)$ 가 200의 배수일 때이다.

$$
\therefore\left|2(t-30)^{2}-1700\right|=200 k(k=0,1,2, \cdots)
$$

$0<t \leqq 50$ 에서 $y=f(t)$ 의 그
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_071.jpg) 래프가 오른쪽 그림과 같으므 로 $k=0,1,2,3,4$ 일 때는 각각 1회씩 만나고 $k=5,6$, 7, 8일 때는 각각 2회씩 만난 다.
따라서 50 분 동안 만나는 총 횟수는 13 이다.
답 13

---

### STEP 3. PERFECT EXERCISE

#### 01. `TZ10-16-P01`

##### 문제
이차함수 $f(x)$ 에 대하여 $2 f(x)+f(1-x)=3 x^{2}$ 이 성립할 때, 다음 〈보기〉 의 설명 중 옳은 것을 모두 고르면?
보
기
ㄱ. $f(0)=-1$
ㄴ. $f(x)$ 의 최소값은 3 이다.
ㄷ. 모든 실수 $x$ 에 대하여 $f(x)=f(-2-x)$ 이다.
(1) ᄀ
(2) ᄃ
(3) ㄱ, ㄴ
(4) ㄱ, ㄷ
(5) ㄱ, ㄴ, ㄷ

##### 정답
④

##### 신사고 쌤의 KEY POINT
$2 f(x)+f(1-x)=3 x^{2}$ 에 $x$ 대신 $1-x$ 를 대입하여 얻은 식과 원래 의 식을 이용하여 $f(x)$ 를 구한 다.

##### 풀이
$2 f(x)+f(1-x)=3 x^{2}$
(ㄱ)에 $x$ 대신 $1-x$ 를 대입하면
$$
2 f(1-x)+f(x)=3(1-x)^{2}
$$
(ㄱ) $\times 2$-(ㄴ)을 하면 $\quad f(x)=x^{2}+2 x-1=(x+1)^{2}-2$
    ㄱ. $f(0)=-1$
    ㄴ. $f(x)$ 의 최소값은 -2 이다.
    ᄃ. $f(-2-x)=(-x-1)^{2}-2=(x+1)^{2}-2=f(x)$
이상에서 옳은 것은 ᄀ, ᄃ이다.
답 ④

---

#### 02. `TZ10-16-P02` (단답형)

##### 문제
다음은 주케이블이 포물선 모양을 하고 있는 현수교의 사진이다. 주탑의 높이 는 다리 바닥으로부터 20 m , 주탑 사이의 거리는 80 m , 한 쪽 주탑에서 20 m 떨어진 지점의 주케이블의 높이는 다리 바닥으로부터 12.5 m 이다. 다리 바닥 으로부터 주케이블의 가장 낮은 곳의 높이는 몇 m 인지 구하시오.
(단, 다리는 수평이고, 주케이블의 굵기는 무시한다.)
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_136.jpg)

##### 정답
10

##### 신사고 쌤의 KEY POINT
현수교롤 좌표평면 위에 놓고, 포 물선의 꼭지점의 좌표를 구한다.

##### 풀이
오른쪽 그림과 같이 다리 바닥을 $x$
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_072.jpg)
축, 주게이블의 한 가운데가 $y$ 축이 되도록 하여 좌표평면 위에 올려 놓 으면 주케이블의 포물선의 식은 $y=a x^{2}+b$ 꼴이다.
이 포물선이 두 점 (40, 20), (20, 12.5)를 지나므로
$$
20=1600 a+b, 12.5=400 a+b
$$
두 식을 연립하여 풀면 $\quad a=\frac{1}{160}, b=10$
따라서 주케이블의 가장 낮은 곳의 높이는 10 m 이다.
답 10

---

#### 03. `TZ10-16-P03` (단답형)

##### 문제
이차함수 $y=x^{2}-(a-1) x+a+2$ 의 그래프가 제 1, 2, 3사분면을 모두 지 나고 제 4 사분면은 지나지 않도록 하는 정수 $a$ 의 개수를 구하시오.

##### 정답
1

##### 신사고 쌤의 KEY POINT
조건을 만족하는 포물선을 그리 고 $a$ 의 값의 범위를 구한다.

##### 풀이
$f(x)=x^{2}-(a-1) x+a+2$ 로 놓으면
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_073.jpg)
$y=f(x)$ 의 그래프의 개형은 오른쪽 그림과 같 다. 이 때, 포물선이 $y$ 축과 만나는 점의 $y$ 좌표가 음이 아니어야 하므로

$$
f(0)=a+2 \geqq 0 \quad \therefore a \geqq-2
$$

대칭축이 $y$ 축의 왼쪽에 있으므로

$$
\frac{a-1}{2}<0 \quad \therefore a<1
$$

$x$ 축과 서로 다른 두 점에서 만나므로 $f(x)=0$ 의 판별식을 $D$ 라 하면

$$
\begin{aligned}
& D=(a-1)^{2}-4(a+2)>0, \quad(a+1)(a-7)>0 \\
& \therefore a<-1 \text { 또는 } a>7
\end{aligned}
$$

오른쪽 그림에서 (ㄱ), (ㄴ), (ㄷ)의 공통 범위

![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_074.jpg)
답 1

를 구하면

$$
-2 \leqq a<-1
$$

따라서 정수 $a$ 는 -2 의 1 개뿐이다.

---

#### 04. `TZ10-16-P04`

##### 문제
이차항의 계수가 1 인 두 이차함수 $y=f(x)$,
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_137.jpg)
$y=g(x)$ 의 그래프가 오른쪽 그림과 같을 때, 방정 식 $2 f(x)=g(x)$ 의 모든 근의 합은?
(1) $\alpha+\beta+\gamma$
(2) $\alpha+\beta-\gamma$
(3) $2 \alpha+\beta-\gamma$
(4) $\alpha+2 \beta-\gamma$
(5) $2(\alpha+\beta-\gamma)$

##### 정답
④

##### 신사고 쌤의 KEY POINT
이차함수 $y=f(x)$ 의 그래프가 $x$ 축과 만나는 점의 $x$ 좌표가 $\alpha, \beta$ 이면
$$
f(x)=a(x-\alpha)(x-\beta)
$$
의 꼴이다. (단, $a$ 는 상수)

##### 풀이
이차함수 $y=f(x)$ 의 그래프와 $x$ 축의 교점의 $x$ 좌표가 $\alpha, \beta$ 이고, 이차 항의 계수가 1 이므로
$$
f(x)=(x-\alpha)(x-\beta)
$$
이차함수 $y=g(x)$ 의 그래프와 $x$ 축의 교점의 $x$ 좌표가 $\alpha, \gamma$ 이고, 이차 항의 계수가 1 이므로
$$
g(x)=(x-\alpha)(x-\gamma)
$$
$2 f(x)=g(x)$ 에서 $2 f(x)-g(x)=0$ 이므로
$$
\begin{aligned}
& 2(x-\alpha)(x-\beta)-(x-\alpha)(x-\gamma)=0 \\
& (x-\alpha)\{2(x-\beta)-(x-\gamma)\}=0 \\
& (x-\alpha)(x-2 \beta+\gamma)=0 \\
& \therefore x=\alpha \text { 또는 } x=2 \beta-\gamma
\end{aligned}
$$
따라서 모든 근의 합은 $\alpha+2 \beta-\gamma$ 이다.
답 ④

## 설사 sg이 KEY PONT

---

#### 05. `TZ10-16-P05`

##### 문제
이차부등식 $x^{2}-4 x \leqq 0$ 을 만족하는 모든 실수 $x$ 에 대하여 이차부등식 $x^{2}-a x+a^{2}-28 \leqq 0$ 이 성립하도록 하는 실수 $a$ 의 값의 범위는?
(1) $-2 \sqrt{7} \leqq a \leqq 2 \sqrt{7}$
(2) $-2 \sqrt{7} \leqq a \leqq 6$
(3) $-2 \leqq a \leqq 2 \sqrt{7}$
(4) $-2 \leqq a \leqq 6$
(5) $0 \leqq a \leqq 2 \sqrt{7}$

##### 정답
③

##### 신사고 쌤의 KEY POINT
$f(x)=x^{2}-a x+a^{2}-28$ 이라 하 고, 이차함수의 그래프를 이용한 다.

##### 풀이
이차부등식 $x^{2}-4 x \leqq 0$ 에서 $\quad x(x-4) \leqq 0 \quad \therefore 0 \leqq x \leqq 4$ $f(x)=x^{2}-a x+a^{2}-28$ 이라 할 때, $0 \leqq x \leqq 4$
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_075.jpg)
의 모든 실수 $x$ 에 대하여 $f(x) \leqq 0$ 이 성립하려 면 오른쪽 그림과 같이
$$
f(0) \leqq 0, f(4) \leqq 0
$$
이어야 한다.
    (i) $f(0) \leqq 0$ 에서 $\quad a^{2}-28 \leqq 0$
$$
\therefore-2 \sqrt{7} \leqq a \leqq 2 \sqrt{7}
$$
    (ii) $f(4) \leqq 0$ 에서 $\quad 16-4 a+a^{2}-28 \leqq 0$
$$
\begin{aligned}
& a^{2}-4 a-12 \leqq 0, \quad(a+2)(a-6) \leqq 0 \\
& \therefore-2 \leqq a \leqq 6
\end{aligned}
$$
    (i) , (ii)를 동시에 만족하는 $a$ 의 값의 범위는
$$
-2 \leqq a \leqq 2 \sqrt{7}
$$
답 ③

---

#### 06. `TZ10-16-P06`

##### 문제
오른쪽 그림과 같이 $x$ 축에 평행한 두 직선과 이차함
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_138.jpg)
수 $y=x^{2}$ 의 그래프의 교점을 각각 $A , B , C , D$ 라 하 자. $\triangle ABC$ 와 $\triangle ACD$ 의 넓이의 비가 $1: 2$ 이고, 사 다리꼴 ABCD의 대각선 AC의 길이가 $6 \sqrt{5}$ 일 때, 사다리꼴 ABCD 의 높이를 구하시오. [6점]

##### 정답
12

##### 신사고 쌤의 KEY POINT
점 A 의 $x$ 좌표를 $-a(a>0)$ 라 하고, 점 C 의 $x$ 좌표와 $y$ 좌표를 $a$ 로 나타낸다.

##### 풀이
$\triangle ABC$ 와 $\triangle ACD$ 의 높이는 같고, 넓이의 비가 $1: 2$ 이므로
$$
\overline{AB}: \overline{CD}=1: 2
$$
1점
$A \left(-a, a^{2}\right)(a>0)$ 이라 하면 $C \left(2 a, 4 a^{2}\right)$ 이므로
$$
\overline{AC}=\sqrt{(3 a)^{2}+\left(3 a^{2}\right)^{2}}=6 \sqrt{5}
$$
2점
양변을 제곱하여 정리하면
$$
\begin{aligned}
& a^{4}+a^{2}-20=0, \quad\left(a^{2}+5\right)\left(a^{2}-4\right)=0 \\
& \therefore a=2(\because a>0) \quad \cdots \cdots \text { 2점 }
\end{aligned}
$$
2점
따라서 $A (-2,4), C (4,16)$ 이므로 사다리꼴 ABCD 의 높이는 12 이 다. 1점 답 12

---

#### 07. `TZ10-16-P07`

##### 문제
두 함수 $f(x)=x^{2}-6 x+12, g(x)=-2 x^{2}+4 x+k$ 에 대하여 합성함수 $(g \circ f)(x)$ 의 최대값이 10이 되도록 하는 상수 $k$ 의 값을 구하시오. [6점]

##### 정답
16

##### 신사고 쌤의 KEY POINT
합성함수 $(g \circ f)(x)$ 를 $f(x)$ 에 대한 이차식으로 나타낸다. 이 때, $f(x)$ 의 범위에 주의한다.

##### 풀이
$f(x)=x^{2}-6 x+12=(x-3)^{2}+3$ 이므로 $\quad f(x) \geqq 3$ 2점
$$
\begin{aligned}
(g \circ f)(x) & =g(f(x))=-2\{f(x)\}^{2}+4 f(x)+k \\
& =-2\{f(x)-1\}^{2}+k+2 \quad \cdots \cdots \text { 2점 }
\end{aligned}
$$
2점
$f(x) \geqq 3$ 이므로 $f(x)=3$ 일 때 $(g \circ f)(x)$ 는 최대값 10 을 갖는다. 즉, $-2(3-1)^{2}+k+2=10$ 이므로
$$
k=16 \quad \cdots \cdots 2 \text { 점 }
$$
답 16

---

#### 08. `TZ10-16-P08`

##### 문제
오른쪽 그림과 같은 직각삼각형 모양의 땅에 직사각형 모
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_139.jpg)
양의 담장을 세워 외양간을 만들려고 한다. $\triangle ABC$ 에서 $\overline{ AB }=6, \overline{ BC }=4, \angle B=90^{\circ}$ 일 때, 외양간의 넓이의 최대 값을 구하시오. (단, 외양간의 담장의 두 변은 각각 $\overline{ AB }$, $\overline{ BC }$ 위에 있다.) [8점]

##### 정답
6

##### 신사고 쌤의 KEY POINT
도형의 닮음을 이용하여 외양간 의 넓이를 미지수 $x$ 로 나타낸다.

##### 풀이
오른쪽 그림과 같이 외양간의 가로, 세로의 길이
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_076.jpg)
를 각각 $x, y$ 라 하면 $\triangle ADE \backsim \triangle ABC$ 이므로
$$
\begin{aligned}
& (6-y): x=6: 4, \quad 24-4 y=6 x \\
& \therefore y=-\frac{3}{2} x+6(0<x<4)
\end{aligned}
$$
3점
이 때, 외양간의 넓이 $S$ 는
$$
\begin{aligned}
S & =x y=x\left(-\frac{3}{2} x+6\right)=-\frac{3}{2} x^{2}+6 x \\
& =-\frac{3}{2}(x-2)^{2}+6 \quad \cdots \cdots \text { 3점 }
\end{aligned}
$$
3점
따라서 $x=2$ 일 때 외양간의 넓이의 최대값은 6이다. 2점 답 6

---

## 17 유리함수와 무리함수

### 핵심 개념 정리 (TEXT ZIP)

1 분수함수의 그래프

(1) 함수 $y=\frac{k}{x}(k \neq 0)$ 의 그래프 (1)
    (1) 정의역과 치역은 모두 0을 제외한 실수 전체의 집합이다.
    (2) $k>0$ 일 때 그래프는 제 1, 3사분면에 있고, $k<0$ 일 때 그래프는 제 2, 4사분면에 있다.
    (3) 점근선은 $x$ 축, $y$ 축이고, 원점에 대하여 대칭인 직각쌍곡선이다.
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_140.jpg)
(2) 함수 $y=\frac{k}{x-p}+q(k \neq 0)$ 의 그래프(2)는 $y=\frac{k}{x}$ 의 그래프를 $x$ 축의 방향 으로 $p$ 만큼, $y$ 축의 방향으로 $q$ 만큼 평행이동한 것이다.

2 무리함수의 그래프
(1) 함수 $y=\sqrt{a x}(a \neq 0)$ 의 그래프

(1) $a>0$ 일 때 정의역 : $\{x \mid x \geqq 0\}$ $a<0$ 일 때 정의역 : $\{x \mid x \leqq 0\}$
(2) 치역 : $\{y \mid y \geqq 0\}$
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_141.jpg)

(2) 함수 $y=-\sqrt{a x}(a \neq 0)$ 의 그래프
(1) $a>0$ 일 때 정의역 : $\{x \mid x \geqq 0\}$ $a<0$ 일 때 정의역 : $\{x \mid x \leqq 0\}$
(2) 치역 : $\{y \mid y \leqq 0\}$
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_142.jpg)

(3) 함수 $y=\sqrt{a(x-p)}+q(a \neq 0)$ 의 그래프 ${ }^{\text {(3는 }} y=\sqrt{a x}$ 의 그래프를 $x$ 축의 방향으로 $p$ 만큼, $y$ 축의 방향으로 $q$ 만큼 평행이동한 것이다.
(1) 분수함수 $y=\frac{k}{x}(k \neq 0)$ 의 그 래프는 직선 $y=x$ 에 대하여 대칭이므로 그 역함수는 자기 자신이다.
(2) 점 $(p, q)$ 에 대하여 대칭인 직각쌍곡선이고, 점근선의 방 정식은 $x=p, y=q$ 이다.
(3) (i) $a>0$ 일 때
정의역 : $\{x \mid x \geqq p\}$
치역 : $\{y \mid y \geqq q\}$
    (ii) $a<0$ 일 때
정의역: $\{x \mid x \leqq p\}$
치역 : $\{y \mid y \geqq q\}$

문제 해결을 위한 교과서 뛰어넘기

역함수를 이용하여 무리함수의 그래프 그리기
함수 $y=\sqrt{x}$ 의 역함수는 $y=x^{2}(x \geqq 0)$ 이다.
따라서 $y=\sqrt{x}$ 의 그래프는 $y=x^{2}(x \geqq 0)$ 의 그래프를 직선 $y=x$ 에 대 하여 대칭이동한 것이므로 오른쪽 그림과 같다.
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_143.jpg)

### STEP 1. WARMING UP

#### 001. `TZ10-17-W01`

##### 문제
분수함수의 그래프 함수 $y=\frac{a x+b}{x+c}$ 의 그래프가 점 $(0,3)$ 을 지나고, 직선 $x=1, y=2$ 를 점근선으로 할 때, 상수 $a, b, c$ 의 곱 $a b c$ 의 값은?
(1) -6
(2) -3
(3) 0
(4) 3
(5) 6

##### 풀이
함수 $y=\frac{a x+b}{x+c}$ 의 그래프가 점 $(0,3)$ 을 지나므로
$$
3=\frac{b}{c} \quad \therefore b=3 c
$$
또, $y=\frac{a x+b}{x+c}=a+\frac{b-a c}{x+c}$ 의 그래프의 점근선의 방정식은 $\quad x=-c, y=a$
따라서 $a=2, b=-3, c=-1$ 이므로
$$
a b c=2 \cdot(-3) \cdot(-1)=6
$$
답 ⑤

**신사고 쌤의 특별한 별해**
점근선의 방정식이 $x=1, y=2$ 이므로 주어진 함수를 $y=\frac{k}{x-1}+2$ 로 놓을 수 있다.

그래프가 점 (0, 3)을 지나므로

$$
3=\frac{k}{-1}+2 \quad \therefore k=-1
$$

따라서 주어진 함수는

$$
\begin{aligned}
& y=\frac{-1}{x-1}+2=\frac{2 x-3}{x-1} \\
& \therefore a=2, b=-3, c=-1 \quad \therefore a b c=6
\end{aligned}
$$

---

#### 002. `TZ10-17-W02`

##### 문제
함수 $y=\frac{x+p}{x+q}$ 의 그래프가 오른쪽 그림과 같을 때, 상수 $p, q$ 에 대하여 $q-p$ 의 값을 구하시오.
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_144.jpg)

##### 풀이
$y=\frac{x+p}{x+q}=\frac{p-q}{x+q}+1$ 이고, 직선 $x=4$ 가 그래프 의 점근선이므로
$$
-q=4 \quad \therefore q=-4
$$
또, $y=\frac{x+p}{x-4}$ 의 그래프가 점 $(0,2)$ 를 지나므로
$$
\begin{aligned}
& 2=\frac{0+p}{0-4} \quad \therefore p=-8 \\
& \therefore q-p=-4-(-8)=4
\end{aligned}
$$
답 4

---

#### 003. `TZ10-17-W03`

##### 문제
함수 $y=-\sqrt{a x+b}+c$ 의 그래프가 오른쪽 그림과 같을 때, 상
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_145.jpg)
수 $a, b, c$ 의 합 $a+b+c$ 의 값은?
(1) -2
(2) -1
(3) 0
(4) 1
(5) 2

##### 풀이
주어진 그래프는 $y=-\sqrt{a x}$ 의 그래프를 $x$ 축의 방향 으로 1 만큼, $y$ 축의 방향으로 1 만큼 평행이동한 것이 므로 함수의 식은
$$
y=-\sqrt{a(x-1)}+1
$$
함수의 그래프가 점 $(0,1-\sqrt{3})$ 을 지나므로
$$
1-\sqrt{3}=-\sqrt{-a}+1 \quad \therefore a=-3
$$
따라서 구하는 함수의 식은
$$
y=-\sqrt{-3(x-1)}+1=-\sqrt{-3 x+3}+1
$$
이므로
$$
\begin{aligned}
& \text { 로 } \quad a=-3, b=3, c=1 \\
& \therefore a+b+c=(-3)+3+1=1
\end{aligned}
$$
답 ④

---

#### 004. `TZ10-17-W04`

##### 문제
함수 $y=f(x)$ 의 그래프는 함수 $y=3 \sqrt{x}$ 의 그래프를 $x$ 축의 방향으로 $a$ 만큼 평행이동

무리함수의 그래프 한 것이다. 함수 $y=f(x)$ 와 그 역함수 $y=f^{-1}(x)$ 의 그래프가 서로 접할 때, 상수 $a$ 의 값은?
(1) $-\frac{9}{4}$
(2) $-\frac{3}{2}$
(3) $\frac{1}{3}$
(4) $\frac{3}{2}$
(5) $\frac{9}{4}$

##### 풀이
함수 $y=3 \sqrt{x}$ 의 그래프를 $x$ 축의 방향으로 $a$ 만큼 평 행이동한 그래프의 함수의 식은
$$
f(x)=3 \sqrt{x-a}
$$
$y=f(x)$ 와 그 역함수 $y=f^{-1}(x)$ 의 그래프가 제 1 사분면에서 서로 접하므로 $y=f(x)$ 의 그래프는 직 선 $y=x$ 와 접한다.
즉, $3 \sqrt{x-a}=x$ 에서 양변을 제곱하여 정리하면
$$
x^{2}-9 x+9 a=0
$$
이 방정식의 판별식을 $D$ 라 하면
$$
D=81-36 a=0 \quad \therefore a=\frac{9}{4}
$$
답 ⑤

---

#### 005. `TZ10-17-W05`

##### 문제
집합 $A=\{x \mid x>1\}$ 에 대하여 $A$ 에서 $A$ 로의 함수 $f, g$ 가

$$
f(x)=\frac{x+1}{x-1}, g(x)=\sqrt{2 x-1}
$$

일 때, $\left(g \circ(f \circ g)^{-1} \circ g\right)(5)$ 의 값을 구하시오.

##### 풀이
$g \circ(f \circ g)^{-1} \circ g=g \circ g^{-1} \circ f^{-1} \circ g=f^{-1} \circ g$ 이므로
$$
\begin{aligned}
\left(g \circ(f \circ g)^{-1} \circ g\right)(5) & =\left(f^{-1} \circ g\right)(5) \\
& =f^{-1}(g(5)) \\
& =f^{-1}(3)
\end{aligned}
$$
$f^{-1}(3)=k$ 라 하면 $\quad f(k)=3$ 이므로
$$
\begin{aligned}
& \frac{k+1}{k-1}=3 \quad \therefore k=2 \\
& \therefore\left(g \circ(f \circ g)^{-1} \circ g\right)(5)=2
\end{aligned}
$$
답 2

---

### STEP 2. MAIN TRAINING

#### 예제 1 유리함수의 합성함수와 역함수 `TZ10-17-E1`

0 과 1 을 제외한 실수 전체의 집합 $A$ 에서 $A$ 로의 함수

$$
f(x)=1-x, g(x)=\frac{1}{1-x}, h(x)=\frac{x}{x-1}, k(x)=\frac{x-1}{x}
$$

에 대하여 다음 〈보기〉의 설명 중 옳은 것을 모두 고르면?

보기
ㄱ. $k \circ f=h$
ㄴ. $s \circ g=h$ 이면 $s=f$
ㄷ. $h \circ v=f$ 이면 $v=k$
(1) ᄀ
(2) ㄴ
③ ㄱ, ㄴ
(4) ㄴ, ㄷ
(5) ㄱ, ㄴ, ㄷ
(ㅈ) |주어진조건| 네 함수 $f(x), g(x), h(x), k(x)$ 의 식
(O) | 알고있는것 $\mid ~ f \circ f^{-1}=I, f^{-1} \circ f=I$ (단, $I$ 는 항등함수)
(0) ᄀ. $(k \circ f)(x)=k(f(x))=k(1-x)=\frac{(1-x)-1}{1-x}=\frac{x}{x-1}=h(x)$

$$
\therefore k \circ f=h
$$

ㄴ. $s \circ g=h$ 에서 양변의 오른쪽에 $g^{-1}$ 를 합성하면
$$
\begin{gathered}
(s \circ g) \circ g^{-1}=h \circ g^{-1} \quad \therefore s=h \circ g^{-1} \\
g(x)=\frac{1}{1-x} \text { 에서 } \quad g^{-1}(x)=\frac{x-1}{x}
\end{gathered}
$$
함수 $f: X \longrightarrow Y$ 가 일대일 대응일 때,
$$
f \circ f^{-1}=I, f^{-1} \circ f=I
$$
(단, $I$ 는 항등함수이다.)
$$
\therefore s(x)=h\left(g^{-1}(x)\right)=h\left(\frac{x-1}{x}\right)=\frac{\frac{x-1}{x}}{\frac{x-1}{x}-1}=1-x=f(x)
$$
$y=f(x)$ 의 역함수를 구하는 방법
ㄷ. $h \circ v=f$ 에서 양변의 왼쪽에 $h^{-1}$ 를 합성하면
$$
\begin{gathered}
h^{-1} \circ(h \circ v)=h^{-1} \circ f \quad \therefore v=h^{-1} \circ f \\
h(x)=\frac{x}{x-1} \text { 에서 } \quad h^{-1}(x)=\frac{x}{x-1} \\
\therefore v(x)=h^{-1}(f(x))=h^{-1}(1-x) \\
=\frac{1-x}{(1-x)-1}=\frac{x-1}{x}=k(x)
\end{gathered}
$$

이상에서 ㄱ, ㄴ, ㄷ 모두 옳다. 답 ⑤

(i) 함수 $y=f(x)$ 가 일대일 대응인지 확인한다.
(ii) $y=f(x)$ 를 $x$ 에 대하여 풀어 $x=g(y)$ 의 끌로 고 친다.
(iii) $x=g(y)$ 에서 $x$ 와 $y$ 를서 로 바꾸어 $y=g(x)$ 를 얻 으면 이것이 구하는 역함 수이다. $\square$

---

#### 유제 1-1 `TZ10-17-Y1-1`

##### 문제
함수 $f(x)=\frac{2 x-4}{x+c}(c \neq-2)$ 에 대하여 $(f \circ f)(\alpha)=\alpha$ 를 만족하는 실수 $\alpha$ 가 오직 하나뿐일 때, $c+\alpha$ 의 값은?
(1) 2
(2) 4
(3) 6
(4) 8
(5) 10

##### 풀이
$c \neq-2$ 이므로 함수 $f(x)$ 의 그래프는 직각 쌍곡선이다.
따라서 함수 $f(x)$ 의 역함수가 존재하므로
$(f \circ f)(\alpha)=\alpha$ 의 양변에 $f$ 의 역함수 $f^{-1}$ 를 합성하면

$$
f(\alpha)=f^{-1}(\alpha)
$$

이를 만족하는 실수 $\alpha$ 가 오직 하나뿐이므로 함수 $y=f(x)$ 의 그래프와 직선 $y=x$ 가 한 점에서 만난다.

$$
\frac{2 x-4}{x+c}=x \text { 에서 } \quad x^{2}+(c-2) x+4=0
$$

이 방정식이 중근을 가져야 하므로 판별식을 $D$ 라 하면

$$
D=(c-2)^{2}-16=0, \quad(c+2)(c-6)=0
$$

$c \neq-2$ 이므로 $\quad c=6$
이 때, (ㄱ)은 $(x+2)^{2}=0$ 이므로 $\quad \alpha=-2$

$$
\therefore c+\alpha=4
$$

답 ②

---

#### 예제 2 유리함수와 무리함수의 추정 `TZ10-17-E2`

계산기를 만드는 회사에서 새로운 휴대용 계산기를 만들었다. 그 계산기에는 $f$ 라는 새로운 키가 있는데 0 을 입력한 후 $f$ 키를 누르면 "삐" 소리가 나고, 0 이외의 수 $x$ 를 입력한 후 $f$ 키를 누르면 $\frac{x-1}{x}$ 에 해 당하는 수가 소수 다섯째 자리에서 반올림되어 소수 넷째 자리까지 액정 화면에 표시된다고 한다. -2 를 입력한 후 $f$ 키를 11번 눌렀을 때, 화면에 나타나는 수는?
(1) -2.0000
(2) -1.5000
(3) 0.3333
(4) 1.5000
(5) 2.0000
(ㄱ) |구하는것은| -2를 입력한 후 $f$ 키를 11번 눌렀을 때, 화면에 나타나는 수
(x) |주어진조건| $x$ 를 입력한 후 $f$ 키를 누면 $\frac{x-1}{x}$ 에 해당하는 수가 나온다.

○ | 알고 있는것 $\mid ~ f ㅋ ㅣ$ 를 2번 누르는 결과는 $f \circ f$ 이고, $f$ 키를 $n$ 번 누르는 결과는 $f \circ f \circ \cdots \circ f$ 이다.

울 $x$ 를 입력한 후 $f$ 키를 한 번 눌렀을 때의 결과를 $f(x)$ 라 하면

$$
f(x)=\frac{x-1}{x}
$$

$x$ 를 입력한 후 $f$ 키를 $n$ 번 $(n \geqq 2)$ 눌렀을 때의 결과를 $f^{n}(x)$ 라 하면

$$
\begin{aligned}
f^{2}(x) & =f(f(x))=\frac{\frac{x-1}{x}-1}{\frac{x-1}{x}}=\frac{1}{1-x} \\
f^{3}(x) & =f\left(f^{2}(x)\right)=\frac{\frac{1}{1-x}-1}{\frac{1}{1-x}}=x \\
& \vdots
\end{aligned}
$$

즉, $f^{11}(x)=f^{3 \times 3+2}(x)=f^{2}(x)=\frac{1}{1-x}$ 이므로 $\quad f^{11}(-2)=\frac{1}{3}$
따라서 화면에는 0.3333 이 나타난다. 답 ③

함수 $f(x)$ 에 대하여 $f^{n}(x)=x$ 를 만족하는 최소 의 자연수가 $n$ 이면

$$
\begin{aligned}
f(x) & =f^{n+1}(x) \\
& =f^{2 n+1}(x)=\cdots \\
f^{2}(x) & =f^{n+2}(x) \\
& =f^{2 n+2}(x)=\cdots \\
f^{3}(x) & =f^{n+3}(x) \\
& =f^{2 n+3}(x)=\cdots \\
& \vdots \\
f^{n}(x) & =f^{2 n}(x) \\
& =f^{3 n}(x)=\cdots
\end{aligned}
$$

$x$ 를 입력한 후 $f$ 키를 한 번 눌렀을 때의 결과를 $f(x)$ 라 하면

---

#### 유제 2-1 `TZ10-17-Y2-1`

##### 문제
$f(x)=\frac{x-\sqrt{3}}{\sqrt{3} x+1}$ 이고 $f^{2}=f \circ f, \cdots, f^{n+1}=f \circ f^{n}$ 이라 할 때, $f^{10}(0)$ 의 값은?
(1) -3
(2) $-\sqrt{3}$
(3) 0
(4) $\sqrt{3}$
(5) 3

##### 풀이
$f(0)=-\sqrt{3}$

$$
\begin{aligned}
& f^{2}(0)=f(f(0))=f(--\sqrt{3})=\sqrt{3} \\
& f^{3}(0)=f(f(f(0)))=f(\sqrt{3})=0 \\
& \quad \vdots \\
& \therefore f^{10}(0)=f^{3 \times 3+1}(0)=f(0)=-\sqrt{3}
\end{aligned}
$$

답 ②

---

#### 유제 2-2 `TZ10-17-Y2-2`

##### 문제
$f(x)=\frac{x}{x-1}$ 이고 $f^{2}=f \circ f, \cdots, f^{n+1}=f \circ f^{n}$ 이라 할 때,
$f(3)+f^{2}(3)+f^{3}(3)+\cdots+f^{40}(3)$ 의 값을 구하시오.

##### 풀이
$f^{2}(x)=f(f(x))=\frac{\frac{x}{x-1}}{\frac{x}{x-1}-1}=x$

$$
f^{3}(x)=f\left(f^{2}(x)\right)=f(x)=\frac{x}{x--1}
$$

즉, 자연수 $n$ 에 대하여

$$
f^{2 n-1}(x)=\frac{x}{x-1}, f^{2 n}(x)=x
$$

이므로

$$
\begin{aligned}
& f(3)=f^{3}(3)=f^{5}(3)=\cdots=f^{39}(3)=\frac{3}{2} \\
& f^{2}(3)=f^{4}(3)=f^{6}(3)=\cdots=f^{40}(3)=3 \\
& \therefore f(3)+f^{2}(3)+f^{3}(3)+\cdots+f^{40}(3) \\
& =\frac{3}{2} \cdot 20+3 \cdot 20=90
\end{aligned}
$$

답 90

**신사고 쌤의 특별한 별해**
$f(3)=\frac{3}{2}, f^{2}(3)=f\left(\frac{3}{2}\right)=3$ 이므로

$$
\begin{aligned}
& f(3)+f^{2}(3)+f^{3}(3)+\cdots+f^{40}(3) \\
= & \frac{3}{2}+3+\frac{3}{2}+3+\cdots+3=90
\end{aligned}
$$

---

#### 예제 3 유리함수와 무리함수의 그래프 `TZ10-17-E3`

$2 \leqq x \leqq 3$ 인 $x$ 에 대하여 부등식 $a x+1 \leqq \frac{x+1}{x-1} \leqq b x+1$ 이 항상 성립할 때, $a$ 의 최대값과 $b$ 의 최소값의 합을 구하시오.

(ㄱ) |구하는것은| $a$ 의 최대값과 $b$ 의 최소값의 합
(ㅈ) |주어진조건| $2 \leqq x \leqq 3$ 인 $x$ 에 대하여 $a x+1 \leqq \frac{x+1}{x-1} \leqq b x+1$ 이 성립한다.
(s) | 알 고 있는 것 | 함수 $y=\frac{a x+b}{c x+d}(c \neq 0, a d-b c \neq 0)$ 의 그래프는 $y=\frac{k}{x-p}+q$ 의 꼴로 변형하여 그린다.
울 $y=\frac{x+1}{x-1}=\frac{2}{x-1}+1$ 이므로
$y=\frac{x+1}{x-1}$ 의 그래프는 오른쪽 그림과 같다.
$2 \leqq x \leqq 3$ 에서 $a x+1 \leqq \frac{x+1}{x-1} \leqq b x+1$ 이 항상 성립하려면 $y=b x+1$ 의 그래프는 $y=\frac{x+1}{x-1}$ 의 그래프의 위쪽, $y=a x+1$ 의 그래프는 $y=\frac{x+1}{x-1}$ 의 그래프의 아래쪽 에 위치해야 한다.
$y=a x+1$ 에서 $a$ 가 최대일 때는 직선이 점 $(3,2)$ 를 지날 때이므로
$$
2=3 a+1 \quad \therefore a=\frac{1}{3}
$$
$y=b x+1$ 에서 $b$ 가 최소일 때는 직선이 점 $(2,3)$ 을 지날 때이므로
$$
3=2 b+1 \quad \therefore b=1
$$
따라서 $a$ 의 최대값 $\frac{1}{3}$ 과 $b$ 의 최소값 1 의 합은 $\frac{4}{3}$ 이다. 답 $\frac{4}{3}$
$$
\begin{array}{l:l}
y & y=\frac{x+1}{x-1} / \\
y=b x+1 & \\
y=y=a x+1 & \\
y & 23 \quad x
\end{array}
$$

$$
\begin{aligned}
& y=\frac{a x+b}{c x+d} \\
& \quad(c \neq 0, a d-b c \neq 0)
\end{aligned}
$$

형태의 유리함수는
$y=\frac{k}{x-p}+q$ 의 꼴로 변형 하여 그래프를 그린다. 이 때,
$y=\frac{k}{x-p}+q$ 의 그래프는 $y=\frac{k}{x}$ 의 그래프를 $x$ 축의 방 향으로 $p$ 만큼, $y$ 축의 방향으 로 $q$ 만큼 평행이동한 직각쌍 곡선으로 점근선의 방정식은 $x=p, y=q$ 이다.

---

#### 유제 3-1 `TZ10-17-Y3-1`

##### 문제
$x \geqq 0$ 에서 정의된 두 함수 $f(x)=[x]-\sqrt{x-[x]}, g(x)=a x-1$
에 대하여 $y=f(x)$ 와 $y=g(x)$ 의 그래프가 한 점에서 만나도록 하는 상수 $a$ 의 값의 범 위는? (단, $[x]$ 는 $x$ 보다 크지 않은 최대의 정수이다.)
(1) $0<a<\frac{3}{2}$
(2) $a \geqq \frac{1}{2}$
(3) $0<a \leqq \frac{1}{2}$ 또는 $a>2$
(4) $\frac{1}{2} \leqq a \leqq 2$
(5) $a \leqq \frac{1}{2}$ 또는 $a \geqq 2$

##### 풀이
$0 \leqq x<1$ 이면 $[x]=0$ 이므로 $f(x)=-\sqrt{x}$ $1 \leqq x<2$ 이면 $[x]=1$ 이므로

$$
f(x)=1-\sqrt{x-1}
$$

$2 \leqq x<3$ 이면 $[x]=2$ 이므로

$$
f(x)=2-\sqrt{x-2}
$$

⋮
따라서 $y=f(x)$ 의 그래프
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_077.jpg)
는 오른쪽 그림과 같다.
한편, $g(x)=a x-1$ 의 그 래프는 점 $(0,-1)$ 을 지나 고 기울기가 $a$ 인 직선이므 로 두 그래프가 한 점에서 만나도록 하는 $a$ 의 값의 범위는

$$
0<a \leqq \frac{1}{2} \text { 또는 } a>2
$$

답 ③

---

#### 예제 4 유리함수와 무리함수의 최대 • 최소 `TZ10-17-E4`

집합 $A=\{x \mid-1 \leqq x \leqq 5\}$ 에서 정의된 두 함수 $f(x)=|x-1|, g(x)=\sqrt{5+4 x-x^{2}}$ 에 대하여 함수

$$
h(x)=\frac{|f(x)-g(x)|+f(x)+g(x)}{2}
$$

의 최대값과 최소값의 곱은?
(1) $2(\sqrt{17}-1)$
(2) $2(\sqrt{19}-1)$
(3) $2(\sqrt{21}-1)$
(4) $2(\sqrt{17}+1)$
(5) $2(\sqrt{19}+1)$

(7) |구하는것은| $h(x)$ 의 최대값과 최소값의 곱
주 |주어진조건| 두 함수 $f(x), g(x)$ 의 식과 새로 정의된 함수 $h(x)$
0 | 알고있는것 $|\quad| x \left\lvert\,=\left\{\begin{array}{rc}x & (x \geqq 0) \\ -x & (x<0)\end{array}\right.\right.$
풀 $g(x)=\sqrt{5+4 x-x^{2}}=y(y \geqq 0)$ 로 놓고 양변을 제곱하면
$5+4 x-x^{2}=y^{2} \quad \therefore(x-2)^{2}+y^{2}=9(y \geqq 0)$
(i) $f(x) \geqq g(x)$ 일 때 $\quad h(x)=f(x)$
(ii) $f(x)<g(x)$ 일 때 $\quad h(x)=g(x)$
$f(x)=g(x)$, 즉 $|x-1|=\sqrt{5+4 x-x^{2}}$ 의 양변을 제곱하면
$$
\begin{aligned}
& x^{2}-2 x+1=5+4 x-x^{2}, \quad x^{2}-3 x-2=0 \\
& \therefore x=\frac{3 \pm \sqrt{17}}{2}
\end{aligned}
$$
$x^{2}+y^{2}=r^{2}$ 을 $y$ 에 대하여 풀 면 $y= \pm \sqrt{r^{2}-x^{2}}$
$y=\sqrt{r^{2}-x^{2}}$ 원의 윗부분
$$
y=-\sqrt{r^{2}-x^{2}}
$$
→ 원의 아랫부분
$$
\begin{aligned}
& |a-b| \\
& =\left\{\begin{aligned}
a-b & (a \geqq b) \\
-a+b & (a<b)
\end{aligned}\right.
\end{aligned}
$$
따라서 함수 $y=h(x)$ 의 그래프는 오른쪽 그
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_146.jpg)
림과 같으므로
$x=\frac{3-\sqrt{17}}{2}$ 일 때, 최소값 $\frac{\sqrt{17}-1}{2}$
$x=5$ 일 때, 최대값 4
를 갖는다.
따라서 최대값과 최소값의 곱은
$$
4 \cdot \frac{\sqrt{17}-1}{2}=2(\sqrt{17}-1)
$$
답 ①

---

#### 유제 4-1 `TZ10-17-Y4-1`

##### 문제
함수 $y=a x+\frac{b}{x-1}$ 의 치역이 $\{y \mid y \leqq-1, y \geqq 3\}$ 일 때, 두상수 $a, b$ 의 곱 $a b$ 의 값은?
(단, $a b \neq 0$ )
(1) 1
(2) $\frac{3}{2}$
(3) 2
(4) $\frac{5}{2}$
(5) 3

##### 풀이
$y=a x+\frac{b}{x-1}$ 의 양변에 $x-1$ 을 곱하면

$$
y(x-1)=a x(x-1)+b
$$

$x$ 에 대한 이차방정식으로 정리하면

$$
a x^{2}-(y+a) x+y+b=0
$$

$a \neq 0$ 이고 $x$ 는 실수이므로 (ㄱ)의 판별식을 $D$ 라 하면

$$
\begin{aligned}
& D=(y+a)^{2}-4 a(y+b) \geqq 0 \\
& y^{2}-2 a y+a^{2}-4 a b \geqq 0
\end{aligned}
$$

$y$ 에 대한 이차부등식 (ㄴ)의 해가 $y \leqq-1$ 또는 $y \geqq 3$ 이므 로 $y^{2}-2 a y+a^{2}-4 a b=0$ 의 두 근이 $-1,3$ 이다.
근과 계수의 관계에 의하여

$$
\begin{aligned}
& 2 a=2, a^{2}-4 a b=-3 \\
& \therefore a=1, b=1 \quad \therefore a b=1
\end{aligned}
$$

답 (1)

---

### STEP 3. PERFECT EXERCISE

#### 01. `TZ10-17-P01`

##### 문제
분수함수 $y=\frac{\sqrt{3}}{x}$ 의 그래프 위의 점과 직선 $y=-\sqrt{3} x+\sqrt{3}$ 사이의 거리의 최소값은?
(1) $\frac{\sqrt{3}}{3}$
(2) $\frac{\sqrt{3}}{2}$
(3) $\sqrt{3}$
(4) $\frac{3 \sqrt{3}}{2}$
(5) $2 \sqrt{3}$

##### 정답
②

##### 신사고 쌤의 KEY POINT
점 $\left(x_{1}, y_{1}\right)$ 과 직선
$a x+b y+c=0$ 사이의 거리는
$$
\frac{\left|a x_{1}+b y_{1}+c\right|}{\sqrt{a^{2}+b^{2}}}
$$

##### 풀이
곡선 $y=\frac{\sqrt{3}}{x}$ 위의 임의의 점 $\left(t, \frac{\sqrt{3}}{t}\right)$ 과 직선 $\sqrt{3} x+y-\sqrt{3}=0$ 사이의 거리를 $d$ 라 하면
$$
d=\frac{\left|\sqrt{3} t+\frac{\sqrt{3}}{t}-\sqrt{3}\right|}{\sqrt{3+1}}=\frac{\sqrt{3}}{2}\left|t+\frac{1}{t}-1\right|
$$
    (i) $t>0$ 일 때, $t+\frac{1}{t} \geqq 2$ 이므로
$t+\frac{1}{t}-1 \geqq 1\left(\right.$ 단, 등호는 $t=1$ 일 때 성립) $\quad \therefore d \geqq \frac{\sqrt{3}}{2}$

    (ii) $t<0$ 일 때, $t+\frac{1}{t} \leqq-2$ 이므로
$t+\frac{1}{t}-1 \leqq-3$ (단, 등호는 $t=-1$ 일 때 성립) $\quad \therefore d \geqq \frac{3 \sqrt{3}}{2}$
    (i) , (ii)에서 $t=1$ 일 때 최소값 $\frac{\sqrt{3}}{2}$ 을 갖는다. 답 ②

---

#### 02. `TZ10-17-P02`

##### 문제
세 함수 $f(x)=x, g(x)=\sqrt{x}, h(x)=\frac{8}{x}$ 에 대하여 부등식 $f(x)>g(x)>h(x)$ 를 만족하는 $x$ 의 값의 범위는?
(1) $0<x<1$
(2) $1<x<2 \sqrt{2}$
(3) $2 \sqrt{2}<x<3$
(4) $3<x<4$
(5) $x>4$

##### 정답
⑤

##### 신사고 쌤의 KEY POINT
세 함수의 그래프를 좌표평면 위 에 나타내고, 그래프의 교점의 $x$ 좌표를 구한다.

##### 풀이
세 함수 $y=f(x), y=g(x), y=h(x)$ 의 그래프를 좌표평면 위에 나타내면 오른쪽 그림과 같다.
따라서 부등식 $f(x)>g(x)>h(x)$ 를 만 족하는 $x$ 의 값의 범위는
$$
x>4
$$
답 ⑤
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_078.jpg)

---

#### 03. `TZ10-17-P03` (단답형)

##### 문제
두 함수 $f(x)=\sqrt{x}, g(x)=a x+b$ 가 $f(1)=g(1), f(4)=g(4)$ 를 만족할 때, $1 \leqq x \leqq 4$ 인 범위에서 $f(x)$ 와 $g(x)$ 의 차가 최대가 될 때의 $x$ 의 값을 구 하시오.

##### 정답
$\frac{9}{4}$

##### 신사고 쌤의 KEY POINT
$x$ 좌표가 $x=1, x=4$ 인 점에서 두 함수 $f(x), g(x)$ 의 그래프가 만나도록 그림을 그려 본다.

##### 풀이
$f(1)=g(1)$ 에서 $\quad a+b=1$
$f(4)=g(4)$ 에서 $\quad 4 a+b=2$
(ㄱ), (ㄴ)을 연립하여 풀면 $\quad a=\frac{1}{3}, b=\frac{2}{3}$
$\therefore g(x)=\frac{1}{3} x+\frac{2}{3}$
오른쪽 그림과 같이 $1 \leqq x \leqq 4$ 인 범위에서는
$$
f(x) \geqq g(x)
$$
이므로 함수값의 차는
$$
f(x)-g(x)=\sqrt{x}-\frac{1}{3} x-\frac{2}{3}
$$
$\sqrt{x}=t(1 \leqq t \leqq 2)$ 로 놓으면
$$
f(x)-g(x)=F(t)=-\frac{1}{3} t^{2}+t-\frac{2}{3}=-\frac{1}{3}\left(t-\frac{3}{2}\right)^{2}+\frac{1}{12}
$$
따라서 $t=\frac{3}{2}$, 즉 $x=\frac{9}{4}$ 일 때 $f(x)-g(x)$ 는 최대값 $\frac{1}{12}$ 을 갖는다.
답 $\frac{9}{4}$

---

#### 04. `TZ10-17-P04`

##### 문제
무리함수 $f(x)=\sqrt{a x}(a>0)$ 의 그래프와 원 $(x-3)^{2}+(y-3)^{2}=4$ 가 만 나는 두 점을 $A , B$ 라 하고, 역함수 $y=f^{-1}(x)$ 의 그래프와 원이 만나는 두 점을 C, D라 하자. 두 직선 AB, CD의 기울기를 각각 $m_{1}, m_{2}$ 라 할 때, $m_{1}, m_{2}$ 사이의 관계식은?
(1) $m_{1} m_{2}=-1$
(2) $m_{1} m_{2}=\frac{1}{2}$
(3) $m_{1} m_{2}=1$
(4) $\frac{m_{2}}{m_{1}}=\sqrt{2}$
(5) $\frac{m_{2}}{m_{1}}=2$

##### 정답
③

##### 신사고 쌤의 KEY POINT
기울기가 $m$ 인 직선과 $y=x$ 에 대 하여 대칭인 직선의 기울기는 $\frac{1}{m}$ 이다.

##### 풀이
원 $(x-3)^{2}+(y-3)^{2}=4$ 는 직선 $y=x$ 에 대
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_079.jpg)
하여 대칭이고, 함수 $y=f(x)$ 의 그래프와 역 함수 $y=f^{-1}(x)$ 의 그래프도 직선 $y=x$ 에 대 하여 대칭이므로 오른쪽 그림에서 두 직선 AB, CD는 직선 $y=x$ 에 대하여 대칭이다. 직선 AB의 방정식을 $y=m_{1} x+n$ 이라 하면 직선 CD의 방정식은 $x=m_{1} y+n$, 즉 $y=\frac{1}{m_{1}} x-\frac{n}{m_{1}}$ 이다.
따라서 $m_{2}=\frac{1}{m_{1}}$ 이므로 $\quad m_{1} m_{2}=1$ 답 ③

**신사고 쌤의 특별한 별해**

두 점 A, B의 좌표를 각각 $(p, q),(r, s)$ 라 하면 두 점 C, D의 좌표는 각각 $(q, p),(s, r)$ 이므로 $\quad m_{1}=\frac{s-q}{r-p}, m_{2}=\frac{r-p}{s-q} \quad \therefore m_{1} m_{2}=1$

---

#### 05. `TZ10-17-P05`

##### 문제
오른쪽 그림은 분수함수 $y=\frac{b}{x+a}+c$ 의 그래프의 개
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_147.jpg)
형이다. 다음 중 무리함수 $y=a-\sqrt{b x+c}$ 의 그래프의 개형으로 옳은 것은?
(1)
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_148.jpg)
(2)
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_149.jpg)
(3)
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_150.jpg)
(4)
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_151.jpg)
(5)
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_152.jpg)

##### 정답
④

##### 신사고 쌤의 KEY POINT
분수함수의 그래프에서 상수 $a$, $b, c$ 의 부호를 알아낸다.

##### 풀이
분수함수 $y=\frac{b}{x+a}+c$ 의 그래프가 제 1, 3 사분면에 있으므로 $\quad b>0$ 또, 점근선의 교점 $(-a, c)$ 가 제 1 사분면에 있으므로
$$
-a>0, c>0 \quad \therefore a<0, c>0
$$
따라서 무리함수 $y=a-\sqrt{b x+c}=a-\sqrt{b\left(x+\frac{c}{b}\right)}$ 의 그래프는 $y=-\sqrt{b x}$ 의 그래프를 $x$ 축의 방향으로 $-\frac{c}{b}$ 만큼, $y$ 축의 방향으로 $a$ 만 큼 평행이동한 것이다. 이 때, $-\frac{c}{b}<0, a<0$ 이므로 그래프의 개형으로 옳은 것은 (4)이다. 답 ④

---

#### 06. `TZ10-17-P06` (서술형 주관식)

##### 문제
양의 실수 전체의 집합 $R^{+}$에서 $R^{+}$로의 두 함수 $f$ 와 $h$ 를
$$
f(x)=x^{2}, h(x)=\frac{100 x+200}{f(x)}
$$
으로 정의한다. 함수 $f(x)$ 의 역함수를 $g(x)$ 라 할 때, $(h \circ g)(25)$ 의 값을 구하시오. [6점]

##### 정답
28

##### 신사고 쌤의 KEY POINT
함수 $f(x)$ 의 역함수가 $g(x)$ 이므 로
$$
f(a)=b \Longleftrightarrow g(b)=a
$$

##### 풀이
$g(25)=a$ 라 하면 $\quad f(a)=25 \quad \therefore a^{2}=25$
그런데 $a>0$ 이므로 $\quad a=5 \quad \therefore g(25)=5$ 3점
$$
\begin{aligned}
\therefore(h \circ g)(25) & =h(5)=\frac{100 \cdot 5+200}{f(5)}=\frac{700}{25} \\
& =28 \quad \quad \cdots \cdots 3 \text { 점 }
\end{aligned}
$$
답 28

---

#### 07. `TZ10-17-P07` (서술형 주관식)

##### 문제
두 함수 $f(x)=\sqrt{49-x^{2}}$ 과 $g(x)=|(x-1)(x-5)|$ 에 대하여 합성함수 $(g \circ f)(x)$ 의 최대값과 최소값의 합을 구하시오. [8점]

##### 정답
12

##### 신사고 쌤의 KEY POINT
$f(x)$ 의 치역을 구하고 그 범위에 서 $g(f(x))$ 의 그래프를 그린다.

##### 풀이
$y=\sqrt{49-x^{2}}$ 의 양변을 제곱하면 $\quad y^{2}=49-x^{2}$
$$
\therefore x^{2}+y^{2}=49 \quad(y \geqq 0)
$$
오른쪽 그림에서
$$
0 \leqq f(x) \leqq 7
$$
3점
$f(x)=t(0 \leqq t \leqq 7)$ 라 하면
$$
\begin{aligned}
y & =(g \circ f)(x)=g(f(x))=g(t) \\
& =|(t-1)(t-5)|
\end{aligned}
$$
$0 \leqq t \leqq 7$ 이므로 오른쪽 그림에서 최대값은 12, 최소값은 0이다. 4점
따라서 구하는 합은 12 이다. 1점

![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_080.jpg)

![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_081.jpg)
답 12

---

#### 08. `TZ10-17-P08` (서술형 주관식)

##### 문제
함수 $f(x)=\frac{\sqrt{4+2 \sqrt{4 x-x^{2}}-\sqrt{4-2 \sqrt{4 x-x^{2}}}}}{2}$ 의 최대값을 $M$ 이라 할 때, $M^{2}$ 의 값을 구하시오. [8점]

##### 정답
2

##### 신사고 쌤의 KEY POINT
두 양수 $a, b$ 에 대하여
$$
\begin{aligned}
& \sqrt{(a+b)+2 \sqrt{a b}}=\sqrt{a}+\sqrt{b} \\
& \sqrt{(a+b)-2 \sqrt{a b}}=|\sqrt{a}-\sqrt{b}|
\end{aligned}
$$
임을 이용하여 함수 $f(x)$ 의 식을 간단히 한다.

##### 풀이
$4 x-x^{2} \geqq 0$ 에서 $0 \leqq x \leqq 4$ 이고

$$
\begin{aligned}
& \sqrt{4+2 \sqrt{4 x-x^{2}}}=\sqrt{4+2 \sqrt{x(4-x)}}=\sqrt{x}+\sqrt{4-x} \\
& \sqrt{4-2 \sqrt{4 x-x^{2}}}=\sqrt{4-2 \sqrt{x(4-x)}}=|\sqrt{x}-\sqrt{4-x}|
\end{aligned}
$$

3점
그런데 $0 \leqq x<2$ 이면 $\sqrt{x}<\sqrt{4-x}, 2 \leqq x \leqq 4$ 이면 $\sqrt{x} \geqq \sqrt{4-x}$ 이므로

$$
\begin{aligned}
f(x) & =\frac{1}{2}(\sqrt{x}+\sqrt{4-x}-|\sqrt{x}-\sqrt{4-x}|) \\
& =\left\{\begin{array}{ll}
\sqrt{x} & (0 \leqq x<2) \\
\sqrt{4-x} & (2 \leqq x \leqq 4)
\end{array} \quad\right. \text { ⋯⋯ 3점 }
\end{aligned}
$$

3점

![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_082.jpg)
답 2

---

# VII. 삼각함수

## 18 삼각함수

### 핵심 개념 정리 (TEXT ZIP)

1 삼각함수의 정의
$\overline{ OP }=r$ 인 점 $P (x, y)$ 에 대하여 동경 OP 가 나타내는
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_155.jpg)
일반각의 크기를 $\theta$ (라디안)라 할 때,

$$
\begin{aligned}
& \sin \theta=\frac{y}{r}, \cos \theta=\frac{x}{r}, \tan \theta=\frac{y}{x} \\
& \operatorname{cosec} \theta=\frac{r}{y}, \sec \theta=\frac{r}{x}, \cot \theta=\frac{x}{y}
\end{aligned}
$$

2 삼각함수 사이의 관계

(1) $\tan \theta=\frac{\sin \theta}{\cos \theta}, \cot \theta=\frac{\cos \theta}{\sin \theta}$
(2) $\sin ^{2} \theta+\cos ^{2} \theta=1, \underline{1+\tan ^{2} \theta=\sec ^{2} \theta{ }^{(2)}}, \underline{1+\cot ^{2} \theta=\operatorname{cosec}^{2} \theta}{ }^{(3)}$

3 여러 가지 각의 삼각함수 ${ }^{(4)}$

(1) $\sin (2 n \pi+\theta)=\sin \theta, \cos (2 n \pi+\theta)=\cos \theta, \tan (2 n \pi+\theta)=\tan \theta$
(2) $\sin (-\theta)=-\sin \theta, \cos (-\theta)=\cos \theta, \tan (-\theta)=-\tan \theta$
(3) $\sin \left(\frac{\pi}{2} \pm \theta\right)=\cos \theta, \cos \left(\frac{\pi}{2} \pm \theta\right)=\mp \sin \theta, \tan \left(\frac{\pi}{2} \pm \theta\right)=\mp \cot \theta$
(4) $\sin (\pi \pm \theta)=\mp \sin \theta, \cos (\pi \pm \theta)=-\cos \theta, \tan (\pi \pm \theta)= \pm \tan \theta$ (단, $n$ 은 정수, 복부호 동순)

4 삼각함수의 최대 • 최소와 주기

| 삼각함수 | 최대값 | 최소값 | 주기 |
| :--- | :--- | :--- | :--- |
| $y=a \sin (b x+c)+d$ | $\|a\|+d$ | $-\|a\|+d$ | $\frac{2 \pi}{\|b\|}$ |
| $y=a \cos (b x+c)+d$ | $\|a\|+d$ | $-\|a\|+d$ | $\frac{2 \pi}{\|b\|}$ |
| $y=a \tan (b x+c)+d$ | 없다. | 없다. | $\frac{\pi}{\|b\|}$ |

5 삼각방정식과 삼각부등식의 풀이

(1) 삼각방정식의 풀이
    (i) 주어진 방정식을 $\sin x=a$ (또는 $\cos x=a, \tan x=a$ )의 꼴로 고친다.
    (ii) 함수 $y=\sin x$ (또는 $y=\cos x, y=\tan x$ )의 그래프와 $y=a$ 의 그래프 의 교점의 $x$ 좌표를 구한다.
(2) 삼각부등식의 풀이
    (i) 부등호를 등호로 바꾸어 삼각방정식을 푼다.
    (ii) 삼각함수의 그래프를 이용하여 ${ }^{(5)}$ 주어진 부등식을 만족하는 각의 크기의 범위를 구한다.
(1) $\operatorname{cosec} \theta=\frac{1}{\sin \theta}$
$$
\begin{aligned}
& \sec \theta=\frac{1}{\cos \theta} \\
& \cot \theta=\frac{1}{\tan \theta}
\end{aligned}
$$
(2) $\sin ^{2} \theta+\cos ^{2} \theta=1$ 의 양변을 $\cos ^{2} \theta$ 로 나눈 것이다.
(3) $\sin ^{2} \theta+\cos ^{2} \theta=1$ 의 양변을 $\sin ^{2} \theta$ 로 나눈 것이다.
(4) $\frac{n}{2} \pi \pm \theta$ ( $n$ 은 정수)의 삼각함수 를 $\theta$ 의 삼각함수로 변형하는 방 법
    (i) $n$ 이 짝수이면 그대로, $n$ 이 홀수이면
$$
\begin{aligned}
& \sin \rightarrow \cos , \cos \rightarrow \sin , \\
& \tan \rightarrow \cot
\end{aligned}
$$
로 바꾼다.
    (ii) $\theta$ 를 예각으로 생각했을 때 $\frac{n \pi}{2} \pm \theta$ 가 나타내는 동경 이 위치하는 사분면에서 주어진 삼각함수의 부호가 양이면 +, 음이면 -를 붙인다.
(5) 부등식 $f(x)>g(x)$ 의 해는 함수 $y=f(x)$ 의 그래프가 함 수 $y=g(x)$ 의 그래프보다 위 쪽에 있는 $x$ 의 값의 범위이다.

### STEP 1. WARMING UP

#### 001. `TZ10-18-W01`

##### 문제
> *(원본 본문 OCR에서 문항이 누락되어 해설만 수록되었습니다.)*

##### 풀이
두 각 $8 \theta$ 와 $2 \theta$ 의 동경이 일치하므로 두 각의 차는 $360^{\circ}$ 의 배수이다. 즉,
$8 \theta-2 \theta=360^{\circ} \times n$ (단, $n$ 은 자연수)
$$
\therefore \theta=60^{\circ} \times n
$$
이 때, $0^{\circ}<\theta<90^{\circ}$ 이므로
$$
\theta=60^{\circ}
$$
답 60°

---

#### 002. `TZ10-18-W02`

##### 문제
오른쪽 그림과 같이 반지름의 길이가 4이고 중심각의 크기가 60°
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_156.jpg)
인 부채꼴에 내접하는 원이 있다. 이 때, 원의 내부를 제외한 부채 꼴의 어두운 부분의 넓이는?
(1) $\frac{7}{9} \pi$
(2) $\frac{8}{9} \pi$
(3) $\pi$
(4) $\frac{9}{8} \pi$
(5) $\frac{9}{7} \pi$

##### 풀이
부채꼴의 넓이는
$$
\frac{1}{2} \times 4^{2} \times \frac{\pi}{3}=\frac{8}{3} \pi
$$
내접원의 반지름의 길이를 $r$
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_083.jpg)
라 하면 오른쪽 그림에서
$$
\begin{aligned}
& \sin 30^{\circ}=-\frac{r}{4-r} \\
& \therefore r=\frac{4}{3}
\end{aligned}
$$
따라서 어두운 부분의 넓이는
$$
\frac{8}{3} \pi-\left(\frac{4}{3}\right)^{2} \pi=\frac{8}{9} \pi
$$
답 ②

---

#### 003. `TZ10-18-W03`

##### 문제
오른쪽 그림은 삼각함수 $y=a \sin b x+c$ 의 그래프
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_157.jpg)
이다. 이 때, 상수 $a, b, c$ 에 대하여 $3 a+2 b+c$ 의 값을 구하시오. (단, $a>0, b>0$ )

##### 풀이
주어진 그래프에서 최대값은 3 , 최소값은 -1 이므로
$$
\begin{aligned}
& a+c=3,-a+c=-1 \\
& \therefore a=2, c=1
\end{aligned}
$$
또, 주기가 $\pi$ 이므로
$$
\begin{aligned}
& \frac{2 \pi}{b}=\pi \quad \therefore b=2 \\
& \therefore 3 a+2 b+c=11
\end{aligned}
$$
답 11

---

#### 004. `TZ10-18-W04`

##### 문제
$0 \leqq x \leqq \pi$ 일 때, 삼각함수 $y=\cos ^{2} x-\sin x$ 의 최대값과 최소값의 합은?
(1) -2
(2) -1
(3) 0
(4) 1
(5) 2

##### 풀이
$\sin ^{2} x+\cos ^{2} x=1$ 에서 $\cos ^{2} x=1-\sin ^{2} x$ 이므로
$$
\begin{aligned}
y & =\cos ^{2} x-\sin x \\
& =\left(1-\sin ^{2} x\right)-\sin x
\end{aligned}
$$
$\sin x=t$ 로 놓으면 $0 \leqq x \leqq \pi$ 에서
$$
\begin{aligned}
& 0 \leqq t \leqq 1 \\
& \therefore y=-t^{2}-t+1=-\left(t+\frac{1}{2}\right)^{2}+\frac{5}{4}
\end{aligned}
$$
즉, 함수 $y=-t^{2}-t+1$ 은 $t=0$ 에서 최대값 1 을, $t=1$ 에서 최소값 -1 을 갖는다.
따라서 최대값과 최소값의 합은 0이다.
답 ③

---

#### 005. `TZ10-18-W05`

##### 문제
이차함수 $y=f(x)$ 의 그래프가 오른쪽 그림과 같을 때, $t$ 에 대 한 방정식 $f(\cos t)=0$ 의 모든 실근의 합은? (단, $0 \leqq t \leqq 2 \pi$ )
(1) $\frac{\pi}{2}$
(2) $\pi$
(3) $\frac{3}{2} \pi$
(4) $2 \pi$
(5) $3 \pi$
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_158.jpg)

##### 풀이
$f(\cos t)=0$ 에서 $\cos t=X$ 로 치환하면
$$
f(X)=0,-1 \leqq X \leqq 1
$$
주어진 그래프에서 $f(X)=0$ 을 만족하는 $X$ 의 값은
$$
X=0 \text { 또는 } X=2
$$
그런데 $-1 \leqq X \leqq 1$ 이므로 $X=0$, 즉 $\cos t=0$
따라서 $0 \leqq t \leqq 2 \pi$ 에서 $\cos t=0$ 을 만족하는 $t$ 의 값은
$$
t=\frac{\pi}{2} \text { 또는 } t=\frac{3}{2} \pi
$$
이므로 방정식 $f(\cos t)=0$ 의 모든 실근의 합은
$$
\frac{\pi}{2}+\frac{3}{2} \pi=2 \pi
$$
답 ④

**신사고 쌤의 특별한 별해**
$y=f(x)$ 의 그래프에서 $\quad f(x)=-x(x-2)$
$f(\cos t)=0$ 에서 $\quad-\cos t(\cos t-2)=0$
이 때, $-1 \leqq \cos t \leqq 1$ 이므로 $\quad \cos t=0$

$$
\therefore t=\frac{\pi}{2} \text { 또는 } t=\frac{3}{2} \pi
$$

---

### STEP 2. MAIN TRAINING

#### 예제 1 호의 길이 `TZ10-18-E1`

오른쪽 그림과 같이 반지름의 길이가 100 m 인 원 모양의 호수 중심에 분수대가 있 다. 분수대로부터 200 m 떨어진 지점에 매점이 있고, 분수대를 중심으로 매점과 반 대 방향으로 같은 거리만큼 떨어진 지점에 은우가 있다. 은우가 호수를 가로지르지 않고 매점까지 갈 수 있는 최단 거리는?
(1) $50\left(4+\frac{\pi}{3}\right) m$
(2) $50\left(4 \sqrt{3}+\frac{\pi}{3}\right) m$
(3) $100\left(\sqrt{3}+\frac{\pi}{3}\right) m$
(4) $100\left(2 \sqrt{3}+\frac{\pi}{3}\right) m$
(5) $100(\sqrt{3}+\pi) m$
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_159.jpg)

(7) |구하는것은 | 호수를 가로지르지 않고 매점까지 갈 수 있는 최단 거리
(x) |주어진조건|
(1) 반지름의 길이가 100 m 인 원 모양의 호수 중심에 분수대가 있다.
(2) 매점과 은우는 분수대로부터 각각 200 m 씩 떨어져 있는데 정반대쪽에 있다.
0 | 알고있는것| 반지름의 길이가 $r$, 중심각의 크기가 $\theta$ (라디안)인 부채꼴의 호의 길이 $l$ 은 $\quad l=r \theta$
분수대가 있는 지점을 O라 하고 은우가 있는 지점 을 A, 매점이 있는 지점을 C라 하면 은우가 호수를 가로지르지 않고 최단 거리로 매점까지 가는 방법은 $A \rightarrow B \rightarrow D \rightarrow C$ 순으로 가는 것이다.
$$
\overline{AB}=\overline{CD}=\sqrt{200^{2}-100^{2}}=100 \sqrt{3}(m)
$$
$\angle AOB =\angle COD =\frac{\pi}{3}$ 이므로 $\quad \angle BOD =\frac{\pi}{3}$
$$
\therefore \widehat{BD}=100 \cdot \frac{\pi}{3}=\frac{100}{3} \pi(m)
$$
따라서 구하는 최단 거리는
$$
\begin{aligned}
\overline{AB}+\overparen{BD}+\overline{DC} & =100 \sqrt{3}+\frac{100}{3} \pi+100 \sqrt{3} \\
& =100\left(2 \sqrt{3}+\frac{\pi}{3}\right)(m)
\end{aligned}
$$
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_160.jpg)
답 ④

$\angle B =90^{\circ}$ 인 직각삼각형 ABCoㅔㅅ
$\overline{ AB }: \overline{ BC }: \overline{ CA }=\sqrt{3}: 1: 2$
이면 $\angle A =\frac{\pi}{6}, \angle C =\frac{\pi}{3}$ 이다. $\square$

바자름의 길이가 $r$, 중심각의 크기가 $\theta$ (라디안)인 부채꼴 의 호의 길이를 $l$, 넓이를 $S$ 라고 하면

$$
\begin{aligned}
& l=r \theta \\
& S=\frac{1}{2} r^{2} \theta=\frac{1}{2} r l
\end{aligned}
$$

---

#### 유제 1-1 `TZ10-18-Y1-1`

##### 문제
반지름의 길이가 30 인 구 위의 한 점 N 에 길이가 $5 \pi$ 인 실의 한 끝 을 고정한다. 실을 팽팽하게 유지하면서 구의 표면을 따라 실의 나머 지 한 끝을 한 바퀴 돌렸을 때, 구의 표면에 생기는 실 끝의 자취의 길이를 $l$ 이라 하자. $\frac{l}{\pi}$ 의 값을 구하시오.
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_161.jpg)

##### 풀이
오른쪽 그림과 같이
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_084.jpg)
구의 중심을 O, 실의 한 끝이 놓 인 지점을 M 이라 하면

$$
\overline{OM}=\overline{ON}=30
$$

$\angle NOM =\theta$ 라 하면
$\widehat{ MN }=30 \theta$ 이므로

$$
30 \theta=5 \pi \quad \therefore \theta=\frac{\pi}{6}
$$

이 때, 구하는 자취의 길이는 점 M 이
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_085.jpg)
그리는 원의 둘레이므로 이 원의 중 심을 $O ^{\prime}$ 이라 하면 반지름 $\overline{ O ^{\prime} M }$ 의 길 이는

$$
\begin{aligned}
\overline{O^{\prime} M} & =\overline{OM} \sin \frac{\pi}{6} \\
& =30 \cdot \frac{1}{2}=15
\end{aligned}
$$

따라서 점 M 이 그리는 자취, 즉 원의 둘레의 길이 $l$ 은

$$
\begin{aligned}
& l=2 \pi \cdot 15=30 \pi \\
& \therefore \frac{l}{\pi}=\frac{30 \pi}{\pi}=30
\end{aligned}
$$

답 30

---

#### 예제 2 삼각함수의 정의 `TZ10-18-E2`

$\angle C =90^{\circ}$ 인 직각삼각형 ABC 에 대하여

$$
p=\sin A+\sin B, \quad q=\sin ^{2} A+\sin ^{2} B, \quad r=\sin A \sin B
$$

라 할 때, $p, q, r$ 의 대소 관계를 옳게 나타낸 것은?
(1) $p<q<r$
(2) $p<r<q$
(3) $q<p<r$
(4) $r<p<q$
(5) $r<q<p$

(ㄱ) |구하는것은| $p, q, r$ 의 대소 관계
(*) |주어 진조건| $\angle C =90^{\circ}$ 인 직각삼각형ABC에서 $p=\sin A+\sin B, q=\sin ^{2} A+\sin ^{2} B, r=\sin A \sin B$
0 알고있는것| 직각삼각형 ABC에서 각 A, B, C의 대변을 각각 $a, b, c$ 라 하면 $\sin A=\frac{a}{c}, \cos A=\frac{b}{c}, \tan A=\frac{a}{b}$

룰 오른쪽 그림에서

$$
\begin{aligned}
p & =\sin A+\sin B=\frac{a}{c}+\frac{b}{c} \\
& =\frac{a+b}{c}>1\left(\because \frac{a+b>c}{c}\right. \\
q & =\sin ^{2} A+\sin ^{2} B=\left(\frac{a}{c}\right)^{2}+\left(\frac{b}{c}\right)^{2} \\
& =\frac{a^{2}+b^{2}}{c^{2}}=1\left(\because \frac{\left.a^{2}+b^{2}=c^{2}\right)}{r}\right. \\
r & =\sin A \sin B=\frac{a}{c} \cdot \frac{b}{c}<1\left(\because \frac{a}{c}<1, \frac{b}{c}<1\right)
\end{aligned}
$$

이상에서 $p, q, r$ 의 대소 관계는 $\quad r<q<p$ 답 ⑤
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_162.jpg)

삼각형의 두 변의 길이의 합 은 나머지 한 변의 길이보다 크다.

직각삼각형에서 직각을낀두 변의 길이가 $a, b$ 이고, 빗벼 의 길이가 $c$ 이면

$$
a^{2}+b^{2}=c^{2}
$$

---

#### 유제 2-1 `TZ10-18-Y2-1`

##### 문제
오른쪽 그림과 같이 $\overline{ P _{0} P _{1}}$ 을 지름으로 하는 반원 모양의 유리창이 있다. 이 때 $\begin{aligned} & \angle P_{0} P_{1} P_{2}=1^{\circ}, \angle P_{1} P_{2} P_{3}=2^{\circ}, \angle P_{2} P_{3} P_{4}=4^{\circ}, \\ & \cdots, \angle P_{k-1} P_{k} P_{k+1}=\left(2^{k-1}\right)^{\circ}(k=1,2, \cdots, 6) \end{aligned}$![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_163.jpg)
를 만족하도록 반원 위에 점 $P _{2}, P _{3}, \cdots, P _{7}$ 을 잡고, 7가지 무지개색 테이프를 붙였다. 즉, $\overline{ P _{0} P _{1}}$ 에는 빨간색 테이프, $\overline{ P _{1} P _{2}}$ 에는 주황색 테이프, $\overline{ P _{2} P _{3}}$ 에는 노란색 테이프, $\overline{ P _{3} P _{4}}$ 에는 초록색 테이프, $\cdots, \overline{ P _{6} P _{7}}$ 에는 보라색 테이프를 붙였다. 초록색 테이프의 길이가 30 cm 일 때, 이 유리창의 반지름의 길이는? (단, 테이프의 폭은 무시한다.)
(1) $15 \cos 4^{\circ} cm$
(2) $15 \sec 4^{\circ} cm$
(3) $15 \cos 7^{\circ} cm$
(4) $15 \sec 7^{\circ} cm$
(5) $30 \cos 10^{\circ} cm$

##### 풀이
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_086.jpg)
위의 그림에서 반원의 중심을 O라 하고, 중심 O에서 선 분 $P _{3} P _{4}$ 에 내린 수선의 발을 H라 하면

$$
\overline{HP_{4}}=\frac{1}{2} \overline{P_{3} P_{4}}=15(cm), \angle OP_{4} H=7^{\circ}
$$

$\frac{\overline{ HP }_{4}}{\overline{ OP }_{4}}=\cos 7^{\circ}$ 이므로

$$
\overline{OP_{4}}=\overline{HP_{4}} \sec 7^{\circ}=15 \sec 7^{\circ}(cm)
$$

답 ④

---

#### 예제 3 삼각함수의 그래프 `TZ10-18-E3`

오른쪽 그림과 같이 경사면은 수평면과 $60^{\circ}$ 를 이루고，햇빛이 수평면에 수
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_164.jpg)
직으로 비추고 있다．수평면과 경사면의 경계선 위의 한 지점 P에서 경계선 과 수직으로 1m 떨어진 수평면 위의 지점 A에 길이가 2m인 막대를 수평 면에 수직으로 세웠다．이 막대를 P지점 쪽으로 $x$（라디안）만큼 기울일 때의 막대의 그림자의 길이를 $f(x)$ 라 할 때，다음 중 $y=f(x)$ 의 그래프의 개형 은？$\left(\right.$ 단， $\left.0 \leqq x<\frac{\pi}{2}\right)$
①
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_165.jpg)
（2）
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_166.jpg)
③
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_167.jpg)
④
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_168.jpg)
⑤
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_169.jpg)
（7）｜구하는것은｜함수 $y=f(x)$ 의 그래프의 개형
｜주어 진조건｜$f(x)$ 는 길이가 2m인 막대를 $x$（라디안）만큼 기울일 때의 막대의 그림자의 길이이다．
｜해결전략은｜그림자가 수평면에만 생기는 경우와 수평면과 경사면에 모두 생기는 경우로 $x$ 의 구간을 나눈다．

（i） 막대의 그림자가 수평면에만 생기는 경우，즉 $0 \leqq x \leqq \frac{\pi}{6}$ 일 때
〈그림 1〉에서 $\quad f(x)=\overline{ AC }=2 \cos \left(\frac{\pi}{2}-x\right)=2 \sin x$
（ii） 막대의 그림자가 수평면과 경사면에 모두 생기는 경우，즉 $\frac{\pi}{6}<x<\frac{\pi}{2}$ 일 때
〈그림 2〉에서 $\quad \overline{ PB _{1}}=2 \cos \left(\frac{\pi}{2}-x\right)-1=2 \sin x-1$
$$
\therefore \overline{PC}=2 \overline{PB_{1}}=4 \sin x-2 \quad \therefore f(x)=\overline{AP}+\overline{PC}=4 \sin x-1
$$
（i） ，（ii）에서 $y=f(x)$ 의 그래프는 〈그림 3〉과 같다．
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_170.jpg)

답（1）

---

#### 유제 3-1 `TZ10-18-Y3-1`

##### 문제
$0 \leqq x \leqq 2 \pi$ 일 때，두 함수 $y=\sin 2 x$ 와 $y=\cos 3 x$ 의 그래프의 교점의 개수를 구하시오．

##### 풀이
$y=\sin 2 x, y=\cos 3 x$ 의 주기는 각각 $\frac{2 \pi}{2}=\pi, \frac{2 \pi}{3}$ 이므로 그래프는 다음과 같다.
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_087.jpg)

---

#### 예제 4 삼각함수의 최대 • 최소 `TZ10-18-E4`

한 변의 길이가 4 인 정사각형 ABCD 의 꼭지점 $A , B , C , D$ 가 각각
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_171.jpg)
점 $(-2,0),(2,0),(2,4),(-2,4)$ 에 오도록 정사각형을 좌표평면 위 에 놓았다. $\overline{ AD }$ 와 $\overline{ AB }$ 가 각각 점 ( $-2,0$ )과 원점 O를 지나도록 하면서 꼭 지점 A가 원점 O에 도달하도록 정사각형 ABCD를 시계 반대 방향으로 움 직일 때, 꼭지점 B 의 $x$ 좌표의 범위는 $m \leqq x \leqq M$ 이다. 이 때, $M+m$ 의 값 을 구하시오.

(7) |구하는것은 | 꼭지점 B의 $x$ 좌표의 최대값과 최소값의 합
(x) |주어진조건|
(1) A(-2, 0), B(2, 0), C(2, 4), D(-2, 4)
(2) 정사각형 ABCD를 시계 반대 방향으로 꼭지점 A가 원점 O에 도달하도록 움직인다.
(ㅇ) |해결전략은| 점 A의 자취는 중심의 좌표가 (-1, 0), 반지름의 길이가 1인 반원이다.

$\angle A =90^{\circ}$ 이므로 점 A는 점 $(-1,0)$ 을 중심
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_172.jpg)
으로 하고 반지름의 길이가 1 인 반원의 둘레를 움직인다. 선분 OB가 $x$ 축의 양의 방향과 이루 는 각의 크기를 $\theta$ 라 하면

$$
\overline{OA}=2 \cos \theta, \overline{OB}=\overline{AB}-\overline{OA}=4-2 \cos \theta
$$

점 B 의 $x$ 좌표는

$$
\begin{aligned}
x & =\overline{OB} \cos \theta=(4-2 \cos \theta) \cdot \cos \theta=4 \cos \theta-2 \cos ^{2} \theta \\
& =-2(\cos \theta-1)^{2}+2
\end{aligned}
$$

이 때, $0^{\circ} \leqq \theta \leqq 90^{\circ}$ 이므로 $\quad 0 \leqq \cos \theta \leqq 1$
따라서 $x$ 의 최대값은 $\cos \theta=1$ 일 때 2이고, $x$ 의 최소값은 $\cos \theta=0$ 일 때 0 이므로 $\quad 0 \leqq x \leqq 2 \quad \therefore M+m=2$ 답 2

정의역이 $\{x \mid \alpha \leqq x \leqq \beta\}$ 인 이차함수

$$
f(x)=a(x-m)^{2}+n
$$

에서 $\alpha \leqq m \leqq \beta$ 이면 함수값 $f(\alpha), f(\beta), f(m)$ 중에 최 대값과 최소값이 있다.

---

#### 유제 4-1 `TZ10-18-Y4-1`

##### 문제
오른쪽 그림과 같이 좌표평면 위의 두 점 $A (1,0)$, $B (2,0)$ 을 이은 선분을 한 변으로 하는 정사각형 ABCD 를 꼭지점 B를 중심으로 시계 방향으로 $\theta$ 만큼 회전시켰 다. 점 C가 이동한 점을 C'이라 할 때, 선분 OC'의 길이 는? (단, $0 \leqq \theta \leqq \frac{\pi}{2}$ 이고, 점 O 는 원점이다.)
(1) $\sqrt{4+4 \sin \theta}$
(2) $\sqrt{5+4 \sin \theta}$
(3) $\sqrt{6+4 \sin \theta}$
(4) $\sqrt{4+4 \cos \theta}$
(5) $\sqrt{5+4 \cos \theta}$

##### 풀이
> *(원본 해설 OCR에서 풀이가 누락되었습니다.)*

---

### STEP 3. PERFECT EXERCISE

#### 01. `TZ10-18-P01`

##### 문제
오른쪽 그림과 같이 폭이 1 로 일정한 2 개의 띠가 $\theta$
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_173.jpg)
의 각을 이루며 겹쳐져 있다. 겹쳐진 부분의 넓이를 $f(\theta)$ 라 할 때, 다음 중 $y=f(\theta)$ 의 그래프의 개형 은? (단, $0<\theta \leqq \frac{\pi}{2}$ )
(1)
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_174.jpg)
(2)
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_175.jpg)
③
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_176.jpg)
④
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_177.jpg)
⑤
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_178.jpg)

##### 정답
④

##### 신사고 쌤의 KEY POINT
겹쳐진 부분은 평행사변형으로, 그 넓이는 (밑변의 길이) × (높이) 로 구할 수 있다.

##### 풀이
띠의 폭이 일정하므로 겹쳐진 부분은 평행사변형
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_088.jpg)
이다.
평행사변형의 밑변의 길이를 $a$ 라 하면
$$
\sin \theta=\frac{1}{a} \quad \therefore a=\frac{1}{\sin \theta}
$$
평행사변형의 높이는 1 이므로 넓이 $f(\theta)$ 는
$$
f(\theta)=\frac{1}{\sin \theta} \cdot 1=\frac{1}{\sin \theta}
$$
$0<\theta \leqq \frac{\pi}{2}$ 에서 $\theta$ 의 값이 증가함에 따라 $\sin \theta$ 의 값이 증가하므로 $\frac{1}{\sin \theta}$ 의 값은 감소하고, $0<\sin \theta \leqq 1$ 이므로 $\frac{1}{\sin \theta} \geqq 1$ 이다. 따라서 보기 중 $y=f(\theta)$ 의 그래프가 될 수 있는 것은 (4)이다.
답 ④

---

#### 02. `TZ10-18-P02` (단답형)

##### 문제
오른쪽 그림과 같이 삼각형 ABC 에서 변 BC
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_179.jpg)
위의 점 D 에 대하여
$$
\overline{AD}=\overline{BD}, \quad \overline{AB}=\overline{AC}=\overline{CD}
$$
이다. $\angle ABD =\theta$ 일 때, $4 \cos 2 \theta$ 의 값을 구하 시오.

##### 정답
$-1+\sqrt{5}$

##### 신사고 쌤의 KEY POINT
두 이등변삼각형의 밑각의 크기 가 서로 같으면 두 삼각형은 닮은 도형이므로 닮음비를 이용할 수 있다.

##### 풀이
두 삼각형 ABC 와 ABD 가 모두 이등변삼
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_089.jpg)
각형이므로
$$
\angle ACB=\angle ABD=\angle BAD=\theta
$$
$\angle ADC$ 는 $\triangle ABD$ 의 한 외각이므로
$$
\angle ADC=\theta+\theta=2 \theta
$$
삼각형 ADC 도 이등변삼각형이므로 $\quad \angle CAD =\angle ADC =2 \theta$
이 때, $\overline{ AB }=\overline{ AC }=\overline{ CD }=1, \overline{ AD }=\overline{ BD }=x$ 로 놓으면
$\triangle ABC$ s $\triangle DAB$ 이므로 $\frac{\overline{ BC }}{\overline{ BA }}=\frac{\overline{ AB }}{\overline{ AD }}$ 에서 $\quad \frac{x+1}{1}=\frac{1}{x}$
$$
x^{2}+x-1=0 \quad \therefore x=\frac{-1+\sqrt{5}}{2}(\because x>0)
$$
$\overline{ AD }$ 의 중점을 M 이라 하면
$$
4 \cos 2 \theta=\frac{4 \overline{AM}}{\overline{AC}}=2 x=-1+\sqrt{5}
$$
답 $-1+\sqrt{5}$

---

#### 03. `TZ10-18-P03`

##### 문제
두함수 $f(x)=a+\cos x(-1<a<1), g(x)=\cos 2 x$ 에 대하여 집합 $A=\{x \mid f(x)=g(x)\}$ 의 원소의 개수 $n(A)$ 에 대한 다음 설명 중 옳은 것 은? (단, $-10 \pi \leqq x \leqq 10 \pi$ )
    (1) $n(A)$ 는항상 짝수이다.
    (2) $n(A)$ 는항상 홀수이다.
    (3) $a=0$ 이면 $n(A)$ 는 짝수이다.
    (4) $a \neq 0$ 이면 $n(A)$ 는 짝수이다.
    (5) $a \geqq 0$ 이면 $n(A)$ 는 짝수, $a<0$ 이면 $n(A)$ 는 홀수이다.

##### 정답
④

##### 신사고 쌤의 KEY POINT
$\cos x=\cos (-x)$ 임을 이용하여 $n(A)$ 가 짝수인 경우와 홀수인 경우를 생각한다.

##### 풀이
$\cos \alpha=\cos (-\alpha)$ 이므로 $f(\alpha)=g(\alpha)$ 이면
$$
f(-\alpha)=g(-\alpha)
$$
즉, $\alpha \in A$ 이면 $-\alpha \in A$ 이다.
$-10 \pi \leqq x \leqq 10 \pi$ 이므로
    (i) $a=0$ 이면 $\quad f(0)=g(0)$
따라서 $0 \in A$ 이므로 $n(A)$ 는 홀수이다.
    (ii) $a \neq 0$ 이면 $\quad f(0) \neq g(0)$
따라서 $0 \notin A$ 이므로 $n(A)$ 는 짝수이다.
답 ④

---

#### 04. `TZ10-18-P04`

##### 문제
$0^{\circ}<\theta<45^{\circ}$ 이고, $m=\tan \theta+\frac{1}{\tan \theta}$ 이라 할 때, $\sin \theta-\cos \theta$ 를 $m$ 에 대한 식으로 나타내면?
(1) $-\sqrt{1-\frac{2}{m}}$
(2) $\sqrt{1-\frac{2}{m}}$
(3) $-\sqrt{1+\frac{2}{m}}$
(4) $\sqrt{1+\frac{2}{m}}$
(5) $-\sqrt{2-\frac{2}{m}}$

##### 정답
①

##### 신사고 쌤의 KEY POINT
주어진 등식을 $\sin \theta, \cos \theta$ 에 대 한 식으로 변형한다. 이 때, $0^{\circ}<\theta<45^{\circ}$ 이므로 $\sin \theta-\cos \theta<0$ 임에 주의한다.

##### 풀이
$m=\tan \theta+\frac{1}{\tan \theta}=\frac{\sin \theta}{\cos \theta}+\frac{\cos \theta}{\sin \theta}$
$$
\begin{aligned}
= & \frac{\sin ^{2} \theta+\cos ^{2} \theta}{\sin \theta \cos \theta}=\frac{1}{\sin \theta \cos \theta} \\
& \therefore \sin \theta \cos \theta=\frac{1}{m} \\
& \therefore(\sin \theta-\cos \theta)^{2}=1-2 \sin \theta \cos \theta=1-\frac{2}{m}
\end{aligned}
$$
$0^{\circ}<\theta<45^{\circ}$ 이므로 $\quad \sin \theta-\cos \theta<0$
$$
\therefore \sin \theta-\cos \theta=-\sqrt{1-\frac{2}{m}}
$$
답 (1)

---

#### 05. `TZ10-18-P05`

##### 문제
오른쪽 그래프는 어떤 사람이 정상
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_180.jpg)
적인 상태에 있을 때 시각에 따라 호 흡기에 유입되는 공기의 흡입률(리 터/초)을 나타낸 것이다. 숨을 들이 쉬기 시작하여 $t$ 초일 때 호흡기에 유입되는 공기의 흡입률을 $y$ 라 하면 함수 $y=a \sin b t(a, b$ 는 양수)로 나타 낼 수 있다. 이 때, $y$ 의 값은 숨을 들이쉴 때는 양수, 내쉴 때는 음수가 된다. 이 함수의 주기가 5초이고, 최대 흡입률이 0.6(리터/초)일 때, 숨을 들이쉬기 시작한 시각으로부터 처음으로 흡입률이 -0.3 (리터/초)가 되는 데 걸리는 시간은?
(1) $\frac{35}{12}$ 초
(2) $\frac{37}{12}$ 초
(3) $\frac{30}{11}$ 초
(4) $\frac{31}{11}$ 초
(5) $\frac{35}{11}$ 초

##### 정답
①

##### 신사고 쌤의 KEY POINT
주어진 그래프에서 최대 ⋅ 최소, 주기를 이용하여 $a, b$ 의 값을 구 한다.

##### 풀이
주어진 그래프에서 $y=a \sin b t$ 의 최대값이 0.6 , 주기가 5 이므로
$$
a=0.6, b=\frac{2}{5} \pi(\because a>0, b>0)
$$
따라서 주어진 함수는 $y=0.6 \sin \frac{2}{5} \pi t$ 이므로 $y=-0.3$ 을 대입하면
$$
\sin \frac{2}{5} \pi t=-\frac{1}{2}, \quad \frac{2}{5} \pi t=\frac{7}{6} \pi \quad \therefore t=\frac{35}{12}
$$
답 ①

---

#### 06. `TZ10-18-P06` (서술형 주관식)

##### 문제
좌표평면에서 직선 $\frac{x \cos \theta}{5}+\frac{y \sin \theta}{10}=1$ 이 $x$ 축, $y$ 축과 만나는 점을 각각 P, Q라 할 때, 선분 PQ의 길이 $l$ 의 최소값을 구하시오. (단, $0^{\circ}<\theta<90^{\circ}$ )
[8점]

##### 정답
15

##### 신사고 쌤의 KEY POINT
삼각함수 사이의 관계와 산술평균 과 기하평균의 관계를 이용한다.

##### 풀이
$\frac{x \cos \theta}{5}+\frac{y \sin \theta}{10}=1$ 에 $y=0$ 을 대입하면 $\quad x=\frac{5}{\cos \theta}$
$$
\therefore P\left(\frac{5}{\cos \theta}, 0\right) \quad \cdots \cdots \text { 1점 }
$$
또, $x=0$ 을 대입하면 $y=\frac{10}{\sin \theta}$
$$
\begin{aligned}
& \therefore Q\left(0,-\frac{10}{\sin \theta}\right) \quad \cdots \cdots \text { 1점 } \\
& \begin{aligned}
\therefore l & =\overline{PQ}=\sqrt{\frac{25}{\cos ^{2} \theta}+\frac{100}{\sin ^{2} \theta}} \\
& =\sqrt{25 \sec ^{2} \theta+100 \operatorname{cosec}^{2} \theta} \\
& =\sqrt{25\left(1+\tan ^{2} \theta\right)+100\left(1+\cot ^{2} \theta\right)} \\
& =\sqrt{125+\left(25 \tan ^{2} \theta+100 \cot ^{2} \theta\right)} \quad . . . \cdots \text { 3점 }
\end{aligned}
\end{aligned}
$$
이 때, $\tan ^{2} \theta>0, \cot ^{2} \theta>0$ 이므로 산술평균과 기하평균의 관계에서
$$
\begin{aligned}
25 \tan ^{2} \theta+100 \cot ^{2} \theta & \geqq 2 \sqrt{25 \tan ^{2} \theta \cdot 100 \cot ^{2} \theta} \\
& =100
\end{aligned}
$$
(단, 등호는 $25 \tan ^{2} \theta=100 \cot ^{2} \theta$ 일 때 성립) 2점
$$
\therefore l \geqq \sqrt{125+100}=15
$$
즉, $l$ 의 최소값은 15이다. 1점 답 15

---

#### 07. `TZ10-18-P07` (서술형 주관식)

##### 문제
$0 \leqq x \leqq \pi$ 인 모든 실수 $x$ 에 대하여 함수 $f_{n}(x)$ 를 $f_{n}(x)=\sin ^{n} x+\cos ^{n} x$ 로 정의할 때, 다음 방정식의 해를 구하시오. (단, $n$ 은 자연수) [6점]

$$
3 f_{4}(x)-2 f_{6}(x)=\tan x
$$

##### 정답
$\frac{\pi}{4}$

##### 신사고 쌤의 KEY POINT
$a^{3}+b^{3}=(a+b)\left(a^{2}-a b+b^{2}\right)$ 이 고, $\sin ^{2} x+\cos ^{2} x=1$ 임을 이용 하여 방정식의 좌변을 간단히 한 다.

##### 풀이
$f_{6}(x)=\sin ^{6} x+\cos ^{6} x=\left(\sin ^{2} x\right)^{3}+\left(\cos ^{2} x\right)^{3}$
$$
\begin{aligned}
& =\left(\sin ^{2} x+\cos ^{2} x\right)\left(\sin ^{4} x-\sin ^{2} x \cos ^{2} x+\cos ^{4} x\right) \\
& =\sin ^{4} x-\sin ^{2} x \cos ^{2} x+\cos ^{4} x \\
& \therefore 3 f_{4}(x)-2 f_{6}(x) \\
& =3\left(\sin ^{4} x+\cos ^{4} x\right)-2\left(\sin ^{4} x-\sin ^{2} x \cos ^{2} x+\cos ^{4} x\right) \\
& =\sin ^{4} x+2 \sin ^{2} x \cos ^{2} x+\cos ^{4} x \\
& =\left(\sin ^{2} x+\cos ^{2} x\right)^{2}=1 \quad \cdots \cdot \cdot \text { 2점 }
\end{aligned}
$$
따라서 주어진 방정식은 $\tan x=1$ 이므로 $\quad x=\frac{\pi}{4}$ 1점
답 $\frac{\pi}{4}$

**신사고 쌤의 특별한 별해**

$3 f_{4}(x)-2 f_{6}(x)=3\left(\sin ^{4} x+\cos ^{4} x\right)-2\left(\sin ^{6} x+\cos ^{6} x\right)$
$$
\begin{aligned}
& =\sin ^{4} x\left(3-2 \sin ^{2} x\right)+\cos ^{4} x\left(3-2 \cos ^{2} x\right) \\
& =\sin ^{4} x\left(1+2 \cos ^{2} x\right)+\cos ^{4} x\left(1+2 \sin ^{2} x\right) \quad \cdots \cdots \text { 3점 } \\
& =\sin ^{4} x+\cos ^{4} x+2 \sin ^{2} x \cos ^{2} x\left(\sin ^{2} x+\cos ^{2} x\right) \\
& =\left(\sin ^{2} x+\cos ^{2} x\right)^{2}=1 \quad \cdots \cdots \text { 2점 }
\end{aligned}
$$
따라서 주어진 방정식은 $\tan x=1$ 이므로 $\quad x=\frac{\pi}{4}$ 1점

---

## 19 삼각형에의 응용

### 핵심 개념 정리 (TEXT ZIP)

1 사인법칙
(1) 삼각형 ABC에서 외접원의 반지름의 길이를 $R$ 라 하면
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_181.jpg)

$$
\frac{a}{\sin A}=\frac{b}{\sin B}=\frac{c}{\sin C}=2 R
$$

(2) $\sin A: \sin B: \sin C=a: b: c^{(1)}$

2 코사인법칙
(1) 제일코사인법칙
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_182.jpg)

(1) $a=b \cos C+c \cos B$
(2) $b=c \cos A+a \cos C$
(3) $c=a \cos B+b \cos A$

(2) 제이코사인법칙 ${ }^{(2)}$

(1) $a^{2}=b^{2}+c^{2}-2 b c \cos A$
(2) $b^{2}=c^{2}+a^{2}-2 c a \cos B$
(3) $c^{2}=a^{2}+b^{2}-2 a b \cos C$

3 삼각형의 넓이
삼각형 ABC 의 내접원과 외접원의 반지름의 길이를
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_183.jpg)
각각 $r, R$, 넓이를 $S$ 라 하면

(1) $S=\frac{1}{2} b c \sin A=\frac{1}{2} c a \sin B=\frac{1}{2} a b \sin C$
(2) $S=\frac{a b c}{4 R}=2 R^{2} \sin A \sin B \sin C$
(3) $S=\frac{1}{2} r(a+b+c)$

4 사각형의 넓이 ${ }^{(3)}$
두 대각선의 길이가 $a, b$ 이고, 두 대각선이 이루는 각의
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_184.jpg)
크기가 $\theta$ 인 사각형 ABCD의 넓이를 $S$ 라 하면

$$
S=\frac{1}{2} a b \sin \theta
$$

문제 해결울 위한
교과서 뛰어넘기
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_185.jpg)

헤론(Heron)의 공식
삼각형 ABC의 세 변의 길이를 $a, b, c$, 넓이를 $S$ 라 하면

$$
S=\sqrt{s(s-a)(s-b)(s-c)}\left(\text { 단, } s=\frac{a+b+c}{2}\right)
$$

(1) $$
\begin{aligned}
& \frac{a}{\sin A}=2 R \\
& \Longleftrightarrow \sin A=\frac{a}{2 R} \\
& \frac{b}{\sin B}=2 R \\
& \Longleftrightarrow \sin B=\frac{b}{2 R} \\
& \frac{c}{\sin C}=2 R \\
& \Longleftrightarrow \sin C=\frac{c}{2 R} \\
& \therefore \sin A: \sin B: \sin C \\
& =\frac{a}{2 R}: \frac{b}{2 R}: \frac{c}{2 R} \\
& =a: b: c
\end{aligned}
$$
(2) 제이코사인법칙의 변형
$$
\begin{aligned}
& \cos A=\frac{b^{2}+c^{2}-a^{2}}{2 b c} \\
& \cos B=\frac{c^{2}+a^{2}-b^{2}}{2 c a} \\
& \cos C=\frac{a^{2}+b^{2}-c^{2}}{2 a b}
\end{aligned}
$$

(3) 평행사변형의 넓이
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_186.jpg)

$$
\begin{aligned}
\square ABCD & =2 \triangle ABC \\
& =2 \times \frac{1}{2} a b \sin \theta \\
& =a b \sin \theta
\end{aligned}
$$

![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_187.jpg)

### STEP 1. WARMING UP

#### 001. `TZ10-19-W01` — 사인법칙

##### 문제
오른쪽 그림과 같은 삼각형 ABC 에서 $\angle A =30^{\circ}, \overline{ BC }=2$,
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_188.jpg)
$\overline{ CA }=2 \sqrt{3}$ 일 때, 선분 AB 의 길이를 구하시오.
(단, $\angle B$ 는 예각이다.)

##### 풀이
사인법칙에 의하여
$$
\begin{aligned}
& \frac{2}{\sin 30^{\circ}}=\frac{2 \sqrt{3}}{\sin B} \\
& \therefore \sin B=\sqrt{3} \cdot \sin 30^{\circ}=\frac{\sqrt{3}}{2}
\end{aligned}
$$
$\angle B$ 는 예각이므로 $\quad B=60^{\circ}$
이 때, $C=180^{\circ}-\left(30^{\circ}+60^{\circ}\right)=90^{\circ}$ 이므로
$$
\overline{AB}=\sqrt{\overline{BC}^{2}+\overline{AC}^{2}}=\sqrt{2^{2}+(2 \sqrt{3})^{2}}=4
$$
답 4

**신사고 쌤의 특별한 별해**

$\overline{ AB }=x$ 라고 하면 $\angle B$ 가 예각이므로

$$
(2 \sqrt{3})^{2}<x^{2}+4, \quad x^{2}>8 \quad \therefore x>2 \sqrt{2}
$$

제이코사인법칙에 의하여

$$
\begin{aligned}
& 2^{2}=(2 \sqrt{3})^{2}+x^{2}-2 \cdot 2 \sqrt{3} \cdot x \cos 30^{\circ} \\
& x^{2}-6 x+8=0 \quad \therefore x=4(\because x>2 \sqrt{2})
\end{aligned}
$$

---

#### 002. `TZ10-19-W02` — 사인법칙의 활용

##### 문제
등식 $a \sin A=b \sin B+c \sin C$ 를 만족하는 삼각형 ABC의 넓이는?
(단, $a, b, c$ 는 각각 $\angle A , \angle B , \angle C$ 의 대변의 길이이다.)
(1) $\frac{1}{2} a b$
(2) $\frac{1}{2} a c$
(3) $\frac{1}{2} b c$
(4) $\frac{\sqrt{2}}{2} a b$
(5) $\frac{\sqrt{3}}{2} b c$

##### 풀이
삼각형 ABC의 외접원의 반지름의 길이를 $R$ 라 하 면 사인법칙에 의하여
$$
\sin A=\frac{a}{2 R}, \sin B=\frac{b}{2 R}, \sin C=\frac{c}{2 R}
$$
이를 $a \sin A=b \sin B+c \sin C$ 에 대입하면
$$
\begin{aligned}
& \frac{a^{2}}{2 R}=\frac{b^{2}}{2 R}+\frac{c^{2}}{2 R} \\
& \therefore a^{2}=b^{2}+c^{2}
\end{aligned}
$$
따라서 삼각형 ABC는 $\angle A =90^{\circ}$ 인 직각삼각형이
므로
$$
\triangle ABC=\frac{1}{2} b c
$$
답 ③

---

#### 003. `TZ10-19-W03` — 사인법칙 제일코사인법칙

##### 문제
오른쪽 그림과 같이 반지름의 길이가 1 인 원에 내접하는 삼각형
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_189.jpg)
(1) $\frac{\sqrt{6}+\sqrt{2}}{3}$
(2) $\frac{\sqrt{7}+\sqrt{3}}{3}$
(3) $\frac{\sqrt{6}+\sqrt{2}}{2}$
(4) $\frac{\sqrt{7}+\sqrt{3}}{2}$
(5) $\frac{6+\sqrt{2}}{2}$

##### 풀이
사인법칙에 의하여
$$
\begin{aligned}
& \frac{\overline{AB}}{\sin 45^{\circ}}=\frac{\overline{BC}}{\sin 60^{\circ}}=2 \\
& \therefore \overline{AB}=2 \sin 45^{\circ}=\sqrt{2}, \overline{BC}=2 \sin 60^{\circ}=\sqrt{3}
\end{aligned}
$$
제일코사인법칙에 의하여
$$
\begin{aligned}
\overline{AC} & =\overline{AB} \cos 60^{\circ}+\overline{BC} \cos 45^{\circ} \\
& =\sqrt{2} \cdot \frac{1}{2}+\sqrt{3} \cdot \frac{\sqrt{2}}{2} \\
& =\frac{\sqrt{6}+\sqrt{2}}{2}
\end{aligned}
$$
답 ③

---

#### 004. `TZ10-19-W04` — 제이코사인법칙의 활용

##### 문제
오른쪽 그림과 같이 한 변의 길이가 3인 정육각형 $F_{1}$ 의 각 변
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_190.jpg)
을 $2: 1$ 로 내분하는 점들을 연결하여 정육각형 $F_{2}$ 를 만들었 다. 정육각형 $F_{1}, F_{2}$ 의 넓이를 각각 $S_{1}, S_{2}$ 라 할 때, $\frac{S_{2}}{S_{1}}$ 의 값을 구하시오.

##### 풀이
정육각형 $F_{2}$ 의 한 변의 길
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_090.jpg)
이를 $a$ 라 하면 정육각형의 한 내각의 크기는 $120^{\circ}$ 이 므로 제이코사인법칙에 의 하여
$$
\begin{aligned}
a^{2}= & 2^{2}+1^{2} \\
& -2 \cdot 2 \cdot 1 \cdot \cos 120^{\circ} \\
= & 4+1-4 \times\left(-\frac{1}{2}\right)=7 \\
\therefore a & =\sqrt{7}(\because a>0)
\end{aligned}
$$
따라서 정육각형 $F_{1}, F_{2}$ 의 넓이 $S_{1}, S_{2}$ 는
$$
\begin{array}{ll}
S_{1}=\frac{\sqrt{3}}{4} \times 3^{2} \times 6=\frac{27}{2} \sqrt{3} & \\
S_{2}=\frac{\sqrt{3}}{4} \times(\sqrt{7})^{2} \times 6=\frac{21}{2} \sqrt{3} & \\
\therefore \frac{S_{2}}{S_{1}}=\frac{\frac{21}{2} \sqrt{3}}{\frac{27}{2} \sqrt{3}}=\frac{7}{9} & \text { 답 } \frac{7}{9}
\end{array}
$$

**신사고 쌤의 특별한 별해**

정육각형 $F_{1}, F_{2}$ 는 닮은 도형이고, 변의 길이의 비가 $3: \sqrt{7}$ 이므로 넓이의 비는 $3^{2}: \sqrt{7}$ 이다.

$$
\therefore \frac{S_{2}}{S_{1}}=\frac{\sqrt{7}^{2}}{3^{2}}=\frac{7}{9}
$$

---

#### 005. `TZ10-19-W05` — 삼각형의 넓이

##### 문제
오른쪽 그림과 같이 세 변의 길이가 5, 6, 7인 삼각형 ABC에
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_191.jpg)
내접하는 반원의 반지름의 길이는?
(1) $\frac{12 \sqrt{6}}{11}$
(2) $\frac{15 \sqrt{6}}{11}$
(3) $\frac{18 \sqrt{6}}{11}$
(4) $\frac{12 \sqrt{6}}{7}$
(5) $\frac{15 \sqrt{6}}{7}$

##### 풀이
$s=\frac{5+6+7}{2}=9$ 이므로 헤론의 공식에 의하여
$$
\begin{aligned}
\Delta ABC & =\sqrt{9(9-5)(9-6)(9-7)} \\
& =6 \sqrt{6}
\end{aligned}
$$
이 때, 반원의 반지름의 길
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_091.jpg)
이를 $r$ 라 하면
$$
\begin{aligned}
& \triangle ABO=\frac{5}{2} r \\
& \triangle ACO=3 r \\
& \therefore \triangle ABC \\
& =\triangle ABO+\triangle ACO \\
& =\frac{11}{2} r
\end{aligned}
$$
따라서 $\frac{11}{2} r=6 \sqrt{6}$ 이므로
$$
r=\frac{12 \sqrt{6}}{11}
$$
답 (1)

---

### STEP 2. MAIN TRAINING

#### 예제 1 사인법칙 `TZ10-19-E1`

오른쪽 그림과 같이 인공 위성이 지구 표면으로부터 1600 km 의 간격을 유지
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_192.jpg)
하며 지구 둘레를 시계 반대 방향으로 돌고 있다. 인공 위성이 지구를 한 바 퀴 도는 데 2 시간이 소요되고, 지구는 반지름의 길이가 6400 km 인 구라고 가정한다. 12 시에 관측소 위를 통과할 예정인 인공 위성의 현재 위치를 향하 여 관측소에서 오른쪽 그림과 같이 쏘아 올린 방향 지시 전파가 지평면과 이 루는 각의 크기가 60°일 때, 현재의 시각은? (단, $\sin 24^{\circ}=0.4$ 로 계산한다.)
(1) 11시 50분
(2) 11 시 52 분
(3) 11 시 54 분
(4) 11시 56분
(5) 11 시 58 분

(7) |구하는 것은| 방향 지시 전파가 지평면과 이루는 각의 크기가 $60^{\circ}$ 일 때, 현재의 시각
(x) |주어진조건|
(1) 인공 위성이 반지름의 길이가 6400 km 인 지구 표면으로부터 1600 km 상공에 떠서 돈다.
(2) 지구를 한 바퀴 도는 데 2 시간이 걸리는 인공 위성이 12 시에 관측소 위를 통과할 예정이다.
0 | 알고있는것| $\triangle ABC$ 의 외접원의 반지름의 길이를 $R$ 라 하면 $\quad \frac{a}{\sin A}=\frac{b}{\sin B}=\frac{c}{\sin C}=2 R$
를 오른쪽 그림과 같이 관측소, 지구의 중심, 인공 위성의 현재 위치를 각각 $A , B , C$ 라 하면
$$
A=150^{\circ}, \overline{AB}=6400, \overline{BC}=8000
$$
사인법칙에 의하여 $\quad \frac{6400}{\sin C}=\frac{8000}{\sin 150^{\circ}}$
$$
\therefore \sin C=\frac{6400}{8000} \cdot \sin 150^{\circ}=\frac{4}{5} \cdot \frac{1}{2}=\frac{2}{5}=0.4
$$
따라서 $C=24^{\circ}$ 이므로 $\quad B=180^{\circ}-\left(150^{\circ}+24^{\circ}\right)=6^{\circ}$
인공 위성이 지구를 한 바퀴 도는 데 120 분이 소요되므로 관측소 위까지 걸리는 시간을 $x$ 분이라 하면
$$
360^{\circ}: 6^{\circ}=120: x \quad \therefore x=2
$$
따라서 현재의 시각은 11시 58분이다.
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_193.jpg)
답 ⑤

![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_194.jpg)

---

#### 유제 1-1 `TZ10-19-Y1-1`

##### 문제
> *(원본 본문 OCR에서 문항이 누락되어 해설만 수록되었습니다.)*

##### 풀이
공통현 AB를한 변으로 하는 두 삼각형에 대 하여 각각 사인법칙을 적용하면

원 $C_{1}$ 에서

$$
\frac{\overline{AB}}{\sin 60^{\circ}}=\frac{12}{\frac{\sqrt{3}}{2}}=2 R_{1}
$$

$$
\therefore R_{1}=4 \sqrt{3}
$$

원 $C_{2}$ 에서

$$
\frac{\overline{AB}}{\sin 30^{\circ}}=\frac{12}{\frac{1}{2}}=2 R_{2}
$$

$$
\begin{aligned}
& \therefore R_{2}=12 \\
& \therefore R_{1}{ }^{2}+R_{2}{ }^{2}=(4 \sqrt{3})^{2}+12^{2}=192
\end{aligned}
$$

답 192

---

#### 예제 2 코사인법칙 `TZ10-19-E2`

오른쪽 그림과 같이 반지름의 길이가 1 인 원에 내접하는 정육각형 ABCDEF 가
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_195.jpg)
있다. 6 개의 꼭지점 중에서 임의로 세 점 또는 네 점을 이어 삼각형 또는 사각형 을 만들 때, 다음 〈보기〉의 설명 중 옳은 것을 모두 고르면?

보기

ㄱ. 삼각형의 둘레의 길이는 항상 무리수이다.
ㄴ. 사각형의 둘레의 길이는 항상 무리수이다.
ㄷ. 삼각형의 넓이는 항상 무리수이다.

(1) ᄀ
(2) ᄂ
(3) ᄀ, ᄂ
(4) ㄱ, ㄷ
(5) ᄂ, ᄃ

주 |주어진조건| ①반지름의 길이가 1인 원에 내접하는 정육각형
(2) 6 개의 꼭지점 중 임의로 세 점 또는 네 점을 이어서 삼각형 또는 사각형을 만든다.
(O) | 알고있는것| 삼각형 ABC에서 $b^{2}=c^{2}+a^{2}-2 c a \cos B$

풀미

ㄱ. $\triangle ABC$ 에서 $\overline{ AB }=\overline{ BC }=1, \angle ABC =120^{\circ}$ 이므로
$$
\overline{AC}^{2}=1^{2}+1^{2}-2 \cdot 1 \cdot 1 \cdot \cos 120^{\circ}=3 \quad \therefore \overline{AC}=\sqrt{3}
$$
6개의 꼭지점으로 만들 수 있는 삼각형은 모두 $\triangle ABC , \triangle ACD$, $\triangle ACE$ 중 어느 하나와 합동이므로 삼각형의 둘레의 길이는 항상 무 리수이다.
ㄴ. [반례] $\square ABCD$ 의 둘레의 길이는 5이므로 유리수이다.
ᄃ. $\triangle ABC =\frac{1}{2} \cdot 1 \cdot 1 \cdot \sin 120^{\circ}=\frac{\sqrt{3}}{4}, \triangle ACD =\frac{1}{2} \cdot \sqrt{3} \cdot 1=\frac{\sqrt{3}}{2}$, $\triangle ACE =\frac{\sqrt{3}}{4} \cdot(\sqrt{3})^{2}=\frac{3 \sqrt{3}}{4}$ 이므로 삼각형의 넓이는 항상 무리수 이다.

이상에서 옳은 것은 ᄀ, ᄃ이다. 답 ④

$$
\begin{gathered}
\angle BCD=120^{\circ}, \\
\angle BCA=30^{\circ} \text { 이므로 } \\
\angle ACD=90^{\circ}
\end{gathered}
$$

즉, $\triangle ACD$ 는 직각삼각형이 다.

한변의 길이가 $a$ 인 정삼각형 의 넓이를 $S$ 라 하면

$$
S=\frac{\sqrt{3}}{4} a^{2}
$$

---

#### 유제 2-1 `TZ10-19-Y2-1`

##### 문제
한 방송사에서 골프 경기를 중계 방송하기 위하여 오른쪽 그림과같이 A지점과 B지점에서 각각 240m, 60m만큼 떨어진 C지점에 카메라를 설치하였다. 한 선수가 A지점에서 친 공이 D지점에떨어졌을 때, $\angle CAD =\angle ACD =30^{\circ}$ 이었다. $\angle BCD =30^{\circ}$ 일때, D지점과 B지점 사이의 거리는 몇 m인지 구하시오.
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_196.jpg)

##### 풀이
$\triangle ADC$ 에서
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_092.jpg)

$$
\angle CAD=\angle ACD
$$

이므로 $\overline{ CD }=\overline{ AD }=x$ 라 하면 제이코사인법칙에 의하여

$$
\begin{aligned}
& 240^{2}=x^{2}+x^{2} \\
& \quad-2 \cdot x \cdot x \cdot \cos 120^{\circ} \\
& x^{2}=\frac{240^{2}}{3} \\
& \therefore x=80 \sqrt{3}(m)
\end{aligned}
$$

$\triangle BCD$ 에서 제이코사인법칙에 의하여

$$
\begin{aligned}
& \overline{BD}^{2}=(80 \sqrt{3})^{2}+60^{2}-2 \cdot 80 \sqrt{3} \cdot 60 \cdot \cos 30^{\circ} \\
&=19200+3600-2 \cdot 80 \sqrt{3} \cdot 60 \cdot \frac{\sqrt{3}}{2} \\
&=8400 \\
& \therefore \overline{BD}=20 \sqrt{21}(m)
\end{aligned}
$$

답 $20 \sqrt{21}$

---

#### 예제 3 사인법칙과 코사인법칙 `TZ10-19-E3`

삼각형 ABC에서 $6 \sin A=2 \sqrt{3} \sin B=3 \sin C$ 가 성립할 때, $\angle A$ 의 크기는?
(1) $120^{\circ}$
(2) $90^{\circ}$
(3) 60°
(4) $45^{\circ}$
(5) 30°

(7) | 구하는것은 | $\triangle ABC$ 에서 $\angle A$ 의 크기
(ㅈ) |주어진조건| $6 \sin A=2 \sqrt{3} \sin B=3 \sin C$
(O) | 알고있는것|
    (1) $\triangle ABC$ 의 외접원의 반지름의 길이를 $R$ 라 하면 $\quad \frac{a}{\sin A}=\frac{b}{\sin B}=\frac{c}{\sin C}=2 R$
    (2) $\triangle ABC$ 에서 $\quad \cos A=\frac{b^{2}+c^{2}-a^{2}}{2 b c}$

삼각형 ABC에서 세 각 A, B, C의 대변의 길이를 각각 $a, b, c$ 라 하 고, 외접원의 반지름의 길이를 $R$ 라 하면

$$
\sin A=\frac{a}{2 R}, \sin B=\frac{b}{2 R}, \sin C=\frac{c}{2 R}
$$

이를 주어진 식에 대입하면

$$
\frac{6 a}{2 R}=\frac{2 \sqrt{3} b}{2 R}=\frac{3 c}{2 R} \quad \therefore a=\frac{b}{\sqrt{3}}=\frac{c}{2}
$$

$a=\frac{b}{\sqrt{3}}=\frac{c}{2}=k(k$ 는 상수)로 놓으면 $\quad a=k, b=\sqrt{3} k, c=2 k$
제이코사인법칙에 의하여

$$
\begin{aligned}
& \cos A=\frac{b^{2}+c^{2}-a^{2}}{2 b c}=\frac{(\sqrt{3} k)^{2}+(2 k)^{2}-k^{2}}{2 \cdot \sqrt{3} k \cdot 2 k}=\frac{6}{4 \sqrt{3}}=\frac{\sqrt{3}}{2} \\
& \therefore \angle A=30^{\circ}
\end{aligned}
$$

답 ⑤
$6 \sin A=2 \sqrt{3} \sin B=3 \sin C=k$ ( $k$ 는 상수)로 놓으면

$$
\begin{aligned}
& \sin A=\frac{k}{6}, \sin B=\frac{k}{2 \sqrt{3}}, \sin C=\frac{k}{3} \\
& \begin{aligned}
\therefore \sin A: \sin B: \sin C & =\frac{k}{6}: \frac{k}{2 \sqrt{3}}: \frac{k}{3} \\
& =1: \sqrt{3}: 2=a: b: c
\end{aligned}
\end{aligned}
$$

![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_197.jpg)
따라서 $\triangle ABC$ 는 $\angle C =90^{\circ}$ 인 직각삼각형이고, $\angle A =30^{\circ}, \angle B =60^{\circ}$ 이다.

---

#### 유제 3-1 `TZ10-19-Y3-1`

##### 문제
사각형 ABCD 에서 $\angle A=120^{\circ}, \angle B=\angle D=90^{\circ}, \overline{AB}=2, \overline{AD}=5$
일 때, $\overline{ AC }$ 의 길이는?
(1) $2 \sqrt{10}$
(2) $3 \sqrt{5}$
(3) $4 \sqrt{3}$
(4) $5 \sqrt{2}$
(5) $2 \sqrt{13}$

##### 풀이
대각의 크기의 합이
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_093.jpg)
$180^{\circ}$ 이므로 $\square ABCD$ 는 원에 내접한다. 오른쪽 그림에서 $\overparen{ AC }$ 에 대한 원주각의 크기가 90°이 므로 $\overline{ AC }$ 는 $\square ABCD$ 의 외접 원의 지름이다.
$\triangle ABD$ 에 제이코사인법칙을 적용하면

$$
\begin{aligned}
& \overline{BD}^{2}=2^{2}+5^{2}-2 \cdot 2 \cdot 5 \cdot \cos 120^{\circ}=39 \\
& \therefore \overline{BD}=\sqrt{39}
\end{aligned}
$$

따라서 $\triangle ABD$ 의 외접원의 반지름의 길이를 $R$ 라 하면

$$
\begin{aligned}
\overline{AC} & =2 R=\frac{\overline{BD}}{\sin 120^{\circ}} \\
& =\sqrt{39} \cdot \frac{2}{\sqrt{3}}=2 \sqrt{13}
\end{aligned}
$$

답 ⑤

**신사고 쌤의 특별한 별해**
오른쪽 그림과 같이 $\overline{ AD }$ 와
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_094.jpg)
$\overline{ BC }$ 의 연장선이 만나는 점을 E 라 하면 $\triangle AEB$ 는 직각삼각 형이고, $\angle BAD =120^{\circ}$ 이므로

$$
\angle AEB=30^{\circ} \quad \therefore \overline{AE}=4
$$

$\triangle DEC$ 도 직각삼각형이므로

$$
\overline{CD}=\overline{ED} \tan 30^{\circ}=9 \cdot \frac{\sqrt{3}}{3}=3 \sqrt{3}
$$

$\triangle DAC$ 에서 피타고라스의 정리를 이용하면

$$
\begin{aligned}
\overline{AC} & =\sqrt{5^{2}+(3 \sqrt{3})^{2}} \\
& =\sqrt{52}=2 \sqrt{13}
\end{aligned}
$$

---

#### 예제 4 삼각형의 넓이 `TZ10-19-E4`

좌표평면 위의 세 점 $A (0,2), B (-1,0), C (4,0)$ 을 꼭지점으로 하는 삼각형 ABC 가 있다. 삼각형 ABC의 외접원과 내접원의 반지름의 길이를 각각 $R, r$ 라 할 때, $R+r$ 의 값은?
(1) $\frac{\sqrt{5}}{2}$
(2) $\sqrt{5}$
(3) $\frac{3 \sqrt{5}}{2}$
(4) $2 \sqrt{5}$
(5) $\frac{5 \sqrt{5}}{2}$

(ㄱ) | 구하는것은 | 삼각형의 외접원과 내접원의 반지름의 길이의 합
(ㅈ) |주어 진조건| 삼각형의 세 꼭지점의 좌표
(O) |알고있는것| 세 변의 길이가 $a, b, c$ 인 삼각형의 내접원의 반지름의 길이가 $r$ 일 때, 넓이 $S$ 는
$$
S=\frac{1}{2} r(a+b+c)
$$

$$
\overline{AB}=\sqrt{(-1)^{2}+(-2)^{2}}=\sqrt{5}, \overline{AC}=\sqrt{4^{2}+(-2)^{2}}=2 \sqrt{5}, \overline{BC}=\sqrt{5^{2}}=5
$$

이므로

$$
\overline{AB}^{2}+\overline{AC}^{2}=\overline{BC}^{2}
$$

따라서 $\angle A =90^{\circ}$ 이므로 선분 BC는 $\triangle ABC$ 의 외접원의 지름이다.

$$
\therefore R=\frac{1}{2} \overline{BC}=\frac{5}{2}
$$

![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_198.jpg)
$\triangle ABC$ 의 넓이를 $S$ 라 하면

$$
S=\frac{1}{2} \times \sqrt{5} \times 2 \sqrt{5}=5
$$

또, $S=\frac{1}{2} r(\overline{ AB }+\overline{ BC }+\overline{ CA })$ 이므로

$$
\begin{aligned}
& 5=\frac{3 \sqrt{5}+5}{2} r \quad \therefore r=\frac{3 \sqrt{5}-5}{2} \\
& \therefore R+r=\frac{5}{2}+\frac{3 \sqrt{5}-5}{2}=\frac{3 \sqrt{5}}{2}
\end{aligned}
$$

답 ③

직각삼각형의 외접원의 중심 은빗변의 중점과 일치한다.

---

#### 유제 4-1 `TZ10-19-Y4-1`

##### 문제
좌표평면 위에 세 점 O(0, 0), A(4, 8), B(-2, 11)이 있다. 점 P(1, 2)를 지나고, 삼각형 OAB의 넓이를 이등분하는 직선의 방정식을 $y=m x+n$ 이라 할 때, $n-m$ 의 값은?
(1) 2
(2) 5
(3) 10
(4) 15
(5) 18

##### 풀이
오른쪽 그림에서
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_095.jpg)
$\overline{ OA }=4 \sqrt{5}, \overline{ OP }=\sqrt{5}$ 이므로

$$
\triangle BOP=\frac{1}{4} \triangle OAB
$$

따라서 직선 $y=m x+n$ 은 변 OB와 만나지 않는다.
이 때, 직선 $y=m x+n$ 과 변 AB 의 교점을 Q 라 하면

$$
\begin{aligned}
& \triangle PAQ=\frac{1}{2} \triangle OAB \\
& \frac{1}{2} \overline{AP} \cdot \overline{AQ} \cdot \sin A=\frac{1}{2} \cdot \frac{1}{2} \overline{OA} \cdot \overline{AB} \cdot \sin A \\
& \therefore \overline{AP} \cdot \overline{AQ}=\frac{1}{2} \overline{OA} \cdot \overline{AB}
\end{aligned}
$$

$\overline{ AP }=\frac{3}{4} \overline{ OA }$ 이므로

$$
\overline{AQ}=\frac{2}{3} \overline{AB}
$$

즉, 점 Q 는 $\overline{ AB }$ 를 $2: 1$ 로 내분하는 점이므로 그 좌표는

$$
\left(\frac{2 \cdot(-2)+1 \cdot 4}{2+1}, \frac{2 \cdot 11+1 \cdot 8}{2+1}\right), \text { 즉 }(0,10)
$$

따라서 직선 PQ의 방정식은

$$
\begin{aligned}
& y=-8 x+10 \\
& \therefore n-m=10-(-8)=18
\end{aligned}
$$

답 ⑤

---

### STEP 3. PERFECT EXERCISE

#### 01. `TZ10-19-P01`

##### 문제
$\angle B=\angle C$ 인 이등변삼각형 ABC에서 $\overline{ AP }=\overline{ PQ }=\overline{ QB }=\overline{ BC }$ 가 성립하도록 $\overline{ AC }, \overline{ AB }$ 위에 각각 점 P, Q를 정할 때, $\angle B$ 의 크기는?
(1) 60°
(2) $65^{\circ}$
(3) 70°
(4) 75°
(5) $80^{\circ}$

##### 정답
⑤

##### 신사고 쌤의 KEY POINT
주어진 조건에 맞게 두 점 $P , Q$ 의 위치를 정하고 각의 크기를 미 지수로 놓은 다음 사인법칙을 이 용한다.

##### 풀이
$\angle PBQ =x, \angle PBC =y$ 라 하면 오른쪽 그림과 같이
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_096.jpg)
각의 크기가 정해진다. 점 P에서 $\overline{ AB }$ 에 내린 수선의 발을 R 라 하면 $\triangle ARP$ 에서
$$
\begin{aligned}
& \overline{AR}=\frac{1}{2} \overline{AQ}=\overline{AP} \sin y \\
& \therefore \overline{AQ}=2 \overline{A \overline{P}} \sin y
\end{aligned}
$$
$\overline{ AB }=\overline{ AC }, \overline{ AP }=\overline{ QB }$ 이므로
$$
\overline{AQ}=\overline{PC}
$$
(ㄱ), (ㄴ)에서 $\overline{ PC }=2 \overline{ AP } \sin y$
$\triangle PBC$ 에 사인법칙을 적용하면
$$
\frac{\overline{BC}}{\sin 3 x}=\frac{\overline{PC}}{\sin y}=\frac{2 \overline{AP} \sin y}{\sin y}=2 \overline{AP}
$$
이 때, $\overline{ BC }=\overline{ AP }$ 이므로 $\quad \sin 3 x=\frac{1}{2}, \quad 3 x=30^{\circ}\left(\because x<90^{\circ}\right)$
$$
\therefore x=10^{\circ}, y=70^{\circ} \quad \therefore \angle B=80^{\circ}
$$
답 ⑤

---

#### 02. `TZ10-19-P02` (단답형)

##### 문제
오른쪽 그림과 같이 육지의 D 지점과 섬의 E 지
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_199.jpg)
점 사이를 연결하는 다리를 건설하려고 한다. 세 지점 A, B, C를 정하고, A와 B 사이의 거리와 각 지점 사이의 각의 크기를 측정하였더니 오른 쪽 그림과 같았다. 이 때, 건설하려는 다리의 길 이는 몇 m 인지 구하시오.
(단, A, B, C, D, E의 해발 고도는 모두 같고, $\frac{1}{\cos 72^{\circ}}=3.24$ 로 계산한다.)

##### 정답
$324 \sqrt{6}$

##### 신사고 쌤의 KEY POINT
삼각함수의 값을 이용하여 $\overline{ AC }$, $\overline{ CD }$ 의 길이를 차례로 구한 후 $\triangle DCE$ 에 사인법칙을 적용한다.

##### 풀이
$\overline{ AC }=\frac{100}{\cos 60^{\circ}}=\frac{100}{\frac{1}{2}}=200(m)$
$$
\overline{CD}=\frac{\overline{AC}}{\cos 72^{\circ}}=200 \times 3.24=648(m)
$$
$\triangle DCE$ 에서 $\angle DEC =45^{\circ}$ 이므로
$$
\begin{aligned}
& \frac{\overline{DE}}{\sin 60^{\circ}}=\frac{\overline{CD}}{\sin 45^{\circ}} \\
& \therefore \overline{DE}=\frac{648}{\frac{\sqrt{2}}{2}} \cdot \frac{\sqrt{3}}{2}=324 \sqrt{6}(m)
\end{aligned}
$$
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_097.jpg)
답 $324 \sqrt{6}$

---

#### 03. `TZ10-19-P03`

##### 문제
두 직선 $y=2 x$ 와 $y=\frac{1}{2} x$ 가 이루는 예각의 크기를
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_200.jpg)
$\theta$ 라 할 때, 오른쪽 그림을 이용하여 $\cos \theta$ 의 값을 구 하면?
(1) $\frac{1}{5}$
(2) $\frac{2}{5}$
(3) $\frac{\sqrt{5}}{5}$
(4) $\frac{3}{5}$
(5) $\frac{4}{5}$

##### 정답
⑤

##### 신사고 쌤의 KEY POINT
직선 $x=2$ 와 직선 $y=\frac{1}{2} x$, $y=2 x$ 의 교점의 좌표를 각각 구 하여 제이코사인법칙을 이용한다.

##### 풀이
오른쪽 그림과 같이 세 점 $A (2,0), B (2,1)$,
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_098.jpg)
답 ⑤
C(2, 4)를 정하면
$$
\overline{BC}=3, \overline{OB}=\sqrt{5}, \overline{OC}=2 \sqrt{5}
$$
따라서 $\triangle OBC$ 에 제이코사인법칙을 적용하면
$$
\cos \theta=\frac{(\sqrt{5})^{2}+(2 \sqrt{5})^{2}-3^{2}}{2 \cdot \sqrt{5} \cdot 2 \sqrt{5}}=\frac{4}{5}
$$

---

#### 04. `TZ10-19-P04` (단답형)

##### 문제
다음은 어느 시뮬레이션 게임의 상황이다. 오른쪽
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_201.jpg)
그림과 같이 A기지에서 $0.1 km /$ 초의 속력으로 전투기가 이륙한 지 1 분 27 초 후에 B기지의 레 이더가 이 사실을 탐지하고 미사일을 발사한다. $A , B$ 기지 사이의 거리는 6 km 이고, 미사일은 지면과 $60^{\circ}$ 의 각을 이루면서 $v km /$ 초의 속력으로 발사된다. B 기지에서 미사일이 발사된 지 3 초 후에 전 투기를 명중시키도록 하는 $v$ 의 값을 구하시오.
(단, 전투기와 미사일은 일정한 속도로 직선 운동 을 한다.)

##### 정답
$-1+\sqrt{6}$

##### 신사고 쌤의 KEY POINT
$($ 거리 $)=($ 속력 $) \times$ (시간)임을 이용 하여 주어진 그림에서 전투기가 날아간 거리, 미사일이 날아간 거 리를 구한 후 제이코사인법칙을 이용한다.

##### 풀이
A 기지에서 이륙한 전투기의 속력은
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_099.jpg)
0.1km/초이고, 이륙한 지 1분 30초, 즉 90초 후에 미사일에 명중되므로 오른쪽 그림에서
$$
\begin{aligned}
& \overline{AC}=9 km, \overline{BC}=3 v km, \\
& \angle ABC=120^{\circ}
\end{aligned}
$$

제이코사인법칙에 의하여
$$
\begin{aligned}
& 9^{2}=6^{2}+(3 v)^{2}-2 \cdot 6 \cdot 3 v \cdot \cos 120^{\circ} \\
& \therefore v^{2}+2 v-5=0
\end{aligned}
$$
$v>0$ 이므로 $\quad v=-1+\sqrt{6}$ 답 $-1+\sqrt{6}$

---

#### 05. `TZ10-19-P05`

##### 문제
오른쪽 그림은 세 도시 $A , B , C$ 를 잇는 직
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_202.jpg)
선 도로를 나타낸 것으로 $\angle BAC =120^{\circ}$ 이 고 $\overline{ AB }=15 km, \overline{ AC }=20 km$ 이다. $\overline{ BC }$ 를 $3: 4$ 로 내분하는 지점 D 에 도서관을 세우 려고 할 때, 직선 도로 AD 의 길이는?
(1) $\frac{60}{7} km$
(2) $\frac{64}{7} km$
(3) $\frac{68}{7} km$
(4) $\frac{72}{7} km$
(5) $\frac{76}{7} km$

##### 정답
①

##### 신사고 쌤의 KEY POINT
$\triangle ABC$ 에서 $\angle A$ 의 이등분선과 $\overline{ BC }$ 의 교점을 D 라 하면
$\overline{ AB }: \overline{ AC }=\overline{ BD }: \overline{ CD }$

##### 풀이
$\overline{ AB }: \overline{ AC }=\overline{ BD }: \overline{ DC }=3: 4$ 이므로 $\overline{ AD }$ 는 $\angle BAC$ 의 이등분선이다.
$$
\therefore \angle BAD=\angle CAD=60^{\circ}
$$
$\triangle ABC =\triangle ABD +\triangle ACD$ 이므로
$$
\begin{aligned}
& \frac{1}{2} \cdot 15 \cdot 20 \cdot \sin 120^{\circ}=\frac{1}{2} \cdot 15 \cdot \overline{AD} \cdot \sin 60^{\circ}+\frac{1}{2} \cdot 20 \cdot \overline{AD} \cdot \sin 60^{\circ} \\
& 150=\frac{35}{2} \overline{AD} \quad \therefore \overline{AD}=\frac{60}{7}(km)
\end{aligned}
$$
답 (1)

---

#### 06. `TZ10-19-P06`

##### 문제
오른쪽 그림과 같이 한 변의 길이가 2 km 인 정삼각형
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_203.jpg)
모양의 토지를 $\overline{ DE }$ 를 경계로 위쪽은 갑, 아래쪽은 을 이 소유하고 있다. 토지 대장의 기록에는 단지 $\overline{ AD }=\overline{ CE }$ 를 만족한다고만 기록되어 있다. 갑이 소유 한 땅의 넓이가 최대일 때, $\overline{ AD }$ 의 길이는?
(1) 0.8 km
(2) 0.9km
(3) 1 km
(4) 1.1 km
(5) 1.2 km

##### 정답
③

##### 신사고 쌤의 KEY POINT
두 변의 길이와 그 끼인각의 크기 를 이용하여 삼각형의 넓이를 구 한다.

##### 풀이
$\overline{ AD }=\overline{ CE }=x$ 로 놓으면
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_100.jpg)
$$
\overline{AE}=2-x
$$
갑이 소유한 땅의 넓이는
$$
\begin{aligned}
\triangle ADE & =\frac{1}{2} x(2-x) \sin 60^{\circ} \\
& =-\frac{\sqrt{3}}{4}\left(x^{2}-2 x\right) \\
& =-\frac{\sqrt{3}}{4}(x-1)^{2}+\frac{\sqrt{3}}{4}
\end{aligned}
$$
$0<x<2$ 이므로 갑이 소유한 땅의 넓이는 $\overline{ AD }=x=1(km)$ 일 때 최대 가 된다. 답 (3)

---

#### 07. `TZ10-19-P07` (서술형 주관식)

##### 문제
A, B 두 사람이 오른쪽 그림과 같은 정삼각형 모양의
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_204.jpg)
운동장의 둘레를 같은 방향으로 걷고 있다. 두 사람이 같 은 변 위의 20 m 떨어진 지점에서 동시에 출발하여 같은 속력으로 일정하게 걷고 있다고 할 때, 두 사람 사이의 최단 거리는 몇 m 인지 구하시오. [6점]

##### 정답
10

##### 신사고 쌤의 KEY POINT
두 사람이 같은 변 위에 있으면 두 사람 사이의 거리는 항상 20 m 이지만 두 사람이 서로 다른 변 위에 있으면 두 사람 사이는 더 가까워진다.

##### 풀이
오른쪽 그림과 같이 $\overline{ PA }=x$ 라고 하면
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%ED%95%B4%EC%84%A4/1798093255740_img_101.jpg)
$\overline{ PB }=20-x$ 이므로 1점
$$
\begin{aligned}
\overline{AB} & =x^{2}+(20-x)^{2}-2 x(20-x) \cos 60^{\circ} \\
& =3 x^{2}-60 x+400 \\
& =3(x-10)^{2}+100 \quad \cdots \cdots \text { 3점 }
\end{aligned}
$$
3점
$0<x<20$ 이므로 $x=10$ 일 때 $\overline{ AB }$ 의 최소값은 10 m 가 된다. 2점
답 10

---

#### 08. `TZ10-19-P08` (서술형 주관식)

##### 문제
오른쪽 그림과 같이 반지름의 길이가 3인 원에 내접하
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/10%EA%B0%80%EB%82%98_%ED%8A%B9%EC%9E%91_%EB%B3%B8%EB%AC%B8/1798092313901_img_205.jpg)
는 $\triangle ABC$ 의 넓이가 6 일 때, $\overline{ AB } \cdot \overline{ BC } \cdot \overline{ CA }$ 의 값을 구하시오. [6점]

##### 정답
72

##### 신사고 쌤의 KEY POINT
사인법칙과 삼각형의 넓이 구하 는 공식을 이용하여 주어진 식의 값을 구한다.

##### 풀이
$\triangle ABC$ 의 넓이가 6 이므로
$$
\frac{1}{2} \overline{AB} \cdot \overline{BC} \cdot \sin B=6
$$
2점
또, 사인법칙에 의하여
$$
\frac{\overline{CA}}{\sin B}=2 \cdot 3=6 \quad \therefore \sin B=\frac{\overline{CA}}{6}
$$
2점
이것을 (ㄱ)에 대입하면 $\quad \frac{1}{2} \overline{ AB } \cdot \overline{ BC } \cdot \frac{\overline{ CA }}{6}=6$
$$
\therefore \overline{AB} \cdot \overline{BC} \cdot \overline{CA}=72
$$
2점
답 72

---

# 부록. 삼각함수표

| 각 | $\operatorname { s i n } \theta$ | $\operatorname { c o s } \theta$ | $\operatorname { t a n } \theta$ |
| :--- | :--- | :--- | :--- |
| 0° | 0.0000 | 1.0000 | 0.0000 |
| 1° | 0.0175 | 0.9998 | 0.0175 |
| 2° | 0.0349 | 0.9994 | 0.0349 |
| 3° | 0.0523 | 0.9986 | 0.0524 |
| 4° | 0.0698 | 0.9976 | 0.0699 |
| 5° | 0.0872 | 0.9962 | 0.0875 |
| 6° | 0.1045 | 0.9945 | 0.1051 |
| 7° | 0.1219 | 0.9925 | 0.1228 |
| 8° | 0.1392 | 0.9903 | 0.1405 |
| 9° | 0.1564 | 0.9877 | 0.1584 |
| 10° | 0.1736 | 0.9848 | 0.1763 |
| 11° | 0.1908 | 0.9816 | 0.1944 |
| 12° | 0.2079 | 0.9781 | 0.2126 |
| 13° | 0.2250 | 0.9744 | 0.2309 |
| 14° | 0.2419 | 0.9703 | 0.2493 |
| 15° | 0.2588 | 0.9659 | 0.2679 |
| 16° | 0.2756 | 0.9613 | 0.2867 |
| 17° | 0.2924 | 0.9563 | 0.3057 |
| 18° | 0.3090 | 0.9511 | 0.3249 |
| 19° | 0.3256 | 0.9455 | 0.3443 |
| 20° | 0.3420 | 0.9397 | 0.3640 |
| 21° | 0.3584 | 0.9336 | 0.3839 |
| 22° | 0.3746 | 0.9272 | 0.4040 |
| 23° | 0.3907 | 0.9205 | 0.4245 |
| 24° | 0.4067 | 0.9135 | 0.4452 |
| 25° | 0.4226 | 0.9063 | 0.4663 |
| 26° | 0.4384 | 0.8988 | 0.4877 |
| 27° | 0.4540 | 0.8910 | 0.5095 |
| 28° | 0.4695 | 0.8829 | 0.5317 |
| 29° | 0.4848 | 0.8746 | 0.5543 |
| 30° | 0.5000 | 0.8660 | 0.5774 |
| 31° | 0.5150 | 0.8572 | 0.6009 |
| 32° | 0.5299 | 0.8480 | 0.6249 |
| 33° | 0.5446 | 0.8387 | 0.6494 |
| 34° | 0.5592 | 0.8290 | 0.6745 |
| 35° | 0.5736 | 0.8192 | 0.7002 |
| 36° | 0.5878 | 0.8090 | 0.7265 |
| 37° | 0.6018 | 0.7986 | 0.7536 |
| 38° | 0.6157 | 0.7880 | 0.7813 |
| 39° | 0.6293 | 0.7771 | 0.8098 |
| 40° | 0.6428 | 0.7660 | 0.8391 |
| 41° | 0.6561 | 0.7547 | 0.8693 |
| 42° | 0.6691 | 0.7431 | 0.9004 |
| 43° | 0.6820 | 0.7314 | 0.9325 |
| 44° | 0.6947 | 0.7193 | 0.9657 |
| 45° | 0.7071 | 0.7071 | 1.0000 |

| 각 | $\operatorname { s i n } \theta$ | $\operatorname { c o s } \theta$ | $\operatorname { t a n } \theta$ |
| :--- | :--- | :--- | :--- |
| 45° | 0.7071 | 0.7071 | 1.0000 |
| 46° | 0.7193 | 0.6947 | 1.0355 |
| 47° | 0.7314 | 0.6820 | 1.0724 |
| 48° | 0.7431 | 0.6691 | 1.1106 |
| 49° | 0.7547 | 0.6561 | 1.1504 |
| 50° | 0.7660 | 0.6428 | 1.1918 |
| 51° | 0.7771 | 0.6293 | 1.2349 |
| 52° | 0.7880 | 0.6157 | 1.2799 |
| 53° | 0.7986 | 0.6018 | 1.3270 |
| 54° | 0.8090 | 0.5878 | 1.3764 |
| 55° | 0.8192 | 0.5736 | 1.4281 |
| 56° | 0.8290 | 0.5592 | 1.4826 |
| $57^{\circ}$ | 0.8387 | 0.5446 | 1.5399 |
| 58° | 0.8480 | 0.5299 | 1.6003 |
| 59° | 0.8572 | 0.5150 | 1.6643 |
| 60° | 0.8660 | 0.5000 | 1.7321 |
| $61^{\circ}$ | 0.8746 | 0.4848 | 1.8040 |
| 62° | 0.8829 | 0.4695 | 1.8807 |
| 63° | 0.8910 | 0.4540 | 1.9626 |
| 64° | 0.8988 | 0.4384 | 2.0503 |
| 65° | 0.9063 | 0.4226 | 2.1445 |
| 66° | 0.9135 | 0.4067 | 2.2460 |
| 67° | 0.9205 | 0.3907 | 2.3559 |
| 68° | 0.9272 | 0.3746 | 2.4751 |
| 69° | 0.9336 | 0.3584 | 2.6051 |
| 70° | 0.9397 | 0.3420 | 2.7475 |
| 71° | 0.9455 | 0.3256 | 2.9042 |
| 72° | 0.9511 | 0.3090 | 3.0777 |
| 73° | 0.9563 | 0.2924 | 3.2709 |
| 74° | 0.9613 | 0.2756 | 3.4874 |
| 75° | 0.9659 | 0.2588 | 3.7321 |
| 76° | 0.9703 | 0.2419 | 4.0108 |
| 77° | 0.9744 | 0.2250 | 4.3315 |
| 78° | 0.9781 | 0.2079 | 4.7046 |
| 79° | 0.9816 | 0.1908 | 5.1446 |
| 80° | 0.9848 | 0.1736 | 5.6713 |
| 81° | 0.9877 | 0.1564 | 6.3138 |
| 82° | 0.9903 | 0.1392 | 7.1154 |
| 83° | 0.9925 | 0.1219 | 8.1443 |
| 84° | 0.9945 | 0.1045 | 9.5144 |
| $85^{\circ}$ | 0.9962 | 0.0872 | 11.4301 |
| 86° | 0.9976 | 0.0698 | 14.3007 |
| 87° | 0.9986 | 0.0523 | 19.0811 |
| 88° | 0.9994 | 0.0349 | 28.6363 |
| 89° | 0.9998 | 0.0175 | 57.2900 |
| 90° | 1.0000 | 0.0000 |  |
