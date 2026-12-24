# 증명수학 (일반수학) — 문제·풀이 매칭 전체 목록

- 원저: 김일호·김만호, 『증명수학 일반수학』
- 총 문항 수: **273문항** (7개 단원, 전 문항 문제–풀이 1:1 매칭 완료)

## 1. 집합과 명제 (34문항)

### 1-1. `JM1-01-01`

#### 문제
다음을 집합연산의 정의에 의해 증명하여라.
(1) $A \cap\left( A ^{ c } \cup B \right)= A \cap B$
(2) $( A \cup B ) \cap\left( A ^{ c } \cap B ^{ c }\right)=\phi$
(3) $( A - B ) \cap( A - C )= A -( B \cup C )$

#### 풀이
(1) $x \in A \cap\left( A ^{ c } \cup B \right)$
$$
\begin{aligned}
& \Leftrightarrow x \in A \text { and } x \in\left(A^{C} \cup B\right) \\
& \Leftrightarrow x \in A \text { and }\left(x \in A^{C} \text { or } x \in B\right) \\
& \Leftrightarrow x \in A \text { and } x \in B \\
& \Leftrightarrow x \in A \cap B \\
& \therefore A \cap\left(A^{C} \cup B\right)=A \cap B
\end{aligned}
$$
(2) $x \in(A \cup B) \cap\left(A^{c} \cap B^{c}\right)$
$$
\begin{aligned}
& \Leftrightarrow x \in(A \cup B) \text { and } x \in\left(A^{C} \cap B^{C}\right) \\
& \Leftrightarrow(x \in A \text { or } x \in B) \text { and } \\
& \quad\left(x \in A^{C} \text { and } x \in B^{C}\right)
\end{aligned}
$$
$\Leftrightarrow\left(x \in A\right.$ and $x \in A^{ C }$ and $\left.x \in B^{ C }\right)$ or $\left(x \in B\right.$ and $x \in A^{ C }$ and $x \in$ $B ^{ c }$ )
$\Leftrightarrow x \in \phi$
$$
\therefore(A \cup B) \cap\left(A^{C} \cap B^{C}\right)=\phi
$$
(3)
$$
\begin{aligned}
& x \in(A-B) \cap(A-C) \\
& \Leftrightarrow x \in(A-B) \text { and } x \in(A-C) \\
& \Leftrightarrow(x \in A, x \notin B) \text { and }(x \in A, x \notin C) \\
& \Leftrightarrow x \in A \text { and } x \notin B, \text { and } x \notin C \\
& \Leftrightarrow x \in A \text { and } x \notin(B \cup C) \\
& \Leftrightarrow x \in A-(B \cup C) \\
& \therefore(A-B) \cap(A-C)=A-(B \cup C)
\end{aligned}
$$

---

### 1-2. `JM1-01-02`

#### 문제
집합 $A , B , C , D$ 에 대하여 $A \subset B$ 이고 $C \subset D$ 일 때 다음을 증명하여라.
(1) $( A \cup C ) \subset( B \cup D )$
(2) $( A \cap C ) \subset( B \cap D )$

#### 풀이
(1)
$$
\begin{aligned}
x \in A \cup C & \Rightarrow x \in A \text { or } x \in C \\
& \Rightarrow x \in B \text { or } x \in D \\
& \Rightarrow x \in B \cup D \\
\therefore(A \cup C) & \subset(B \cup D)
\end{aligned}
$$

(2)
$$
\begin{aligned}
x \in A \cap C & \Rightarrow x \in A \text { and } x \in C \\
& \Rightarrow x \in B \text { and } x \in D \\
& \Rightarrow x \in B \cap D
\end{aligned}
$$
$\therefore(A \cap C) \subset(B \cap D)$

---

### 1-3. `JM1-01-03`

#### 문제
두 집합 $A , B$ 에 대하여 $A - B = B ^{ c }- A ^{ c }$ 임을 보여라.

#### 풀이
$$
\begin{aligned}
A-B & =\{x: x \in A \text { and } x \notin B\} \\
& =\left\{x: x \in A \text { and } x \in B^{C}\right\} \\
& =\left\{x: x \notin A^{C} \text { and } x \in B^{C}\right\} \\
& =B^{C}-A^{C}
\end{aligned}
$$

---

### 1-4. `JM1-01-04`

#### 문제
두 집합 $A , B$ 가 서로 소일 때, $A \cap B ^{ c }$ 과 $A ^{ c } \cap B$ 은 서로 소임을 보여라.

#### 풀이
$A \cap B =\phi$ 이므로 $A \subset B ^{ C }, B \subset A ^{ C }$ 이다. 따라서, $A \cap B ^{ C }= A , A ^{ C } \cap B = B$
$$
\therefore\left(A \cap B^{C}\right) \cap\left(A^{C} \cap B\right)=A \cap B=\phi
$$

---

### 1-5. `JM1-01-05`

#### 문제
$a=b$ 는 $m a=m b$ 이기 위한 충분조건이지만 필요조건은 아님을 증명하여라.

#### 풀이
(1) $a=b$ 이면 $a-b=0$ 이므로
$$
m a-m b=m(a-b)=m \cdot 0=0
$$
$\therefore a=b$ 는 $m a=m b$ 이기 위한 충분 조건
(2)
$$
\begin{aligned}
& m a=m b \text { 이면 } \\
& m a-m b=m(a-b)=0
\end{aligned}
$$
$$
\therefore m=0 \text { or } a=b
$$
$\therefore a=b$ 는 $m a=m b$ 이기 위한 필요조 건은 아니다.

---

### 1-6. `JM1-01-06`

#### 문제
다음의 두 조건 $p$ 와 $q$ 는 필요충분조건임을 보여라.

(1)
$$
\begin{aligned}
& p: x y+1>x+y>2 \\
& q: x>1 \text { 이고 } y>1
\end{aligned}
$$
(2) $p: x+y$ 가 정수이고 $x y$ 가 정수
$q: x, y$ 가 각각 정수
(단, $x, y$ 는 유리수)

#### 풀이
(1)
$$
(p \Rightarrow q)
$$
$x y+1>x+y>2$ 이면
$$
(x y+1)-(x+y)
$$
$=(x-1)(y-1)>0$ 이므로 $x>1, y>1$ 또는 $x<1, y<1$
그런데, $x+y>2$ 이므로 $x>1, \quad y>1$ 이어야 한다.
$$
(p \Leftarrow q)
$$
$x>1, y>1$ 이면
$$
\begin{aligned}
& (x y+1)-(x+y) \\
& =(x-1)(y-1)>0 \\
& \therefore x y+1>x+y
\end{aligned}
$$
또한,
$x+y>2$ 이므로
$$
x y+1>x+y>2
$$
따라서, $p$ 는 $q$ 이기 위한 필요충분 조건이다.
(2) $(p \Rightarrow q)$
$x+y=m, x y=n(m, n$ 은 정수)라 하자.
$y=\frac{q}{p}(p, q$ 는 서로 소인 정수 $)$ 라 하 면
$$
\begin{aligned}
x y & =y(m-y) \\
& =\frac{q}{p}\left(m-\frac{q}{p}\right) \\
& =n
\end{aligned}
$$
$\frac{q}{p}\left(m-\frac{q}{p}\right)=n$ 에서
양변에 $p^{2}$ 을 곱하여 정리하면
$$
\begin{aligned}
q^{2} & =m p q-n p^{2} \\
& =p(m q-n p)
\end{aligned}
$$

$\therefore q^{2}$ 은 $p$ 의 배수이고, $p$ 와 $q$ 는 서 로 소 이므로 $q$ 도 $p$ 의 배수이다.
$\therefore p=1$ 이고 $y$ 는 정수이어야 한다.
$\therefore x$ 도 정수이다.

$$
(p \Leftarrow q)
$$

$x, y$ 가 정수이면 정수의 집합은 덧셈 과 곱셈에 관하여 닫혀 있으므로 $x+y$ 와 $x y$ 는 각각 정수이다.

따라서,
$p$ 는 $q$ 이기 위한 필요충분 조건이다.

---

### 1-7. `JM1-01-07`

#### 문제
다음 두 조건 $p, q$ 에 대하여 $p$ 가 $q$ 이기 위한 충분조건이 되기 위한 실수 $a$ 의 범위는 $\frac{-3}{4} \leqq a \leqq \frac{3}{2}$ 임을 보여라.
$p: 3 x>a+3$
$q: x^{2}>a^{2}$

#### 풀이
조건 $p$ 를 만족하는 집합을 P, $q$ 를 만족하는 집합을 Q 라 하면 $P \subset Q$ 이어야 한다.

$$
P=\left\{x \left\lvert\, x>\frac{a+3}{3}\right.\right\},
$$

$Q =\{x|x>|a|$ or $x<-|a|\}$ 이므로 $P \subset Q$ 이기 위해서는
$|a| \leqq \frac{a+3}{3}$ 이어야 한다.
따라서,
$-\frac{a+3}{3} \leqq a \leqq \frac{a+3}{3}$ 이고,
이를 정리하면

$$
-\frac{3}{4} \leqq a \leqq \frac{3}{2}
$$

![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/%EC%A6%9D%EB%AA%85%EC%88%98%ED%95%99_%EC%9D%BC%EB%B0%98%EC%88%98%ED%95%99/1797042682105_img_010.jpg)

---

### 1-8. `JM1-01-08`

#### 문제
다음의 두 조건 $p, q$ 에 대하여 $p$ 는 $q$ 이기 위한 필요충분조건임을 보여라.
$$
\begin{aligned}
& p: a<b, \\
& q: a<x \text { 와 } x<b \text { 를 만족하는 } x \text { 가 있다. }
\end{aligned}
$$

#### 풀이
$(p \Rightarrow q)$
$a<b$ 이므로 $x=\frac{a+b}{2}$ 인 $x$ 에 대하여

$$
\begin{aligned}
a-x & =a-\frac{a+b}{2} \\
& =\frac{a-b}{2}<0 \\
b-x & =b-\frac{a+b}{2} \\
& =\frac{b-a}{2}>0
\end{aligned}
$$

따라서,
$a<x$ 이고 $x<b$ 인 $x$ 가 존재한다.

$$
(p \Leftarrow q)
$$

$b-a=(b-x)+(x-a)$ 에서
$b>x, x>a$ 이므로

$$
\begin{aligned}
& b-x>0, x-a>0 \\
& \therefore b-a>0 \\
& \therefore b>a
\end{aligned}
$$

따라서, $p$ 는 $q$ 이기 위한 필요충분 조건 이다.

---

### 1-9. `JM1-01-09`

#### 문제
다음의 $a, b$ 에 관한 두 조건 $p, q$ 에 대하여 $|x|<2$ 이면 $p$ 는 $q$ 이기 위한 필요충분 조건이고, 그렇지 않으면 $p$ 는 $q$ 이기 위한 충분조건이지만 필요조건은 아님을 보여라.
$$
\begin{aligned}
& p: a=b=0 \\
& q: a^{2}-x \cdot a b+b^{2}=0
\end{aligned}
$$

#### 풀이
(1) $a=b=0$ 이면
임의의 $x$ 에 대하여
$a^{2}-x \cdot a b+b^{2}=0$ 이다.
(2) $a^{2}-x \cdot a b+b^{2}$

$$
\begin{aligned}
& =\left(a^{2}-x \cdot a b+\frac{(x b)^{2}}{4}\right)-\frac{(x b)^{2}}{4}+b^{2} \\
& =\left(a-\frac{x b}{2}\right)^{2}+\left(\frac{4-x^{2}}{4}\right) b^{2} \\
& =0 \text { 에서 }
\end{aligned}
$$

(a) $|x|<2$ 라 하면 $4-x^{2}>0$ 이므로 $\left(a-\frac{x b}{2}\right)^{2}=0, \quad b^{2}=0$ 이어야 한다.
$$
\begin{aligned}
& \therefore b=0 \\
& \therefore a=0
\end{aligned}
$$
(b) $|x| \geqq 2$ 이면
$$
\begin{aligned}
& 4-x^{2} \leqq 0 \text { 이므로 } \\
& \left(a-\frac{b}{2}\right)^{2}=\frac{\left(x^{2}-4\right) b^{2}}{4} \\
& \therefore a=\frac{b \pm \sqrt{x^{2}-4 b}}{2}
\end{aligned}
$$
따라서,
$|x|<2$ 이면 $p$ 는 $q$ 이기 위한 필요충분 조건이지만 $|x| \geqq 2 \quad$ 이면 $\quad p$ 는 $q$ 이기 위한 충분조건이다.

---

### 1-10. `JM1-01-10`

#### 문제
명제 " $a+b=0$ 이면 $2 a^{2}-3 b^{2}=a b$ " 가 참임을 증명하여라. 또 그 역을 말하고 그것이 거짓임을 보여라.

#### 풀이
(1) $a+b=0$ 이면 $b=-a$ 이므로
$$
\begin{aligned}
& 2 a^{2}-3 b^{2} \\
& =2 a^{2}-3(-a)^{2} \\
& =-a^{2} \\
& a b=a(-a)=-a^{2} \\
& \therefore 2 a^{2}-3 b^{2}=a b \text { 이다. }
\end{aligned}
$$
(2) 역의 명제
$$
\begin{aligned}
& " 2 a^{2}-3 b^{2}=a b \text { 이면 } \\
& a+b=0 \text { 이다." } \\
& 2 a^{2}-3 b^{2}=a b \text { 에서 } \\
& 2 a^{2}-a b-3 b^{2} \\
& =(2 a-3 b)(a+b) \\
& =0
\end{aligned}
$$
$$
\therefore 2 a-3 b=0 \text { or } a+b=0
$$
따라서, 역인 명제는 거짓이다.

---

### 1-11. `JM1-01-11`

#### 문제
두 정수 $x, y$ 에 대하여 $x y$ 가 2 의 배수이면 $x$ 또는 $y$ 가 2 의 배수임을 증명하 여라.

#### 풀이
$x, y$ 가 모두 2 의 배수가 아니라고 하면
$$
x=2 m+1,
$$
$y=2 n+1$ 인 정수 $m, n$ 이 존재한다.
$$
\begin{aligned}
\therefore x y & =(2 m+1)(2 n+1) \\
& =4 m n+2 m+2 n+1 \\
& =2(2 m n+m+n)+1
\end{aligned}
$$
이 되어 $x y$ 가 2 의 배수라는 가정에 모 순이다.
따라서, $x$ 또는 $y$ 가 2 의 배수이어야 한 다.

---

### 1-12. `JM1-01-12`

#### 문제
정수 $n$ 에 대하여 다음을 증명하여라.
(1) $n^{2}$ 이 3 의 배수이면 $n$ 도 3 의 배수이다.
(2) $n+2$ 와 $n+3$ 이 모두 홀수가 되는 $n$ 은 존재하지 않는다.

#### 풀이
(1) $n$ 이 3 의 배수가 아니라고 하면 적 당한 정수 $k$ 에 대하여
$n=3 k \pm 1$ 이다.

$$
\begin{aligned}
\therefore n^{2} & =(3 k \pm 1)^{2} \\
& =9 k^{2} \pm 6 k+1 \\
& =3\left(3 k^{2} \pm 2 k\right)+1 \text { 이 되어 }
\end{aligned}
$$

$n^{2}$ 이 3 의 배수라는 가정에 모순이 다.

따라서, $n$ 은 3 의 배수이어야 한다.

(2) $n+2$ 가 홀수라 하면
$n+2=2 k+1$ 인 정수 $k$ 가 존재 한다.
따라서,

$$
\begin{aligned}
n+3 & =(n+2)+1 \\
& =(2 k+1)+1 \\
& =2(k+1) \text { 이므로 }
\end{aligned}
$$

$n+3$ 은 짝수이다.
$n+3$ 이 홀수라고 하면
$n+3=2 k+1$ 인 정수 $k$ 가 존재 한다. 따라서,

$$
\begin{aligned}
n+2 & =(n+3)-1 \\
& =(2 k+1)-1 \\
& =2 k \text { 이므로 }
\end{aligned}
$$

$n+2$ 은 짝수이다.

따라서, $n+2$ 와 $n+3$ 이 모두 홀 수인 $n$ 은 존재하지 않는다.

---

### 1-13. `JM1-01-13`

#### 문제
모든 정수의 집합 Z 의 부분집합 A 가 다음 두 조건을 만족하면 $A = Z$ 임을 보 여라.
(1) $1 \in A$
(2) $x \in A, y \in A$ 이면 $x-y \in A$

#### 풀이
$1 \in A$ 이므로

$$
1-1=0 \in A
$$

$$
\therefore 0-1=-1 \in A
$$

또한, 양의 정수 $n$ 에 대하여
$n \in A$ 이면

$$
\begin{aligned}
& n-(-1)=n+1 \in A \\
& -1-n=-n-1 \in A
\end{aligned}
$$

(1) 과 (4) 에 의해서 모든 자연수는 A 의 원소이고 (6)
(3) 과 (5) 에 의해서 모든 음의 정수는 A 의 원소이다.

따라서, (2),(6),(7)에 의하여 $Z \subset A$ 이 다.

그런데, $A \subset Z$ 이므로 $A = Z$ 이다.

---

### 1-14. `JM1-01-14`

#### 문제
명제 " $p$ 이면 $q$ 이다." 가 거짓이라 한다. 대우 명제를 쓰고 그것이 거짓임을 보여라.

#### 풀이
대우명제 : " $q$ 가 아니면 $p$ 도 아니다."

조건 $p$ 를 만족하는 집합을 P,
조건 $q$ 를 만족하는 집합을 Q 라고 하자.

원래의 주어진 명제 " $p$ 이면 $q$ 이다" 가 참이 아니므로
$P \not \subset Q$ 이다. 따라서,
$P \not \subset Q \Leftrightarrow x \in P$ 이고 $x \notin Q$ 인 $x$ 가 존제 한다.
$\Leftrightarrow x \in P , x \in Q ^{ c }$ 인 $x$ 가 존재한다.
$\Leftrightarrow x \in Q ^{ C }, x \notin P ^{ C }$ 인 $x$ 가 존재한다.
$\Leftrightarrow Q^{ c } \not \subset P ^{ c }$

따라서, 명제 " $q$ 가 아니면 $p$ 도 아니다." 는 거짓이다.

---

### 1-15. `JM1-01-15`

#### 문제
$a, b, c$ 가 정수일 때, $a^{2}+2 b^{2}=c^{2}$ 이면 $b$ 또는 $c$ 는 3 의 배수임을 보여 라.

#### 풀이
$b$ 와 $c$ 가 모두 3 의 배수가 아니라면

$$
b=3 m \pm 1,
$$

$c=3 n \pm 1$ 인 정수 $m, n$ 이 존재한다.

$$
\begin{aligned}
a^{2} & =c^{2}-2 b^{2} \\
& =\left(9 n^{2} \pm 6 n+1\right)-2\left(9 m^{2} \pm 6 m+1\right) \\
& =3\left(3 n^{2} \pm 2 n-6 m^{2} \mp 4 m-1\right)+2
\end{aligned}
$$

따라서, $a$ 는 3 의 배수가 아니다.
$\therefore a=3 k \pm 1$ 인 정수 $k$ 가 존재한다.

$$
\begin{aligned}
\therefore a^{2} & =(3 k \pm 1)^{2} \\
& =9 k^{2} \pm 6 k+1 \\
& =3\left(3 k^{2} \pm 2 k\right)+1
\end{aligned}
$$

(1) 과 (2) 에서 $a^{2}$ 은 3 으로 나눈 나머지 가 일정하지 않으므로 모순이다.

따라서, $b$ 또는 $c$ 가 3 의 배수이어야 한다.

---

### 1-16. `JM1-01-16`

#### 문제
정수 $n$ 에 대하여 다음을 증명하여라.
(1) $\sqrt{n}$ 이 유리수이면 $\sqrt{n}$ 은 정수이다.
(2) $\sqrt{n^{2}+1}$ 은 무리수이다.

#### 풀이
(1) $\sqrt{n}$ 이 유리수라고 하면 $\sqrt{n}=\frac{q}{p}(p, q$ 는 서로 소)인 정수 $p, q$ 가 존재한다.
$$
\begin{aligned}
\therefore n & =\frac{q^{2}}{p^{2}} \\
q^{2} & =n p^{2} \\
& =p(n p) \text { 이므로 }
\end{aligned}
$$
$q^{2}$ 은 $p$ 의 배수이다.
그런데, $p$ 와 $q$ 는 서로 소 이므로 $q$ 도 $p$ 의 배수이다.
따라서, $p=1$ 이다.
$\therefore \sqrt{n}=q$, 즉 $\sqrt{n}$ 은 정수이다.
(2) $\sqrt{n^{2}+1}$ 이 유리수라고 하면 위의 (1) 에 의해서
$\sqrt{n^{2}+1}=m$ 인 정수 $m$ 이 존재한 다.
$\therefore n^{2}+1=m^{2}$ 이므로
$$
\begin{aligned}
m^{2}-n^{2} & =(m+n)(m-n) \\
& =1
\end{aligned}
$$
$\therefore m+n=1, m-n=1$ 이어야 한 다.
$\therefore m=1, n=0$ 이 되어 모순이다.
$\therefore \sqrt{n^{2}+1}$ 은 무리수이다.

---

### 1-17. `JM1-01-17`

#### 문제
$x^{2}$ 이 소수 $p$ 의 배수이면 $x$ 가 $p$ 의 배수임을 보여라.

#### 풀이
$x$ 를 소수만의 곱으로 나타냈을 때 $x=p_{1} p_{2} \cdots p_{n}$ 라 하자.
$x$ 가 $p$ 의 배수가 아니라고 하면, 임의의 $i$ 에 대하여 $p_{i} \neq p$ 이다.
그런데,
$x^{2}=p_{1}{ }^{2} p 2^{2} \cdots p_{n}{ }^{2}$ 이고
$p_{i} \neq p$ 이므로
$x^{2}$ 도 $p$ 의 배수가 될 수 없으므로 모순이다.
따라서 $x$ 는 $p$ 의 배수이어야 한다.

---

### 1-18. `JM1-01-18`

#### 문제
세 집합 $A , B , C$ 가
$A =\{12 m+8 n: m, n$ 은 정수 $\}$
$B =\{20 m+16 n: m, n$ 은 정수 $\}$
$C =\{m: n$ 은 4 의 배수 $\}$ 와 같이 주어져 있을 때
(1) $A = C$ 임을 보여라.
(2) $A = B$ 임을 보여라.

#### 풀이
(1) $a \in A$ 라 하면
$$
\begin{aligned}
a & =12 m+8 n \\
& =4(3 m+2 n)
\end{aligned}
$$
따라서,
$m=k, n=-k$ 인 임의의 정수 $k$ 에 대하여
$$
\begin{aligned}
& 3 m+2 n=k \\
& a=4 k \\
& \therefore A \subset C
\end{aligned}
$$
집합 C 의 임의의 원소 $a=4 k$ ( $k$ 는 정수) 에 대하여
$$
\begin{aligned}
a & =4 k \\
& =4(3 k-2 k) \\
& =4\{3 k+(-2 k)\} \text { 이므로 } \\
m & =k, \quad n=-k \text { 로 놓으면 } \\
a & =3 m+2 n \text { 이다. } \\
\therefore & C \subset A
\end{aligned}
$$
$A \subset C$ 이고 $C \subset A$ 이므로
$$
A=C
$$

(2) $a \in B$ 라 하면
$$
\begin{aligned}
a & =20 m+16 n \\
& =4(5 m+4 n)
\end{aligned}
$$
따라서,
$$
m=k, \quad n=-k \text { 인 임의의 정수 } k
$$
에 대하여
$$
a=4 k
$$
$$
\therefore B \subset C
$$
집합 C 의 임의의 원소
$a=4 k$ ( $k$ 는 정수)에 대하여
$$
\begin{aligned}
a & =4 k \\
& =4(5 k-4 k) \\
& =4\{5 k+(-4 k)\} \text { 이므로 }
\end{aligned}
$$
$m=k, \quad n=-k$ 로 놓으면 $a=5 m+4 n$ 이다.
$$
\therefore C \subset B
$$
$B \subset C$ 이고 $C \subset B$ 이므로 $B = C$
$A = C$ 이고 $B = C$ 이므로 $A = B$ 이다.

---

### 1-19. `JM1-01-19`

#### 문제
집합 A 는 두 정수의 "합과 차의 곱" 으로 이루어진 집합이라고 한다.
(1) 모든 홀수는 A의 원소임을 보여라.
(2) 짝수 중에서 2 로 나누었을 때 그 못이 홀수인 수는 A 의 원소가 될 수 없음 을 증명하여라.

#### 풀이
(1) $x=2 k+1$ ( $k$ 는 정수) 라 하면

$$
\begin{aligned}
2 k+1 & =(2 k+1) \cdot 1 \\
& =\{(k+1)+k\}\{(k+1)-k\}
\end{aligned}
$$

이므로

$$
m=k+1, n=k \text { 인 }
$$

두 정수 $m$ 과 $n$ 에 대하여

$$
\begin{aligned}
& x=(m+n)(m-n) \text { 이다. } \\
& \therefore x \in A
\end{aligned}
$$

(2) $x=2 p, p=2 k+1$ ( $k$ 는 정수) 인 $x$ 에 대하여
$x \in A$ 이라고 하면
적당한 정수 $m, n$ 에 대하여
$$
\begin{aligned}
x & =2 p=2(2 k+1) \\
& =4 k+2 \\
& =(m+n)(m-n) \text { 이다. }
\end{aligned}
$$
( i ) $m, n$ 이 모두 짝수이면
$$
m=2 m_{1}, n=2 n_{1}
$$
( $m, n_{1}$ 은 정수) 이다.
따라서,
$$
\begin{aligned}
& (m+n)(m-n) \\
& =\left(2 m_{1}+2 n_{1}\right)\left(2 m_{1}-2 n_{1}\right) \\
& =4\left(m_{1}+m_{1}\right)\left(m_{1}-n_{1}\right)
\end{aligned}
$$
이므로 4의 배수가 되어 모순
(ii) $m, n$ 이 모두 홀수이면
$$
\begin{aligned}
& m=2 m_{1}+1, n=2 n_{1}+1 \text { 이며 } \\
& (m+n)(m-n) \\
& =\left(2 m_{1}+1+2 n_{1}+1\right) \cdot \\
& \quad\left(2 m_{1}+1-\left(2 n_{1}+1\right)\right) \\
& =4\left(m_{1}+n_{1}+1\right)\left(m_{1}-n_{1}\right)
\end{aligned}
$$
이므로 4의 배수가 되어 모순
(iii)
$$
\text { ii) } \begin{aligned}
& m=2 m_{1}+1, n=2 n_{1} \text { 이면 } \\
& (m+n)(m-n) \\
= & \left(2 m_{1}+1+2 n_{1}\right)\left(2 m_{1}+1-2 n_{1}\right) \\
= & 4\left(m^{2}-n^{2}+m\right)+1
\end{aligned}
$$
이므로 홀수가 되어 모순이다.
(iv) $m=2 m, n=2 n_{1}+1$ 이면 위의 (iii) 과 동일한 방법으로 모순이다.

(i),(ii),(iii),(iv)에 의하여, 짝 수중에서 2로 나누어 그 몫이 홀수 인 수는 A의 원소가 될 수 없다.

---

### 1-20. `JM1-01-20`

#### 문제
집합 X 는 세 개의 원소로 되어 있으며 곱셈에 대해 닫혀있다. 이 때, 집합 X 가 실수만으로 되어 있으면 X 는 \{-1, 0, 1\} 이외에는 없음을 보 여라. 그리고 집합 X 의 원소에 허수가 있으면 그것은
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/%EC%A6%9D%EB%AA%85%EC%88%98%ED%95%99_%EC%9D%BC%EB%B0%98%EC%88%98%ED%95%99/1797042682105_img_005.jpg)
임을 보 여라.

#### 풀이
$a \in X$ 라 하면, 집합 X 는 곱셈에 대하 여 닫혀 있으므로
$a^{2}, a^{3}, \cdots, a^{n}, \cdots$ 은 모두 X 의 원소이 다.
그런테, X 는 3개의 원소로 되어 있으므 로 $a^{4}$ 은 $a, a^{2}, a^{3}$ 중 적어도 하나와 동 일한 값이어야 한다.

(1)
$$
\begin{aligned}
& a^{4}=a \text { 이라 하면 } \\
& \begin{aligned}
a^{4}-a & =a\left(a^{3}-1\right) \\
& =a(a-1)\left(a^{2}+a+1\right) \\
& =0 \text { 에서 }
\end{aligned}
\end{aligned}
$$
$$
a=0, \quad a=1
$$
또는
$$
a=\frac{-1 \pm \sqrt{3} i}{2}
$$
(2)
$$
\begin{aligned}
& a^{4}=a^{2} \text { 이라 하면 } \\
& a^{4}-a^{2}=a^{2}(a+1)(a-1) \\
& \quad=0 \text { 에서 }
\end{aligned}
$$
$a=0$ 또는 $a= \pm 1$
(3)
$$
\begin{aligned}
& a^{4}=a^{3} \text { 이라 하면 } \\
& a^{4}-a^{3}=a^{3}(a-1) \\
&=0 \text { 에서 }
\end{aligned}
$$
$a=0$ 또는 $a=1$

위 (1), (2), (3) 에 의해서, X 가 실수만 으로 된 집합이면 $X =\{-1,0,1\}$ 이어 야 하며,
집합 X 의 원소에 허수가 있으면 (1) 에 서

그것은

$$
\frac{-1 \pm \sqrt{3} i}{2} \text { 임을 알 수 있다. }
$$

---

### 1-21. `JM1-01-21`

#### 문제
집합 $A =\{12 m+18 n: m, n$ 은 정수 $\}$ 에 대하여 다음을 증명하여라.
(1) $a \in A$ 이고 $k$ 가 정수이면 $k a \in A$
(2) $6 \in A$
(3) $A =\{6$ 의 배수 $\}$

#### 풀이
(1) $a \in A$ 이면,
적당한 정수 $m, n$ 에 대하여
$$
a=12 m+18 n \text { 이다. }
$$
따라서, 임의의 정수 $k$ 에 대하여
$$
\begin{aligned}
k a & =k(12 m+18 n) \\
& =12(k m)+18(k n) \text { 이므로 } \\
k a & \in A
\end{aligned}
$$
(2)
$$
\begin{aligned}
6 & =18-12 \\
& =12(-1)+18(1) \text { 이고 }
\end{aligned}
$$
1 과 -1은 정수이므로 $6 \in A$ 이다.
(3) 위의 (1) 과 (2) 에 의해서
$6 \in A$ 이고, 임의의 정수 $k$ 에 대하 여 $6 k \in A$ 이므로 모든 6 의 배수는 A 의 원소이다.
또한 $a=12 m+18 n=6(3 m+2 n)$ 이므로 A의 원소는 6 의 배수이다.
$\therefore A=\{6$ 의 배수 $\}$

---

### 1-22. `JM1-01-22`

#### 문제
$a x+b=0$ 가 단 하나의 근을 가지면 $a \neq 0$ 임을 보여라.

#### 풀이
22
$a=0$ 라 하면

$$
\begin{aligned}
a x+b & =0 x+b \\
& =0 \text { 이므로 }
\end{aligned}
$$

(1) $b=0$ 이면
모든 $x$ 에 대하여 방정식을 만족한다.
(2) $b \neq 0$ 이면
방정식을 만족하는 $x$ 의 값이 없다.
따라서, $a=0$ 이면 방정식은 단 하나 의 근을 가지지 않는다.
따라서, 주어진 방정식이 단 하나의 근을 가진다면 $a \neq 0$ 이다.

---

### 1-23. `JM1-01-23`

#### 문제
유리수 $x, y$ 에 대하여 $x+y, x y$ 가 각각 정수일 필요충분조건은 $x, y$ 가 각 각 정수임을 증명하여라.

#### 풀이
(1) $x+y=m$,
$x y=n$ ( $m, n$ 은 정수)라 하자.
$y=\frac{q}{p}(p, q$ 는 서로 소인 정수 $)$ 라 하면

$$
\begin{aligned}
x y & =y(m-y) \\
& =\frac{q}{p}\left(m-\frac{q}{p}\right) \\
& =n
\end{aligned}
$$

양변에 $p^{2}$ 을 곱하여 정리하면

$$
\begin{aligned}
q^{2} & =m p q-n p^{2} \\
& =p(m q-n p)
\end{aligned}
$$

$\therefore q^{2}$ 은 $p$ 의 배수이고, $p$ 와 $q$ 는 서 로 소 이므로 $q$ 도 $p$ 의 배수이다.
$\therefore p=1$ 이고 $y$ 는 정수이어야 한다. 같은 방법으로 $x$ 도 정수이다.

(2) $x, y$ 가 정수이면
정수의 집합은 덧셈과 곱셈에 관하 여 닫혀 있으므로
$x+y$ 와 $x y$ 는 각각 정수이다.
따라서, $x+y$ 와 $x y$ 가 각각 정수일 필요충분 조건은 $x, y$ 가 모두 정수 이다.

---

### 1-24. `JM1-01-24`

#### 문제
집합 $A n=\left\{x: \frac{-1}{n}<x<\frac{1}{n}\right\}$ 에 대하여 집합 $A = A _{1} \cap A_{2} \cap A_{3} \cap \cdots \cdots$ 에 속하는 원소는 0 하나박에 없음을 보여라.

#### 풀이
(1) 임의의 자연수 $n$ 에 대하여 $\frac{-1}{n}<0<\frac{1}{n}$ 이므로 $0 \in A$ 이다.
(2) 임의의 $x(>0)$ 에 대하여 $n x>1$ 인 정수 $n$ 이 존재한다.
$x>0$ 이므로 $\quad x>\frac{1}{n}$ 인 자연수 $n$ 이 존재하고 그러한 $n$ 에 대하여 $x \in A_{n}$ 이다.
(3) $x<0$ 이면 (2)에 의하여 $-x>\frac{1}{n}$ 인 $n$ 이 존재하고 이 때 $x<-\frac{1}{n}$ 이므로 $x \notin A_{n}$ 이고, 따라서 $\quad x \notin A$
(1), (2), (3) 에 의하여 A의 원소는 0 하나밖에 없다.

---

### 1-25. `JM1-01-25`

#### 문제
임의의 두 집합 $A , B$ 에 대하여 연산 *를 다음과 같이 정의한다. $A * B=\{x \mid x=a b, a \in A, b \in B\}$
(1) $Z _{n}=\left\{ Z \mid Z ^{n}=1, n\right.$ 은 자연수 $\}$ 일 때
(a) $m$ 이 $n$ 의 약수일 때 $Z _{m} \subset Z _{n}$ 임을 보여라.
(b) 임의의 두 자연수 $m, n$ 에 대하여 $Z _{m} * Z _{n} \subset Z _{m n}$ 이 성립함을 보여라.
(2) 자연수 $n$ 에 대하여 $n Z =\{x \mid x=n a, a$ 는 자연수 $\}$ 에 대하여
(a) $m$ 이 $n$ 의 약수이면 $m Z \supset n Z$ 임을 보여라.
(b) 임의의 자연수 $m, n$ 에 대하여 $m Z * n Z =m n Z$ 임을 보여라.
(c) $m Z * n Z =m Z$ 일 필요충분 조건은 $n=1$ 임을 보여라.

#### 풀이
$(1-a)$
$a \in Z_{m}$ 이라 하면 $a^{m}=1$
그런데, 적당한 정수 $d$ 에 대하여
$n=m d$ 이므로
$$
\begin{aligned}
& \begin{aligned}
a^{n} & =a^{m d} \\
& =\left(a^{m}\right)^{d} \\
& =1 \text { 이다. }
\end{aligned} \\
& \therefore a \\
& \therefore Z_{n}
\end{aligned}
$$
$(1-b)$
$a \in Z_{m}, b \in Z_{n}$ 이라 하면
$a^{m}=1, b^{n}=1$ 이고
$a b \in Z_{m} * Z_{n}$
$$
\begin{aligned}
(a b)^{m n} & =a^{m n} b^{m n} \\
& =\left(a^{m}\right)^{n}\left(b^{n}\right)^{m} \\
& =(1)^{n}(1)^{m} \\
& =1 \text { 이므로 }
\end{aligned}
$$
$a b \in Z_{m n}$
$\therefore Z_{m} * Z_{n} \subset Z_{m n}$

(2-a)
$x \in n Z$ 라 하면
적당한 자연수 $a$ 에 대하여
$x=n a$ 이고,
$n=m d$ ( $d$ 는 자연수) 이므로

$$
\begin{aligned}
& x=n a \\
& \quad=(m d) a \\
& \quad=m(d a) \\
& \therefore x \in m Z \\
& \therefore n Z \subset m Z
\end{aligned}
$$

$(2-b)$

(1) $x \in m Z * n Z$ 라 하면
적당한 $u \in m Z, v \in n Z$ 에 대하여 $x=u v$ 이다.
또한, $u=m a, v=n b$ ( $a, b$ 는 정수) 이므로
$$
\begin{aligned}
x= & u v \\
= & (m a)(n b) \\
= & m n(a b) \in m Z \\
& \therefore m Z * n Z \subset m n Z
\end{aligned}
$$
(2) $x \in m n Z$ 라 하면
적당한 정수 $a$ 에 대하여
$$
\begin{aligned}
& x=m n a \\
& \quad=(m)(n a) \text { 이고 } \\
& m \in m Z, n a \in n Z \text { 이므로 } \\
& x \in m Z * n Z
\end{aligned}
$$
$$
\therefore m Z * n Z \supset m n Z
$$

∴ (1) 과 (2)에서

$$
m Z * n Z=m n Z
$$

$(2-c)$
위의 $(2-b)$ 에서
$m Z * n Z=m n Z$ 이고
$m n$ 은 $m$ 의 배수이므로
$m m Z * n Z \subset m Z$ 이다.
따라서, $m Z * n Z=m Z$ 이기 위해서는 $m Z \subset m Z$ 이어야 한다.
$\therefore m$ 은 $m n$ 의 배수
$\therefore n=1$ 이다.

---

### 1-26. `JM1-01-26`

#### 문제
집합을 원소로 하는 집합 U 의 임의의 원소 A 에 대하여 $A \subset X$ 인 원소 X 가 U 에 존재하지 않을 때 A 를 U 의 상한집합이라고 하며, 임의의 원소 A 에 대하 여 $A \subset X$ 인 집합 X 가 집합 U 에 존재할 때 U 의 최대집합이라고 한다. 다음과 같은 집합 T 에는 최대집합이 존재하지만 집합 S 에는 상한집합만이 존재함을 보여라.
(1) $S =\{ A m \mid m$ 은 자연수 $\}$, 단, $A m=\{x:|x-2 m|<m\}$
(2) $T =\{ A m \mid m=1,2,3, \cdots, 10\}$, 단, $A m=\left\{(x, y):\left(x-\frac{1}{2^{m}}\right)^{2}+y^{2}<\frac{1}{2^{2 m}}\right\}$

#### 풀이
(1)
$$
\begin{aligned}
A_{m} & =\{x| | x-2 m \mid<m\} \\
& =\{x \mid m<x<3 m\}
\end{aligned}
$$
$m<n$ 인 임의의 자연수 $m, n$ 에 대하여
$m<m+1<3 m$ 이고
$m+1 \leqq n$ 이므로
$m+1 \in A m, m+1 \notin A n$ 이다.
또한, $n<3 n-1<3 n$,
$3 n-1>3 m$ 이므로,
$3 n-1 \in A n, 3 n-1$ \& $A m$ 이다.
$$
\therefore A_{m} \not \subset A_{n}, A_{n} \not \subset A_{m}
$$
따라서, 집합 S 에는 최대집합이 없다. 그러나, 임의의 $A m$ 은 실수의 집합 R 의 부분집합 이므로 R 은 S 의 상 한집합이다.
(2) $A m$ 은 $C _{m}\left(\frac{1}{2^{m}}, 0\right)$ 를 중심으로
반지름 $r_{m}=\frac{1}{2^{m}}$ 인 원의 내부이다.
$m<n$ 이면

$$
\begin{aligned}
& \overline{C m C n}=\frac{1}{2^{m}}-\frac{1}{2^{n}} \text { 이고 } \\
& r_{n}=\frac{1}{2^{n}} \text { 이므로 } \\
& \overline{C m C n}+r_{n}=\left(\frac{1}{2^{m}}-\frac{1}{2^{n}}\right)+\frac{1}{2^{n}} \\
& \quad=\frac{1}{2^{m}}=r_{m}
\end{aligned}
$$

$\therefore A _{n} \subset A_{m}$ 이다.
임의의 자연수 $n$ 에 대하여 $1 \leqq n$ 이므로

$$
A_{n} \subset A_{1}
$$

따라서, Al 은 집합 T 의 최대집합 이다.

---

### 1-27. `JM1-01-27`

#### 문제
자연수 $r$ 에 대하여 $2^{r}-1$ 의 꼴을 가진 수가 소수이기 위한 필요조건은 $r$ 이 소수임을 보여라.

#### 풀이
$r$ 이 소수가 아니라고 가정하면 $r=s t$ 인 1이 아닌 자연수 $s, t$ 가 존재한 다.
따라서,

$$
\begin{aligned}
& 2^{r}-1 \\
& =2^{s t}-1 \\
& =\left(2^{s}-1\right)\left(2^{s(t-1)}+2^{s(t-2)}+\cdots+2^{s+1}\right)
\end{aligned}
$$

이고
$s \geqq 2$ 이므로
$2^{s}-1 \geqq 2$ 이고 $2^{s(t-1)}+\cdots+1 \geqq 2$ 이다.
따라서, $2^{\gamma}-1$ 이 소수라는 가정과 모순 이다.

그러므로 $r$ 은 소수이어야 한다.

---

### 1-28. `JM1-01-28`

#### 문제
1 보다 작은 양의 유리수 $a$ 에 대하여 $10^{a}$ 은 무리수임을 보여라.

#### 풀이
$a=\frac{n}{m}(n<m$ 인 자연수 $)$ 라 하자. $10^{a}$ 이 유리수라 하면
$10^{a} .=\frac{q}{p}(p, q$ 는 서로 소)인 자연수 $p, q$ 가 존재한다.

$$
\begin{aligned}
\therefore q & =p \cdot 10^{a} \\
& =p \cdot 10^{\frac{n}{m}}
\end{aligned}
$$

$$
\begin{aligned}
q^{m} & =\left(p \cdot 10^{\frac{n}{m}}\right)^{m} \\
& =p^{m} 10^{n} \\
& =p^{m} 2^{n} 5^{n}
\end{aligned}
$$

에서 $p$ 와 $q$ 는 서로 소이고, 2 와 5는 소수이므로 $q$ 는 2 와 5 의 배수이어야 한 다.
즉, 적당한 정수 $r$ 에 대하여 $q=10 r$ 이다.

또한 $n<m$ 이므로
$m=n+k$ 인 자연수 $k$ 가 존재한다.
따라서,

$$
\begin{aligned}
q^{m} & =(10 r)^{n+k} \\
& =10^{n+k} \cdot r^{n+k} \\
& =p^{m} 10^{n} \\
& =p^{n+k} 10^{n}
\end{aligned}
$$

이다.
$10^{n+k} \cdot r^{n+k}=p^{n+k} \cdot 10^{n}$ 에서
양변을 $10^{n}$ 으로 나누면

$$
p^{n+k}=10^{k} \cdot r^{n+k}
$$

이다.
그런데, $p$ 와 $r$ 은 서로 소 이므로 $p$ 는 10 의 배수이어야 하는데 이는 $p$ 와 $q$ 가 서로 소 라는 가정에 모순이다.

따라서, $10^{a}$ 은 무리수이다.

---

### 1-29. `JM1-01-29`

#### 문제
집합 A 의 원소의 수가 $n$ 개일 때 집합 A 의 부분집합의 수는 $2^{n}$ 개임을 증명 하여라.

#### 풀이
A 의 원소 하나만으로 된 부분집합의 수 는 $n C _{1}$
A 의 원소 두개만으로 된 부분집합의 수 는 $n C _{2}$......
A 의 원소 $n$ 개로 된 부분집합의 수는 $n C n$
A의 원소를 하나도 포함하지 않는 부분 집합 (공집합) 의 수는 $n C _{0}$ 이다.
따라서, A의 모든 부분집합의 수는
$$
\begin{aligned}
& { }_{n} C_{0}+{ }_{n} C_{1}+\cdots+{ }_{n} C_{n} \\
& =(1+1)^{2} \\
& =2^{n}
\end{aligned}
$$

---

### 1-30. `JM1-01-30`

#### 문제
자연수를 원소로 하는 집합 G 가 임의의 $m, n \in G$ 에 대하여 다음의 두 조건 을 만족한다.
(1) $m+n \in G$
(2) $m>n$ 이면 $m-n \in G$
이 때, G 의 최소원소를 $d$ 라고 하면 $G =\{k d: k$ 는 자연수 $\}$ 임을 보여라.

#### 풀이
(1) $d \in G$ 인 $d$ 에 대해서 $n d \in G$ 라고 하면 $n d+d=(n+1) d \in G$ 이므로 임의의 자연수 $k$ 에 대하여 $k d \in G$ 이다.
(2) $d$ 의 배수가 아닌 $x$ 가 G 의 원소라 고 하면
$x=n d+r(0<r<d)$ 인 자연수 $n$ 과 $r$ 이 존재한다.
위의 (1)에 의해 $n d \in G$ 이므로
$$
x-n d=r \in G
$$
그런데, $r<d$ 이므로 $d$ 가 G 의 최 소원소라는 가정에 모순이다.
따라서, $d$ 의 배수가 아닌 수는 G 의 원소가 될 수 없다.
(1) 과 (2) 에 의해서 $G =\{k d$ : $k$ 는 자연수\} 이다.

---

### 1-31. `JM1-01-31`

#### 문제
다음 세 조건은 동치임을 증명하여라.
(1) 음이 아닌 임의의 세 실수 $x, y, z$ 에 대하여 $a x+b y+c z>-1$
(2) 음이 아닌 임의의 세 실수 $x, y, z$ 에 대하여 $a x+b y+c z \geqq 0$
(3) $a \geqq 0, b \geqq 0, c \geqq 0$

#### 풀이
( i ) $a x+b y+c z \geqq 0>-1$ 이므로 명제 (2)를 만족하면 명제 (1)이 성립한다.
(ii) $a \geqq 0, b \geqq 0, c \geqq 0$ 이면 음이 아닌 실수 $x, y, z$ 에 대해서 $a x \geqq 0, b y \geqq 0, c z \geqq 0$ 이므로 $a x+b y+c z \geqq 0$
따라서, 명제 (3)이 성립하면 명제 (2) 가 성립한다.
(iii) 음이 아닌 세 실수 $x, y, z$ 에 대하여
$$
a x+b y+c z>-1
$$
라고 하자.
$a<0$ 이라 하면 $x=\frac{-b y-c z-1}{a}+1$ 인 $x$ 에 대 하여
$$
\begin{aligned}
& a x+b y+c z \\
& =a\left(\frac{-b y-c z-1}{a}+1\right)+b y+c z \\
& =(-b y-c z-1+a)+b y+c z \\
& =-1+a<-1
\end{aligned}
$$
이 되어 모순이다.
따라서, $a \geqq 0$ 이어야 한다. 같은 방법으로 $b \geqq 0, c \geqq 0$ 이다.
따라서, 명제 (1) 이 성립하면 명제 (3)이 성립한다.
( i ), ( ii ), ( iii) 에 의하여 세 조건 명제 (1), (2), (3) 은 동치이다.

---

### 1-32. `JM1-01-32`

#### 문제
$S =\{3 m+5 n: m, n$ 은 음이 아닌 정수 $\}$ 라 할 때 8 이상의 모든 자연수는 집합 S 의 원소임을 증명하여라.

#### 풀이
(1) $a=3 m$ ( $m$ 은 음이 아닌 정수) 이면
$$
\begin{aligned}
a & =3 m \\
& =3 m+5 \cdot 0 \in S
\end{aligned}
$$
$\therefore 3$ 의 배수는 S 의 원소이다.

(2) $a=3 m+1(m \geqq 3$ 인 정수) 이면
$$
\begin{aligned}
a & =3 m+1 \\
& =3(m-3+3)+1 \\
& =3(m-3)+5 \cdot 2 \text { 이고 } \\
m & -3 \geqq 0 \text { 이므로 } a \in S \\
m & \geqq 3 \text { 이므로 } a \geqq 10
\end{aligned}
$$
∴ 10 이상이고 3으로 나누어 1이 남 는 자연수는 S 의 원소이다.
(3)
$$
\begin{aligned}
a & =3 m+2(m \geqq 2 \text { 인 정수) 이면 } \\
a & =3 m+2 \\
& =3(m-1+1)+2 \\
& =3(m-1)+5 \in S
\end{aligned}
$$
∴ 8 이상이고 3으로 나누어 2가 남 는 수는 S 의 원소이다.
(1) , (2), (3) 에 의해서 8 이상인 모 든 자연수는 S 의 원소아다.

---

### 1-33. `JM1-01-33`

#### 문제
$A n=\left\{(x, y) \mid x^{n}+y^{n}=a, x, y\right.$ 는 양수 $\}$ 라 할 때 $0<a \leqq 1$ 이면 $m$ $\neq n$ 인 실수 $m, n$ 에 대하여 $A m \cap A n=\phi$ 임을 보여라.

#### 풀이
$(x, y) \in A m \cap A_{n}$ 이라 하면

$$
\begin{aligned}
& x^{m}+y^{m}=a, \\
& x^{n}+y^{n}=a \text { 이므로 } \\
& x^{m}+y^{m}=x^{n}+y^{n} \\
& \therefore\left(x^{m}+y^{m}\right)-\left(x^{n}+y^{n}\right) \\
& =\left(x^{m}-x^{n}\right)+\left(y^{m}-y^{n}\right) \\
& =x^{m}\left(1-x^{n-m}\right)+y^{n}\left(1-y^{n-m}\right) \\
& =0
\end{aligned}
$$

그런데, $x>0, y>0$ 이므로

$$
\left(1-x^{n-m}\right)\left(1-y^{n-m}\right)<0
$$

또는

$$
\begin{aligned}
1-x^{m-n} & =1-y^{m-n} \\
& =0
\end{aligned}
$$

이어야 한다.

(1) $1-x^{m-n}=1-y^{m-n}=0$ 이면 $x=y=1$ 이어야 한다.
그런데
$$
\begin{aligned}
x^{n}+y^{n} & =1+1 \\
& =2>a
\end{aligned}
$$
이므로 모순이다.
(2)
$$
\begin{aligned}
& \left(1-x^{n-m}\right)\left(1-y^{n-m}\right)<0 \text { 이면 } \\
& x>1, \quad y<1
\end{aligned}
$$
또는 $x<1, \quad y>1$
이어야 한다.
(1) $x>1, y<1$ 이면
$n>0$ 이면 $x^{n}>1$,
$n<0$ 이면 $y^{n}>1$
$$
\therefore x^{n}+y^{n}>1>a
$$
따라서, 모순이다.
(2) $x<1, y>1$ 이면 위 (1)과 같은 방법으로 모순이 된다.
따라서,
$A _{m} \cap A_{n}=\phi$

---

### 1-34. `JM1-01-34`

#### 문제
두 실수 $a, b$ 에 대하여 $a-b$ 가 정수일 때 $a \equiv b$ 로 나타내기로 한다. 또한, 집합 $A , B$ 에 대하여 A 에서 B 로의 $1: 1$ 대응함수가 존재할 때 $A \equiv B$ 로 나타내기로 한다.

$$
\begin{aligned}
& A=\{x: x \equiv \sqrt{2}\} \\
& B=\{x: 2 x \equiv \pi\} \\
& C=\{x: x \text { 는 정수 }\} \text { 일 때 } \\
& A \equiv C, B \equiv C, A \equiv B \text { 임을 보여라. }
\end{aligned}
$$

#### 풀이
$x \equiv \sqrt{2}$ 이면
적당한 정수 $n$ 에 대하여

$$
\begin{aligned}
& x-\sqrt{2}=n \text { 이므로 } \\
& A=\{x \mid x=n+\sqrt{2}, n \in Z\} \\
& 2 x \equiv \pi \text { 이면 } \\
& 2 x=n+\pi \\
& \therefore B=\left\{x \left\lvert\, x=\frac{n+\pi}{2}\right., n \in Z\right\}
\end{aligned}
$$

(1) $f: A \rightarrow C$ 인 함수 $f(x)$ 를
$f(x)=x-\sqrt{2}$ 와 같이 정의하면 임의의 정수 $n$ 에 대하여
$$
\begin{aligned}
& f(n+\sqrt{2})=n \\
& f^{-1}(n)=n+\sqrt{2}
\end{aligned}
$$
$\therefore f$ 는 A 에서 C 로의 $1: 1$ 대응함수 이다.
$$
\therefore A \equiv C
$$
(2) $g: C \rightarrow B$ 인 함수 $g(x)$ 를
$$
g(x)=\frac{x}{2}+\frac{\pi}{2}
$$
로 정의하면 임의의 정수 $n$ 에 대하여
$$
\begin{aligned}
& g(n)=\frac{n}{2}+\frac{\pi}{2} \in B \\
& g^{-1}\left(\frac{n}{2}+\frac{\pi}{2}\right)=n
\end{aligned}
$$
이므로 $g$ 는 C 에서 B 로의 $1: 1$ 대응 함수 이다.
$$
\therefore B \equiv C
$$
(3) 위의 두 함수 $f, g$ 에 대하여
합성함수 $h=g \cdot f$ 는
A 에서 B 로의 함수이고, $f, g$ 가 각각 $1: 1$ 대응함수이므로 $h$ 도 $1: 1$ 대응함 수 이다.
$$
\therefore A \equiv B
$$

---

## 2. 수와 식 (60문항)

### 2-1. `JM1-02-01`

#### 문제
실수 $a, b$ 에 대하여 $(-a)(b)=-(a b)$ 임을 보여라.

#### 풀이
$a b+(-a) b=\{a+(-a)\} b$
$$
\begin{aligned}
& =(a-a) b \\
& =0 b=0
\end{aligned}
$$
$a a+(-a) b=0$ 이므로 $(-a) b$ 는 덧셈에 관한 $a b$ 의 역원이다.
따라서,
$$
\begin{aligned}
(-a) b & =-(a b) \\
& =-a b
\end{aligned}
$$

---

### 2-2. `JM1-02-02`

#### 문제
다음 두 조건 $p, q$ 에 대하여 $p$ 는 $q$ 이기 위한 충분조건이지만 필요조건은 아님을 보여라.
$p: a$ 가 유리수이다.
$q: a+\sqrt{2}$ 는 무리수이다.

#### 풀이
( i ) $a$ 가 유리수 인데도 $a+\sqrt{2}$ 가 유리 수라고 하면
$a+\sqrt{2}=m$ 인 유리수 $m$ 이 존재 한다.
$$
\therefore m-a=\sqrt{2}
$$
유리수는 뺄셈에 관하여 닫혀 있으 므로 $m-a$ 는 유리수이고 $\sqrt{2}$ 는 무리수이므로 모순이다.
그러므로 $a$ 가 유리수이면 $a+\sqrt{2}$ 도 무리수이다.
따라서, $p$ 는 $q$ 이기 위한 충분조건이 다.
( ii ) $a+\sqrt{2}=2 \sqrt{2}$ 라 하면 $a+\sqrt{2}$ 는 무리수이다.
또한,
$a=2 \sqrt{2}-\sqrt{2}=\sqrt{2}$ 이므로 $a$ 는 무리수이다.
따라서, $a+\sqrt{2}$ 가 무리수라 해도 $a$ 가 유리수인 것은 아니다.
그러므로, $p$ 는 $q$ 이기 위한 필오조 건은 아니다.

---

### 2-3. `JM1-02-03`

#### 문제
두 실수 $a, b$ 에 대하여 $a b>0$ 이면 $\frac{\sqrt{a}}{\sqrt{b}}=\sqrt{\frac{a}{b}}$ 임을 증명하여라.

#### 풀이
$a b>0$ 이므로
$a>0, b>0$ 또는 $a<0, b<0$ 이다.

( i ) $a>0, b>0$ 이면
$\sqrt{a}, \sqrt{b}, \sqrt{\frac{a}{b}}$ 는 모두 양수이다.
$$
\begin{aligned}
\therefore\left(\frac{\sqrt{a}}{\sqrt{b}}\right)^{2} & =\frac{a}{b} \\
\left(\sqrt{\frac{a}{b}}\right)^{2} & =\frac{a}{b}
\end{aligned}
$$
따라서,
$$
\frac{\sqrt{a}}{\sqrt{b}}=\sqrt{\frac{a}{b}}
$$
( ii ) $a<0, b<0$ 이면
$$
\begin{aligned}
& \sqrt{a}=\sqrt{|a|} i, \quad \sqrt{b}=\sqrt{|b|} i \\
& \therefore \frac{\sqrt{a}}{\sqrt{b}}=\frac{\sqrt{|a|} i}{\sqrt{|b|} i}=\frac{\sqrt{|a|}}{\sqrt{|b|}}>0
\end{aligned}
$$
또한 $\frac{a}{b}>0$ 이므로
$$
\begin{aligned}
& \sqrt{\frac{a}{b}}>0 \\
& \therefore\left(\frac{\sqrt{a}}{\sqrt{b}}\right)^{2}=\left(\frac{\sqrt{|a|}}{\sqrt{|b|}}\right)^{2}=\frac{|a|}{|b|}=\frac{a}{b} \\
& \left(\sqrt{\frac{a}{b}}\right)^{2}=\frac{a}{b} \\
& \therefore \frac{\sqrt{a}}{\sqrt{b}}=\sqrt{\frac{a}{b}}
\end{aligned}
$$
( i ), ( ii ) 에 의해
$$
\frac{\sqrt{a}}{\sqrt{b}}=\sqrt{\frac{a}{b}}
$$

---

### 2-4. `JM1-02-04`

#### 문제
유리수 $a, b$ 에 대하여 $a=b \sqrt{2}$ 이면 $a=b=0$ 임을 증명하여라.

#### 풀이
$b \neq 0$ 라 하면 양변을 $b$ 로 나누어
$$
\sqrt{2}=\frac{a}{b}
$$
유리수는 나눗셈에 관하여 닫혀 있으므로 $\frac{a}{b}$ 는 유리수이다.
그련데 $\sqrt{2}$ 는 무리수 이므로 모순.
따라서, $b=0$
$$
\therefore a=b \sqrt{2}=0 \cdot \sqrt{2}=0
$$
즉, $a=b=0$

---

### 2-5. `JM1-02-05`

#### 문제
$\frac{a_{1}}{b_{1}}=\frac{a_{2}}{b_{2}}=\cdots=\frac{a_{n}}{b_{n}}$ 이면 임의의 실수 $k_{i}(i=1,2, \cdots)$ 에 대하여 $\frac{k_{1} a_{1}+\cdots+k_{n} a_{n}}{k_{1} b_{1}+\cdots+k_{n} b_{n}}=\frac{a_{i}}{b_{i}}(i=1,2, \cdots, n)$ 임을 증명하여라. (단, $k_{1} b_{1}+\cdots+k_{n} b_{n} \neq 0$ )

#### 풀이
$$
\begin{aligned}
& \frac{a_{1}}{b_{1}}=\frac{a_{2}}{b_{2}}=\cdots=\frac{a_{n}}{b_{n}}=k \text { 라 하면 } \\
& a_{1}=b_{1} k, a_{2}=b_{2} k, \cdots, a_{n}=b_{n} k \\
& \therefore k_{1} a_{1}=k_{1} b_{1} k \\
& \quad k_{2} a_{2}=k_{2} b_{2} k \\
& \quad \cdots \cdots \\
& \quad k_{n} a_{n}=k_{n} b_{n} k \\
& k_{1} a_{1}+k_{2} a_{2}+\cdots+k_{n} a_{n} \\
& =k\left(k_{1} b_{1}+k_{2} b_{2}+\cdots+k_{n} b_{n}\right) \\
& \therefore \frac{k_{1} a_{1}+\cdots+k_{n} a_{n}}{k_{1} b_{1}+\cdots+k_{n} b_{n}} \\
& \quad=\frac{k\left(k_{1} b_{1}+\cdots+k_{n} b_{n}\right.}{k_{1} b_{1}+\cdots+k_{n} b_{n}} \\
& \quad=k \\
& \quad=\frac{a_{i}}{b_{i}}
\end{aligned}
$$

---

### 2-6. `JM1-02-06`

#### 문제
$a+b+c>0, a b+b c+c a>0, a b c>0$ 이면 $a>0, \quad b>0, \quad c>0$ 임을 증명하여라.

#### 풀이
$a b c>0$ 이므로 $a, b, c$ 중 어느 것도 0 은 아니다.
$c<0$ 라 하면
$(a b) c>0$ 이므로 $\quad a b<0$

$$
\therefore b c+c a=c(a+b)>-a b>0
$$

$c<0, c(a+b)>0$ 이므로

$$
a+b<0
$$

따라서,
$a+b<0, \quad c<0$ 이므로
$a+b+c<0$ 이 되어 모순이다.

$$
\therefore c>0
$$

같은 방법으로 $\quad a>0, \quad b>0$

---

### 2-7. `JM1-02-07`

#### 문제
정수 $n$ 에 대하여 다음을 증명하여라.
(1) $n$ 이 3 의 배수가 아니면 $n^{2}-1$ 은 3 의 배수이다.
(2) $n-1, n, n+1$ 이 모두 5 의 배수가 아니면 $n^{2}+1$ 은 5 의 배수이다.

#### 풀이
(1) $n=3 k \pm 1$ ( $k$ 는 정수) 이라 하면

$$
\begin{aligned}
n^{2}-1 & =(3 k \pm 1)^{2}-1 \\
& =\left(9 k^{2} \pm 6 k+1\right)-1 \\
& =3 k(3 k \pm 2)
\end{aligned}
$$

따라서,
$n^{2}-1$ 은 3 의 배수이다.
(2) $n-1, n, n+1$ 이 모두 5 의 배수 가 아니라면
$n=5 k \pm 2$ ( $k$ 는 정수)
와 같이 나타낼 수 있다.

$$
\begin{aligned}
\therefore n^{2}+1 & =(5 k \pm 2)^{2}+1 \\
& =\left(25 k^{2} \pm 20 k+4\right)+1 \\
& =5\left(5 k^{2} \pm 4 k+1\right)
\end{aligned}
$$

따라서,
$n^{2}+1$ 은 5 의 배수이다.

---

### 2-8. `JM1-02-08`

#### 문제
정수 $a, b, c$ 에 대하여 다음을 증명하여라.

(1) $a^{2}+b^{2}=c^{2}$ 를 만족할 때 $a, b, c$ 중 적어도 하나는 3 의 배수이다.
(2) $a b c$ 가 3 의 배수가 아니면 $a^{2}+b^{2}+c^{2}$ 은 3 의 배수이다.

#### 풀이
(1) $a, b, c$ 가
모두 3 의 배수가 아니라 하면

$$
\begin{aligned}
& a=3 l \pm 1, \\
& b=3 m \pm 1,
\end{aligned}
$$

$c=3 n \pm 1$ 인 정수 $l, m, n$ 이 존 재한다.

$$
\therefore \begin{aligned}
& (3 l \pm 1)^{2}+(3 m \pm 1)^{2} \\
& \quad=(3 n \pm 1)^{2} \\
& \left(9 l^{2} \pm 6 l+1\right)+\left(9 m^{2} \pm 6 m+1\right) \\
& =9 n^{2} \pm 6 n+1 \text { 에서 } \\
& 3\left[\left(3 l^{2} \pm 2 l\right)+\left(3 m^{2} \pm 2 m\right)\right]+2 \\
& =3\left(3 n^{2} \pm 2 n\right)+1
\end{aligned}
$$

따라서, 좌변은 3 으로 나누어 2 가 남 고 우변은 1 이 남게 되어 모순이다.
그러므로, $a, b, c$ 중 적어도 하나는 3 의 배수이어야 한다.
(2) $a b c$ 가 3 의 배수가 아니라면 $a, b, c$ 는 어느 것도 3 의 배수가 아니다.

$$
\begin{aligned}
\therefore a & =3 l \pm 1, \\
b & =3 m \pm 1, \\
c & =3 n \pm 1
\end{aligned}
$$

인 정수 $l, m, n$ 이 존재한다.

$$
\therefore \begin{aligned}
\therefore & a^{2}+b^{2}+c^{2} \\
= & (3 l \pm 1)^{2}+(3 m \pm 1)^{2}+(3 n \pm 1)^{2} \\
= & \left(9 l^{2} \pm 6 l+1\right)+\left(9 m^{2} \pm 6 m+1\right) \\
& +\left(9 n^{2} \pm 6 n+1\right) \\
= & 3\left(3 l^{2} \pm 2 l+3 m^{2} \pm 2 m+\right. \\
& \left.3 n^{2} \pm 2 n+1\right)
\end{aligned}
$$

$\therefore a^{2}+b^{2}+c^{2}$ 은 3 의 배수이다.

---

### 2-9. `JM1-02-09`

#### 문제
정수 $a, b, c, d$ 에 대하여 $a^{2}+b^{2}+c^{2}=d^{2}$ 이면 $a, b, c, d$ 중 적어도 하나는 짝수임을 보여라.

#### 풀이
$a, b, c, d$ 가 모두 홀수라고 하면
$$
\begin{aligned}
& a=2 p+1 \\
& b=2 q+1 \\
& c=2 r+1 \\
& d=2 s+1
\end{aligned}
$$
인 정수 $p, q, r, s$ 가 존재한다.
$$
\begin{aligned}
\therefore & a^{2}+b^{2}+c^{2} \\
= & (2 \dot{p}+1)^{2}+(2 q+1)^{2}+(2 r+1)^{2} \\
= & \left(4 p^{2}+4 p+1\right)+\left(4 q^{2}+4 q+1\right)+ \\
& \left(4 r^{2}+4 r+1\right) \\
= & 4\left(p^{2}+p+q^{2}+q+r^{2}+r\right)+3 \\
d^{2}= & (2 s+1)^{2} \\
= & 4\left(s^{2}+s\right)+1
\end{aligned}
$$
$a^{2}+b^{2}+c^{2}$ 은 4 로 나누어 3 이 남고 $d^{2}$ 은 4로 나누어 1이 남는 수이다.
$$
\therefore a^{2}+b^{2}+c^{2} \neq d^{2}
$$
$\therefore a, b, c, d$ 증 적어도 하나는 짝수이어 야 한다.

---

### 2-10. `JM1-02-10`

#### 문제
$n$ 이 홀수이면 $5^{n}-3^{n}-2^{n}$ 은 30 의 배수임을 증명하여라.

#### 풀이
$$
\begin{aligned}
& 5^{n}-3^{n}-2^{n} \\
&=\left(5^{n}-3^{n}\right)-2^{n} \\
&=(5-3)\left(5^{n-1}+5^{n-2} \cdot 3+\cdots+\right. \\
&\left.3^{n-1}\right)-2^{n} \\
&= 2\left(5^{n-1}+5^{n-2} \cdot 3+\cdots+3^{n-1}\right)- \\
& 2^{n} \cdots \cdots \cdots \cdots \cdots \cdots \cdots \cdots \cdots \cdots \cdots \cdots \cdots \cdots(1)
\end{aligned}
$$
$$
\begin{aligned}
& 5^{n}-3^{n}-2^{n} \\
&=\left(5^{n}-2^{n}\right)-3^{n} \\
&=(5-2)\left(5^{n-1}+5^{n-2} \cdot 2+\cdots+\right. \\
&\left.2^{n-1}\right)-3^{n} \\
&= 3\left(5^{n-1}+5^{n-2} \cdot 2+\cdots+2^{n-1}\right)- \\
& 3^{n} \cdots \cdots \cdots \cdots \cdots \cdots \cdots \cdots \cdots \cdots \cdots \cdots \cdots \cdots
\end{aligned}
$$
$$
\begin{aligned}
& 5^{n}-3^{n}-2^{n} \\
= & 5^{n}-\left(3^{n}+2^{n}\right) \\
= & 5^{n}-(3+2)\left(3^{n-1}-3^{n-2} \cdot 2+\ldots\right. \\
& \left.+2^{n-1}\right) \\
= & 5^{n}-5\left(3^{n-1}-3^{n-2} \cdot 2+\ldots+\right. \\
& \left.2^{n-1}\right) \quad \cdots \cdots \cdots \cdots \cdots \cdots \cdots \cdots \cdots \cdots \cdots \cdots \cdots \text { (3) }
\end{aligned}
$$
(1) , (2), (3) 에서
$5^{n}-3^{n}-2^{n}$ 은 각각 2, 3, 5의 배수 이므로
$2 \times 3 \times 5=30$ 의 배수이다.

---

### 2-11. `JM1-02-11`

#### 문제
자연수 $n$ 에 대하여 $7^{2 n+1}+1$ 은 8 의 배수임을 증명하여라.

#### 풀이
$$
\begin{aligned}
7^{2} & =(8-1)^{2} \\
& =8^{2}-16+1 \\
& =8 \times 6+1 \\
\therefore 7^{2 n} & =(8 \times 6+1)^{n} \\
& =8 k+1
\end{aligned}
$$
인 정수 $k$ 가 있다.
$$
\begin{aligned}
\therefore 7^{2 n+1}+1 & =7 \cdot 7^{2 n}+1 \\
& =7(8 k+1)+1 \\
& =8(7 k+1)
\end{aligned}
$$
$\therefore 7^{2 n+1}+1$ 은 8 의 배수이다.

(별해 1)

$$
\begin{aligned}
& 7^{2 n+1}+1 \\
& =(7+1)\left(7^{2 n}+7^{2 n-1}+\cdots+1\right) \\
& =8\left(7^{2 n}+7^{2 n-1}+\cdots+1\right)
\end{aligned}
$$

$\therefore 7^{2 n+1}+1$ 은 8 의 배수이다.
(별해 2)
$f(x)=x^{2 n+1}$ 이라 놓으면 $f(x)=(x-1)(x+7) g(x)+a x+b$ 와 같이 쓸 수 있다.

또한 $x^{2 n+1}$ 과 $(x-1)(x+7)$ 의 계 수가 모두 정수이므로 $a$ 와 $b$ 도 정수 이다.

$$
\begin{aligned}
& \therefore f(1)=a+b=1 \\
& \quad f(-7)=-7 a+b=(-7)^{2 n+1} \\
& \therefore f(1)-f(-7)=8 a=7^{2 n+1}+1 \\
& \therefore 7^{2 n+1}+1 \text { 은 } 8 \text { 의 배수이다. }
\end{aligned}
$$

---

### 2-12. `JM1-02-12`

#### 문제
$a: b=c: d$ 일 때, 다음 등식이 성립함을 증명하여라.
(1) $\frac{a+b}{b}=\frac{c+d}{d}$
(2) $\frac{a}{a-b}=\frac{c}{c-d}$
(3) $\frac{a+b}{a-b}=\frac{c+d}{c-d}$

#### 풀이
$\frac{a}{b}=\frac{c}{d}=k$ 라 하면 $a=b k, \quad c=d k$
(1)
$$
\begin{aligned}
\frac{a+b}{b} & =\frac{b k+b}{b} \\
& =\frac{b(k+1)}{b} \\
& =k+1 \\
\frac{c+d}{d} & =\frac{d k+d}{d} \\
& =\frac{d(k+1)}{d} \\
& =k+1 \\
\therefore \frac{a+b}{b} & =\frac{c+d}{d}
\end{aligned}
$$
(2)
$$
\begin{aligned}
& \frac{a}{a-b}=\frac{b k}{b k-b} \\
& =\frac{k}{k-1} \\
& \frac{c}{c-d}=\frac{d k}{d k-d} \\
& =\frac{k}{k-1} \\
& \therefore \frac{a}{a-b}=\frac{c}{c-d}
\end{aligned}
$$
(3)
$$
\begin{aligned}
& \frac{a+b}{a-b}=\frac{b k+b}{b k-b} \\
& =\frac{k+1}{k-1} \\
& \frac{c+d}{c-d}=\frac{d k+d}{d k-d} \\
& =\frac{k+1}{k-1} \\
& \therefore \frac{a+b}{a-b}=\frac{c+d}{c-d}
\end{aligned}
$$

---

### 2-13. `JM1-02-13`

#### 문제
$a, b, c, d$ 는 유리수 $\left(\frac{b}{a} \neq \frac{d}{c}\right), x$ 는 무리수일 때 $\frac{c x+d}{a x+b}$ 는 무리수임을 보여라.

#### 풀이
$$
\begin{aligned}
& \frac{c x+d}{a x+b}=m(m \text { 은 유리수 }) \text { 라 하면 } \\
& c x+d=m(a x+b) \\
& (m a-c) x=d-m b \\
& \therefore x=\frac{d-m b}{m a-c} \text { 이므로 } \\
& \quad x \text { 는 유리수가 되어 모순 } \\
& \therefore \frac{c x+d}{a x+b} \text { 는 무리수이다. }
\end{aligned}
$$

---

### 2-14. `JM1-02-14`

#### 문제
$\frac{a}{b}<\frac{c}{d}$ 이고 $\quad b>0, \quad d>0$ 이면 $\quad \frac{a+c}{b+d}<\frac{c}{d}$ 임을 보여라.

#### 풀이
$$
\begin{aligned}
& \frac{a}{b}<\frac{c}{d} \text { 이고, } \quad b>0, \quad d>0 \\
& \text { 이므로 } a d<b c \\
& \therefore \frac{a+c}{b+d}-\frac{c}{d} \\
& \quad=\frac{d(a+c)-c(b+d)}{d(b+d)} \\
& \quad=\frac{a d-b c}{d(b+d)}<0 \\
& \therefore \frac{a+c}{b+d}<\frac{c}{d}
\end{aligned}
$$

(별해)

$$
\begin{aligned}
& \frac{a}{b}<\frac{c}{d}=k \text { 라 놓으면 } \\
& a<b k, c=d k \text { 이다. } \\
& \begin{aligned}
\therefore \frac{a+c}{b+d}<\frac{b k+d k}{b+d} & =\frac{k(b+d)}{b+d} \\
& =k=\frac{c}{d}
\end{aligned}
\end{aligned}
$$

---

### 2-15. `JM1-02-15`

#### 문제
$a, b$ 가 자연수이면 $\sqrt{2}$ 가 $\frac{a}{b}$ 와 $\frac{a+2 b}{a+b}$ 사이에 있음을 보여라. 또한, $\sqrt{2}$ 는 어느 수에 더 가까운가 ?

#### 풀이
(1)

$$
\begin{aligned}
& \left(\frac{a}{b}-\sqrt{2}\right)\left(\frac{a+2 b}{a+b}-\sqrt{2}\right) \\
= & \frac{a-\sqrt{2} b}{b} \\
& \times \frac{a+2 b-\sqrt{2} a-\sqrt{2} b}{a+b} \\
= & \frac{(a-\sqrt{2} b)}{b} \\
\times & \frac{\{a(1-\sqrt{2})-\sqrt{2} b(1-\sqrt{2})\}}{a+b} \\
= & \frac{(1-\sqrt{2})(a-\sqrt{2} b)^{2}}{b(a+b)}
\end{aligned}
$$

그런데 $a, b$ 는 자연수이므로

$$
\begin{aligned}
& (a-\sqrt{2} b) \neq 0 \text { 이고 } \\
& (1-\sqrt{2})<0 \text { 이므로 } \\
& \frac{(1-\sqrt{2})(a-\sqrt{2} b)^{2}}{b(a+b)}<0
\end{aligned}
$$

따라서 $\sqrt{2}$ 는
$\frac{a}{b}$ 와 $\frac{a+2 b}{a+b}$ 사이에 있다.
(2)

$$
\begin{aligned}
& \left(\frac{a}{b}-\sqrt{2}\right)^{2}-\left(\frac{a+2 b}{a+b}-\sqrt{2}\right)^{2} \\
= & \frac{(a-b \sqrt{2})^{2}}{b^{2}} \\
& -\frac{(a+2 b-a \sqrt{2}-b \sqrt{2})^{2}}{(a+b)^{2}} \\
= & \frac{(a-b \sqrt{2})^{2}(a+b)^{2}}{b^{2}(a+b)^{2}} \\
& -\frac{(1-\sqrt{2})^{2} b^{2}(a-b \sqrt{2})^{2}}{b^{2}(a+b)^{2}} \\
= & \frac{(a-b \sqrt{2})^{2}}{b^{2}(a+b)^{2}} \\
& \times\{(a+b)-(1-\sqrt{2}) b\} \\
& \times\{(a+b)+(1-\sqrt{2}) b\} \\
= & \frac{(a-b \sqrt{2})^{2}(a+\sqrt{2} b)}{b^{2}(a+b)^{2}} \\
& \times(a+(2-\sqrt{2}) b)>0 \\
\therefore & \left(\frac{a}{b}-\sqrt{2}\right)^{2}>\left(\frac{a+2 b}{a+b}-\sqrt{2}\right)^{2}
\end{aligned}
$$

$\therefore \sqrt{2}$ 는 $\frac{a+2 b}{a+b}$ 에 더 가까운 수 이다.

---

### 2-16. `JM1-02-16`

#### 문제
다항식 $f(x)$ 를 $a x+b$ 로 나누었을 때의 나머지는 $f\left(-\frac{b}{a}\right)$ 임을 보여라.

#### 풀이
$f(x)=(a x+b) g(x)+ R$ 이라 하면 이는 항등식이므로
$$
\begin{aligned}
f\left(-\frac{b}{a}\right) & =(-b+b) g\left(-\frac{b}{a}\right)+R \\
& =R
\end{aligned}
$$
$$
\therefore f(x)=(a x+b) g(x)+f\left(-\frac{b}{a}\right)
$$
이므로
$f(x)$ 를 $(a x+b)$ 로 나누었을 때의 나머지는 $f\left(-\frac{b}{a}\right)$ 이다.

---

### 2-17. `JM1-02-17`

#### 문제
$x, y$ 에 관한 다음 방정식의 정수해가 없음을 보여라.

$$
2 x+8 y=5
$$

#### 풀이
$2 x+8 y=5$ 의 정수해를 $x=m, y=n$ 이라 하면
$$
\begin{aligned}
2 m+8 n & =2(m+4 n) \\
& =5
\end{aligned}
$$
그런데, $m, n$ 이 정수이므로 $m+4 n$ 도 정수이고, 따라서 5는 2의 배수이어야 하므로 모 순이다.
∴ 준 방정식은 정수해가 없다.

---

### 2-18. `JM1-02-18`

#### 문제
$a-b$ 가 $m$ 으로 나누어 떨어지면 $a \equiv b(\bmod m)$ 로 나타내기로 한다. 다음을 증명하여라. (문자는 모두 정수)
(1) $a \equiv b(\bmod m)$ 이고 $c \equiv d(\bmod m)$ 이면, $a x+c y \equiv b x+d y(\bmod m)$ 이다.
(2) $a \equiv b(\bmod m)$ 이고 $c \equiv d(\bmod m)$ 이면, $a c \equiv b d(\bmod m)$ 이다.
(3) $a \equiv b(\bmod m)$ 이고 자연수 $d$ 가 $m$ 의 약수이면 $a \equiv b(\bmod d)$ 이다.

#### 풀이
$a-b=m k, \quad c-d=m l \quad(k, l$ 은 정수) 라 하자.
(1)
$$
\begin{aligned}
& a x+c y-(b x+d y) \\
& =(a-b) x+(c-d) y \\
& =m k x+m l y \\
& =m(k x+l y)
\end{aligned}
$$
$$
\therefore a x+c y \equiv b x+d y(\bmod m)
$$
(2)
$$
\begin{aligned}
a c-b d & =a c-b c+b c-b d \\
& =(a-b) c+b(c-d) \\
& =m k c+b m l \\
& =m(k c+b l)
\end{aligned}
$$
$$
\therefore a c \equiv b d(\bmod m)
$$
(3)
$$
\begin{aligned}
& m=d n \text { ( } n \text { 은 정수) 라 하면 } \\
& \begin{aligned}
a-b & =m k \\
& =d n k \\
& =d(n k)
\end{aligned}
\end{aligned}
$$
$\therefore a \equiv b(\bmod d)$

---

### 2-19. `JM1-02-19`

#### 문제
다음을 증명하여라. (단, $[x]$ 는 $x$ 를 넘지 않는 최대의 정수이다.)
(1) $[x] \leqq x<[x]+1$
(2) $[x]+[y] \leqq[x+y] \leqq[x]+[y]+1$
(3) $m$ 이 정수이면 $\left[\frac{[x]}{m}\right]=\left[\frac{x}{m}\right]$

#### 풀이
(1) $m \leqq x<m+1$ ( $m$ 은 정수) 라 하면
$[x]=m$ 이므로
$$
[x] \leqq x<[x]+1
$$
(2)
$$
\begin{aligned}
& m \leqq x<m+1 \\
& n \leqq y<n+1(m, n \text { 은 정수 })
\end{aligned}
$$
라 하면
$$
\begin{aligned}
& {[x]=m,} \\
& {[y]=n \text { 이므로 }} \\
& {[x]+[y]=m+n}
\end{aligned}
$$
또한
$$
m+n \leqq x+y<m+n+2
$$
이므로
$$
m+n \leqq[x+y] \leqq m+n+1
$$
$$
\begin{aligned}
\therefore[x]+[y] & \leqq[x+y] \\
& \leqq[x]+[y]+1
\end{aligned}
$$

（3） $〔 x\rceil=n$ 이라 하면
$$
\begin{aligned}
& x=n+\alpha(0 \leqq \alpha<1) \\
& \therefore \frac{[x]}{m}=\frac{n}{m} \\
& \frac{x}{m}=\frac{n+\alpha}{m}<\frac{n+1}{m} .
\end{aligned}
$$
$k \leqq \frac{n}{m}<k+1$（ $k$ 는 정수）라 하 면
$m, n$ 은 정수이므로
$$
k<\frac{n+1}{m} \leqq k+1
$$
（1），（2），（3）에서
$$
\begin{aligned}
& k \leqq \frac{〔 x 〕}{m} \leqq \frac{x}{m}<k+1 \\
& \therefore k \leqq\left[\frac{x}{m}\right]<k+1 \\
& \therefore\left\{\frac{x}{m}\right\}=k=\left[\frac{n}{m}\right]=\left[\frac{(x)}{m}\right]
\end{aligned}
$$

---

### 2-20. `JM1-02-20`

#### 문제
방정식 $c_{n} x^{n}+c_{n-1} x^{n-1}+\cdots+c_{0}=0$ ( $c_{k}$ 는 실수) 의 한 근이 $a+b i(a$, $b$ 는 실수이고, $i$ 는 허수단위) 이면 $a-b i$ 도 근이 됨을 보여라.

#### 풀이
$Z =a+b i$ 가 주어진 방정식의 근이라 하면
$$
\begin{aligned}
& C_{n} Z^{n}+C_{n-1} Z^{n-1}+\cdots+C_{0}=0 \\
& \therefore \overline{C_{n} Z^{n}+C_{n-1} Z^{n-1}+\cdots+C_{0}} \\
& \quad=C_{n}(\bar{Z})^{n}+C_{n-1}(\bar{Z})^{n-1}+\cdots+C_{0} \\
& \quad=0
\end{aligned}
$$
$\therefore \overline{ Z }=a-b i$ 도 준 방정식의 근이다．

---

### 2-21. `JM1-02-21`

#### 문제
$x^{n}$ 을 $x(x-1)^{2}$ 으로 나눌 때 나머지가 $(n-1) x^{2}+(2-n) x$ 임을 증명하여 라.

#### 풀이
$f(x)=x^{n}$ 이라 하면
$$
\begin{aligned}
f(x) & =x^{n} \\
& =x(x-1)^{2} g(x)+a x^{2}+b x+c
\end{aligned}
$$
이므로
$$
\begin{aligned}
& f(0)=c=0 \\
& f(1)=a+b+c=1 \\
& f^{\prime}(1)=2 a+b=n
\end{aligned}
$$
（1），②，③ 에서
$$
\begin{aligned}
& a=n-1, \quad b=2-n, \quad c=0 \\
& \therefore a x^{2}+b x+c \\
& \quad=(n-1) x^{2}+(2-n) x
\end{aligned}
$$

---

### 2-22. `JM1-02-22`

#### 문제
정수 $a, b, c$ 가 $1<a<b<c$ 를 만족하고 $(a b-1)(b c-1)(c a-1)$ 은 $a b$ $c$ 로 나누어 떨어진다.
(1) $a b+b c+c a-1$ 은 $a b c$ 로 나누어 떨어짐을 보여라.
(2) $a, b, c$ 의 값을 구하여라.

#### 풀이
（1）
$$
\begin{aligned}
& (a b-1)(b c-1)(c a-1) \\
= & a^{2} b^{2} c^{2}-a^{2} b c-a b^{2} c-a b c^{2}+a \\
& b+b c+c a-1 \\
= & a b c(a b c-a-b-c)+a b+b c \\
& +c a-1
\end{aligned}
$$
$(a b-1)(b c-1)(c a-1)$ 이 $a b c$ 의 배 수이므로 $a b+b c+c a-1$ 이 $a b c$ 의 배수이어야 한다．
（2）
$$
\begin{aligned}
& a b+b c+c a-1=a b c k \\
& (k \text { 는 정수 }) \text { 라 하면 } \\
& k=\frac{a b+b c+c a-1}{a b c} \\
& \quad=\frac{1}{a}+\frac{1}{b}+\frac{1}{c}-\frac{1}{a b c}
\end{aligned}
$$
그런데 $1< a < b < c$ 이므로
$$
1>\frac{1}{a}>\frac{1}{b}>\frac{1}{c}>\frac{1}{a b c}
$$

$$
\begin{aligned}
& \therefore k<\frac{1}{a}+\frac{1}{a}+\frac{1}{a}-\frac{1}{a b c} \\
& \quad=\frac{3}{a}-\frac{1}{a b c}<\frac{3}{2} \\
& \therefore k=1
\end{aligned}
$$

( i )
$$
\begin{aligned}
& a \geqq 3 \text { 이라 하면 } \\
& \frac{1}{a}+\frac{1}{b}+\frac{1}{c}-\frac{1}{a b c} \\
& \quad<\frac{1}{3}+\frac{1}{3}+\frac{1}{3}-\frac{1}{a b c}<1
\end{aligned}
$$
이므로 모순
$$
\therefore a=2
$$
(ii)
$$
\begin{aligned}
& b \geqq 4 \text { 라 하면 } \\
& \frac{1}{a}+\frac{1}{b}+\frac{1}{c}-\frac{1}{a b c} \\
& =\frac{1}{2}+\frac{1}{b}+\frac{1}{c}+\frac{1}{2 b c} \\
& <\frac{1}{2}+\frac{1}{4}+\frac{1}{4}-\frac{1}{a b c} \\
& <1
\end{aligned}
$$
이므로 모순
$$
\therefore b=3
$$
(iii)
$$
\begin{aligned}
& \frac{1}{a}+\frac{1}{b}+\frac{1}{c}-\frac{1}{a b c} \\
& =\frac{1}{2}+\frac{1}{3}+\frac{1}{c}-\frac{1}{6 c} \\
& =1
\end{aligned}
$$
이므로 이를 계산하면
$$
c=5
$$
(i) , (ii), (iii)에서
$$
a=2, \quad b=3, \quad c=5
$$

---

### 2-23. `JM1-02-23`

#### 문제
$x y(x+y)=y z(y+z)=z x(z+x)$ 이면 $x+y+z=0$ 또는 $x=y=z$ 임을 증명하여라.

#### 풀이
$$
\begin{aligned}
& x y(x+y)-y z(y+z) \\
& \quad=y(x-z)(x+y+z)=0 \\
& y z(y+z)-z x(z+x) \\
& \quad=z(y-x)(x+y+z)=0 \\
& z x(z+x)-x y(x+y) \\
& \quad=x(z-y)(x+y+z)=0
\end{aligned}
$$
(1), ②, ③ 에서
$$
x=y=z \quad \text { or } \quad x+y+z=0
$$

---

### 2-24. `JM1-02-24`

#### 문제
실수가 아닌 두 복소수 $a+b i$ 와 $c+d i$ 의 합과 곱이 모두 실수이면 두 복소 수는 켤레 복소수임을 보여라.

#### 풀이
$$
\begin{aligned}
& (a+b i)+(c+d i) \\
& =(a+c)+(b+d) i \text { 가 실수이므로 } \\
& b+d=0 \\
& \therefore d=-b \\
& (a+b i)(c+d i) \\
& =(a c-b d)+(a d+b c) i \text { 가 실수이 }
\end{aligned}
$$
므로
$$
\begin{aligned}
& \begin{aligned}
a d+b c & =0 \text { 에서 } \\
a d+b c & =a(-b)+b c \\
& =b(c-a)=0
\end{aligned} \\
& \therefore b=0 \quad \text { or } \quad a=c
\end{aligned}
$$
그런데, $b \neq 0$ 이므로
$$
\begin{aligned}
& a=c \\
& \therefore c+d i=a-b i
\end{aligned}
$$
$\therefore a+b i$ 와 $c+d i$ 는 켤레 복소수 이다.

---

### 2-25. `JM1-02-25`

#### 문제
실수가 아닌 복소수 $z$ 에 대하여 $z \bar{z}+\frac{z}{z}=a$ ( $a$ 는 실수)이면 $z$ 는 순허수 임을 보여라.

#### 풀이
$ZZ \overline{ Z }$ 는 실수이므로 $\frac{\bar{Z}}{Z}=a-Z \bar{Z}$ 에서 $a-Z \bar{Z}$ 는 실수, $\therefore \frac{\bar{Z}}{Z}$ 도 실수이다.

또한, $\frac{\bar{Z}}{\bar{Z}}=\frac{(\bar{Z})^{2}}{Z \cdot \bar{Z}}$ 이므로 $(\bar{Z})^{2}$ 이 실수이다.

복소수의 제곱이 실수인 경우는 복소수가 실수이거나 순허수일 때이다.
그런데, 조건에서 $\overline{ Z }$ 는 실수가 아니므로 순허수이다.
$\therefore Z$ 는 순허수이다.

---

### 2-26. `JM1-02-26`

#### 문제
이차방정식 $x^{2}+a x+b=0$ 의 계수 $a, b$ 에 대하여 $a-b$ 가 짝수이면 이 방정식은 홀수근을 가지지 않음을 보여라. (단, $a, b$ 는 정수)

#### 풀이
$x=2 k+1$ ( $k$ 는 정수) 가 근이라 하면 $(2 k+1)^{2}+a(2 k+1)+b$ $=(2 k+1)^{2}+a(2 k+2)-a+b$ $=0$

$$
\begin{aligned}
\therefore a-b & =(2 k+1)^{2}+a(2 k+2) \\
& =\left(4 k^{2}+4 k+1\right)+2 a(k+1) \\
& =2\left(2 k^{2}+2 k+a(k+1)\right)+1
\end{aligned}
$$

$\therefore a-b$ 가 짝수라는 가정에 모순
∴ 준 방정식은 홀수근을 갖지 않는다.

---

### 2-27. `JM1-02-27`

#### 문제
자연수 $n$ 에 대하여 $x^{2 n}$ 을 $x^{2}+x+1$ 로 나눈 나머지를 $f(n)$ 이라 하면 $f(1)+f(2)+\cdots+f(3 m)=0$ 임을 보여라.

#### 풀이
$g(x)=x^{2 n}$ 이라 하면 $x^{n}=\left(x^{2}+x+1\right) q(x)+a x+b$
와 같이 쓸 수 있으며
이 때, $f(n)=a x+b$ 이다.

$$
\begin{aligned}
\therefore g(\omega) & =\omega^{2 n} \\
& =a \omega+b
\end{aligned}
$$

(단, $\omega$ 는 $x^{2}+x+1=0$ 의 근)
( i )

$$
\begin{aligned}
& n=3 k \text { ( } k \text { 는 자연수) 이면 } \\
& \omega^{2}+\omega+1=0, \\
& \omega^{3}=1 \text { 이므로 } \\
& \omega^{2 n}=\omega^{6 k}=1 \\
& \therefore a \omega+b=1 \\
& \therefore a=0, b=1 \\
& \therefore f(n)=1
\end{aligned}
$$

( ii )

$$
\begin{aligned}
& n=3 k-1 \text { 이면 } \\
& \begin{aligned}
\omega^{2 n} & =\omega^{2(3 k-1)} \\
& =\omega^{6 k-2} \\
& =\omega^{6 k-3+1} \\
& =\omega^{3(2 k-1)+1} \\
& =\omega
\end{aligned} \\
& \therefore a \omega+b=\omega \\
& \therefore a=1, b=0
\end{aligned}
$$

(iii)

$$
\begin{aligned}
& n=3 k-2 \text { 이면 } \\
& \omega^{2 n}=\omega^{2(3 k-2)} \\
& \begin{aligned}
& =\omega^{6 k-4} \\
& =\omega^{6 k-6+2} \\
& =\omega^{3(2 k-2)+2} \\
& =\omega^{2} \\
& =-\omega-1
\end{aligned} \\
& \therefore a \omega+b=-\omega-1 \\
& \therefore a=-1, \quad b=-1
\end{aligned}
$$

위 ( i ), ( ii ), ( iii) 에서

$$
f(3 k-2)+f(3 k-1)+f(3 k)=0
$$

$$
\therefore \begin{aligned}
& f(1)+\cdots+f(3 n) \\
= & \{f(1)+f(2)+f(3)\}+\{f(4)+f \\
& (5)+f(6)\}+\cdots+\{f(3 n-2) \\
& +f(3 n-2)+f(3 n)\} \\
= & 0
\end{aligned}
$$

---

### 2-28. `JM1-02-28`

#### 문제
집합 $S =\{ X : X \subset A \}$ 위에서 정의된 연산 * 를
$X * Y =( X \cup Y )-( X \cap Y )$ 와 같이 정의한다.
연산 * 에 대한 항등원과 A 의 역원은 각각 $\phi, A$ 임을 증명하여라.

#### 풀이
( i )

$$
\begin{aligned}
X * Y & =(X \cup Y)-(X \cap Y) \\
& =(X-Y) \cup(Y-X) \text { 이므로 }
\end{aligned}
$$

연산 * 에 대한 항등원을 E 라 하 면 임의의 $A \in S$ 에 대하여

$$
\begin{aligned}
A * E & =(A-E) \cup(E-A) \\
& =A \\
\therefore E & -A \subset A, \quad A-E \subset A \\
\therefore E & =\phi
\end{aligned}
$$

( ii ) A 의 역원을 B 라 하면

$$
\begin{aligned}
A * B & =(A-B) \cup(B-A) \\
& =\phi \\
\therefore A & -B \subset \phi, \quad B-A \subset \phi \\
\therefore A \subset B, B \subset A & \\
\therefore B & =A
\end{aligned}
$$

---

### 2-29. `JM1-02-29`

#### 문제
집합 $A =\left\{z \mid z^{n}=1, n\right.$ 은 자연수 $\}$ 은 곱셈에 대하여 닫혀 있음을 보여라.

#### 풀이
$a \in A, b \in A$ 라 하면

$$
\begin{aligned}
a^{n}=1, b^{n} & =1 \\
\therefore(a b)^{n} & =a^{n} \cdot b^{n} \\
& =(1) \cdot(1) \\
& =1
\end{aligned}
$$

$\therefore a b \in A$
∴ 집합 A 는 곱셈에 대하여 닫혀 있다.

---

### 2-30. `JM1-02-30`

#### 문제
$x y z \neq 0, x+\frac{1}{y}=1, y+\frac{1}{z}=1$ 일 때 다음을 증명하여라.
(1) $x y z+1=0$
(2) $z+\frac{1}{x}=1$

#### 풀이
(1) $x+\frac{1}{y}=1$ 에서

$$
x y+1=y
$$

$y z+1=z$
(1) $\times z$

$$
\begin{aligned}
& x y z+z=y z \\
& \therefore x y z+z-y z=0
\end{aligned}
$$

그런데 (2)에서

$$
\begin{aligned}
& z-y z=1 \text { 이므로 } \\
& x y z+z-y z \\
& =x y z+1=0
\end{aligned}
$$

(2) 위의 (1) 과 (2) 에서

$$
\begin{aligned}
& x=\frac{y-1}{y}, \quad z=\frac{-1}{y-1} \\
& \begin{aligned}
\therefore z+\frac{1}{x} & =\frac{-1}{y-1}+\frac{y}{y-1} \\
& =\frac{y-1}{y-1}=1
\end{aligned}
\end{aligned}
$$

---

### 2-31. `JM1-02-31`

#### 문제
정수 $n$ 에 대하여 $\frac{5 n^{2}+15 n+7}{3 n^{2}+9 n+4}$ 은 기약분수임을 보여라.

#### 풀이
$$
\begin{aligned}
& A=5 n^{2}+15 n+7 \\
& B=3 n^{2}+9 n+4 \text { 라 하면 } \\
& 3 A-5 B \\
& =3\left(5 n^{2}+15 n+7\right)-5\left(3 n^{2}+9 n+4\right) \\
& =1
\end{aligned}
$$

∴ 3 A 와 5B 의 최대공약수는 1 즉, 3 A 와 5B 는 서로 소 이다.
∴ A 와 B 도 서로 소
$\therefore \frac{5 n^{2}+15 n+7}{3 n^{2}+9 n+4}$ 은 기약분수이다.

(참고)
두 정수 A 와 B 의 최대공약수를 G라 할 때 적당한 정수 $x, y$ 를 취하면 $A x+ B y= G$ 가 된다.
즉, $A x+ B y$ 의 1 이 아닌 약수는 모 두 G 의 배수이다.
$\therefore A x+ B y=1$ 을 만족하는 정수 $x$, $y$ 가 존재하면 $A , B$ 는 서로 소이다.

---

### 2-32. `JM1-02-32`

#### 문제
$n \geqq 1$ 인 정수이면 $\sqrt{n-1}+\sqrt{n+1}$ 은 무리수임을 보여라.

#### 풀이
$\sqrt{n-1}+\sqrt{n+1}=m$ ( $m$ 은 유리 수) 라고 하면
$$
\sqrt{n-1}=m-\sqrt{n+1}
$$
양변을 제곱하면
$$
\begin{aligned}
& n-1=m^{2}+n+1-2 m \sqrt{n+1} \\
& \therefore m^{2}+2=2 m \sqrt{n+1} \\
& \therefore\left(m^{2}+2\right)^{2}=4 m^{2}(n+1) \\
& \therefore\left(m^{2}\right)^{2}-4 n m^{2}+4=0 \cdots \cdots \cdots
\end{aligned}
$$
식 (1)을 만족하는 두 $m^{2}$ 을 각각 $\alpha, \beta$ 라 하면
$$
\alpha+\beta=4 n, \quad \alpha \beta=4
$$
그런데 $\alpha, \beta$ 는 유리수이고, 두 유리수의 합과 곱이 모두 정수이므로 $\alpha, \beta$ 는 모두 정수이다.
$\therefore \alpha \beta=4$ 로 부터 $\alpha=1, \beta=4$ 또는 $\alpha=\beta=2$ 라 놓을 수 있다.
( i ) $\alpha=1, \beta=4$ 이면 $\alpha+\beta=4 n=5$ 이므로
$$
n=\frac{5}{4}
$$
∴ 모순
(ii) $\alpha=\beta=2$ 이면 $m^{2}=2$ 이므로
$$
m=\sqrt{2}
$$
∴ 모순
$\therefore \sqrt{n-1}+\sqrt{n+1}$ 은 무리수이다.

---

### 2-33. `JM1-02-33`

#### 문제
모든 실수 $p, q, x, y$ 에 대하여 $x<y, p>0, q>0, p+q=1$ 이면 $x<p x+q y<y$ 임을 보여라.

#### 풀이
( i )
$$
\begin{aligned}
p x+q y & =(1-q) x+q y \\
& =x+q(y-x)
\end{aligned}
$$
그런데 $y>x$ 이므로
$$
\begin{aligned}
& x+q(y-x)>x \\
& \therefore p x+q y>x
\end{aligned}
$$
( ii )
$$
\begin{aligned}
& p x+q y=p x+(1-p) y \\
&=y+p(x-y)<y \\
&(\because x-y<0)
\end{aligned}
$$
( i ) 과 ( ii )에서
$$
x<p x+q y<y
$$

---

### 2-34. `JM1-02-34`

#### 문제
다음을 증명하여라.

(1) $x$ 가 정수이면 $[x]+[-x]=0$, 정수가 아니면 $[x]+[-x]=-1$ 이다.
(2) $-[-x]$ 는 $x$ 보다 크거나 같은 정수 중 최소인 것이다.
(3) $\left[x+\frac{1}{2}\right]$ 은 $x$ 에 가장 가까운 정수이다. (단, $[x]$ 는 $x$ 를 넘지 않는 최대의 정수이다.)

#### 풀이
(1) ( i ) $x=m$ ( $m$ 은 정수)라 하면
$$
\begin{aligned}
& {[x]=m,} \\
& {[-x]=[-m]=-m} \\
& \therefore[x]+[-x] \\
& \quad=m+(-m) \\
& \quad=0
\end{aligned}
$$
( ii )
$$
x=m+\alpha(0<\alpha<1)
$$
이라 하면
$$
\begin{aligned}
& -x=-m-\alpha \\
& \quad=-m-1+(1-\alpha) \\
& \therefore[-x]=-m-1 \\
& \therefore[x]+[-x]=-1
\end{aligned}
$$

(2) $m-1<x \leqq m$ ( $m$ 은 정수) 이라 하면
$$
\begin{aligned}
& -m+1>-x \geqq-m \\
& \therefore[-x]=-m \\
& \therefore-[-x]=m \geqq x
\end{aligned}
$$
$\therefore-[-x]$ 는 $x$ 보다 크거나 같은 최소의 정수이다.
(3) $\left[x+\frac{1}{2}\right]=m$ ( $m$ 은 정수)라 하면
$$
\begin{aligned}
& m \leqq x+\frac{1}{2}<m+1 \\
& \therefore m-\frac{1}{2} \leqq x<m+\frac{1}{2} \\
& \therefore-\frac{1}{2} \leqq x-m<\frac{1}{2} \\
& \quad|x-m| \leqq \frac{1}{2} \\
& \therefore m=\left[x+\frac{1}{2}\right] \text { 은 }
\end{aligned}
$$
$x$ 에 가장 가까운 정수이다.

---

### 2-35. `JM1-02-35`

#### 문제
$x+y+z=0, \quad x^{2}-y z=a$ 일 때, $y^{2}-z x=z^{2}-x y=a$ 가 성 립함을 보여라.

#### 풀이
$x=-y-z$ 이므로

$$
\begin{aligned}
x^{2}-y z & =(-y-z)^{2}-y z \\
& =y^{2}+y z+z^{2} \\
y^{2}-z x & =y^{2}-z(-y-z) \\
& =y^{2}+y z+z^{2} \\
z^{2}-x y & =z^{2}-(-y-z) y \\
& =y^{2}+y z+z^{2} \\
\therefore x^{2}-y z & =y^{2}-z x=z^{2}-x y
\end{aligned}
$$

$\therefore x^{2}-y z=a$ 이면

$$
y^{2}-z x=z^{2}-x y=a
$$

---

### 2-36. `JM1-02-36`

#### 문제
385 보다 작은 자연수 $x$ 를 5, 7, 11 로 나눈 나머지를 각각 $a, b, c$ 라 한다. 이 때, $231 a+330 b+210 c$ 를 385 로 나눈 나머지가 $x$ 와 같음을 증명하여라.

#### 풀이
$$
\begin{aligned}
x & =5 l+a \\
& =7 m+b \\
& =11 n+c \text { 이묘로 } \\
a & =x-5 l \\
b & =x-7 m \\
c & =x-11 n
\end{aligned}
$$

$$
\begin{aligned}
\therefore & 231 a+330 b+210 c \\
= & 231(x-5 l)+330(x-7 m)+ \\
& 210(x-11 n) \\
= & (231+330+210) x-231 \times 5 l \\
& -330 \times 7 m-210 \times 11 n \\
= & 385(2 x-3 l-6 m-6 n)+x
\end{aligned}
$$

∴ 준식은 385 로 나누어 $x$ 가 남는다.

---

### 2-37. `JM1-02-37`

#### 문제
정수 $a$ 를 정수 $b$ 로 나누었을 때 몫이 $q$ 이고 나머지가 $r$ 이면 $q$ 와 $r$ 은 일의적 으로 결정된다. 즉,
$$
\begin{aligned}
a & =b q+r(r \text { 은 나머지 }) \\
& =b q^{\prime}+r^{\prime}\left(r^{\prime} \text { 는 나머지 }\right) \text { 이면 } \\
q & =q^{\prime} \text { 이고 } r=r^{\prime} \text { 임을 보여라. }
\end{aligned}
$$

#### 풀이
$$
\begin{aligned}
a & =b q+r(0 \leqq r<|b|) \\
& =b q^{\prime}+r^{\prime}(0 \leqq r<|b|)
\end{aligned}
$$

라 하면

$$
\begin{aligned}
& b q+r-\left(b q^{\prime}+r^{\prime}\right) \\
& =b\left(q-q^{\prime}\right)+\left(r-r^{\prime}\right) \\
& =0 \\
& \therefore b\left(q-q^{\prime}\right)=r^{\prime}-r
\end{aligned}
$$

$\therefore r^{\prime}-r$ 은 $b$ 의 배수이다. 그런데

$$
\begin{aligned}
& 0 \leqq r^{\prime}<|b| \\
& 0 \leqq r<|b| \text { 이므로 } \\
& -|b|<r^{\prime}-r<|b|
\end{aligned}
$$

$\therefore r^{\prime}-r=0$ 이어야 한다.

$$
\begin{aligned}
\therefore & b\left(q-q^{\prime}\right)=0 \text { 이고 } b \neq 0 \text { 이므로 } \\
& q=q^{\prime} \\
\therefore & q=q^{\prime}, \quad r=r^{\prime}
\end{aligned}
$$

---

### 2-38. `JM1-02-38`

#### 문제
$a-b$ 가 $m$ 의 배수일 때, $a \equiv b(\bmod m)$ 와 같이 나타내기로 한다. $a=a_{n} 10^{n}+\cdots+a_{1} 10+a_{0}$ 에 대하여 $\left(a_{i}\right.$ 는 정수 $)$ 다음을 증명하여라.
(1) $a \equiv a_{0}+a_{1}+\cdots+a_{n}(\bmod 9)$
(2) $a \equiv a_{0}-a_{1}+\cdots+(-1)^{n} a_{n}(\bmod 11)$

#### 풀이
$a \equiv b(\bmod m)$,
$c \equiv d(\bmod m)$ 이면
$$
a-b=m k,
$$
$c-d=m l$ 인 정수 $k, l$ 이 존재한다.
$$
\begin{aligned}
\therefore & a+c-(b+d) \\
& =(a-b)+(c-d) \\
& =m k+m l \\
& =m(k+l) \ldots \ldots \ldots
\end{aligned}
$$

정수 $x$ 에 대하여

$$
\begin{aligned}
x a-x b & =x(a-b) \\
& =x(m k) \\
& =m(x k)
\end{aligned}
$$

(1), (2) 에 의하여

$$
a+c \equiv b+d(\bmod m)
$$

$$
x a \equiv x b(\bmod m)
$$

(1) $10 \equiv 1(\bmod 9)$ 이므로
(2)' 에 의하여
$10^{2} \equiv 10$ 이고 $10 \equiv 1$ 이므로
$$
10^{2} \equiv 1
$$
같은 방법으로
임의의 자연수 $n$ 에 대하여
$$
10^{n} \equiv 1(\bmod 9)
$$
따라서,
$$
a_{n} 10^{n} \equiv a_{n}(\bmod 9)
$$
∴ (1)' 에 의하여
$$
\begin{aligned}
& a_{n} 10^{n}+a_{n-1} 10^{n-1}+\cdots \cdots+a_{0} \\
& \equiv a_{n}+a_{n-1}+\cdots \cdots+a_{0}(\bmod 9)
\end{aligned}
$$
(2)
$$
\begin{aligned}
& 10-(-1)=11 \text { 이므로 } \\
& 10 \equiv(-1)(\bmod 11) \\
& \therefore 10^{n} \equiv(-1)^{n}(\bmod 11) \\
& a_{n} 10^{n} \equiv(-1)^{n} a_{n}(\bmod 11) \\
& \therefore a_{n} 10^{n}+a_{n-1} 10^{n-1}+\cdots \cdots+a_{0} \\
& \equiv(-1)^{n} a_{n}+(-1)^{n-1} a_{n-1}+\cdots \cdots \\
& \quad+a_{0}(\bmod 11)
\end{aligned}
$$

---

### 2-39. `JM1-02-39`

#### 문제
$a-b$ 가 $m$ 의 배수일 때 $a \equiv b(\bmod m)$ 와 같이 나타내기로 한다.
(1) 자연수 $n$ 에 대하여 $9^{n+1} \equiv 8 n+9(\bmod 64)$ 임을 증명하여라.
(2) $p$ 가 3 보다 큰 조수라고 하면 $p^{2} \equiv 1(\bmod 24)$ 임을 증명하여라.

#### 풀이
(1)
$$
\begin{aligned}
& 9^{n+1}-8 n-9 \\
& =9\left(9^{n+1}-9\right)-8 n \\
& =9\left(9^{n}-1\right)-8 n \\
& =9(9-1)\left(9^{n-1}+9^{n-2}+\ldots+1\right)-8 n \\
& =8\left(9^{n}+9^{n-1}+\ldots+9-n\right)
\end{aligned}
$$
그런데 $9 \equiv 1(\bmod 8)$ 이므로
$$
\begin{aligned}
& \quad 9^{n} \equiv 1(\bmod 8) \\
& \therefore 9^{n}+9^{n-1}+\cdots+9 \equiv n(\bmod 8) \\
& \therefore \quad 9^{n}+9^{n-1}+\cdots+9-n \text { 은 } 8 \text { 의 } \\
& \quad \text { 배수이다. } \\
& \therefore 8\left(9^{n}+9^{n-1}+\cdots+9-n\right) \text { 은 } 64
\end{aligned}
$$
의 배수이다.
$$
\therefore 9^{n+1} \equiv 8 n+9(\bmod 64)
$$
(2) P 는 3 보다 큰 소수이므로
$$
\begin{aligned}
P & =2 m+1 \\
& =3 n \pm 1
\end{aligned}
$$
인 정수 $m, n$ 이 존재 한다.

$$
\therefore \begin{aligned}
& P^{2}-1 \\
& =(2 m+1)^{2}-1 \\
& =4 m(m+1) \cdots \\
& =(3 n \pm 1)^{2}-1 \\
& =3 n(3 n+2)
\end{aligned}
$$

(1) 에서 $m(m+1)$ 은 2 의 배수이므로 $4 m(m+1)$ 은 8 의 배수
$\therefore P ^{2}-1$ 은 8 의 배수
(2) 에서 $P ^{2}-1$ 은 3 의 배수
$\therefore P ^{2}-1$ 은 24 의 배수이다.

$$
\therefore P^{2} \equiv 1(\bmod 24)
$$

---

### 2-40. `JM1-02-40`

#### 문제
집합 $S =\left\{x \mid a x^{2}+b x+c=0, a, b, c\right.$ 는 정수, $\left.a \neq 0\right\}$ 에 대하여 다음 을 증명하여라.
(1) $m+\sqrt{n}$ 과 $m+\sqrt{n i}$ ( $i$ 는 허수단위, $m, n$ 은 유리수) 는 S 의 원소이다.
(2) 집합 S 는 곱셈과 덧셈에 대해서 닫혀있지 않다.

#### 풀이
(1) $x=m+\sqrt{n}$ 이라 하면

$$
x-m=\sqrt{n}
$$

양변을 제곱하면

$$
x^{2}-2 m x+m^{2}=n
$$

$\therefore x=m+\sqrt{n}$ 은 방정식 $x^{2}-2 m x+m^{2}-n=0$ 의 근 이다.
$x=m+\sqrt{n} i$ 라 하면

$$
x-m=\sqrt{n} i
$$

양변을 제곱하면

$$
x^{2}-2 m x+m^{2}+n=0
$$

$\therefore x=m+\sqrt{n} i$ 는 방정식 $x^{2}-2 m x+m^{2}+n=0$ 의 근이 다.
그런데 $m, n$ 은 유리수이므로

$$
m=\frac{q}{p}, \quad n=\frac{r}{p}
$$

인 정수 $p, q, r$ 이 존재한다.

$$
\therefore \begin{aligned}
& x^{2}-2 m x+m^{2} \pm n \\
& \quad=x^{2}-\frac{2 q}{p} x+\left(\frac{q}{p}\right)^{2} \pm \frac{r}{p} \\
& \quad=0
\end{aligned}
$$

$$
\therefore p^{2} x^{2}-2 q x+q^{2} \pm p r=0
$$

여기서 $p^{2},-2 p q, p^{2} \pm p r$ 은 모 두 정수이고

$$
\begin{aligned}
& x=m+\sqrt{n}, \\
& x=m+\sqrt{n} i \text { 는 각각 } \\
& p^{2} x^{2}-2 p q x+p^{2}-p r=0 \\
& p^{2} x^{2}-2 p q x+p^{2}+p r=0
\end{aligned}
$$

의 근이다.

$$
\therefore m+\sqrt{n} \in S, m+\sqrt{n} i \in S
$$

(2) ( i ) 집합 S 가 덧셈에 대하여 단혀 있다고 가정하자.

$$
\begin{aligned}
& m+\sqrt{n_{1}} \in S, \\
& m+\sqrt{n_{2}} \in S \text { 이고 }
\end{aligned}
$$

$\sqrt{n_{1}}$ 과 $\sqrt{n_{2}}$ 는 무리수이고, $n_{1}$ 과 $n_{2}$ 가 서로 소 인 정수라 고 하면

$$
\begin{aligned}
\alpha & =\left(m+\sqrt{n_{1}}\right)+\left(m+\sqrt{n_{2}}\right) \\
& =2 m+\sqrt{n_{1}}+\sqrt{n_{2}} \text { 가 }
\end{aligned}
$$

$a x^{2}+b y+c=0$ 의 근이 되어야 한다.
이 때, 이 방정식의 다른 한 근 을 $\beta$ 라 하면 근과 계수의 관계 에서

$$
\alpha+\beta=-\frac{b}{a}, \quad \alpha \beta=\frac{c}{a}
$$

$\alpha+\beta=-\frac{b}{a}$ (유리수) 이므로 $\beta=m_{1}-\sqrt{n_{1}}-\sqrt{n_{2}}\left(m_{1}\right.$ 은 유리수) 이다.

$$
\begin{aligned}
\therefore & \alpha \beta \\
= & \left(2 m+\sqrt{n_{1}}+\sqrt{n_{2}}\right) \\
& \left(m_{1}-\sqrt{n_{1}}-\sqrt{n_{2}}\right) \\
= & 2 m m_{1}+\left(m_{1}-2 m\right)\left(\sqrt{n_{1}}+\right. \\
& \left.\sqrt{n_{2}}\right)-\left(\sqrt{n_{1}}+\sqrt{n_{2}}\right)^{2} \\
= & 2 m m_{1}+n_{1}+n_{2}+\left(m_{1}-2 m\right) \\
& \left(\sqrt{n_{1}}+\sqrt{n_{2}}\right)-2 \sqrt{n_{1} n_{2}}
\end{aligned}
$$

그런데 $n_{1}$ 과 $n_{2}$ 는 서로 소 이므로 $\sqrt{n_{1} n_{2}}$ 는 무리수
$\therefore \alpha \beta$ 는 유리수라는 데 모순이다.
∴ S 는 덧셈에 관하여 닫혀 있지 않다.
(ii) 집합 S 가 곱셈에 대하여 닫혀 있다고 가정하자.

$$
\begin{aligned}
& m+\sqrt{n_{1}} \in S, \\
& m+\sqrt{n_{2}} \in S \text { 이고 }
\end{aligned}
$$

$\sqrt{n_{1}}$ 과 $\sqrt{n_{2}}$ 는 $\left(n_{1}\right.$ 과 $n_{2}$ 가 서 로 소 인 정수) 라고 하면

$$
\alpha=\left(m+\sqrt{n_{1}}\right)\left(m+\sqrt{n_{2}}\right) \in S
$$

이므로
적당한 정수 $a, b, c$ 에 대하여 $\alpha$ 는 방정식
$a x^{2}+b x+c=0$ 의 근이다. 이 방정식의 다른 한 근을 $\beta$ 라 하면 근과 계수의 관계에서 $\alpha \beta=\frac{c}{a}$ 는 유리수이므로 적당한 유리수 $t$ 에 대하여

$$
\beta=t\left(m-\sqrt{n_{1}}\right)\left(m-\sqrt{n_{2}}\right)
$$

이어야 한다.

$$
\begin{aligned}
\therefore & \alpha+\beta \\
= & m^{2}+m\left(\sqrt{n_{1}}+\sqrt{n_{2}}\right)+\sqrt{n_{1} n_{2}} \\
& +t\left(m^{2}-m\left(\sqrt{n_{1}}+\sqrt{n_{2}}\right)+\right. \\
& \left.\sqrt{n_{1} n_{2}}\right)
\end{aligned}
$$

$$
\begin{aligned}
= & (t+1) m^{2}+(1-t) m\left(\sqrt{n_{1}}\right. \\
& \left.+\sqrt{n_{2}}\right)+(1+t) \sqrt{n_{1}+n_{2}}
\end{aligned}
$$

$\sqrt{n_{1}}+\sqrt{n_{2}}$ 와 $\sqrt{n_{1}+n_{2}}$ 는 서로 다른 무리수 이므로 $\alpha+\beta$ 가 유리수가 되기 위해서는 $1-t=0,1+t=0$ 이어야 하므로 모순
∴ S는 곱셈에 대해 닫혀 있지 않다.

---

### 2-41. `JM1-02-41`

#### 문제
$(n+1)$ 자리의 정수 $A =a_{n} a_{n-1} \cdots a_{1} a_{0}$ 에 대하여
(1) $2^{n} a_{n}+2^{n-1} a_{n-1}+\cdots+2 a_{1}+a_{0}$ 가 8 의 배수이면 A 는 8 의 배수임을 보 여라.
(2) $3^{n} a_{n}+3^{n-1} a_{n-1}+\cdots+3 a_{1}+a_{0}$ 가 7 의 배수이면 A 는 7 의 배수임을 보 여라.

#### 풀이
(1)

$$
\begin{aligned}
& 10^{n}-2^{n} \\
& =(10-2)\left(10^{n-1}+10^{n-2} \cdot 2+\cdots\right. \\
& \left.\quad+2^{n-1}\right) \\
& =8\left(10^{n-1}+10^{n-2} \cdot 2+\cdots 2^{n-1}\right) \\
& a_{n} 10^{n}-a_{n} \cdot 2^{n}=a_{n}\left(10^{n}-2^{n}\right) \\
& 10^{n}-2^{n} \text { 은 } 8 \text { 의 배수 }
\end{aligned}
$$

이므로
$a_{n} 10^{n}$ 과 $a_{n} 2^{n}$ 은 8 로 나누었을 때 나 머지가 같다.

$$
\begin{gathered}
\therefore a_{n} 10^{n}+a_{n-1} 10^{n-1}+\cdots+a_{0} \text { 와 } \\
a_{n} 2^{n}+a_{n-1} 10^{n-1}+\cdots+a_{0} \text { 는 }
\end{gathered}
$$

8 로 나누었을 때의 나머지가 동일하 다.

$$
\begin{aligned}
\therefore & a_{n} 2^{n}+a_{n-1} 2^{n-1}+\cdots+a_{0} \text { 가 } \\
& 8 \text { 의 배수이면 } \\
A & =a_{n} 10^{n}+a_{n-1} 10^{n-1}+\cdots+a_{0}
\end{aligned}
$$

이므로

A 도 8 의 배수이다.

(2)
$$
\begin{aligned}
& 10^{n}-3^{n} \\
& =(10-3)\left(10^{n-1}+10^{n-2} \cdot 3+\cdots\right. \\
& \left.\quad+3^{n-1}\right) \\
& =7\left(10^{n-1}+10^{n-2} \cdot 3+\cdots+3^{n-1}\right) \\
& a_{n} 10^{n}-a_{n} \cdot 3^{n}=a_{n}\left(10^{n}-3^{n}\right)
\end{aligned}
$$
$10^{n}-3^{n}$ 은 7 의 배수이므로 위의 (1) 과 동일한 방법으로
$$
a_{n} \cdot 3^{n}+a_{n-1} 3^{n-1}+\cdots+a_{0} \text { 가 }
$$
7 의 배수이면
A 도 7의 배수이다.

(별해)

$$
\begin{aligned}
f(x) & =x^{n} \\
& =(x-2) q(x)+R
\end{aligned}
$$

이라 하면
$x^{n}$ 과 $(x-2)$ 의 계수가 모두 정수이므 로 $q(x)$ 와 R 의 계수도 모두 정수이다.

그런데

$$
\begin{aligned}
& f(2)=R=2^{n} \\
& f(10)=8 \cdot q(10)+R=10^{n}
\end{aligned}
$$

이므로

$$
10^{n}=8 q(10)+2^{n}
$$

$q(10)=k_{n}$ 이라 놓으면

$$
\begin{aligned}
& 10^{n}=8 \cdot k_{n}+2^{n} \\
& a_{n} 10^{n}=8 k_{n} a_{n}+a_{n} 2^{n}
\end{aligned}
$$

$$
\begin{aligned}
\therefore A= & a_{n} 10^{n}+a_{n-1} 10^{n-1}+\cdots+a_{0} \\
= & \left(8 k_{n} a_{n}+a_{n} 2^{n}\right)+\left(8 k_{n-1} a_{n-1}+\right. \\
& \left.a_{n-1} 2^{n-1}\right)+\cdots+a_{0} \\
= & 8\left(k_{n} a_{n}+k_{n-1} a_{n-1}+\cdots+a_{0}\right) \\
+ & \left(a_{n} 2^{n}+a_{n-1} 2^{n-1}+\cdots+a_{0}\right)
\end{aligned}
$$

$\therefore a_{n} 2^{n}+a_{n-1} 2^{n-1}+\cdots+a_{0}$ 가 8 의 배수이면 A 도 8의 배수이다.

---

### 2-42. `JM1-02-42`

#### 문제
$a$ 가 $b$ 의 약수이고 $|b|<|a|$ 이면 $b=0$ 임을 보여라.

#### 풀이
$b=a x$ ( $x$ 는 정수) 라 하면

$$
\begin{aligned}
& x=\frac{b}{a} \\
& 0 \leqq|x|=\left|\frac{b}{a}\right|<1 \text { 이프로 } \\
& x=0 \\
& \therefore b=0 \text { 이다. }
\end{aligned}
$$

---

### 2-43. `JM1-02-43`

#### 문제
점 $(a, b)$ 는 직선 $3 x+4 y=1$ 위를 움직인다.

이 때, $(a+b i)(c+d i)=1$ 로 정의된 점 $(c, d)$ 의 자취는 원이 됨을 보여라.

#### 풀이
$$
\begin{aligned}
& c+d i=\frac{1}{a+b i} \\
& \quad=\frac{a-b i}{a^{2}+b^{2}} \text { 이므로 } \\
& \begin{aligned}
c= & \frac{a}{a^{2}+b^{2}}, \quad d=\frac{-b}{a^{2}+b^{2}} \\
\therefore c^{2}+d^{2} & \\
= & \left(\frac{a}{a^{2}+b^{2}}\right)^{2}+\left(\frac{b}{a^{2}+b^{2}}\right)^{2} \\
= & \frac{a^{2}+b^{2}}{\left(a^{2}+b^{2}\right)^{2}} \\
= & \frac{1}{a^{2}+b^{2}}
\end{aligned}
\end{aligned}
$$

또 $(a, b)$ 는 $3 x+4 y=1$ 위의 점이므로

$$
\begin{aligned}
3 a+4 b= & 1 \\
\therefore 3 c-4 d & =\frac{3 a}{a^{2}+b^{2}}-\frac{-4 b}{a^{2}+b^{2}} \\
& =\frac{3 a+4 b}{a^{2}+b^{2}} \\
& =\frac{1}{a^{2}+b^{2}}
\end{aligned}
$$

$$
\begin{aligned}
& \therefore c^{2}+d^{2}=3 c-4 d \\
& \therefore\left(c-\frac{3}{2}\right)^{2}+(d+2)^{2}=\left(\frac{5}{2}\right)^{2}
\end{aligned}
$$

∴ 점 $(c, d)$ 의 자취는 점 $\left(\frac{3}{2},-2\right)$ 를 중 심으로 하는 반지름 $\frac{5}{2}$ 인 원이다.

---

### 2-44. `JM1-02-44`

#### 문제
두 정수 $a, b$ 를 각각 정수 $m$ 으로 나누었을 때의 나머지가 같다면 정수를 계수 로 가지는 다항식

$$
f(x)=a_{0}+a_{1} x+a_{2} x^{2}+a_{3} x^{3}+\cdots+a_{n} x^{n}
$$

에 대하여 $f(a)$ 와 $f(b)$ 를 각각 $m$ 으로 나누었을 때의 나머지도 서로 같음을 보여라.

#### 풀이
$a, b$ 를 각각 $m$ 으로 나눈 나머지가 같다 면 $a-b$ 는 $m$ 의 배수이다.
또한, 임의의 자연수 $n$ 에 대하여

$$
\begin{aligned}
& a^{n}-b^{n} \\
& =(a-b)\left(a^{n-1}+a^{n-2} b+\cdots+b^{n-1}\right)
\end{aligned}
$$

이므로
$a^{n}$ 과 $b^{n}$ 도 $m$ 으로 나눈 나머지가 같다.

$$
\therefore \quad \begin{aligned}
& f(a)-f(b) \\
& =a_{0}+a_{1} a+a_{2} a^{2}+\cdots+a_{n} a^{n} \\
& -\left(a_{0}+a_{1} b+a_{2} b^{2}+\cdots+a_{n} b^{n}\right) \\
& =a_{1}(a-b)+a_{2}\left(a^{2}-b^{2}\right)+\cdots \\
& +a_{n}\left(a^{n}-b^{n}\right)
\end{aligned}
$$

$\therefore f(a)-f(b)$ 는 $m$ 의 배수이다.
$\therefore f(a)$ 와 $f(b)$ 를 $m$ 으로 나눈 나머지도 서로 같다.

---

### 2-45. `JM1-02-45`

#### 문제
$a_{0}+a_{1} x^{1}+a_{2} x^{2}+\cdots+a_{n} x^{n}=b_{0}+b_{1} x^{1}+\cdots+b_{n} x^{n}$ 가 항등식이면 $a_{i}=b_{i}$ 임을 보여라. $(i=1,2, \cdots, n)$

#### 풀이
$$
\begin{aligned}
f_{0}(x)= & \left(a_{0}-b_{0}\right)+\left(a_{1}-b_{1}\right) r+\cdots \\
& +\left(a_{n}-b_{n}\right) r^{n}
\end{aligned}
$$

이라 하면
$f_{0}(x)=0$ 가 항등식이므로

$$
f_{0}(0)=a_{0}-b_{0}=0
$$

$$
\begin{aligned}
\therefore f_{1}(x)= & \left(a_{1}-b_{1}\right)+\left(a_{2}-b_{2}\right) x+ \\
& \cdots+\left(a_{n}-b_{n}\right) x^{n-1}
\end{aligned}
$$

이라 하면 $f_{1}(x)$ 도 항등식이다.

$$
\therefore f_{1}(0)=a_{1}-b_{1}=0
$$

같은 방법으로

$$
\begin{aligned}
& f_{2}(0)=a_{2}-b_{2}=0 \\
& \ldots \ldots \\
& f_{n}(0)=a_{n}-b_{n}=0 \\
& \therefore a_{i}=b i
\end{aligned}
$$

---

### 2-46. `JM1-02-46`

#### 문제
$x, y$ 가 정수이고 $2 x+y$ 가 3 의 배수이면 $8 x^{2}-10 x y-7 y^{2}$ 은 9 의 배수가 됨을 보여라.

#### 풀이
$2 x+y=3 k$ 라 하면 ( $k$ 는 정수)

$$
\begin{aligned}
& 8 x^{2}-10 x y-7 y^{2} \\
& =(4 x-7 y)(2 x+y) \\
& =(4 x+2 y-9 y)(2 x+y) \\
& =(2(2 x+y)-9 y)(2 x+y) \\
& =(6 k-9 y)(3 k) \\
& =9 k(2 k-3 y)
\end{aligned}
$$

$\therefore 8 x^{2}-10 x y-7 y^{2}$ 은 9 의 배수이다.

---

### 2-47. `JM1-02-47`

#### 문제
1번부터 1000 번까지 번호를 부여받은 사람들을 번호순으로 원형으로 둘러 앉게 한 후 $1,16,31,46, \cdots$ 과 같이 매 15 명마다 한 사람씩 선물을 주기로 한다. 이 와 같은 일을 몇 바퀴건 계속할 때 선물을 받을 수 있는 사람은 모두 200 명 밖 에 없음을 증명하여라.

#### 풀이
번호가 $a$ 인 사람이 선물을 받으려면 $a+1000 n=15 k+1$
( $k, n$ 은 0 이상인 정수)를 만족하는 정 수 $k, n$ 이 있어야 한다.
$\therefore a-1=5(3 k-200 n)$ 에서

3 과 200이 서로 소이고, $a$ 가 자연수이 므로 $3 k-200 n$ 은 음이 아닌 모든 정수 값을 가질 수 있다.
(31번 문제의 해답 참조)

따라서, $m=3 k-200 n$ 이라 하면 $a=5 m+1(m \geqq 0)$

그런데
$1 \leqq a \leqq 1000$ 이므로
$1 \leqq 5 m+1 \leqq 1000$

$$
\therefore 0 \leqq m \leqq 199
$$

따라서, $a$ 의 수는 200 개이다.
즉, 선물을 받을 수 있는 사람은 모두 200 명이다.

---

### 2-48. `JM1-02-48`

#### 문제
다항식 $f(x), g(x), h(x)$ 에 대하여 $f(x)-g(x)$ 가 $h(x)$ 의 배수일 때 $f(x) \equiv g(x)$ 로 나타내기로 한다.
(1) $f(x) \equiv g(x)$ 일 때, 자연수 $n$ 에 대하여, $(f(x))^{n} \equiv(g(x))^{n}$ 임을 보여라.
(2) $f(x) \equiv g(x), h\left(x^{n}\right) \equiv h(x)$ 일 때, $f\left(x^{n}\right) \equiv g\left(x^{n}\right)$ 임을 보여라.

#### 풀이
(1)

$$
\begin{aligned}
& f(x)-g(x)=h(x) \cdot k(x) \text { 라 하자. } \\
& (f(x))^{n}-(g(x))^{n} \\
& =(f(x)-g(x))\left\{(f(x))^{n-1}+\right. \\
& \left.(f(x))^{n-2}(g(x))+\cdots+(g(x))^{n-1}\right\} \\
& =h(x) \cdot k(x)\left\{(f(x))^{n-1}+\right. \\
& (f(x))^{n-2}(g(x))+\cdots+\left(g(x)^{n-1}\right\} \\
& \therefore(f(x))^{n} \equiv(g(x))^{n}
\end{aligned}
$$

(2)
$$
\begin{aligned}
F(x) & =f(x)-g(x) \\
& =h(x) \cdot k(x) \text { 라 하면 } \\
F\left(x^{n}\right) & =f\left(x^{n}\right)-g\left(x^{n}\right) \\
& =h\left(x^{n}\right) \cdot k\left(x^{n}\right)
\end{aligned}
$$
그런데
$h\left(x^{n}\right) \equiv h(x)$ 이므로
적당한 $q(x)$ 에 대하여
$h\left(x^{n}\right)=h(x) \cdot q(x)$ 이다.
따라서
$$
\begin{aligned}
& f\left(x^{n}\right)-g\left(x^{n}\right) \\
& =h\left(x^{n}\right) \cdot k\left(x^{n}\right) \\
& =h(x) \cdot q(x) \cdot k\left(x^{n}\right) \\
& \therefore f\left(x^{n}\right) \equiv g\left(x^{n}\right)
\end{aligned}
$$

---

### 2-49. `JM1-02-49`

#### 문제
자연수 $n$ 에 대하여 $\frac{n(n+1)}{2}$ 을 $n$ 으로 나누었을 때의 나머지를 $f(n)$ 이 라 한다. $f(1)+f(2)+\cdots+f(2 n)=\frac{n(n+1)}{2}$ 임을 증명하여라.

#### 풀이
(i)

$$
\begin{aligned}
& n=2 k-1 \text { 이면 } \\
& \begin{aligned}
\frac{n(n+1)}{2} & =\frac{(2 k-1)(2 k-1+1)}{2} \\
& =k(2 k-1)
\end{aligned}
\end{aligned}
$$

그런데 $n=2 k-1$ 이므로,

$$
k(2 k-1)=n k+0,
$$

따라서, $f(n)=0$ 이다.

(ii)
$$
\begin{aligned}
& n=2 k \text { 이면 } \\
& \begin{aligned}
\frac{n(n+1)}{2} & =\frac{2 k(2 k+1)}{2} \\
& =2 k(k)+k \\
& =n k+k
\end{aligned}
\end{aligned}
$$
$$
\therefore f(n)=k=\frac{n}{2}
$$
$$
\begin{aligned}
& \therefore f(1)+f(2)+\cdots+f(2 n) \\
& \quad=1+2+\cdots+n \\
& =\frac{n(n+1)}{2}
\end{aligned}
$$

---

### 2-50. `JM1-02-50`

#### 문제
$a>0, b>0$ 이고 $a$ 와 $b$ 의 최대공약수와 최소공배수가 서로 같으면 $a=b$ 임을 보여라.

#### 풀이
$a$ 와 $b$ 의 최대공약수를 G 라 하면
$a= AG , b= BG$ (A와 B는 서로 소) 인 정수 $A , B$ 가 존재한다.
또한, $a$ 와 $b$ 의 최소공배수는 ABG 이므 로 조건에서

$$
\begin{aligned}
& G=ABG \\
& \therefore AB=1 \\
& \therefore a=b
\end{aligned}
$$

---

### 2-51. `JM1-02-51`

#### 문제
$4 n-1$ 과 같은 형태의 소수는 무한히 많음을 보여라.

#### 풀이
2 를 제외한 모든 소수는 $4 n+1$ 의 형태 이거나 $4 n-1$ 의 형태의 두가지 중 하나 이다. 그런데,
$4 n-1$ 과 같은 형태의 소수가 유한하다 고 하고 그러한 소수들을
$P _{1}, P _{2}, \cdots P _{r}$ 라고 하자.
$A =4\left( P _{1} P _{2} \cdots P _{r}\right)-1$ 이 합성수라면 $4 n+1$ 과 같은 형태의 소수들만의 곱은 될 수 없는 바 $4 n+1$ 과 $4 n-1$ 의 형태 로 된 수들의 곱이어야 한다.

그런데 A 는 $P _{1}, P _{2}, \cdots, Pr$ 어느 것으 로도 나누어지지 않는다.
따라서
$4\left( P _{1} P _{2} \cdots P r\right)-1$ 은 소수이다.

따라서,
$4 n-1$ 의 형태의 소수는 무한히 많다.

---

### 2-52. `JM1-02-52`

#### 문제
$a_{i} \geqq 0, a_{1}+a_{2}+\cdots+a_{r}=n$ 이면 $a_{1}!a_{2}!\cdots a_{r}!$ 은 $n!$ 의 약수임 을 증명하여라.

#### 풀이
$n!=1 \cdot 2 \cdot 3 \cdot \cdots \cdot n$ $=\left(1 \times 2 \times \cdots \times a_{1}\right)\left[\left(a_{1}+1\right)\left(a_{1}+\right.\right.$ 2) $\left.\cdots\left(a_{1}+a_{2}\right)\right] \cdots\left[\left(a_{1}+a_{2}+\cdots\right.\right.$ $\left.\left.+a_{r-1}+1\right) \cdots\left(a_{1}+a_{r-1}+a_{r}\right)\right]$
그런데, 임의의 $s$ 에 대하여 $\left(a_{1}+a_{2}+\cdots+1\right) \cdots\left(a_{1}+a_{2}+\cdots+a_{s}\right)$ 는 연속된 $s$ 개의 정수들의 곱이므로 $s$ ! 의 배수이다.

따라서,
$n!$ 은 $a_{1}!a_{2}!\cdots a r!$ 의 배수이다.

---

### 2-53. `JM1-02-53`

#### 문제
두 실수 $x, y$ 에 대하여 $y>0$ 이면 $n y>x$ 인 자연수 $n$ 이 존재한다. 이 성질을 이용하여 $x<y$ 인 임의의 두 실수 $x, y$ 에 대하여 $x<r<y$ 인 유리수 $r$ 이 존재함을 증명하여라.

#### 풀이
( i ) $y-x>1$ 이면
구간 $(x, x+1)$ 에는 유리수가 항상 존재한다.
$x<r<x+1$ ( $r$ 은 유리수) 라 하 면 $x+1<y$ 이므로

$$
x<r<y
$$

(ii) $y-x<1$ 이면
$n(y-x)>1$ 인 최소의 자연수 $n$ 이 존재한다.
이 때 정수 $m$ 에 대하여
$m+1>n y>m$ 이라 하면
$n x<n y-1<m$ 이므로

$$
\begin{aligned}
& n x<m<n y \\
& \therefore x<\frac{m}{n}<y
\end{aligned}
$$

$\frac{m}{n}$ 은 유리수이므로
$x<r<y$ 인 유리수 $r$ 이 존재 한다.

---

### 2-54. `JM1-02-54`

#### 문제
집합 S 위에서 정의된 연산 * 에 대한 항등원이 S 에 존재하고 S 의 임의의 원 소에 대한 역원이 존재할 때 "집합 S 는 * 에 대하여 군을 이룬다." 고 하자.
(1) 자연수 $p$ 에 대하여 $A_{p}=\{r: n=p q+r, n, q$ 는 정수 $0 \leqq r<p\}$ 와 같이 정의할 때 집합 $A_{p}$ 는 다음의 연산 * 에 대하여 군을 이룸을 보여라. $a * b=c$ ( $c$ 는 $a+b$ 를 $p$ 로 나눈 나머지)
(2) S 가 연산 * 에 대하여 군을 이루고 S 의 임의의 원소 $b$ 가 S 의 어면 원소 $a$ 만의 $n$ 회 연산으로 나타낼 수 있을 때 $S =\langle a\rangle$ 와 같이 나타낸다. 위의 (1) 에서 $p$ 가 소수이면 임의의 $a \in A_{p}(a \neq 0)$ 에 대하여 $A _{p}=\langle a\rangle$ 임을 보여라.

#### 풀이
(1) 집합 $A _{p}$ 는 정수를 $p$ 로 나눈 나머 지들의 집합이므로
$A _{p}=\{0,1,2, \cdots, p-1\}$ 이다.

(i) 임의의 $a \in A_{p}$ 에 대하여
$$
\begin{aligned}
& a+0=a \\
& a * 0=a
\end{aligned}
$$
∴ 0은 연산 *에 대한 항등원이다.
(ii) 임의의 $a \in A p$ 에 대하여
$$
\begin{aligned}
& a=0 \text { 이면 } \\
& 0 * a=0+0=0
\end{aligned}
$$
$a \neq 0$ 이면
$0<a<p$ 이므로
$$
\begin{aligned}
& 0<p-a \leqq p-1 \\
& \therefore a+(p-a)=p \\
& \therefore a *(p-a)=0
\end{aligned}
$$
(1) 과 (2) 에서 임의의 $a$ 에 대해 $p-a$ 는 $a$ 의 역원이다.
$\therefore A p$ 는 연산 *에 대하여 군을 이룬다.

(2) $a \in A p(a \neq 0)$ 라 하면
집합 $A _{p}$ 는 군을 이루므로 임의의 자 연수 $n$ 에 대하여
$$
n a \in A p
$$
$1 \leqq m<n<p$ 인 임의의 자연수 $m, n$ 에 대하여
$$
n a-m a=(n-m) a
$$
는 $p$ 의 배수가 될 수 없다.
( $\because p$ 는 소수이고 $n-m<p, a<p$ )
$\therefore n a$ 와 $m a$ 는 서로 다른 원소이다.
$\therefore a, 2 a, \cdots \cdots, p a$ 는 모두 다 서로 다른 원소이다.
$$
\begin{aligned}
& \therefore\{a, 2 a, \cdots, p a\}=A p \\
& \therefore A p=\langle a\rangle
\end{aligned}
$$

---

### 2-55. `JM1-02-55`

#### 문제
실수의 부분집합 S 에 대하여 조건 "모든 $s \in S$ 에 대하여 $s \leqq M$ " 을 만족 하는 최소의 M 을 lub S 로 정의한다.
집합 $S =\left\{s \mid s^{2}<2, s\right.$ 는 유리수 $\}$ 에 대하여 다음을 증명하여라.
(a) lub S 는 유리수가 아니다.
(b) lub $S =\sqrt{2}$

#### 풀이
(a) lub $S=\frac{n}{m}(m, n$ 은 서로 소인 정수)라 하면
임의의 $s \in S$ 에 대하여
$$
s^{2} \leqq\left(\frac{n}{m}\right)^{2}
$$
또한, $\left(\frac{n}{m}\right)^{2} \leqq 2$ 이어야 하므로
$$
\begin{aligned}
& s^{2} \leqq\left(\frac{n}{m}\right)^{2} \leqq 2 \\
& \therefore m^{2} s^{2} \leqq n^{2} \leqq 2 m^{2}
\end{aligned}
$$
그런데 $m, n$ 은 서로 소이므로
$$
n^{2}<2 m^{2}
$$
$\therefore n^{2}+1<2 m^{2}$ 이어야 한다.
$$
\begin{aligned}
& \therefore \frac{n^{2}}{m^{2}}<\frac{n^{2}+1}{m^{2}}<2 \\
& \therefore \frac{n}{m}<\frac{\sqrt{n^{2}+1}}{m}<\sqrt{2}
\end{aligned}
$$
∴ lub $S=\frac{n}{m}$ 이라는 가정에 모순
∴ lub $S$ 는 유리수가 될 수 없다.
(b)
$$
\begin{aligned}
& s \in S \text { 라 하면 } \\
& s^{2}-2=(s-\sqrt{2})(s+\sqrt{2})<0 \\
& \therefore s-\sqrt{2}<0 \\
& \therefore \text { lub } S \leqq \sqrt{2} \quad \ldots \ldots \ldots \ldots \text { (1) }
\end{aligned}
$$
lub $S=m<\sqrt{2}$ 라 가정하면
$m^{2}<2$ 이므로
$$
\begin{aligned}
\left(\frac{m+\sqrt{2}}{2}\right)^{2} & =\frac{m^{2}+2+2 m \sqrt{2}}{4} \\
& <\frac{2+2+2(\sqrt{2})^{2}}{4} \\
& =2
\end{aligned}
$$
그런데 $m<\frac{m+\sqrt{2}}{2}$ 이므로
$m$ 이 lub $S$ 라는 가정에 모순
$$
\text { ∴ lub } S \geqq \sqrt{2}
$$
(1) 과 (2)에서
lub $S=\sqrt{2}$

---

### 2-56. `JM1-02-56`

#### 문제
$x$ 가 $x^{2}>5$ 인 양의 실수이면 $d<x$ 이고 $d^{2}>5$ 인 양수 $d$ 가 존재함을 보여라.

#### 풀이
$$
\begin{aligned}
& d=\frac{x+\sqrt{5}}{2} \text { 라 하면 } \quad d>0 \\
& \begin{aligned}
d^{2}=\frac{x^{2}+2 \sqrt{5} x+5}{4} & >\frac{5+2 \times 5+5}{4} \\
& >5
\end{aligned}
\end{aligned}
$$

$$
\begin{aligned}
x^{2}-d^{2} & =x^{2}-\frac{x^{2}+2 \sqrt{5} x+5}{4} \\
& =\frac{3 x^{2}-2 \sqrt{5} x-5}{4} \\
& =\frac{2 x(x-\sqrt{5})+x^{2}-5}{4}
\end{aligned}
$$

그런데, $x>\sqrt{5}, x^{2}>5$ 이므로

$$
\begin{aligned}
& x^{2}>d^{2} \\
& \therefore x>d
\end{aligned}
$$

(1)과 (2)에서
$d<x$ 이고 $\quad d^{2}>5$ 이다.

---

### 2-57. `JM1-02-57`

#### 문제
$x$ 가 $x^{2}<5$ 를 만족하는 양의 유리수이면 다음 조건을 만족하는 유리수 $c$ 가 존재함을 증명하여라.
$$
\text { " } c>x \text { 그리고 } c^{2}<5 \text { " }
$$

#### 풀이
자연수 $n$ 에 대하여
$c=x+\frac{x}{n}$ 이라 하면
$c-x=\frac{x}{n}>0$ 이므로,
임의의 자연수 $n$ 에 대하여 $c>x$ 이다.

$$
\begin{aligned}
\therefore c^{2} & =\left(x+\frac{x}{n}\right)^{2} \\
& =x^{2}\left(1+\frac{1}{n}\right)^{2} \\
& =x^{2}\left(1+\frac{2}{n}+\frac{1}{n^{2}}\right)<x^{2}\left(1+\frac{3}{n}\right)
\end{aligned}
$$

그런데 $x^{2}<5$ 이고 $x$ 는 유리수이므로 $x^{2}+a=5$ 인 양의 유리수 $a$ 가 존재한다.
따라서, $n>\frac{15}{a}$ 인 $n$ 에 대하여

$$
\begin{aligned}
5-x^{2}\left(1+\frac{3}{n}\right) & >5-x^{2}\left(\frac{3}{15 / a}\right) \\
& =5-x^{2}\left(1+\frac{a}{5}\right) \\
& =\left(x^{2}+a\right)-x^{2}\left(1+\frac{a}{5}\right) \\
& =a-\frac{a x^{2}}{5} \\
& =\frac{a\left(5-x^{2}\right)}{5}>0
\end{aligned}
$$

따라서, $\quad c^{2}<5$

---

### 2-58. `JM1-02-58`

#### 문제
$n$ 이하의 자연수 중에서 $m$ 으로 나누어지는 수의 갯수는 $\left[\frac{n}{m}\right]$ 임을 이용하여 다음을 증명하여라. (단, $[x]$ 는 $x$ 를 넘지 않는 최대의 정수)
자연수 $k$ 에 대하여 $d(k)$ 를 $k$ 의 양의 약수의 갯수라고 할 때, 임의의 자연수 $n$
에 대하여 $d(1)+d(2)+\cdots+d(n)=\left[\frac{n}{1}\right]+\left[\frac{n}{2}\right]+\cdots+\left[\frac{n}{n}\right]$ 이다.

#### 풀이
1 에서 $n$ 까지의 자연수 중에서
1 을 약수로 가지는 수는
$1,2, \cdots \cdots, n$ $\left[\frac{n}{1}\right]$ 개
2 를 약수로 가지는 수는
$2,4,6, \cdots \cdots$ $\left[\frac{n}{2}\right]$ 개
......
$k$ 를 약수로 가지는 수는
$k, 2 k, \cdots \cdots$ $\left[\frac{n}{k}\right]$ 개
......
$n$ 을 약수로 가지는 수는
$n$ 하나뿐 $\left[\frac{n}{n}\right]$ 개

$$
\therefore \begin{aligned}
& d(1)+d(2)+\cdots \cdots+d(n) \\
& \quad=\left[\frac{n}{1}\right]+\left[\frac{n}{2}\right]+\cdots \cdots+\left[\frac{n}{n}\right]
\end{aligned}
$$

---

### 2-59. `JM1-02-59`

#### 문제
$n$ 차의 다항식 $P (x)$ 가 $k=1,2, \cdots, n+1$ 에 대하여 $P (k)=\frac{k+1}{k}$ 를 만족한다고 한다. $P (-1)=n+2$ 임을 증명하여라.

#### 풀이
$f(x)=x p(x)-(x+1)$
이라 하면
$f(x)$ 는 $n+1$ 차 다항식이다.

또한
$1 \leqq k \leqq n+1$ 인 임의의 자연수 $k$ 에 대하여

$$
\begin{aligned}
f(k) & =k p(k)-(k+1) \\
& =k \times\left(\frac{k+1}{k}\right)-(k+1) \\
& =0
\end{aligned}
$$

$$
\begin{aligned}
\therefore f(x)= & a(x-1)(x-2) \cdots(x-n \\
& -1)
\end{aligned}
$$

( $a$ 는 상수)

그런데 $f(0)=-1$ 이므로

$$
\begin{aligned}
f(0) & =a(-1)(-2) \cdots(-n-1) \\
& =-1 \text { 에서 } \\
a= & \frac{-(-1)^{n+1}}{(n+1)!}
\end{aligned}
$$

(1) 과 ②에서

$$
\begin{aligned}
f(-1) & =-p(-1) \\
& =a(-1)^{n+1} \cdot(n+2)! \\
& =\frac{-(n+2)!}{(n+1)!} \\
& =-(n+2)
\end{aligned}
$$

$$
\therefore p(-1)=n+2
$$

---

### 2-60. `JM1-02-60`

#### 문제
실수 쌍 $\langle x\rangle=\left(x_{1}, x_{2}, x_{3}, \cdots, x_{n}\right)$
$$
\langle y\rangle=\left(y_{1}, y_{2}, y_{3}, \cdots, y_{n}\right)\left(x_{i}, y_{i} \text { 는 실수 }\right)
$$
에 대하여 다음과 같이 정의한다.
(A) $\langle x\rangle \pm\langle y\rangle=\left(x_{1} \pm y_{1}, \cdots, x_{n} \pm y_{n}\right)$
$( B )$ 실수 $a$ 에 대하여 $a\langle x\rangle=\langle a x\rangle=\left(a x_{1}, a x_{2}, \cdots, a x_{n}\right)$
(C) $\langle x\rangle \circ\langle y\rangle=x_{1} y_{1}+x_{2} y_{2}+\cdots+x_{n} y_{n}$
(D) $\langle x\rangle^{2}=\langle x\rangle \circ\langle x\rangle$

이 때, 다음을 증명하여라.

(1) 임의의 실수 $a, b$ 에 대하여
$$
\langle\langle a x\rangle-\langle b y\rangle\rangle^{2}=a^{2}\langle x\rangle^{2}-2 a b\langle x\rangle \circ\langle y\rangle+b^{2}\langle y\rangle^{2}
$$
(2)
$$
\begin{gathered}
\left(x_{1}^{2}+x_{2}^{2}+\cdots+x_{n}^{2}\right)\left(y_{1}^{2}+y_{2}^{2}+\cdots+y_{n}^{2}\right) \\
\geqq\left(x_{1} y_{1}+x_{2} y_{2}+\cdots+x_{n} y_{n}\right)^{2}
\end{gathered}
$$

#### 풀이
(1)
$$
\begin{aligned}
& \langle\langle a x\rangle-\langle b y\rangle\rangle^{2} \\
= & \langle\langle a x\rangle-\langle b y\rangle\rangle \cdot\langle\langle a x\rangle-\langle b y\rangle\rangle
\end{aligned}
$$
그런데
$$
\begin{aligned}
& \langle a x\rangle-\langle b y\rangle \\
= & \left(a x_{1}-b y_{1}, a x_{2}-b y_{2}, \cdots, a x_{n}-b y_{n}\right)
\end{aligned}
$$
이므로
$$
\begin{aligned}
& \langle\langle a x\rangle-\langle b y\rangle\rangle^{2} \\
= & \left(\left(a x_{1}-b y_{1}^{2},\left(a x_{2}-b y_{2}\right)^{2}, \cdots,\left(a x_{n}\right.\right.\right. \\
& \left.\left.-b y_{n}\right)^{2}\right) \\
= & \left(a^{2} x_{1}^{2}-2 a b x_{1} y_{1}+b^{2} y_{1}^{2}, \cdots, a^{2} x^{2} n\right. \\
& \left.-2 a b x_{n} y_{n}+b^{2} y_{n}^{2}\right) \\
= & \left(a^{2} x_{1}^{2}, a^{2} x^{2}, \cdots, a^{2} x n^{2}\right)+ \\
& \left(-2 a b x_{1} y_{1},-2 a b x_{2} y_{2}, \cdots,\right. \\
& \left.-2 a b x_{n} y_{n}\right)+\left(b^{2} y_{1}^{2}, b^{2} y_{2}^{2}, \cdots,\right. \\
& \left.b^{2} y_{n}^{2}\right) \\
= & a^{2}\langle x\rangle^{2}-2 a b\langle x\rangle \cdot\langle y\rangle+b^{2}\langle y\rangle^{2}
\end{aligned}
$$
(2) 임의의 $\langle a x\rangle$ 에 대하여
$$
\langle a x\rangle^{2}=a^{2}\left(x_{1}^{2}+x_{2}^{2}+\cdots+x_{n}^{2}\right) \geqq 0
$$
이므로
위 (1) 의 $a, b$ 에 각각
$\sqrt{\langle y\rangle^{2}}, \sqrt{\langle x\rangle^{2}}$ 을 대입하면
$$
\begin{aligned}
& \langle\langle a x\rangle-\langle b y\rangle\rangle^{2} \\
= & a^{2}\langle x\rangle^{2}-2 a b\langle x\rangle \cdot\langle y\rangle+b^{2}\langle y\rangle^{2} \\
= & \left(\langle y\rangle^{2}\right)\left(\langle x\rangle^{2}\right)-2 \sqrt{\left(\langle y\rangle^{2}\right)\left(\langle x\rangle^{2}\right)} \\
& \langle x\rangle \cdot\langle y\rangle+\left(\langle x\rangle^{2}\right)\left(\langle y\rangle^{2}\right) \\
\geqq & 0
\end{aligned}
$$
$$
\begin{aligned}
\therefore\left(\langle x\rangle^{2}\right) & \left(\langle y\rangle^{2}\right) \\
& \geqq \sqrt{\left(\langle x\rangle^{2}\right)\left(\langle y\rangle^{2}\right)}\langle x\rangle \cdot\langle y\rangle
\end{aligned}
$$

이 식의 양변을 제곱하여
$\left(\langle x\rangle^{2}\right)\left(\langle y\rangle^{2}\right)$ 으로 나누면
$\left(\langle x\rangle^{2}\right)\left(\langle y\rangle^{2}\right) \geqq(\langle x\rangle \cdot\langle y\rangle)^{2}$

그런데

$$
\begin{aligned}
& \langle x\rangle^{2}=\left(x_{1}^{2}+x_{2}^{2}+\cdots \cdots+x_{n}^{2}\right) \\
& \langle y\rangle^{2}=\left(y_{1}^{2}+y_{2}^{2}+\cdots \cdots+y_{n}^{2}\right) \\
& \langle x\rangle \cdot\langle y\rangle=x_{1} y_{1}+\cdots \cdots \cdots+x_{n} y_{n}
\end{aligned}
$$

$$
\begin{aligned}
& \therefore\left(x_{1}^{2}+x_{2}^{2}+\cdots+x_{n}^{2}\right) \cdot\left(y_{1}^{2}+\right. \\
& \left.y_{2}^{2}+\cdots+y_{n}^{2}\right) \\
& \quad \geqq\left(x_{1} y_{1}+x_{2} y_{2}+\cdots+x_{n} y_{n}\right)^{2}
\end{aligned}
$$

---

## 3. 방정식과 부등식 (51문항)

### 3-1. `JM1-03-01`

#### 문제
이차방정식 $a x^{2}+b x+c=0$ 의 근은 $\frac{-b \pm \sqrt{b^{2}-4 a c}}{2 a}$ 임을 보여라.

#### 풀이
$$
\begin{aligned}
& a x^{2}+b x+c \\
& =a\left(x^{2}+\frac{b}{a} x+\frac{b^{2}}{4 a^{2}}\right)+c-\frac{b^{2}}{4 a} \\
& =a\left(x+\frac{b}{2 a}\right)^{2}-\frac{b^{2}-4 a c}{4 a} \\
& =0
\end{aligned}
$$
$$
\begin{aligned}
& \therefore\left(x+\frac{b}{2 a}\right)^{2}=\frac{b^{2}-4 a c}{4 a^{2}} \\
& \therefore x+\frac{b}{2 a}= \pm \frac{\sqrt{b^{2}-4 a c}}{2 a} \\
& \therefore x=\frac{-b \pm \sqrt{b^{2}-4 a c}}{2 a}
\end{aligned}
$$

---

### 3-2. `JM1-03-02`

#### 문제
이차방정식 $a x^{2}+b x+c=0$ 의 계수 $a, b, c$ 가 실수일 때 다음을 증명하여 라.
(1) $b=a+c$ 이면 방정식은 실근을 가진다.
(2) $a c<0$ 이면 서로 다른 두 실근을 가진다.

#### 풀이
(1)
$$
\begin{aligned}
b & =a+c \text { 이므로 } \\
D & =b^{2}-4 a c \\
& =(a+c)^{2}-4 a c \\
& =a^{2}+2 a c+c^{2}-4 a c \\
& =a^{2}-2 a c+c^{2} \\
& =(a-c)^{2} \geqq 0
\end{aligned}
$$
∴ 준 방정식은 실근을 갖는다.
(2) $a c<0$ 이면
$-4 a c>0$ 이므로
$$
D=b^{2}-4 a c>0
$$
∴ 서로 다른 두 실근을 갖는다.

---

### 3-3. `JM1-03-03`

#### 문제
등식 $a x^{2}+b x+c=0$ 이 $x$ 에 대한 항등식이 될 필요충분 조건은 계수 $a, b$, $c$ 가 모두 0임을 증명하여라.

#### 풀이
$a x^{2}+b x+c=0$ 가 항등식이므로 임 의의 $x$ 에 대하여 등식이 성립한다.
따라서,
$x=0$ 를 대입하면 $c=0$
$x=1$ 을 대입하면 $a+b+c=0$
$x=-1$ 을 대입하면 $a-b+c=0$
(1) , (2), (3) 으로 부터
$$
a=b=c=0
$$

---

### 3-4. `JM1-03-04`

#### 문제
정수를 계수로 가지는 방정식 $a x^{2}+b x+c=0$ 에서 $a, b, c$ 가 모두 홀수이 면 이 방정식은 정수근을 갖지 않음을 증명하여라.

#### 풀이
(1) $x=2 n$ ( $n$ 은 정수)을 근으로 갖는다 고 하면
$$
\begin{aligned}
& a(2 n)^{2}+b(2 n)+c \\
& =2\left(2 a n^{2}+b n\right)+c \\
& =0 \\
& \therefore c=-2\left(2 a n^{2}+b n\right)
\end{aligned}
$$
$\therefore c$ 는 짝수가 되어 모순
(2) $x=2 n+1$ ( $n$ 은 정수)를 근으로 갖 는다고 하면
$$
\begin{aligned}
& a(2 n+1)^{2}+b(2 n+1)+c \\
& =2\left(2 a n^{2}+2 a n+b n\right)+a+b+c \\
& =0 \\
& \therefore a+b+c=-2\left(2 a n^{2}+2 a n+b n\right)
\end{aligned}
$$
$\therefore a+b+c$ 는 짝수이다.
그런데 $a, b, c$ 는 모두 홀수라는 가정 에 모순
∴ 준 방정식은 정수근을 갖지 않는다.

---

### 3-5. `JM1-03-05`

#### 문제
1 의 세제곱근 중에서 한 허근을 $\omega$ 라 할 때, 다음 물음에 답하여라.
(1) $\omega^{2}+\omega+1=1$ 임을 보여라.
(2) $x^{3}=1$ 의 근은 $1, \omega, \omega^{2}$ 임을 보여라.

#### 풀이
(1) $\omega^{3}=1$ 이므로
$$
\omega^{3}-1=(\omega-1)\left(\omega^{2}+\omega+1\right)=0
$$
그런데 $\omega \neq 1$ 이므로
$$
\omega^{2}+\omega+1=0
$$
(2) $x^{3}=1$ 에서 $x=\omega^{2}$ 을 대입하면
$$
\left(\omega^{2}\right)^{3}=\left(\omega^{3}\right)^{2}=(1)^{2}=1
$$
$\therefore \omega^{2}$ 도 근이다.
또한 $1^{3}=1$ 이므로 1도 근이다.
그런데 3 차 방정식의 근은 3 개이므 로 $1, \omega, \omega^{2}$ 이 준 방정식의 근이다.

---

### 3-6. `JM1-03-06`

#### 문제
$a>0, b>0, c>0$ 일 때 다음 부등식을 증명하여라.
(1) $a+\frac{1}{a} \geqq 2$
(2) $(a+b)\left(\frac{1}{a}+\frac{1}{b}\right) \geqq 4$
(3) $(a+b)(b+c)(c+a) \geqq 8 a b c$

#### 풀이
(1)
$$
\begin{aligned}
& a+\frac{1}{a}-2 \\
& =\frac{a^{2}-2 a+1}{a}=\frac{(a-1)^{2}}{a} \geqq 0 \\
& \therefore a+\frac{1}{a} \geqq 2
\end{aligned}
$$
(2)
$$
\begin{aligned}
& (a+b)\left(\frac{1}{a}+\frac{1}{b}\right) \\
= & 2+\frac{b}{a}+\frac{a}{b} \\
\geqq & 2+2 \frac{b}{a} \cdot \frac{a}{b} \\
= & 2+2 \\
= & 4
\end{aligned}
$$

(3)
$$
\begin{aligned}
& (a+b) \geqq 2 \sqrt{a b} \\
& (b+c) \geqq 2 \sqrt{b c} \\
& (c+a) \geqq 2 \sqrt{c a} \text { 이므로 } \\
& (a+b)(b+c)(c+a) \\
& \geqq 8 \sqrt{a^{2} b^{2} c^{2}} \\
& =8 a b c
\end{aligned}
$$

---

### 3-7. `JM1-03-07`

#### 문제
$a, b, c$ 가 양수일 때 다음을 증명하여라.
(1) $\frac{b+c}{a}+\frac{c+a}{b}+\frac{a+b}{c} \geqq 6$
(2) $a^{3}+b^{3}+c^{3} \geqq 3 a b c$

#### 풀이
(1)

$$
\begin{aligned}
& \frac{b+c}{a}+\frac{c+a}{b}+\frac{a+b}{c} \\
& =\left(\frac{b}{a}+\frac{a}{b}\right)+\left(\frac{c}{b}+\frac{b}{c}\right)+\left(\frac{a}{c}+\frac{c}{a}\right) \\
& \geqq 2 \sqrt{\frac{b}{a} \cdot \frac{a}{b}}+2 \sqrt{\frac{c}{b} \cdot \frac{b}{c}}+ \\
& 2 \sqrt{\frac{a}{c} \cdot \frac{c}{a}} \\
& =2+2+2=6
\end{aligned}
$$

(2)
$$
\begin{aligned}
& a^{3}+b^{3}+c^{3}-3 a b c \\
= & \frac{1}{2}(a+b+c)\left\{(a-b)^{2}+(b-c)^{2}\right. \\
+ & \left.(c-a)^{2}\right\} \\
\geqq & 0 \\
\therefore & a^{3}+b^{3}+c^{3} \geqq 3 a b c
\end{aligned}
$$

---

### 3-8. `JM1-03-08`

#### 문제
다음을 증명하여라.

(1) $a>0, b>0$ 이면, $a>b$ 는 $a^{2}>b^{2}$ 이기 위한 필요충분 조건이다.
(2) $a<0, b<0$ 이면, $a>b$ 는 $a^{2}<b^{2}$ 이기 위한 필요충분 조건이다.
(3) $a, b$ 가 실수이면 $a>b$ 는 $a^{3}>b^{3}$ 이기 위한 필요충분 조건이다.

#### 풀이
(1) $a>b$ 이면
$a+b>0, \quad a-b>0$ 이므로
$$
a^{2}-b^{2}=(a-b)(a+b)>0
$$
$a^{2}>b^{2}$ 이면
$a^{2}-b^{2}=(a-b)(a+b)>0$ 에서 $a+b>0$ 이므로 $a-b>0$
$$
\therefore a>b
$$
$\therefore a>b$ 는 $a^{2}>b^{2}$ 이기 위한 필요 충분 조건이다.
(2) $a>b$ 이면
$a-b>0, \quad a+b<0$ 이므로
$$
\begin{aligned}
& a^{2}-b^{2}=(a-b)(a+b)<0 \\
& \therefore a^{2}<b^{2}
\end{aligned}
$$
$a^{2}<b^{2}$ 이면
$a^{2}-b^{2}=(a-b)(a+b)<0$ 에서 $a+b<0$ 이므로 $a-b>0$
$$
\therefore a>b
$$
$\therefore a>b$ 는 $a^{2}<b^{2}$ 이기 위한 필요 충분 조건이다.
(3) $a>b$ 이면
$a^{2}+a b+b^{2}>0$ 이므로
$$
a^{3}-b^{3}=(a-b)\left(a^{2}+a b+b^{2}\right)>0
$$
$a^{3}>b^{3}$ 이면
$$
a^{3}-b^{3}=(a-b)\left(a^{2}+a b+b^{2}\right)>0
$$
에서
$a^{2}+a b+b^{2}>0$ 이므로 $a-b>0$
$\therefore a>b$ 는 $a^{3}>b^{3}$ 이기 위한 필요 충분 조건이다.

---

### 3-9. `JM1-03-09`

#### 문제
다음 부등식을 증명하고, 또 등호가 성립하는 경우를 밝혀라.
(1) $a^{2}+b^{2} \geqq a b$
(2) $\left(a^{2}+b^{2}\right)\left(x^{2}+y^{2}\right) \geqq(a x+b y)^{2}$

#### 풀이
(1)
$$
\begin{aligned}
& a^{2}+b^{2}-a b \\
& =\left(a-\frac{b}{2}\right)^{2}+\frac{3}{4} b^{2} \geqq 0 \\
& \therefore a^{2}+b^{2} \geqq a b
\end{aligned}
$$
$a^{2}+b^{2}=a b$ 이기 위해서는
$$
\begin{aligned}
& \left(a-\frac{b}{2}\right)^{2}=0, \quad \frac{3}{4} b^{2}=0 \\
& \therefore b=0, \quad \therefore a=0
\end{aligned}
$$
(2)
$$
\begin{aligned}
& \left(a^{2}+b^{2}\right)\left(x^{2}+y^{2}\right)-(a x+b y)^{2} \\
= & a^{2} x^{2}+a^{2} y^{2}+b^{2} x^{2}+b^{2} y^{2} \\
& -\left(a^{2} x^{2}+2 a b x y+b^{2} y^{2}\right) \\
= & b^{2} x^{2}-2 a b x y+a^{2} y^{2} \\
= & (b x-a y)^{2} \geqq 0
\end{aligned}
$$
∴ 등호가 성립하기 위해서는
$$
b x=a y
$$

---

### 3-10. `JM1-03-10`

#### 문제
$|a+b| \leqq|a|+|b|$ 이 성립함을 이용하여, $|a|-|b| \leqq|a-b|$ 를 증명하 여라.

#### 풀이
$$
\begin{aligned}
& (|a|+|b|)^{2}=a^{2}+2|a b|+b^{2} \\
& (|a+b|)^{2}=a^{2}+2 a b+b^{2} \\
& \therefore a^{2}+2|a b|+b^{2} \geqq a^{2}+2 a b+b^{2}
\end{aligned}
$$

양변에 $-2 a b-2|a b|$ 를 더하면

$$
a^{2}-2 a b+b^{2} \geqq a^{2}-2|a b|+b^{2}
$$

그런데

$$
\begin{aligned}
& a^{2}-2 a b+b^{2}=(a-b)^{2}=|a-b|^{2} \\
& \begin{aligned}
a^{2}-2|a b|+b^{2} & =|a|^{2}-2|a b|+|b|^{2} \\
& =(|a|-|b|)^{2}
\end{aligned} \\
& \therefore|a-b|^{2} \geqq(|a|-|b|)^{2} \\
& \therefore|a-b| \geqq|a|-|b|
\end{aligned}
$$

---

### 3-11. `JM1-03-11`

#### 문제
$a$ 가 임의의 실수일 때 다음 방정식은 0 과 1 사이에 적어도 하나의 실근을 가진 다. 이를 밝혀라.

$$
3 x^{2}-2 a x+(a-1)=0
$$

#### 풀이
$f(x)=3 x^{2}-2 a x+(a-1)$ 이라 하면 $y=f(x)$ 의 그래프가 $x$ 축과 만나는 점이 곤 주어진 방정식의 근이다.
그런데, 이 포물선의 축은
$x=\frac{a}{3}$ 이므로
$$
\begin{aligned}
f\left(\frac{a}{3}\right) & =\frac{a}{3}-\frac{2 a^{2}}{3}+a-1 \\
& =\frac{-a^{2}+3 a-1}{3} \\
& =-\frac{1}{3}\left\{\left(a-\frac{3}{2}\right)^{2}+\frac{3}{4}\right\} \\
& <0
\end{aligned}
$$
∴ 준 방정식은 서로 다른 두 실근을 갖는 다.
(i )
$$
\begin{aligned}
& \frac{a}{3} \leqq 0 \text { 이면 } \\
& f(0)=(a-1)<0 \\
& f(1)=3-2 a+a-1 \\
& \quad=2-a>0
\end{aligned}
$$
$\therefore 0<x<1$ 에서 실근을 갖는다.
(ii)
$$
\begin{aligned}
& \frac{a}{3} \geqq 1 \text { 이면 } \\
& f(0)=a-1>0 \\
& f(1)=2-a<0
\end{aligned}
$$
$\therefore 0<x<1$ 에서 실근을 갖는다.
(iii)
$$
\begin{aligned}
& 0<\frac{a}{3}<\frac{1}{2} \text { 이면 } 0<a<\frac{3}{2} \\
& f(1)=2-3 a>0
\end{aligned}
$$
또한, $f\left(\frac{a}{3}\right)<0$ 이므로
$0<x<1$ 에서 실근을 갖는다.

(iv) $\frac{1}{2} \leqq \frac{a}{3}<1$ 이면 $\frac{3}{2} \leqq a<3$
$f(0)=a-1>0$ 이고
$f\left(\frac{a}{3}\right)<0$ 이므로
$0<x<1$ 에서 실근을 갖는다.
(i), (ii), (iii), (iv)에 의하여 임의의 $a$ 에 대해 준 방정식은
$0<x<1$ 에서 실근을 갖는다.

---

### 3-12. `JM1-03-12`

#### 문제
이차방정식 $a x^{2}+b x+c=0$ 의 실계수 $a, b, c$ 가 $b^{2}<4 a c$ 인 관계를 만족할 때 이 방정식을 만족하는 실수 $x$ 는 존재하지 않음을 보여라.

#### 풀이
$$
\begin{aligned}
& a x^{2}+b x+c \\
& =a\left(x^{2}+\frac{b}{a} x\right)+c \\
& =a\left(x+\frac{b}{2 a}\right)^{2}+\frac{4 a c-b^{2}}{4 a} \text { 에서 }
\end{aligned}
$$

1) $a>0$ 이면,
임의의 $x$ 에 대해

$$
a\left(x+\frac{b}{2 a}\right)^{2} \geqq 0, \quad \frac{4 a c-b^{2}}{4 a}>0
$$

이므로 실근을 갖지 않는다.
2) $a<0$ 이면,
임의의 $x$ 에 대해

$$
a\left(x+\frac{b}{2 a}\right)^{2} \leqq 0, \quad \frac{4 a c-b^{2}}{4 a}<0
$$

이므로 실근을 갖지 않는다.
1), 2) 에 의해
준 방정식을 만족하는 $x$ 가 존재하지 않는 다.

---

### 3-13. `JM1-03-13`

#### 문제
$b>0, \quad d>0, \quad \frac{a}{b}<\frac{c}{d}$ 일 때, 다음 부등식을 증명하여라.

$$
\frac{a}{b}<\frac{a+c}{b+d}<\frac{c}{d}
$$

#### 풀이
$$
\begin{aligned}
& l=\frac{a}{b}<\frac{c}{d}=k \text { 라 하면 } \\
& a<b k, \quad c>d l \\
& \therefore \frac{a+c}{b+d}<\frac{b k+d k}{b+d}=k=\frac{c}{d} \\
& \frac{a+c}{b+d}>\frac{b l+d l}{b+d}=l=\frac{a}{b} \\
& \therefore \frac{a}{b}<\frac{a+c}{b+d}<\frac{c}{d}
\end{aligned}
$$

---

### 3-14. `JM1-03-14`

#### 문제
세 양수 $a, b, c$ 에 대하여

$$
\frac{a}{b}>\frac{a+c}{b+c} \text { 이면 } \frac{a}{b}<\frac{a-c}{b-c} \text { 임을 보여라. (단, } a>c, b>c \text { ) }
$$

#### 풀이
$$
\begin{aligned}
& \frac{a}{b}>\frac{a+c}{b+c} \text { 이므로 } \\
& \frac{a}{b}-\frac{a+c}{b+c} \\
& =\frac{a(b+c)-b(a+c)}{b(b+c)}=\frac{c(a-b)}{b(b+c)} \\
& >0 \\
& \therefore a>b \\
& \therefore \frac{a}{b}-\frac{a-c}{b-c} \\
& \quad=\frac{a(b-c)-b(a-c)}{b(b-c)} \\
& \quad=\frac{c(b-a)}{b(b-c)}
\end{aligned}
$$

그런데 $a>b, b>c$ 이므로

$$
\begin{aligned}
& \frac{c(b-a)}{b(b-c)}<0 \\
& \therefore \frac{a}{b}<\frac{a-c}{b-c}
\end{aligned}
$$

(별해)

$$
\begin{aligned}
& \frac{a}{b}=k \text { 라 하면 } a=b k \\
& \therefore \frac{a+c}{b+c}=\frac{b k+c}{b+c}<\frac{a}{b}=k \\
& \therefore b k+c<k(b+c) \\
& \therefore c<k c \\
& \therefore k>1(\because c>0) \\
& \therefore \frac{a-c}{b-c}=\frac{b k-c}{b-c}>\frac{b k-c k}{b-c}=k \\
& \therefore \frac{a-c}{b-c}>\frac{a}{b}
\end{aligned}
$$

---

### 3-15. `JM1-03-15`

#### 문제
$a>0, b>0$ 일 때, 다음 부등식이 성립함을 증명하여라.
(1) $\sqrt{a}-\sqrt{b}<\sqrt{a-b} \quad(a>b)$
(2) $2 \sqrt{a}+3 \sqrt{b}>\sqrt{4 a+9 b}$
(3) $A =\frac{a x+b y}{a+b}, B=\frac{b x+a y}{a+b}$ 일 때, $AB \geqq x y$

#### 풀이
(1)

$$
\begin{aligned}
& (\sqrt{a-b})^{2}-(\sqrt{a}-\sqrt{b})^{2} \\
& =a-b-(a+b-2 \sqrt{a b}) \\
& =2 \sqrt{a b}-2 b
\end{aligned}
$$

그런데

$$
\begin{aligned}
(\sqrt{a b})^{2}-b^{2} & =a b-b^{2} \\
& =b(a-b)>0 \\
\therefore 2 \sqrt{a b}-2 b & >0 \\
\therefore \sqrt{a-b}> & \sqrt{a}-\sqrt{b}
\end{aligned}
$$

(2)

$$
\begin{aligned}
& (2 \sqrt{a}+3 \sqrt{b})^{2}-(\sqrt{4 a+9 b})^{2} \\
& =4 a+9 b+12 \sqrt{a b}-(4 a+9 b) \\
& =12 \sqrt{a b}>0 \\
& \therefore 2 \sqrt{a}+3 \sqrt{b}>\sqrt{4 a+9 b}
\end{aligned}
$$

(3)
$$
\begin{aligned}
& AB-x y \\
= & \frac{(a x+b y)(b x+a y)}{(a+b)^{2}}-x y \\
= & \frac{a b x^{2}+\left(a^{2}+b^{2}\right) x y+a b y^{2}}{(a+b)^{2}} \\
& -\frac{x y\left(a^{2}+2 a b+b^{2}\right)}{(a+b)^{2}} \\
= & \frac{a b\left(x^{2}-2 x y+y^{2}\right)}{(a+b)^{2}} \\
= & \frac{a b(x-y)^{2}}{(a+b)^{2}} \geqq 0
\end{aligned}
$$

---

### 3-16. `JM1-03-16`

#### 문제
실수 $a, b$ 에 대하여 다음 부등식을 증명하여라.

$$
\frac{|a|}{1+|a|}+\frac{|a|}{1+|b|} \geqq \frac{|a+b|}{1+|a+b|}
$$

#### 풀이
(i) $a b<0$ 이면

$$
|a+b|=|a| \sim|b|
$$

$(|a| \sim|b|$ 는 $|a|$ 와 $|b|$ 의 차)이므로
$|a| \geqq|b|$ 라 할 때

$$
\begin{aligned}
& |a+b|<|a| \\
& \therefore 1+|a+b|<1+|a| \\
& \therefore \frac{1}{1+|a+b|}>\frac{1}{1+|a|} \\
& \therefore \frac{|a|}{1+|a|}-\frac{|a+b|}{1+|a+b|} \\
& =\left(1-\frac{1}{1+|a|}\right)-\left(1-\frac{1}{1+|a+b|}\right) \\
& =\frac{1}{1+|a+b|}-\frac{1}{1+|a|}>0 \\
& \therefore \frac{|a|}{1+|a|}+\frac{|b|}{1+|b|}>\frac{|a+b|}{1+|a+b|}
\end{aligned}
$$

$| a | \leqq| b |$ 일 때도 같은 방법으로

$$
\frac{|a|}{1+|a|}+\frac{|b|}{1+|b|}>\frac{|a+b|}{1+|a|+|b|}
$$

( ii )
$$
\begin{aligned}
& a b>0 \text { 이면 } \\
& |a+b|>|a|>0 \\
& |a+b|>|b|>0 \\
& |a+b|=|a|+|b|
\end{aligned}
$$
좌변
$$
\begin{aligned}
& =\frac{|a|}{1+|a|}+\frac{|b|}{1+|b|} \\
& =\left(1-\frac{1}{1+|a|}\right)+\left(1-\frac{1}{1+|b|}\right) \\
& =2-\frac{2+|a|+|b|}{(1+|a|)(1+|b|)}
\end{aligned}
$$
우변
$$
\begin{aligned}
& =\frac{|a+b|}{1+|a+b|} \\
& =1-\frac{1}{1+|a+b|}
\end{aligned}
$$
∴ 좌변 - 우변
$$
\begin{array}{r}
=1+\frac{1}{1+|a+b|} \\
\quad-\frac{2+|a|+|b|}{1+|a|+|b|+|a b|} \\
>1+\frac{1}{1+|a+b|} \\
\quad-\frac{2+|a|+|b|}{1+|a|+|b|} \\
=1+\frac{1}{1+|a+b|} \\
\quad-\left(1+\frac{1}{1+|a|+|b|}\right) \\
=0 \\
\therefore \frac{|a|}{1+|a|}+\frac{|b|}{1+|b|} \\
>\frac{|a+b|}{1+|a+b|}
\end{array}
$$
(iii)
$$
\begin{aligned}
& a b=0 \text { 이면 } \\
& a=0 \text { or } b=0 \\
& a=0 \text { 라 하면 } \\
& \frac{|a|}{1+|a|}=0, \\
& \frac{|a+b|}{1+|a+b|}=\frac{|b|}{1+|b|} \\
& \therefore \frac{|a|}{1+|a|}+\frac{|b|}{1+|b|} \\
& \quad=\frac{|a+b|}{1+|a+b|}
\end{aligned}
$$
$b =0$ 인 경우도 같은 방법으로 좌변 = 우변
(i) , (ii), (iii) 에서
$$
\frac{|a|}{1+|a|}+\frac{|b|}{1+|b|} \geqq \frac{|a+b|}{1+|a+b|}
$$

---

### 3-17. `JM1-03-17`

#### 문제
방정식 $x^{2}=-7[x]-17$ 의 근은 -3 과 -5 사이에 있음을 증명하여라.

#### 풀이
$x-1<[x] \leqq x$ 이므로

$$
\begin{aligned}
-7(x-1)>-7[x] & \geqq-7 x \\
\therefore-7(x-1)-17 & >-7[x]-17 \\
& \geqq-17 x-17 \ldots
\end{aligned}
$$

$x^{2}=-7[x]-17$ 이므로 (1)에서

$$
\begin{aligned}
& -7(x-1)-17>x^{2} \geqq-7 x-17 \\
& \therefore-7(x-1)-17>x^{2} \text { 에서 } \\
& x^{2}+7 x+10=(x+2)(x+5)<0 \\
& \therefore-5<x<-2 \text { ………………… }
\end{aligned}
$$

그런데
$x^{2}=-7[x]-17 \geqq 0$ 이므로

$$
[x] \leqq \frac{-17}{7}<-2
$$

$[x]=-3$ 이라 하면
$-3 \leqq x<-2$ 이므로

$$
\begin{aligned}
& 4<x^{2} \leqq 9 \\
& -7[x]-17=-7(-3)-17=4 \\
& \therefore x^{2} \neq-7[x]-17 \\
& \therefore[x] \neq-3 \\
& \therefore x<-3 \quad \ldots \ldots \ldots \ldots \ldots \ldots \ldots \ldots \ldots \ldots . .
\end{aligned}
$$

(2), (3)에서

$$
-5<x<-3
$$

---

### 3-18. `JM1-03-18`

#### 문제
두 이차방정식

$$
\begin{aligned}
& a x^{2}+b x+c=0 \cdots \\
& A x^{2}+B x+c=0 \cdots
\end{aligned}
$$

은 모두 실근을 갖고, 방정식 (1) 의 근은 부호가 같다고 한다. 이 때, 이차방정 식 $a A x^{2}+b B x+c C =0$ 은 실근을 가진다. 이를 증명하여라. (단, 계수는 모두 실수이다.)

#### 풀이
두 방정식이 모두 실근을 가지므로

$$
\begin{aligned}
& b^{2}-4 a c \geqq 0 \\
& B^{2}-4 AC \geqq 0
\end{aligned}
$$

또한 방정식 (1) 은 부호가 같으므로

$$
a c>0
$$

$$
\begin{aligned}
\therefore D & =(b B)^{2}-4 a A c C \\
& =b^{2} B^{2}-4 a c AC \\
& \geqq 4 a c B^{2}-4 a c AC \\
& =4 a c\left(B^{2}-AC\right)
\end{aligned}
$$

1)
$$
\begin{aligned}
& AC \leqq 0 \text { 이면 } \\
& B^{2}-AC \geqq 0
\end{aligned}
$$
2)
$$
\begin{aligned}
& AC>0 \text { 이면 } \\
& 4 a c\left(B^{2}-AC\right) \geqq 4 a c(4 AC-AC) \\
& \quad=4 a c \cdot 3 AC>0
\end{aligned}
$$

$\therefore a A x^{2}+b B x+c C =0$ 는 실근을 갖는다.

---

### 3-19. `JM1-03-19`

#### 문제
다음의 두 이차방정식이 $0<\alpha \leqq 1$ 인 공통근을 가지면 $a \geqq 1, b \leqq-2$ 임을 보 여라.

$$
\begin{aligned}
& x^{2}+a x+b=0 \\
& x^{2}+b x+1=0
\end{aligned}
$$

#### 풀이
$\alpha$ 가 공통근이므로

$$
\begin{aligned}
& \alpha^{2}+a \alpha+b=0 \\
& \alpha^{2}+b \alpha+1=0
\end{aligned}
$$

$$
\begin{aligned}
& \text { ① } \times \alpha-\text { ② } \\
& \alpha^{3}+(a-1) \alpha^{2}-1=0 \\
& \therefore(a-1)=\frac{1-\alpha^{3}}{\alpha^{2}}
\end{aligned}
$$

그런데 $0<\alpha \leqq 1$ 이므로

$$
\begin{aligned}
& \frac{1-\alpha^{3}}{\alpha^{2}} \geqq 0 \\
& \therefore a \geqq 1
\end{aligned}
$$

(2) 에서

$$
\begin{aligned}
b & =\frac{-\alpha^{2}-1}{\alpha} \\
& =-\left(\alpha+\frac{1}{\alpha}\right) \\
\alpha & +\frac{1}{\alpha} \geqq 2(\because \alpha>0) \text { 이므로 }
\end{aligned}
$$

$$
\therefore b \leqq-2
$$

---

### 3-20. `JM1-03-20`

#### 문제
$n$ 차 방정식 $x^{n}+a_{1} x^{n-1}+a_{2} x^{n-2}+\cdots+a_{n-1} x+a_{n}=0$ 의 $n$ 개의 근을 $\alpha_{1}, \alpha_{2}, \cdots, \alpha_{n}$ 이라 하면

$$
\begin{aligned}
& \alpha_{1}+\alpha_{2}+\cdots+\alpha_{n}=-a_{1} \\
& \alpha_{1} \cdot \alpha_{2} \cdots=(-1)^{n} a_{n} \text { 임을 보여라. }
\end{aligned}
$$

#### 풀이
주어진 방정식의 근을
$\alpha_{1}, \alpha_{2}, \cdots, \alpha_{n}$ 이라 하면

$$
\begin{aligned}
& x^{n}+a_{1} x^{n-1}+\cdots+a_{n} \\
= & \left(x-\alpha_{1}\right)\left(x-\alpha_{2}\right) \cdots\left(x-\alpha_{n}\right) \\
= & x^{n}-\left(\alpha_{1}+\alpha_{2}+\cdots+\alpha_{n}\right) x^{n-1}+\cdots \\
& +\left(-\alpha_{1}\right)\left(-\alpha_{2}\right) \cdots\left(-\alpha_{n}\right) \\
= & x^{n}-\left(\alpha_{1}+\alpha_{2}+\cdots+\alpha_{n}\right) x^{n-1}+\cdots \\
& +(-1)^{n} \alpha_{1} \cdots \alpha_{n}
\end{aligned}
$$

그런데 이 등식은 항등식이므로

$$
\begin{aligned}
& a_{1}=-\left(\alpha_{1}+\alpha_{2}+\cdots+\alpha_{n}\right) \\
& a_{n}=(-1)^{n} \alpha_{1} \alpha_{2} \cdots \alpha_{n}
\end{aligned}
$$

* $a_{n}=(-1)^{n} \alpha_{1} \alpha_{2} \cdots \alpha_{n}$ 에 대한 별해

$$
x^{n}+a_{1} x^{n-1}+\cdots+a_{n}=0
$$

의 근을 $\alpha_{1}, \alpha_{2}, \cdots, \alpha_{n}$ 이라 하면

$$
\begin{aligned}
& x^{n}+a_{x} x^{n-1}+\cdots+a_{n} \\
& =\left(x-\alpha_{1}\right)\left(x-\alpha_{2}\right) \cdots\left(x-\alpha_{n}\right) \text { 에서 }
\end{aligned}
$$

$x=0$ 를 대입하면

$$
\begin{aligned}
a_{n} & =\left(-\alpha_{1}\right)\left(-\alpha_{2}\right) \cdots\left(-\alpha_{n}\right) \\
& =(-1)^{n} \alpha_{1} \alpha_{2} \cdots \alpha_{n}
\end{aligned}
$$

---

### 3-21. `JM1-03-21`

#### 문제
다음 부등식을 증명하여라.
(1) $\sqrt{1+a} \leqq 1+\frac{a}{2}$
(2) $\sqrt{\frac{a+b}{2}} \geqq \frac{\sqrt{a}+\sqrt{b}}{2}$

#### 풀이
(1) $\sqrt{1+a}$ 에서 근호 내부는 음수 가 될 수 없으므로

$$
\begin{aligned}
& 1+a \geqq 0, \quad a \geqq-1 \\
& \therefore 1+\frac{a}{2} \geqq 1-\frac{1}{2}=\frac{1}{2}>0
\end{aligned}
$$

$$
\therefore \begin{aligned}
& \left(1+\frac{a}{2}\right)^{2}-(\sqrt{1+a})^{2} \\
& \quad=1+a+\frac{a^{2}}{4}-(1+a) \\
& \quad=\frac{a^{2}}{4} \geqq 0
\end{aligned}
$$

그런데,

$$
1+\frac{a}{2} \geqq 0, \quad \sqrt{1+a} \geqq 0
$$

이므로

$$
1+\frac{a}{2} \geqq 1+a
$$

(단, 등호는 $a=0$ 일 때 성립한다.)
(2)

$$
\begin{aligned}
& \left(\sqrt{\frac{a+b}{2}}\right)^{2}-\left(\frac{\sqrt{a}+\sqrt{b}}{2}\right)^{2} \\
& =\frac{a+b}{2}-\frac{a+b+2 \sqrt{a b}}{4} \\
& =\frac{a+b-2 \sqrt{a b}}{4} \\
& =\frac{(\sqrt{a}-\sqrt{b})^{2}}{4} \geqq 0
\end{aligned}
$$

그런데, 주어진 식에서

$$
\frac{a+b}{2} \geqq 0, \frac{\sqrt{a}+\sqrt{b}}{2} \geqq 0
$$

이므로

$$
\frac{a+b}{2} \geqq \frac{\sqrt{a}+\sqrt{b}}{2}
$$

(단, 등호는 a = b 일 때 성립한다.)

---

### 3-22. `JM1-03-22`

#### 문제
다음 부등식이 성립함을 증명하여라.

$$
a \leqq b, x \leqq y \text { 일 때, } \quad \frac{a x+b y}{2} \geqq \frac{a+b}{2} \cdot \frac{x+y}{2}
$$

#### 풀이
$$
\begin{aligned}
& \frac{a x+b y}{2}-\left(\frac{a+b}{2}\right)\left(\frac{x+y}{2}\right) \\
& =\frac{a x+b y}{2}-\frac{a x+b y+b x+a y}{4} \\
& =\frac{a x+b y-(b x+a y)}{4} \\
& =\frac{(a-b)(x-y)}{4}
\end{aligned}
$$

그런테, $a \leqq b, x \leqq y$ 이므로

$$
\begin{aligned}
& \frac{(a-b)(x-y)}{4} \geqq 0 \\
& \therefore \frac{a x+b y}{2} \geqq \frac{a+b}{2} \cdot \frac{x+y}{2}
\end{aligned}
$$

---

### 3-23. `JM1-03-23`

#### 문제
실수 $a, b, c$ 에 대하여 다음 방정식은 항상 실근을 가짐을 보여라.

$$
(x-a)(x-b)=c^{2}
$$

#### 풀이
$x^{2}-(a+b) x+a b-c^{2}=0$ 에서
$$
\begin{aligned}
D & =(a+b)^{2}-4\left(a b-c^{2}\right) \\
& =(a+b)^{2}-4 a b+4 c^{2} \\
& =(a-b)^{2}+4 c^{2} \geqq 0
\end{aligned}
$$
∴ 준 방정식은 항상 실근을 갖는다.

---

### 3-24. `JM1-03-24`

#### 문제
$p, q$ 가 실수일 때 $p+q<1$ 은 $x^{2}-p x-q=0$ 이 허근을 갖기 위한 필요조건임을 보여라.

#### 풀이
(1) $x^{2}-p x-q=0$ 가 허근을 갖는다면
$$
\begin{aligned}
& D=p^{2}+4 q<0 \\
& \therefore 4 q<-p^{2} \\
& \therefore 4(p+q) \\
& \quad=4 p+4 q<4 p-p^{2} \\
& \quad=-(p-2)^{2}+4 \\
& \quad \leqq 4 \\
& \therefore p+q<1
\end{aligned}
$$
(2) $p=0, q=\frac{1}{2}$ 이면
$$
\begin{aligned}
& p+q<1 \\
& D=p^{2}+4 q=2>0
\end{aligned}
$$
$\therefore p+q<1$ 은 $x^{2}-p x-q=0$ 이 허근을 갖기 위한 필요조건이다.
(주) 위 (2)는 조건 $p+q<1$ 이 준방정식이 허근을 갖기 위한 충분조건 이 아넘을 증명한 것이며, 생략해도 무 방하다.

---

### 3-25. `JM1-03-25`

#### 문제
$|a|<1,|b|<1$ 일 때, $a+b<a b+1$ 임을 보여라.

#### 풀이
$$
a b+1-(a+b)=(a-1)(b-1)
$$
그런데
$|a|<1,|b|<1$ 이므로
$$
\begin{aligned}
& a-1<0, \quad(b-1)<0 \\
& \therefore(a-1)(b-1)>0 \\
& \therefore a b+1>a+b
\end{aligned}
$$

---

### 3-26. `JM1-03-26`

#### 문제
양수 $a$ 에 대하여 $A =\sqrt{a^{2}+\frac{1}{a^{2}}}-\sqrt{2}, \quad B=a+\frac{1}{a}-2$ 라 하면 부등식 $A \geqq B$ 이 성립함을 증명하여라.

#### 풀이
$a+\frac{1}{a}=t$ 라 하면
$$
\begin{aligned}
& t=a+\frac{1}{a} \geqq 2 \sqrt{a \cdot \frac{1}{a}}=2 \\
& a^{2}+\frac{1}{a^{2}}=\left(a+\frac{1}{a}\right)^{2}-2 \\
& \quad=t^{2}-2 \\
& \quad \geqq 4-2 \\
& \quad=2 \\
& \therefore \sqrt{a^{2}+\frac{1}{a^{2}}}-\sqrt{2}=\sqrt{t^{2}-2}-\sqrt{2} \geqq 0 \\
& \therefore \sqrt{t^{2}-2}-\sqrt{2} \geqq t-2 \\
& \Leftrightarrow \sqrt{t^{2}-2} \geqq t-2+\sqrt{2} \\
& \Leftrightarrow t^{2}-2 \geqq(t-2+\sqrt{2})^{2} \\
& \Leftrightarrow t^{2}-2 \\
& \quad \geqq t^{2}-2(2-\sqrt{2}) t+(6-4 \sqrt{2}) \\
& \Leftrightarrow 2(2-\sqrt{2}) t \geqq 4(2-\sqrt{2}) \\
& \Leftrightarrow t \geqq 2
\end{aligned}
$$
∴ 명제 " $t \geqq 2$ " 가 참이므로 명제 " $\sqrt{t^{2}-2}-\sqrt{2} \geqq t-2$ " 도 참이다.
$$
\therefore \sqrt{a^{2}+\frac{1}{a^{2}}}-\sqrt{2} \geqq a+\frac{1}{a}-2
$$

---

### 3-27. `JM1-03-27`

#### 문제
$a, b, c>0$ 이고 $a b+b c+c a=1$ 일 때 $a+b+c \geqq \sqrt{3}$ 임을 보여 라.

#### 풀이
$$
\begin{aligned}
&(a+b+c)^{2} \\
&=a^{2}+b^{2}+c^{2}+2(a b+b c+c a) \\
&=a^{2}+b^{2}+c^{2}+2 \\
& a^{2}+b^{2}+c^{2} \\
&= \frac{1}{2}\left\{\left(a^{2}+b^{2}\right)+\left(b^{2}+c^{2}\right)+\left(c^{2}+a^{2}\right)\right\} \\
& \geqq \frac{1}{2}\{2 a b+2 b c+2 c a\} \\
&= 1 \\
& \therefore(a+b+c)^{2} \geqq 3 \\
& \therefore a+b+c \geqq \sqrt{3}
\end{aligned}
$$

---

### 3-28. `JM1-03-28`

#### 문제
이차방정식 $x^{2}+a x+b=0$ 에서 $a, b$ 가 모두 홀수이면 이 방정식은 유리 수근을 가질 수 없음을 보여라.

#### 풀이
군 방정식이
$x=\frac{n}{m}\left(\frac{n}{m}\right.$ 은 기약분수 ) 를 근으로 갖는다면

$$
\begin{aligned}
& \left(\frac{n}{m}\right)^{2}+a\left(\frac{n}{m}\right)+b=0 \\
& \therefore n^{2}+a m n+b m^{2}=0 \\
& m(a n+b m)=-n^{2}
\end{aligned}
$$

$\therefore n^{2}$ 은 $m$ 의 배수

그런데 $m, n$ 은 서로 소 이므로 $n$ 은 $m$ 의 배수

$$
\begin{aligned}
& \therefore m=1 \\
& \therefore n^{2}+a n+b=0
\end{aligned}
$$

$$
\begin{aligned}
\therefore b & =-n(n+a) \\
& =-n(n+1)-n(a-1)
\end{aligned}
$$

$n(n+1)$ 은 짝수, $a-1$ 도 짝수이므로
$b$ 가 짝수가 되어 모순
∴ 유리수근을 갖지 않는다.

---

### 3-29. `JM1-03-29`

#### 문제
양수 $a, b, c$ 에 대하여 항상 $\sqrt{a}+\sqrt{b}+\sqrt{c} \leqq k \sqrt{a+b+c}$ 를 만족하는 $k$ 의 최소값은 $\sqrt{3}$ 임을 증명하여라.

#### 풀이
$$
x=\sqrt{a}, \quad y=\sqrt{b}, \quad z=\sqrt{c}
$$

라 하면

$$
x+y+z \leqq k \sqrt{x^{2}+y^{2}+z^{2}}
$$

$x, y, z$ 는 모두 음수가 아니므로 양변을 제곱하면

$$
\begin{aligned}
& (x+y+z)^{2} \\
& =x^{2}+y^{2}+z^{2}+2(x y+y z+z x) \\
& \leqq k^{2}\left(x^{2}+y^{2}+z^{2}\right)
\end{aligned}
$$

그런데,

$$
\begin{aligned}
& 2\left(x^{2}+y^{2}+z^{2}\right) \\
& =\left(x^{2}+y^{2}\right)+\left(y^{2}+z^{2}\right)+\left(z^{2}+x^{2}\right) \\
& \geqq 2 x y+2 y z+2 z x \\
& =2(x y+y z+z x)
\end{aligned}
$$

$$
\therefore \begin{aligned}
& (x+y+z)^{2} \\
& =x^{2}+y^{2}+z^{2}+2(x y+y z+z x) \\
& \leqq 3\left(x^{2}+y^{2}+z^{2}\right)
\end{aligned}
$$

$\therefore(x+y+z)^{2}$ 의 최대값은

$$
3\left(x^{2}+y^{2}+z^{2}\right)
$$

$$
\begin{aligned}
& \therefore 3\left(x^{2}+y^{2}+z^{2}\right) \leqq k^{2}\left(x^{2}+y^{2}+z^{2}\right) \\
& \therefore k^{2} \geqq 3
\end{aligned}
$$

$$
\therefore k \geqq \sqrt{3} \quad(\because k \geqq 0)
$$

(별해)
준식에서 양변을 $\sqrt{a+b+c}$ 로 나 누면

$$
\begin{aligned}
& k \geqq \frac{\sqrt{a}+\sqrt{b}+\sqrt{c}}{\sqrt{a+b+c}} \\
& x=\frac{\sqrt{a}}{\sqrt{a+b+c}} \\
& y=\frac{\sqrt{b}}{\sqrt{a+b+c}}
\end{aligned}
$$

$z=\frac{\sqrt{c}}{\sqrt{a+b+c}}$ 라 하면 $k \geqq x+y+z$
$\therefore p=x+y+z$ 라 하면 $p$ 의 최 대값이 곧 $k$ 의 최소값이다.

$$
\begin{aligned}
p^{2} & =(x+y+z)^{2} \\
& =x^{2}+y^{2}+z^{2}+2(x y+y z+z x) \\
& \leqq x^{2}+y^{2}+z^{2}+2\left(x^{2}+y^{2}+z^{2}\right) \\
& =3\left(x^{2}+y^{2}+z^{2}\right)
\end{aligned}
$$

그런데

$$
\begin{aligned}
& x^{2}+y^{2}+z^{2} \\
= & \left(\frac{\sqrt{a}}{\sqrt{a+b+c}}\right)^{2}+\left(\frac{\sqrt{b}}{\sqrt{a+b+c}}\right)^{2} \\
& +\left(\frac{\sqrt{c}}{\sqrt{a+b+c}}\right)^{2}=1 \\
\therefore & p^{2} \leqq 3 \leqq k^{2}
\end{aligned}
$$

$\therefore k$ 의 최소값은 $\sqrt{3}$

---

### 3-30. `JM1-03-30`

#### 문제
실계수 이차방정식 $a x^{2}+b x+c=0$ 의 계수가 모두 동부호이면 이 방정식 은 양수근을 가질 수 없음을 증명하여라.

#### 풀이
$x=\alpha(\alpha>0)$ 가 근이라 하면

$$
a \alpha^{2}+b \alpha+c=0
$$

① $a>0, \quad b>0, \quad c>0$ 이면
$a \alpha^{2}>0, b \alpha>0, c>0$ 이므로
$$
a \alpha^{2}+b \alpha+c>0
$$
$\therefore \alpha$ 가 근이라는 데 모순
(2) $a<0, b<0, c<0$ 이면
$a \alpha^{2}<0, b \alpha<0, c<0$ 이므로
$$
a \alpha^{2}+b \alpha+c<0
$$
$\therefore \alpha$ 가 근이라는 데 모순

∴ 양수 $\alpha$ 는 근이 될 수 없다.

---

### 3-31. `JM1-03-31`

#### 문제
실수 $a, b$ 가 부등식 $|a+b|<1$ 과 $|a-b|<1$ 을 만족한다고 한다. 이차방 정식 $x^{2}+a x+b=0$ 이 실근을 가지면 두 근은 모두 1 과 -1 사이에 있음 을 밝혀라.

#### 풀이
$|a+b|<1,|a-b|<1$ 이므로

$$
\begin{aligned}
& -1<a+b<1 \\
& -1<a-b<1
\end{aligned}
$$

$f(x)=x^{2}+a x+b$ 라 하면

$$
\begin{aligned}
& f(1)=1+a+b>1-1=0 \\
& \begin{aligned}
f(-1) & =1-a+b \\
& =1-(a-b)>1-1=0
\end{aligned}
\end{aligned}
$$

준 방정식이 실근을 갖는다면
$f\left(-\frac{a}{2}\right) \leqq 0$ 이므로

$$
\begin{aligned}
f\left(-\frac{a}{2}\right) & =\frac{a^{2}}{4}-\frac{a^{2}}{2}+b \\
& =b-\frac{a^{2}}{4} \leqq 0
\end{aligned}
$$

그런데 (1)+(2) 에서 $-1<a<1$

$$
\therefore-\frac{1}{2} \leqq-\frac{a}{2} \leqq \frac{1}{2}
$$

$$
f(-1)>0, f(1)>0 \quad f\left(-\frac{a}{2}\right) \leqq 0 \text { 이므로 }
$$
두 근 $\alpha, \beta$ 는
$$
-1<\alpha \leqq-\frac{a}{2} \quad-\frac{a}{2} \leqq \beta<1 \text { 이다. }
$$
∴ 두 근은 모두 1 과 -1 사이에 있어 야 한다.

---

### 3-32. `JM1-03-32`

#### 문제
$x$ 의 이차방정식 $x^{2}+m x+5-m n-n^{2}=0$ 이 정수근을 가질 필요충 분조건은 $|m+2 n|=6$ 임을 보여라.

#### 풀이
$x=\alpha$ ( $\alpha$ 는 정수)를 근으로 갖는다면
$$
\begin{aligned}
& \alpha^{2}+m \alpha+5-m n-n^{2}=0 \\
& (\alpha-n)(\alpha+m+n)=-5 \\
& \therefore\left\{\begin{array}{l}
\alpha-n= \pm 1 \\
\alpha+m+n=\mp 5
\end{array}\right.
\end{aligned}
$$
또는
$$
\begin{aligned}
& \left\{\begin{array}{l}
\alpha-n= \pm 5 \\
\alpha+m+n=\mp 1
\end{array}\right. \\
\therefore & (\alpha+m+n)-(\alpha-n) \\
& =m+2 n \\
& = \pm 6 \\
\therefore & |m+2 n|=6
\end{aligned}
$$

---

### 3-33. `JM1-03-33`

#### 문제
$a, b, c$ 가 모두 1 보다 작은 양수일 때, 다음 부등식을 증명하여라.

(1) $a b+1>a+b$
(2) $a b c+2>a+b+c$

#### 풀이
(1)
$$
\begin{aligned}
& a b+1-(a+b) \\
& =(a-1)(b-1) \\
& a<1, \quad b<1 \text { 이므로 } \\
& (a-1)(b-1)>0 \\
& \therefore a b+1>a+b
\end{aligned}
$$
(2)
$$
\begin{aligned}
a b c+2 & =\{(a b) c+1\}+1 \\
& >(a b+c)+1 \\
& =(a b+1)+c \\
& >(a+b)+c \\
\therefore a b c+2 & >a+b+c
\end{aligned}
$$

---

### 3-34. `JM1-03-34`

#### 문제
$a$ 를 정수, $n$ 을 자연수라고 할 때 방정식 $x^{4}+3 a x^{2}+2 a x-2 \cdot 3^{n}=0$ 이 유리근을 가지면 그것은 정수근임을 보여라.

#### 풀이
$x=\frac{q}{p}(p, q$ 는 서로 소인 정수 $)$ 를 근으 로 갖는다고 하면
$$
\left(\frac{q}{p}\right)^{4}+3 a\left(\frac{q}{p}\right)^{2}+2 a\left(\frac{q}{p}\right)-2 \cdot 3^{n}=0
$$
양변에 $p^{2}$ 를 곱하여 정리하면
$$
\frac{q^{4}}{p^{2}}=2 \cdot 3^{n} p^{2}-2 a p q-3 a q^{2}
$$
우변이 정수이므로 $\frac{q^{4}}{p^{2}}$ 도 정수 그런데 $p, q$ 는 서로 소이므로 $p=1$
∴ 유리수근은 정수근이다.

---

### 3-35. `JM1-03-35`

#### 문제
양수 $x, y$ 에 대하여 다음 부등식이 성립함을 보여라.

$$
x+y+\frac{1}{x y} \geqq 3
$$

#### 풀이
$x+y+\frac{1}{x y} \geqq 3 \sqrt[3]{x y \frac{1}{x y}}=3$
등호가 성립하는 경우는
$x=y=\frac{1}{x y}$ 일 때 이므로
$x^{2} y=x y^{2}=1$ 에서
$$
\begin{aligned}
& x^{2} y-x y^{2}=x y(x-y)=0 \\
& \therefore x=y \\
& x y^{2}=x^{3}=1 \\
& \therefore x=1
\end{aligned}
$$
$\therefore x=y=1$ 일 때 등호가 성립한다.

---

### 3-36. `JM1-03-36`

#### 문제
다음 부등식을 증명하여라.
(1) $a, b, c, p$ 가 양수이고 $a b c=1$ 이면 $(p+a)(p+b)(p+c) \geqq(p+1)^{3}$
(2) $x, y, z$ 가 모두 $p$ 보다 크고, $p, q$ 가 양수일 때,
$$
(x-p)(y-p)(z-p)=q^{3} \text { 이면 } \quad x y z \geqq(p+q)^{3}
$$

#### 풀이
(1)

$$
\begin{aligned}
& (p+a)(p+b)(p+c)-(p+1)^{3} \\
& =p^{3}+(a+b+c) p^{2}+(a b+b c \\
& +c a) p+a b c-\left(p^{3}+3 p^{2}+3 p+1\right) \\
& =(a+b+c-3) p^{2}+(a b+b c+ \\
& c a-3) p
\end{aligned}
$$

그런데

$$
\begin{aligned}
& a+b+c \geqq 3 \sqrt[3]{a b c}=3 \\
& a b+b c+c a \geqq 3 \sqrt[3]{a b \cdot b c \cdot c a}=3
\end{aligned}
$$

이므로

$$
\begin{aligned}
(a+b & +c-3) p^{2} \\
& +(a b+b c+c a-3) p \geqq 0
\end{aligned}
$$

$$
\begin{aligned}
\therefore(p+a)(p+b)(p+c) & \\
& \geqq(p+1)^{3}
\end{aligned}
$$

(2) $(x-p)(y-p)(z-p)=q^{3}$ 에서
$$
\frac{x-p}{q} \cdot \frac{y-p}{q} \cdot \frac{z-p}{q}=1
$$
위의 (1) 의 결과에
$$
\begin{aligned}
& p=\frac{p}{q}, \quad a=\frac{x-p}{q}, \quad b=\frac{y-p}{q}, \\
& c=\frac{z-p}{q}
\end{aligned}
$$
를 대입하면
$$
\begin{aligned}
& \left(\frac{p}{q}+\frac{x-p}{q}\right)\left(\frac{p}{q}+\frac{y-p}{q}\right)\left(\frac{p}{q}+\frac{z-p}{q}\right) \\
& \geqq\left(\frac{p}{q}+1\right)^{3}
\end{aligned}
$$
∴ 양변에 $q^{3}$ 을 곱하면
좌변 $=(p+x-p)(p+y-p)$
$$
\begin{aligned}
& (p+z-p) \\
= & x y z
\end{aligned}
$$
우변 $=(p+q)^{3}$
$\therefore x y z \geqq(p+q)^{3}$

---

### 3-37. `JM1-03-37`

#### 문제
$a, b$ 가 실수이고 $A , B$ 가 양수일 때 다음 방정식이 허근을 갖지 않음을 증명 하여라.

$$
\frac{A}{x-a}+\frac{B}{x-b}=x-1
$$

#### 풀이
( i ) $a \neq b$ 이면
양변에 $(x-a)(x-b)$ 를 곱하여
$$
\begin{aligned}
& A(x-b)+B(x-a) \\
& =(x-1)(x-a)(x-b)
\end{aligned}
$$
$$
\begin{array}{r}
f(x)=(x-1)(x-a)(x-b) \\
-A(x-b)-B(x-a)
\end{array}
$$
라 하면
$$
\begin{aligned}
& f(a)=-A(a-b) \\
& f(b)=-B(b-a)
\end{aligned}
$$
$$
\therefore f(a) f(b)=-AB(a-b)^{2}<0
$$
∴ 방정식 (1)은 $a$ 와 $b$ 사이에서 실근 을 갖는다.
( ii ) $a=b$ 이면
준 방정식은
$\frac{ A + B }{x-a}=x-1$ 이므로
양변에 $(x-a)$ 를 곱하여 정리하면
$$
\begin{aligned}
& (x-a)(x-1)-(A+B) \\
= & x^{2}-(a+1) x+a-(A+B) \\
= & 0 \quad \cdots \cdots \cdots \cdots \cdots \cdots \cdots \cdots \cdots \cdots \cdots \cdots
\end{aligned}
$$
$$
\begin{aligned}
\therefore D & =(a+1)^{2}-4 a+4(A+B) \\
& =(a-1)^{2}+4(A+B)>0
\end{aligned}
$$
( $\because A , B$ 는 양수)
∴ 방정식 (2)는 서로 다른 실근을 갖 는다.
주어진 분수 방정식이 허근을 갖기 위해서는 위의 정방정식 (1) 또는 (2) 가 허근을 가질 때이다.
그런데 위의 (1), (2) 는 모두 실근을 가지므로 준 방정식은 허근을 갖지 않는다.

---

### 3-38. `JM1-03-38`

#### 문제
다음 부등식을 증명하여라.
$$
\frac{1}{2}(|a|+|b|) \leqq M(|a|,|b|) \leqq \sqrt{a^{2}+b^{2}} \leqq|a|+|b|
$$
(단, $M (a, b)$ 는 $a, b$ 중 작지 않은 것을 뜻한다.)

#### 풀이
$|a| \geqq|b|$ 라 하자.

$$
\begin{aligned}
& \frac{1}{2}(|a|+|b|) \\
& \leqq \frac{1}{2}(|a|+|a|) \\
& =M(|a|,|b|) \\
& =\sqrt{|a|^{2}} \leqq \sqrt{|a|^{2}+|b|^{2}} \\
& \quad \leqq \sqrt{|a|^{2}+|b|^{2}+2|a b|} \\
& \quad=\sqrt{(|a|+|b|)^{2}} \\
& \quad=|a|+|b|
\end{aligned}
$$

∴ 준부등식은 성립한다.

---

### 3-39. `JM1-03-39`

#### 문제
서로 다른 네 양수 $a, b, c, d$ 가 다음 관계를 만족할 때 $c, d$ 는 $a$ 와 $b$ 사이 에 있음을 증명하여라.
$$
\sqrt{a}+\sqrt{b}<\sqrt{c}+\sqrt{d}, \quad a+b=c+d
$$

#### 풀이
$$
\begin{aligned}
(\sqrt{a}+\sqrt{b})^{2} & =a+b+2 \sqrt{a b} \\
(\sqrt{c}+\sqrt{d})^{2} & =c+d+2 \sqrt{c d} \\
& =a+b+2 \sqrt{c d}
\end{aligned}
$$

$\sqrt{a}+\sqrt{b}<\sqrt{c}+\sqrt{d}$ 이므로 $\sqrt{a b}<\sqrt{c d}$
즉 $a b<c d$
그런테 $d=a+b-c$ 이므로

$$
\begin{aligned}
& a b<c(a+b-c) \\
& \therefore c^{2}-(a+b) c+a b \\
& =(c-a)(c-b)<0 \\
& \therefore a<c<b \quad \text { or } \quad b<c<a
\end{aligned}
$$

$c=a+b-d$ 이므로
위와 같은 방법으로

$$
a<d<b \text { or } b<d<a
$$

$\therefore c, d$ 는 $a$ 와 $b$ 사이에 있다.

---

### 3-40. `JM1-03-40`

#### 문제
0이 아닌 $n$ 개의 실수 $a_{1}, a_{2}, \cdots, a_{n}$ 이 다음 두 조건을 만족하면, $a_{1}+2 a_{2}+\cdots+n a_{n}>0$ 이 성립함을 증명하여라.
(1) $a_{1} \leqq a_{2} \leqq \cdots \leqq a_{n}$
(2) $a_{1}+a_{2}+\cdots+a_{n}=0$

#### 풀이
$i \leqq j$ 이면 $\quad a_{i} \leqq a_{j}$ 이므로
모든 정수 $i(1 \leqq i \leqq n)$ 에 대하여

$$
\begin{aligned}
& a_{1} \leqq a_{i} \leqq a_{n} \\
& \therefore \quad a_{1}+a_{2}+\cdots+a_{n} \leqq n a_{n} \\
& \quad a_{1}+a_{2}+\cdots+a_{n} \geqq n a_{1} \\
& \therefore n a_{n} \geqq 0, \quad n a_{1} \leqq 0
\end{aligned}
$$

그런데 $a_{i} \neq 0$ 이므로

$$
a_{1}<0, \quad a_{n}>0
$$

또한, $a_{1} \leqq a_{2} \leqq \cdots \leqq a_{n}$ 이므로
어떤 정수 $k$ 에 대하여
$i \leqq k$ 이면 $\quad a_{i}<0$
$i>k$ 이면 $\quad a_{i}>0$
인 $k$ 가 존재한다.
$\therefore A _{i}=a_{i}+a_{i+1}+\cdots+a_{n}$ 이라 하 면

(i) $i \leqq j \leqq k$ 이면
$$
A_{1} \leqq A_{i} \leqq A_{j}
$$
(ii) $i>k$ 이면
$a_{i}>0$ 이므로 $\quad A _{i}>0$

$$
\therefore \begin{aligned}
& a_{1}+2 a_{2}+\cdots+n a_{n} \\
= & \left(a_{1}+a_{2}+\cdots+a_{n}\right)+\left(a_{2}+\cdots+a_{n}\right) \\
& +\cdots+\left(a_{n-1}+a_{n}\right)+a_{n} \\
= & A_{1}+A_{2}+\cdots+A_{n}
\end{aligned}
$$

그런데

$$
\begin{aligned}
& A_{1}=a_{1}+\cdots+a_{n}=0 \\
& A_{1}<A_{2}<\cdots<A_{k} \\
& A_{k+1}>A_{k+2}>A_{n}>0 \text { 이므로 }
\end{aligned}
$$

$i>1$ 이면 $\quad A _{i}>0$

$$
\begin{aligned}
& \therefore A_{1}+A_{2}+\cdots+A_{n}>0 \\
& \therefore a_{1}+2 a_{2}+\cdots+n a_{n}>0
\end{aligned}
$$

---

### 3-41. `JM1-03-41`

#### 문제
$a>2$ 일 때, 임의의 실수 $x$ 에 대하여 $2 x^{2}+4 x+a(a-1)>0$ 임을 보 여라.

#### 풀이
$$
\begin{aligned}
& 2 x^{2}+4 x+a(a-1) \\
& =2\left(x^{2}+2 x+1\right)-2+a(a-1) \\
& =2(x+1)^{2}+(a-2)(a+1)
\end{aligned}
$$
그런데 $a>2$ 이므로
$$
\begin{aligned}
& (a-2)(a+1)>0 \\
& \therefore 2(x+1)^{2}+(a-2)(a+1)>0
\end{aligned}
$$
∴ 임의의 $x$ 에 대하여
$$
2 x^{2}+4 x+a(a-1)>0
$$

---

### 3-42. `JM1-03-42`

#### 문제
정수를 계수로 가지는 $n$ 차 방정식 $a_{0}+a_{1} x+a_{2} x^{2}+\cdots+a_{n} x^{n}=0$ 이 유리수 $\frac{c}{d}\left(c, d\right.$ 는 서로 소인 정수) 을 근으로 갖는다면 $c$ 는 $a_{0}$ 의 약수이고 $d$ 는 $a_{n}$ 의 약수이다. 이를 증명하여라.

#### 풀이
주어진 $n$ 차 방정식이 $\frac{c}{d}$ 를 근으로 가지 므로
$$
\begin{aligned}
& a_{0}+a_{1}\left(\frac{c}{d}\right)+a_{2}\left(\frac{c}{d}\right)^{2}+\cdots+a_{n}\left(\frac{c}{d}\right)^{n} \\
& =0
\end{aligned}
$$
양변에 $d^{n}$ 을 곱하면
$$
\begin{aligned}
& a_{0} d^{n}+a_{1} c d^{n-1}+a_{2} c^{2} d^{n-2}+\cdots+a_{n} c^{n} \\
& =0 \text { (....................................... (1) }
\end{aligned}
$$
$$
\begin{aligned}
& \therefore a_{0} d^{n} \\
& =-\left(a_{1} c d^{n-1}+a_{2} c^{2} d^{n-2}+\cdots+a_{n} c^{n}\right) \\
& =-c\left(a_{1} d^{n-1}+a_{2} c d^{n-3}+\cdots+a_{n} c^{n-1}\right)
\end{aligned}
$$
$\therefore a_{0} d^{n}$ 은 $c$ 의 배수
그런데 $c$ 와 $d$ 는 서로 소이므로 $a_{0}$ 가 $c$ 의 배수이다.
(1) 에서
$$
\begin{aligned}
& a_{n} c^{n} \\
& =-\left(a_{0} d^{n}+a_{1} c d^{n-1}+\cdots+a_{n-1} d c^{n-1}\right) \\
& =-d\left(a_{0} d^{n-1}+a_{1} c d^{n-2}+\cdots+a_{n-1} c^{n-1}\right)
\end{aligned}
$$
$\therefore a_{n} c^{n}$ 은 $d$ 의 배수
$c$ 와 $d$ 는 서로 소이므로 $a_{n}$ 은 $d$ 의 배수

---

### 3-43. `JM1-03-43`

#### 문제
위의 42 번 문제의 결과를 이용하여 다음과 같은 정수 계수의 $n$ 차 방정식이 유 리근을 가지면 그것은 정수근임을 보여라.

$$
x^{n}+a_{1} x^{n-2}+\cdots+a_{n-1} x+a_{n}=0
$$

#### 풀이
준 방정식이 유리수 $\frac{q}{p}(p, q$ 는 서로 소인 정수) 을 근으로 갖는다 하면 $p$ 는 $x^{n}$ 의 계수 1 의 약수이어야 한다.
$$
\therefore p= \pm 1
$$
$\therefore \frac{q}{p}$ 는 정수이다.

---

### 3-44. `JM1-03-44`

#### 문제
유리계수 $n$ 차 방정식 $a_{n} x^{n}+\cdots+a_{1} x+a_{0}=0$ 의 한 근이 $a+\sqrt{b}$ 이면 $a-\sqrt{b}$ 도 근임을 보여라. (단, $a, b$ 는 유리수이고 $\sqrt{b}$ 는 무리수이다.)

#### 풀이
$x=a+\sqrt{b}$ 를 근으로 갖는다면 $x-a=\sqrt{b}$ 에서
양변을 제곱하면
$$
x^{2}-2 a x+a^{2}-b=0
$$
$\therefore x=a+\sqrt{b}$ 는 (1) 의 근이다.
$$
\begin{aligned}
& f(x) \\
& =a_{n} x^{n}+a_{n-1} x^{n-1}+\cdots+a_{1} x+a_{0}
\end{aligned}
$$
라 하면
$$
\begin{aligned}
& f(x) \\
& =\left(x^{2}-2 a x+a^{2}-b\right) Q(x)+p x+q
\end{aligned}
$$
와 같이 쓸 수 있다.
그런데
$f(x)$ 의 계수와 $\left(x^{2}-2 a x+a^{2}-b\right)$ 의 계 수가 모두 유리수이므로
$Q (x)$ 와 $p x+q$ 의 계수도 유리수이다.

$$
\begin{aligned}
\therefore & f(a+\sqrt{b}) \\
& =p(a+\sqrt{b})+q \\
& =(p a+q)+p \sqrt{b}=0
\end{aligned}
$$

( $\because a+\sqrt{b}$ 가 $f(x)=0$ 의 근)

무리수의 상등에서

$$
\begin{aligned}
& p a+q=0, p=0 \\
& \therefore q=0 \\
& \therefore f(x)=\left(x^{2}-2 a x+a^{2}-b\right) Q(x)
\end{aligned}
$$

그런데 $x=a-\sqrt{b}$ 는
$x^{2}-2 a x+a^{2}-b=0$ 의 근이다.

$$
\therefore f(a-\sqrt{b})=0
$$

$\therefore x=a-\sqrt{b}$ 도 준 방정식의 근이 다.

---

### 3-45. `JM1-03-45`

#### 문제
1보다 큰 자연수 $a, b, c$ 를 계수로 가지는 다음의 두 2 차 방정식은 각각 1보 다 큰 자연수를 근으로 가진다. (단, $a, b, c$ 는 서로 소)

$$
\begin{aligned}
& a x^{2}-b x+c=0 \cdots \cdots \cdots(1) \\
& c x^{2}-b x+a=0 \cdots \cdots \cdots(2)
\end{aligned}
$$

이 때 방정식 (1) 과 (2) 의 근은 각각 $c$ 와 $a$ 임을 증명하여라.

#### 풀이
방정식 (1) 과 (2)의 자연수 근을 각각 $m, n$ 이라 하면

$$
\begin{aligned}
& a m^{2}-b m+c=0 \\
& c n^{2}-b n+a=0
\end{aligned}
$$

(2) 에서 양변을 $n^{2}$ 으로 나누면

$$
\begin{aligned}
& c-\frac{b}{n}+\frac{a}{n^{2}} \\
& =a\left(\frac{1}{n}\right)^{2}-b\left(\frac{1}{n}\right)+c=0
\end{aligned}
$$

(1)과 (3)으로부터
$a x^{2}+b x+c=0$ 의 두 근은
$m$ 과 $\frac{1}{n}$ 임을 알 수 있다.
따라서, 근과 계수와의 관계에서

$$
\begin{aligned}
& m+\frac{1}{n}=-\frac{b}{a} \\
& m \cdot \frac{1}{n}=\frac{c}{a}
\end{aligned}
$$

(i) $\frac{m}{n}=\frac{c}{a}$ 에서 $m a=n c$
그런데 $a$ 와 $c$ 는 서로 소인 정수이므 로 $m$ 은 $c$ 의 배수, $n$ 은 $a$ 의 배수이 다.
$\therefore m=c k, n=a l(k, l$ 은 정수 $)$ 라 하면
$$
\begin{aligned}
& m a=a c k \\
& n c=a c l \\
& \therefore a c k=a c l \\
& \therefore k=l
\end{aligned}
$$
(ii )
$$
\begin{aligned}
& m+\frac{1}{n}=\frac{b}{a} \text { 에서 } \\
& (m n+1) a=n b \\
& \therefore a=n(b-m n a)
\end{aligned}
$$
$\therefore a$ 는 $n$ 의 배수
그런데 (i) 에서 $n=a l$ 이므로
$$
\begin{aligned}
& l=1 \\
& \therefore k=1
\end{aligned}
$$

( i ) 과 (ii) 로부터

$$
m=c, \quad n=a
$$

---

### 3-46. `JM1-03-46`

#### 문제
$A =\left\{x \mid x^{2}+n x+p=0\right\}$
$B =\left\{x \mid x^{2}+n x+q=0\right\}$
$C =\{x \mid x=a-b, a \in A, b \in B\}$
에 대하여 $p, q$ 가 정수일 때
집합 C 의 모든 원소의 곱은 0 이거나 완전제곱수이다. 이를 증명하여라.
(단, A, B 의 원조의 수는 각각 2 개씩이다.)

#### 풀이
$A =\{s, t\}, B =\{u, v\}$ 라 하면 $s, t$ 는 $x^{2}+n x+p=0$ 의 두근이고 $u, v$ 는 $x^{2}+n x+q=0$ 의 두근이다.

$$
\therefore \begin{aligned}
& s+t=-n, \quad s t=p \\
& u+v=-n, \quad u v=q
\end{aligned}
$$

$$
\therefore C=\{s-u, s-v, t-u, t-v\}
$$

$$
\begin{aligned}
\therefore & (s-u)(s-v)(t-u)(t-v) \\
= & \left\{s^{2}-(u+v) s+u v\right\} \cdot\left\{t^{2}-\right. \\
& (u+v) t+u v\} \\
= & \left(s^{2}+n s+q\right)\left(t^{2}+n t+q\right)
\end{aligned}
$$

그런데

$$
\begin{aligned}
& s^{2}+n s+p=0, \\
& t^{2}+n t+p=0 \text { 이므로 } \\
& s^{2}+n s=-p, \\
& t^{2}+n t=-p
\end{aligned}
$$

$$
\therefore \begin{aligned}
& \left(s^{2}+n s+q\right)\left(t^{2}+n t+q\right) \\
& =(-p+q)(-p+q) \\
& =(-p+q)^{2}
\end{aligned}
$$

$\therefore C$ 의 모든 원소의 곱은 0 이거나 완전 제곱수이다.

---

### 3-47. `JM1-03-47`

#### 문제
방정식 $x^{4}+\frac{1}{x^{4}}+a\left(x^{3}+\frac{1}{x^{3}}\right)+x^{2}+\frac{1}{x^{2}}=0$ 이 근을 가지기 위해서 는 상수 $a$ 가 적당한 실수 $x$ 에 대하여 $a=x+\frac{1}{x}$ 와 같이 나타낼 수 있어야 한다. 이를 증명하여라.

#### 풀이
$$
\begin{aligned}
& x^{4}+\frac{1}{x^{4}}=\left(x^{2}+\frac{1}{x^{2}}\right)^{2}-2 \\
& \left(x^{2}+\frac{1}{x^{2}}\right)=\left(x+\frac{1}{x}\right)^{2}-2 \\
& x^{3}+\frac{1}{x^{3}}=\left(x+\frac{1}{x}\right)^{3}-3\left(x+\frac{1}{x}\right)
\end{aligned}
$$

이므로

$$
x+\frac{1}{x}=t \text { 라 하면 }
$$

준식 $=\left\{\left(t^{2}-2\right)^{2}-2\right\}+a\left(t^{3}-3 t\right)+$

$$
\begin{aligned}
& \left(t^{2}-2\right) \\
= & t^{4}+a t^{3}-3 t^{2}-3 a t \\
= & t^{3}(t+a)-3 t(t+a) \\
= & t\left(t^{2}-3\right)(t+a) \\
= & 0
\end{aligned}
$$

$t \geqq 2$ or $t \leqq-2$ 이므로 $t\left(t^{2}-3\right) \neq 0$ 이다.
$\therefore t=-a$ 가 근이어야 한다.

$$
\begin{aligned}
& \therefore a \geqq 2 \text { or } a \leqq-2 \\
& \therefore x+\frac{1}{x} \geqq 2 \text { or } x+\frac{1}{x} \leqq-2
\end{aligned}
$$

이므로 적당한 실수 $x$ 에 대하여
$a=x+\frac{1}{x}$ 로 나타낼 수 있다.

---

### 3-48. `JM1-03-48`

#### 문제
다음의 두 실계수 이차방정식이 공통 허근을 가지기 위한 조건은 $a=b=c$ 임을 증명하여라.

$$
\begin{aligned}
& a x^{2}+b x+c=0 \\
& b x^{2}+c x+a=0
\end{aligned}
$$

#### 풀이
두 방정식의 공통 허근을 $\alpha$ 라 하면

$$
\begin{aligned}
& a \alpha^{2}+b \alpha+c=0 \\
& b \alpha^{2}+c \alpha+a=0
\end{aligned}
$$

(1) $\times \alpha-$ ②

$$
a \alpha^{3}-a=a\left(\alpha^{3}-1\right)=0
$$

$a \neq 0$ 이므로 $\quad \alpha^{3}=1$
$\alpha$ 는 허근이므로 $\quad \alpha \neq 1$

$$
\begin{aligned}
& \therefore \alpha^{2}+\alpha+1=0 \\
& \therefore \alpha^{2}=-\alpha-1
\end{aligned}
$$

$$
\therefore \begin{aligned}
& a \alpha^{2}+b \alpha+c \\
& \quad=a(-\alpha-1)+b \alpha+c \\
& \quad=(b-a) \alpha+(c-a) \\
& \quad=0
\end{aligned}
$$

$$
\begin{aligned}
& \therefore b-a=0, \quad c-a=0 \\
& \therefore a=b=c
\end{aligned}
$$

---

### 3-49. `JM1-03-49`

#### 문제
실계수 이차방정식 $x^{2}+a x+b=$ 이 실근 $\alpha$ 를 가지면 부등식 $|\alpha|<|a|+1$ 가 성립함을 보여라. (단, $|a|>|b|$ )

#### 풀이
$$
\begin{aligned}
\alpha & =\frac{-a \pm \sqrt{a^{2}-4 b}}{2} \text { 이므로 } \\
|\alpha| & =\left|\frac{-a \pm \sqrt{a^{2}-4 b}}{2}\right| \\
& \leqq \frac{|a|}{2}+\frac{\sqrt{a^{2}-4 b}}{2} \\
& <\frac{|a|}{2}+\frac{\sqrt{a^{2}+4 a}}{2} \\
& <\frac{|a|}{2}+\frac{\sqrt{a^{2}+4|a|+4}}{2} \\
& =\frac{|a|}{2}+\frac{|a|+2}{2} \\
& =|a|+1
\end{aligned}
$$

$$
\therefore|\alpha|<|a|+1
$$

---

### 3-50. `JM1-03-50`

#### 문제
음이 아넌 임의의 실수 $x, y, z$ 에 대하여 부등식 $a x+b y+c z \geqq 0$ 이 성립 할 필요충분조건은 $a \geqq 0, b \geqq 0, c \geqq 0$ 임을 증명하여라.

#### 풀이
$c<0$ 라 하면 적당한 $x, y$ 에 대하여 $z=\frac{a x+b y}{-c}+1$ 인 $z$ 가 존재하며 이 때

$$
\begin{aligned}
& a x+b y+c z \\
& =a x+b y+c\left(\frac{a x+b y}{-c}+1\right) \\
& =a x+b y-a x-b y+c \\
& =c<0
\end{aligned}
$$

∴ 모순
$\therefore c \geqq 0$ 이어야 한다.
같은방법으로 $a \geqq 0, \quad b \geqq 0$

---

### 3-51. `JM1-03-51`

#### 문제
위의 50 번 문제의 결과를 이용하여 다음을 증명하여라. $x \geqq y \geqq z \geqq 0$ 인 임의의 $x, y, z$ 에 대해서 $a x+b y+c z \geqq 0$ 이기 위한 필요충분조건은 $a \geqq 0, a+b \geqq 0, a+b+c \geqq 0$ 이다.

#### 풀이
$y-z=u, \quad x-y=v$ 라 하면

$$
\begin{aligned}
u & \geqq 0, \quad v \geqq 0 \\
y & =z+u, \\
x & =y+v \\
& =z+u+v
\end{aligned}
$$

$$
\therefore \begin{aligned}
& a x+b y+c z \\
& \quad=a(z+u+v)+b(z+u)+c z \\
& \quad=(a+b+c) z+(a+b) u+a v \geqq 0
\end{aligned}
$$

$z \geqq 0, \quad u \geqq 0, \quad v \geqq 0$ 이므로

$$
a+b+c \geqq 0, \quad a+b \geqq 0, \quad a \geqq 0
$$

이어야 한다.
$\therefore a x+b y+c z \geqq 0$ 일 필요충분 조 건은

$$
\begin{aligned}
& a+b+c \geqq 0, \\
& a+b \geqq 0, \\
& a \geqq 0
\end{aligned}
$$

---

## 4. 도형의 방정식 (42문항)

### 4-1. `JM1-04-01`

#### 문제
직사각형 ABCD 가 있다. 임의의 점 $p$ 에 대하여, 다음 등식이 성립함을 보여라.

$$
\overline{PA^{2}}+\overline{PC^{2}}=\overline{PB^{2}}+\overline{PD^{2}}
$$

#### 풀이
직사각형 ABCD 의 대각선 $AC , BD$ 의 교점을 M 이라 하면 M 은 선분 $\overline{ AC }$ 와 $\overline{ BD }$ 의 중점이다.
$\therefore \triangle PAC$ 와 $\triangle PBD$ 에 대하여 Pappus 의 중선 정리에 의하여
$$
\begin{aligned}
& \overline{PA}^{2}+\overline{PC}^{2}=2\left(\overline{AM}^{2}+\overline{PM}^{2}\right) \\
& \overline{PB}^{2}+\overline{PD}^{2}=2\left(\overline{BM}^{2}+\overline{PM}^{2}\right)
\end{aligned}
$$
그런데 직사각형의 대각선은 서로 다른 것을 2등분하므로 $\quad \overline{ AM }=\overline{ BM }$
$$
\therefore \overline{PA}^{2}+\overline{PC}^{2}=\overline{PB}^{2}+\overline{PD}^{2}
$$
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/%EC%A6%9D%EB%AA%85%EC%88%98%ED%95%99_%EC%9D%BC%EB%B0%98%EC%88%98%ED%95%99/1797042682105_img_011.jpg)

---

### 4-2. `JM1-04-02`

#### 문제
$\triangle ABC$ 의 변 BC 를 $1: 2$ 로 내분하는 점을 D 라 하면, 다음 등식이 성립함을 보여 라.

$$
2 \overline{AB^{2}}+\overline{AC^{2}}+3\left(\overline{AD^{2}}+2 \overline{BD^{2}}\right)
$$

#### 풀이
선분 $\overline{ CD }$ 의 중점을 E 라 하면 D 는 선분 $\overline{ BE }$ 의 중점이므로
$\triangle ABE$ 에서
$$
\overline{AB}^{2}+\overline{AE}^{2}=2\left(\overline{AD}^{2}+\overline{BD}^{2}\right)
$$
E 는 선분 CD 의 중점이므로
$$
\begin{aligned}
\overline{AD}^{2}+\overline{AC}^{2} & =2\left(\overline{AE}^{2}+\overline{CE}^{2}\right) \\
& =2\left(\overline{AE^{2}}+\overline{BD}^{2}\right) \\
& (\because \overline{BD}=\overline{CE})
\end{aligned}
$$
(1) × 2 + ② 에서
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/%EC%A6%9D%EB%AA%85%EC%88%98%ED%95%99_%EC%9D%BC%EB%B0%98%EC%88%98%ED%95%99/1797042682105_img_012.jpg)
$$
\begin{aligned}
& 2\left(\overline{AB}^{2}+\overline{AE}^{2}\right) \\
& +\overline{AD}^{2}+\overline{AC}^{2} \\
& =2\left(2 \overline{AD}^{2}+\right. \\
& \left.\overline{AE}^{2}+3 \overline{BD}^{2}\right)
\end{aligned}
$$
$$
\begin{aligned}
\therefore 2 \overline{AB}^{2}+\overline{AC}^{2} & =3 \overline{AD}^{2}+6 \overline{BD}^{2} \\
& =3\left(\overline{AD}^{2}+2 \overline{BD}^{2}\right)
\end{aligned}
$$

---

### 4-3. `JM1-04-03`

#### 문제
삼각형 ABC 에서 변 BC 의 중점을 M 이라 할 때 다음 등식을 증명하여라.

$$
\overline{AB^{2}}+\overline{AC^{2}}=2\left(\overline{AM^{2}}+\overline{BM^{2}}\right)
$$

#### 풀이
A 에서 변 $\overline{ BC }$ 에 내린 수선의 발을 D 라 하면 $\triangle ABD$ 와 $\triangle ADC$ 는 직각 삼각형이 므로
$$
\begin{aligned}
\overline{AB}^{2} & =\overline{AD}^{2}+\overline{BD}^{2} \\
& =\overline{AD}^{2}+(\overline{BM}+\overline{MD})^{2} \\
\overline{AC}^{2} & =\overline{AD}^{2}+\overline{CD}^{2} \\
& =\overline{AD}^{2}+(\overline{CM}-\overline{MD})^{2} \\
& =\overline{AD}^{2}+(\overline{BM}-\overline{MD})^{2} \\
& \quad(\because \overline{CM}=\overline{BM})
\end{aligned}
$$
① + ② 에서
$$
\overline{AB}^{2}+\overline{AC}^{2}=2\left(\overline{AD}^{2}+\overline{BM}^{2}+\overline{MD}^{2}\right)
$$
그런데 $\triangle AMD$ 에서
$\overline{ AM }^{2}=\overline{ AD }^{2}+\overline{ MD }^{2}$ 이므로
$$
\overline{AB}^{2}+\overline{AC}^{2}=2\left(\overline{AD}^{2}+\overline{AM}^{2}\right)
$$
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/%EC%A6%9D%EB%AA%85%EC%88%98%ED%95%99_%EC%9D%BC%EB%B0%98%EC%88%98%ED%95%99/1797042682105_img_013.jpg)

(별해)
$\angle AMB =\theta$ 라 하면

$$
\angle AMC=\pi-\theta
$$

$\therefore \triangle ABM$ 과 $\triangle AMC$ 에서 cosine 법칙 에 의해

$$
\begin{aligned}
& \overline{AB}^{2}=\overline{AM}^{2}+\overline{BM}^{2}-2 \overline{AM} \cdot \overline{BM} \cos \theta \\
& \overline{AC}^{2} \\
= & \overline{AM}^{2}+\overline{CM}^{2}-2 \overline{AM} \cdot \overline{CM} \cos (\pi-\theta) \\
= & \overline{AM}^{2}+\overline{BM}^{2}+2 \overline{AM} \cdot \overline{BM} \cos \theta \\
& \quad(\because \overline{BM}=\overline{CM}, \cos (\pi-\theta)=-\cos \theta)
\end{aligned}
$$

$$
\therefore \overline{AB}^{2}+\overline{AC}^{2}=2\left(\overline{AM}^{2}+\overline{BM}^{2}\right)
$$

![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/%EC%A6%9D%EB%AA%85%EC%88%98%ED%95%99_%EC%9D%BC%EB%B0%98%EC%88%98%ED%95%99/1797042682105_img_014.jpg)

---

### 4-4. `JM1-04-04`

#### 문제
삼각형 ABC 의 세 변 $BC , CA , AB$ 를 $m: n$ 으로 내분하는 점을 각각 $D , E , F$ 라 할 때, 삼각형 DEF 의 무게중심은 삼각형 ABC 의 무게중심과 일치함을 보여 라.

#### 풀이
꼭지점 $A , B , C$ 의 좌표를 각각
$\left(x_{1}, y_{1}\right),\left(x_{2}, y_{2}\right),\left(x_{3}, y_{3}\right)$
$D , E , F$ 의 좌표를 각각
$\left(x_{4}, y_{4}\right),\left(x_{5}, y_{5}\right),\left(x_{6}, y_{6}\right)$ 라 하자.
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/%EC%A6%9D%EB%AA%85%EC%88%98%ED%95%99_%EC%9D%BC%EB%B0%98%EC%88%98%ED%95%99/1797042682105_img_015.jpg)
$\triangle ABC$ 의 무게중심을 G
$\triangle DEF$ 의 무게중심을 $G ^{\prime}$ 이라 하면
$G , G ^{\prime}$ 의 좌표는 각각
$G \left(\frac{x_{1}+x_{2}+x_{3}}{3}, \frac{y_{1}+y_{2}+y_{3}}{3}\right)$,
$G ^{\prime}\left(\frac{x_{4}+x_{5}+x_{6}}{3}, \frac{y_{4}+y_{5}+y_{6}}{3}\right)$
그런데
$$
\begin{aligned}
& \left(x_{4}, y_{4}\right)=\left(\frac{m x_{3}+n x_{2}}{m+n}, \frac{m y_{3}+n y_{2}}{m+n}\right) \\
& \left(x_{5}, y_{5}\right)=\left(\frac{m x_{1}+n x_{3}}{m+n}, \frac{m y_{1}+n y_{3}}{m+n}\right) \\
& \left(x_{6}, y_{6}\right)=\left(\frac{m x_{2}+n x_{1}}{m+n}, \frac{m y_{2}+n y_{1}}{m+n}\right)
\end{aligned}
$$

이므로

$$
\begin{aligned}
& \frac{x_{4}+x_{5}+x_{6}}{3} \\
& =\frac{m\left(x_{1}+x_{2}+x_{3}\right)+n\left(x_{1}+x_{2}+x_{3}\right)}{3(m+n)} \\
& =\frac{x_{1}+x_{2}+x_{3}}{3} \\
& \frac{y_{4}+y_{5}+y_{6}}{3} \\
& =\frac{m\left(y_{1}+y_{2}+y_{3}\right)+n\left(y_{1}+y_{2}+y_{3}\right)}{3(m+n)} \\
& =\frac{y_{1}+y_{2}+y_{3}}{3} \\
& \therefore G=G^{\prime}
\end{aligned}
$$

---

### 4-5. `JM1-04-05`

#### 문제
좌표평면상의 두 점 $A \left(x_{1}, y_{1}\right), B \left(x_{2}, y_{2}\right)\left(x_{1} \neq x_{2}, y_{1} \neq y_{2}\right)$ 를 지나는 직선의 방정식은 다음과 같이 표시됨을 보여라.

$$
y-y_{1}=\frac{y_{2}-y_{1}}{x_{2}-x_{1}}\left(x-x_{1}\right)
$$

#### 풀이
직선 $\overline{ AB }$ 위의 임의의 점 P 의 좌표를 $(x, y)$ 라 하면
$\triangle ABB ^{\prime}$ 와 $\triangle APP ^{\prime}$ 는 닮은꼴이므로
$$
\begin{aligned}
& \overline{AB}^{\prime}: \overline{AP}^{\prime}=\overline{BB}^{\prime}: \overline{PP}^{\prime} \\
& \therefore\left(x_{2}-x_{1}\right):\left(x-x_{1}\right) \\
& \quad=\left(y_{2}-y_{1}\right):\left(y-y_{1}\right) \\
& \therefore\left(x_{2}-x_{1}\right)\left(y-y_{1}\right)=\left(y_{2}-y_{1}\right)\left(x-x_{1}\right) \\
& \therefore y-y_{1}=\frac{y_{2}-y_{1}}{x_{2}-x_{1}}\left(x-x_{1}\right)
\end{aligned}
$$
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/%EC%A6%9D%EB%AA%85%EC%88%98%ED%95%99_%EC%9D%BC%EB%B0%98%EC%88%98%ED%95%99/1797042682105_img_016.jpg)
(별해)
직선 $\overline{ AB }$ 위의 임의의 적 $P ( x , y )$ 는 적당한 실수 $t$ 에 대해서 선분 AB 를 $(1-t)$ 로 내분하거나 외분하는 점이므로
$$
\begin{aligned}
& (x, y) \\
& =\left(\frac{t x_{2}+(1-t) x_{1}}{t+(1-t)}, \quad \frac{t y_{2}+(1-t) y_{1}}{t+(1-t)}\right)
\end{aligned}
$$
이다.
$$
\begin{aligned}
\therefore x & =t x_{2}+(1-t) x_{1} \\
y & =t y_{2}+(1-t) y_{1}
\end{aligned}
$$
(1) 에서 $t=\frac{x-x_{1}}{x_{2}-x_{1}}$
(2) 에서 $t=\frac{y-y_{1}}{y_{2}-y_{1}}$
$$
\begin{aligned}
& \therefore \frac{y-y_{1}}{y_{2}-y_{1}}=\frac{x-x_{1}}{x_{2}-x_{1}} \\
& \therefore y-y_{1}=\frac{y_{2}-y_{1}}{x_{2}-x_{1}}\left(x-x_{1}\right)
\end{aligned}
$$

---

### 4-6. `JM1-04-06`

#### 문제
삼각형 ABC 의 세 꼭지점에서 대변 또는 그 연장선에 그은 세 수선은 한 점에서 만남을 보여라.

#### 풀이
$B , C$ 를 지나는 직선을 $x$ 축, A 를 지나 $x$ 축에 수직인 직선을 $y$ 축으로 하는 직교좌 표를 설정하였을 때의 좌표를 각각 $A (0, a), B (b, 0), C (c, 0)$ 라 하자.
꼭지점 $B , C$ 에서 변 $\overline{ CA }$ 와 $\overline{ AB }$ 에 내린 수선의 발을 각각 D, E라 하면 직선 $\overline{ BD }$ 와 $\overline{ CE }$ 가 $y$ 축 위에서 만남을 보 이면 된다.
직선 $\overline{ AB }$ 와 $\overline{ AC }$ 의 기울기는 각각 $-\frac{a}{b},-\frac{a}{c}$ 이므로 $\overline{ BD }$ 와 $\overline{ CE }$ 의 기울기는 $\frac{c}{a}$ 와 $\frac{b}{a}$ 이다.

따라서,
$\overline{ BD }: y=\frac{c}{a}(x-b)=\frac{c}{a} x-\frac{b c}{a}$
$\overline{ CE }: y=\frac{b}{a}(x-c)=\frac{b}{a} x-\frac{b c}{a}$
$\therefore \overline{ BD }$ 와 $\overline{ CE }$ 의 $y$ 절편은 모두 $-\frac{b c}{a}$ 이 므로 두 직선은 $y$ 축 위에서 만난다.
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/%EC%A6%9D%EB%AA%85%EC%88%98%ED%95%99_%EC%9D%BC%EB%B0%98%EC%88%98%ED%95%99/1797042682105_img_017.jpg)

---

### 4-7. `JM1-04-07`

#### 문제
점 $\left(x_{1}, y_{1}\right)$ 을 지나, 직선 $a x+b y+c=0$ 에 평행한 직선의 방정식은 $a\left(x-x_{1}\right)+b\left(y-y_{1}\right)=0$ 임을 중명하여라.

#### 풀이
점 $\left(x_{1}, y_{1}\right)$ 을 지나 기울기 $m$ 인 직선은
$$
y-y_{1}=m\left(x-x_{1}\right)
$$
그런데 직선 $a x+b y+c=0$ 의 기울 기는 $-\frac{a}{b}$ 이므로
$$
\begin{aligned}
& m=-\frac{a}{b} \\
& \therefore y-y_{1}=-\frac{a}{b}\left(x-x_{1}\right) \\
& \therefore a\left(x-x_{1}\right)+b\left(y-y_{1}\right)=0
\end{aligned}
$$
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/%EC%A6%9D%EB%AA%85%EC%88%98%ED%95%99_%EC%9D%BC%EB%B0%98%EC%88%98%ED%95%99/1797042682105_img_018.jpg)
(벌해)
점 $A \left(x_{1}, y_{1}\right)$ 을 지나
$a x+b y+c=0$ 에 평행인 직선을 $l$ 이 라 하면
직선 $l$ 위의 임의의 점 $P (x, y)$ 에 대해서 $\overline{ AP }$ 의 기울기 $m$ 은
$a x+b y+c=0$ 의 기울기와 같다.
$$
\begin{aligned}
& \therefore m=\frac{y-y_{1}}{x-x_{1}}=-\frac{a}{b} \\
& \therefore a\left(x-x_{1}\right)+b\left(y-y_{1}\right)=0
\end{aligned}
$$

---

### 4-8. `JM1-04-08`

#### 문제
두 직선 $y=m_{1} x+n_{1}$ 과 $y=m_{2} x+n_{2}$ 가 직교할 조건은 $m_{1} m_{2}=-1$ 임을 보여라.

#### 풀이
두 직선을 원점을 지나도록 평행이동하였 을 때의 직선을
$$
l_{1}: y=m_{1} x
$$
$l_{2}: y=m_{2} x$ 라 하자.
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/%EC%A6%9D%EB%AA%85%EC%88%98%ED%95%99_%EC%9D%BC%EB%B0%98%EC%88%98%ED%95%99/1797042682105_img_019.jpg)
직선 $l_{1}, l_{2}$ 가 직선 $x=1$ 과 만나는 점을 각각 $P , Q$ 라 하면
$P , Q$ 의 좌표는 $\left(1, m_{1}\right),\left(1, m_{2}\right)$ 이다.
그림에서 $\triangle OMP$ 와 • $\triangle OMQ$ 는 닮은꼴 이므로
$$
\overline{OM}: \overline{MP}=\overline{QM}: \overline{MP}
$$

$$
\begin{aligned}
& \therefore 1:\left(m_{1}-0\right)=\left(0-m_{2}\right): 1 \\
& \therefore m_{1} m_{2}=-1
\end{aligned}
$$

(별해)
두 직선의 교점을 P .

$$
y=m_{1} x+n_{1} \text { 과 } y=m_{2} x+n_{2} \text { 가 }
$$

$x$ 축과 만나는 점을 각각 $A , B$ 라 하 고 P 에서 $x$ 축에 내린 수선의 발을 M 이라 하자.
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/%EC%A6%9D%EB%AA%85%EC%88%98%ED%95%99_%EC%9D%BC%EB%B0%98%EC%88%98%ED%95%99/1797042682105_img_020.jpg)

$$
\begin{aligned}
& m_{1}=\frac{MP}{AM}, \quad m_{2}=-\frac{MP}{BM} \\
& \begin{aligned}
\therefore MP & =m_{1} AM \\
& =-m_{2} BM
\end{aligned} \\
& \therefore \cdots \cdots \cdots
\end{aligned}
$$

또한, $\triangle AMP$ 와 $\triangle PMB$ 는 닮은꼴 이므로

$$
\begin{aligned}
& AM: MP=MP: BM \\
& \therefore MP^{2}=AM \cdot BM
\end{aligned}
$$

(1) 과 (2)에서

$$
\begin{aligned}
MP^{2} & =AM \cdot BM \\
& =-m_{1} m_{2} AM \cdot BM
\end{aligned}
$$

양변을 AM ⋅ BM 으로 나누면

$$
m_{1} m_{2}=-1
$$

---

### 4-9. `JM1-04-09`

#### 문제
좌표평면 위의 두 점 $A \left(x_{1}, y_{1}\right), B \left(x_{2}, y_{2}\right)$ 에 대하여 $\overline{ AP }: \overline{ BP }=m: n$ 을 만 족하는 점 $p$ 의 자취는 $\overline{ AB }$ 를 $m: n$ 으로 내분하는 점과 외분하는 점을 지름의 양 끝으로 하는 원임을 보여라.

#### 풀이
P 의 좌표를 $(x, y)$ 라 하면

$$
\begin{aligned}
& \overline{AP}: \overline{BP}=m: n \text { 이므로 } \\
& \sqrt{\left(x-x_{1}\right)^{2}+\left(y-y_{1}\right)^{2}}: \sqrt{\left(x-x_{2}\right)^{2}+\left(y-y_{2}\right)^{2}} \\
& =m: n \\
& \therefore m \sqrt{\left(x-x_{2}\right)^{2} \mid\left(y-y_{2}\right)^{2}} \\
& \quad=n \sqrt{\left(x-x_{1}\right)^{2} \mid\left(y-y_{1}\right)^{2}} \\
& \therefore m^{2}\left\{\left(x-x_{2}\right)^{2}+\left(y-y_{2}\right)^{2}\right\} \\
& \quad=n^{2}\left\{\left(x-x_{1}\right)^{2}+\left(y-y_{1}\right)^{2}\right\}
\end{aligned}
$$

이 식을 $x, y$ 에 관하여 정리하변

$$
\begin{aligned}
& \left(m^{2}-n^{2}\right) x^{2}-2\left(m^{2} x_{2}-n^{2} x_{1}\right) x \\
& -n^{2} x_{1}^{2}+\left(m^{2} x_{2}^{2}-n^{2}\right) y^{2}-2\left(m^{2} y_{2}-\right. \\
& \left.n^{2} y_{1}\right) y+m^{2} y_{2}^{2}-n^{2} y_{1}^{2} \\
& =\left\{(m+n) x-\left(m x_{2}+n x_{1}\right)\right\} \times\{(m-n) x \\
& \left.-\left(m x_{2}-n x_{1}\right)\right\}+\left\{(m+n) y-\left(m y_{2}+\right.\right. \\
& \left.\left.n y_{1}\right)\right\} \times\left\{(m-n) y-\left(m y_{2}-n y_{1}\right)\right\} \\
& =0
\end{aligned}
$$

양변을 $(m+n)(m-n)$ 으로 나누면

$$
\begin{aligned}
& \left(x-\frac{m x_{2}+n x_{1}}{m+n}\right)\left(x-\frac{m x_{2}-n x_{1}}{m-n}\right) \\
& \quad-\left(y-\frac{m y_{2}+n y_{1}}{m+n}\right)\left(y-\frac{m y_{2}-n y_{1}}{m-n}\right) \\
& =0
\end{aligned}
$$

∴ P 의 자취는 두점

$$
\begin{array}{ll}
A^{\prime}\left(\frac{m x_{2}+n x_{1}}{m-n},\right. & \left.\frac{m y_{2}+n y_{1}}{m+n}\right) \\
B^{\prime}\left(\frac{m x_{2}-n x_{1}}{m-n},\right. & \left.\frac{m y_{2}-n y_{1}}{m-n}\right)
\end{array}
$$

을 지름의 양 끝으로 하는 원이 된다.

그런데 $A ^{\prime}, B ^{\prime}$ 는 각각 AB 를 $m: n$ 으 로 내분, 외분하는 점이다.

---

### 4-10. `JM1-04-10`

#### 문제
원 $(x-a)^{2}+(y-b)^{2}=r^{2}$ 위의 한 점 $\left(x_{1}, y_{1}\right)$ 에서의 접선의 방정식은 $\left(x_{1}-a\right)(x-a)+\left(y_{1}-b\right)(y-b)=r^{2}$ 임을 보여라.

#### 풀이
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/%EC%A6%9D%EB%AA%85%EC%88%98%ED%95%99_%EC%9D%BC%EB%B0%98%EC%88%98%ED%95%99/1797042682105_img_021.jpg)
원위의 한 점 $P \left(x_{1}, y_{1}\right)$ 에서의 접선의 기울기를 $m$ 이라 하면 접선은
$$
y-y_{1}=m\left(x-x_{1}\right)
$$
그런데 주어진 원의 중심을 $C (a, b)$ 라 할 때 직선 $\overline{ CP }$ 의 기울기는
$m^{\prime}=\frac{y_{1}-b}{x_{1}-a}$ 이고
접선과 $\overline{ CP }$ 는 수직이므로
$$
\begin{aligned}
& m m^{\prime}=-1 \\
& \therefore m=-\frac{1}{m^{\prime}}=-\frac{x_{1}-a}{y_{1}-b}
\end{aligned}
$$
이를 식 (1)에 대입하면
$$
\begin{aligned}
& y-y_{1}=-\frac{x_{1}-a}{y_{1}-b}\left(x-x_{1}\right) \\
& \therefore\left(y_{1}-b\right)\left(y-y_{1}\right) \\
& \quad=-\left(x_{1}-a\right)\left(x-x_{1}\right) .
\end{aligned}
$$
그런데
$$
\begin{aligned}
y-y_{1} & =y-b+b-y_{1} \\
& =(y-b)-\left(y_{1}-b\right) \\
x-x_{1} & =x-a+a-x_{1} \\
& =(x-a)-\left(x_{1}-a\right)
\end{aligned}
$$
이므로 (2)에 대입하여 정리하면
$$
\begin{aligned}
& \left(y_{1}-b\right)(y-b)+\left(x_{1}-a\right)(x-a) \\
& =\left(x_{1}-a\right)^{2}+\left(y_{1}-b\right)^{2}
\end{aligned}
$$
한편 $P \left(x_{1}, y_{1}\right)$ 은 원주상의 점이므로
$$
\left(x_{1}-a\right)^{2}+\left(y_{1}-b\right)^{2}=r^{2}
$$
$$
\therefore\left(x_{1}-a\right)(x-a)+\left(y_{1}-b\right)(y-b)=r^{2}
$$

---

### 4-11. `JM1-04-11`

#### 문제
$x^{2}+y^{2}=r^{2}$ 밖의 한 점 $\left(x_{0}, y_{0}\right)$ 에서 그은 두 접선을 지나는 직선은 $x_{0} x+y_{0} y=r^{2}$ 임을 보여라.

#### 풀이
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/%EC%A6%9D%EB%AA%85%EC%88%98%ED%95%99_%EC%9D%BC%EB%B0%98%EC%88%98%ED%95%99/1797042682105_img_022.jpg)
두 접점을 $P \left(x_{1}, y_{1}\right), Q \left(x_{2}, y_{2}\right)$ 라 하면 $P , Q$ 에서의 접선 $l_{1}, l_{2}$ 는 각각
$$
\begin{aligned}
& l_{1}: x_{1} x+y_{1} y=r^{2} \\
& l_{2}: x_{2} x+y_{2} y=r^{2} \text { 이다. }
\end{aligned}
$$
그런데
$l_{1}, l_{2}$ 는 모두 점 $\left(x_{0}, y_{0}\right)$ 를 지나므로
$$
\begin{aligned}
& x_{1} x_{0}+y_{1} y_{0}=r^{2} \\
& x_{2} x_{0}+y_{2} y_{0}=r^{2}
\end{aligned}
$$
식 (1), (2) 는 두점 $P \left(x_{1}, y_{1}\right), Q \left(x_{2}, y_{2}\right)$ 가 직선 $x_{0} x+y_{0} y=r^{2}$ 위에 있음을 보여 주고 있다.
$\therefore P , Q$ 를 지나는 직선은
$$
x_{0} x+y_{0} y=r^{2}
$$

---

### 4-12. `JM1-04-12`

#### 문제
직선 밖의 점 $P \left(x_{1}, y_{1}\right)$ 에서 직선 $a x+b y+c=0$ 에 이르는 거리가 $\frac{\left|a x_{1}+b y_{1}+c\right|}{\sqrt{a^{2}+b^{2}}}$ 임을 보여라.

#### 풀이
준 직선을 $l$ 이라 하고 점 $P \left(x_{1}, y_{1}\right)$ 에서 직선 $l$ 에 내린 수선의 발을 $H \left(x_{2}, y_{2}\right)$ 라 하자.

![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/%EC%A6%9D%EB%AA%85%EC%88%98%ED%95%99_%EC%9D%BC%EB%B0%98%EC%88%98%ED%95%99/1797042682105_img_023.jpg)
직선 PH 의 방정식은

$$
y-y_{2}=\frac{y_{2}-y_{1}}{x_{2}-x_{1}}\left(x-x_{1}\right)
$$

이 직선은 $l$ 과 수직이므로

$$
\frac{y_{2}-y_{1}}{x_{2}-x_{1}} \times\left(-\frac{a}{b}\right)=-1
$$

$\therefore \frac{y_{2}-y_{1}}{b}=\frac{x_{2}-x_{1}}{a}=t$ 라 하면

$$
\begin{aligned}
& y_{2}-y_{1}=b t \\
& x_{2}-x_{1}=a t
\end{aligned}
$$

그런데 $H \left(x_{2}, y_{2}\right)$ 는 $l$ 위의 점이므로

$$
\begin{aligned}
& a x_{2}+b y_{2}+c \\
& =a\left(x_{1}+a t\right)+b\left(y_{1}+b t\right)+c \\
& =0
\end{aligned}
$$

$$
\therefore t=\frac{-\left(a x_{1}+b y_{1}+c\right)}{a^{2}+b^{2}}
$$

$$
\begin{aligned}
\therefore \overline{PH}^{2} & =\left(x_{2}-x_{1}\right)^{2}+\left(y_{2}-y_{1}\right)^{2} \\
& =a^{2} t^{2}+b^{2} t^{2} \\
& =\left(a^{2}+b^{2}\right) t^{2} \\
& =\left(a^{2}+b^{2}\right) \times \frac{\left(a x_{1}+b y_{1}+c\right)^{2}}{\left(a^{2}+b^{2}\right)^{2}} \\
& =\frac{\left(a x_{1}+b y_{1}+c\right)^{2}}{a^{2}+b^{2}}
\end{aligned}
$$

$$
\therefore \overline{PH}=\frac{\left|a x_{1}+b y_{1}+c\right|}{\sqrt{a^{2}+b^{2}}}
$$

---

### 4-13. `JM1-04-13`

#### 문제
초점 F 인 포물선 위의 임의의 점 P 를 지나는 접선이 포물선의 축과 만나는 점 을 T라 할 때 $FP = FT$ 임을 보여라.

#### 풀이
포물선의 축을 $x$ 축으로 하고, 꼭지점을 지나 $x$ 축에 수직인 직선을 $y$ 축으로 하는 직교 좌표를 설정하여 촛점을 $F (p, 0)$ 라 하면 포물선의 방정식은
$y^{2}=4 p x$ 이다.
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/%EC%A6%9D%EB%AA%85%EC%88%98%ED%95%99_%EC%9D%BC%EB%B0%98%EC%88%98%ED%95%99/1797042682105_img_024.jpg)
포물선 위의 점 P 의 좌표를 $\left(x_{1}, y_{1}\right)$ 이라 하면 P 에서의 접선은

$$
y_{1} y=2 p\left(x+x_{1}\right)
$$

∴ P 를 지나 접선에 수직인 직선은

$$
y=-\frac{y_{1}}{2 p}\left(x-x_{1}\right)+y_{1}
$$

접선이 $x$ 축과 만나는 점을 T , 접선에 수 직인 직선이 $x$ 축과 만나는 점을 Q 라 하 면 (1), (2) 로 부터

$$
T\left(-x_{1}, 0\right), \quad Q\left(x_{1}+2 p, 0\right)
$$

그리고
$\frac{\left(-x_{1}\right)+\left(x_{1}+2 p\right)}{2}=p$ 이므로 촛점 F 는 선분 $\overline{ TQ }$ 의 중점이다.

그런데 $\triangle TPQ$ 에서
$\angle TPQ =\angle R$ 이므로
F 는 $\triangle TPQ$ 의 외접원의 중심이다.

$$
\therefore FP=FT
$$

---

### 4-14. `JM1-04-14`

#### 문제
포물선 $y^{2}=4 p x(p>0)$ 위의 임의의 점 $p$ 를 지나 $x$ 축에 평행한 직선을 PX , 초점 F 를 이은 직선을 PF , 또 점 P 를 지나는 접선을 $TT ^{\prime}$ 라 하면 $\angle TPF =\angle XPT ^{\prime}$ 가 성립함을 보여라.

#### 풀이
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/%EC%A6%9D%EB%AA%85%EC%88%98%ED%95%99_%EC%9D%BC%EB%B0%98%EC%88%98%ED%95%99/1797042682105_img_025.jpg)
P 에서 접선 $TT ^{\prime}$ 에 수직인 직선이 $x$ 축과 만나는 점을 Q 라 하면

위 13번 문제와 동일한 방법으로 촛점 F 는 $\triangle PTQ$ 의 외심이 된다.

$$
\therefore \angle PTF=\angle TPF
$$

그런데 직선 PX 는 TQ 와 평행하므로

$$
\begin{aligned}
& \angle XPT^{\prime}=\angle PTF \\
& \therefore \angle TPF=\angle XPT^{\prime}
\end{aligned}
$$

또한, $\angle T ^{\prime} PF =\pi-\angle TPF$

$$
\begin{aligned}
& \angle XPT=\pi-\angle XPT^{\prime} \\
\therefore \quad \angle T^{\prime} PF & =\angle XPT
\end{aligned}
$$

따라서 $T$ 와 $T^{\prime}$ 의 위치에 관계없이

$$
\angle TPF=\angle XPT
$$

---

### 4-15. `JM1-04-15`

#### 문제
$A , B$ 는 V 를 꼭지점으로 하는 포물선 위의 임의의 두점이라 하고 $l$ 은 점 V 를 지나 포물선의 축에 수직인 직선이라 한다.
그리고, 점 R은 점 V와 B를 지나는 직선과 점 A를 지나 포물선의 축에 평행 한 직선이 만나는 교점이며, 점 S 는 $A , B$ 를 지나는 직선이 포물선의 축과 만나 는 점이고 점 T 는 A 에서 포물선에의 접선이 직선 $l$ 과 만나는 점이다.
이 때, 점 $R , S , T$ 는 일직선상의 점임을 보여라.

#### 풀이
직선 $l$ 을 $y$ 축, 포물선의 축을 $x$ 축으로 하고 초점 F 의 좌표를 $(p, 0)$ 로 하는 직 교좌표를 설정하면 포물선의 방정식은
$y^{2}=4 p x$ 이 된다.
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/%EC%A6%9D%EB%AA%85%EC%88%98%ED%95%99_%EC%9D%BC%EB%B0%98%EC%88%98%ED%95%99/1797042682105_img_026.jpg)
또한, $A , B$ 의 좌표를 각각 $\left(x_{1}, y_{1}\right)$, $\left(x_{2}, y_{2}\right)$ 라 하면

$$
\begin{aligned}
& VB: y=\frac{y_{2}}{x_{2}} x \\
& AB: y-y_{1}=\frac{y_{2}-y_{1}}{x_{2}-x_{1}}\left(x-x_{1}\right) \\
& AR: y=y_{1}
\end{aligned}
$$

A 에서의 접선

$$
y_{1} y=2 p\left(x+x_{1}\right)
$$

S 는 AB 의 $x$ 절편이므로 (2)에서

$$
\begin{aligned}
x & =\frac{-y_{1}\left(x_{2}-x_{1}\right)}{y_{2}-y_{1}}+x_{1} \\
& =\frac{x_{1} y_{2}-y_{1} x_{2}}{y_{2}-y_{1}} \\
& =\frac{y_{1}^{2} y_{2}-y_{1} y_{2}^{2}}{4 p\left(y_{2}-y_{1}\right)} \\
& \left(\because y_{1}^{2}=4 p x_{1}, \quad y_{2}^{2}=4 p x_{2}\right) \\
& =\frac{y_{1} y_{2}\left(y_{1}-y_{2}\right)}{4 p\left(y_{2}-y_{1}\right)} \\
& =-\frac{y_{1} y_{2}}{4 p}
\end{aligned}
$$

R 은 (1)과 (3)의 교점이므로 그 좌표는

$$
\left(\frac{y_{1} x_{2}}{y_{2}}, y_{1}\right)
$$

T 는 (4)에서 $y$ 절편이므로

$$
\begin{aligned}
& y=\frac{2 p x_{1}}{y_{1}}=\frac{y_{1}}{2}\left(\because y_{1}^{2}=4 p x_{1}\right) \\
& \therefore T\left(0, \frac{y_{1}}{2}\right)
\end{aligned}
$$

(6)과 (7)에서 직선 RT는
$RT : y-\frac{y_{1}}{2}=\frac{y_{1}-\frac{y_{1}}{2}}{\frac{y_{1} x_{2}}{y_{2}}-0}(x-0)$

$$
=\frac{y_{2}}{2 x_{2}} x
$$

$\therefore RT$ 의 $x$ 절편은

$$
\begin{aligned}
x & =\frac{-x_{2} y_{1}}{y_{2}} \\
& =-\left(\frac{y_{2}^{2}}{4 p}\right)\left(\frac{y_{1}}{y_{2}}\right) \\
& =-\frac{y_{1} y_{2}}{4 p} \quad \ldots
\end{aligned}
$$

(5)와 (8)에서
S 는 직선 RT 위의 점이다.
$\therefore R , S , T$ 는 일직선 위에 있다.

---

### 4-16. `JM1-04-16`

#### 문제
점 $A , B , V$ 와 직선 $l$ 은 위 15 번 문제와 동일한 점이다.
그리고, X 는 점 $A , B$ 를 지나는 직선과 $l$ 의 교점이고, Y 는 점 $B , V$ 를 지나는 직선과 A 에서 포물선에의 접선과의 교점이며 Z 는 점 $A , V$ 를 지나는 직선과 점 B 에서의 포물선에의 접선과의 교점이다.
$X , Y , Z$ 는 일직선상의 점임을 보여라.

#### 풀이
위 15번 문제에서

$$
\begin{aligned}
& AB: y-y_{1}=\frac{y_{2}-y_{1}}{x_{2}-x_{1}}\left(x-x_{1}\right) \\
& VA: y=\frac{y_{1}}{x_{1}} \cdot \cdots \cdots \cdots \cdots \cdots \cdots \cdots \cdots \\
& VB: y=\frac{y_{2}}{x_{2}} x
\end{aligned}
$$

A 에서의 접선 : $y_{1} y=2 p\left(x+x_{1}\right)$
B 에서의 접선 : $y_{2} y=2 p\left(y+x_{2}\right)$
X 는 AB 의 $y$ 절편이므로

$$
y=y_{1}-\frac{x_{1}\left(y_{2}-y_{1}\right)}{x_{2}-x_{1}}=\frac{x_{1} y_{2}-x_{2} y_{1}}{x_{1}-x_{2}}
$$

Y 의 좌표를 $(a, b)$ 라 하면 Y 는 (3), (4) 의 교점이므로

$$
\begin{aligned}
& b=\frac{y_{2}}{x_{2}} a \\
& b y_{1}=2 p\left(a+x_{1}\right)
\end{aligned}
$$

Z 의 좌표를 $(c, d)$ 라 하면 Z 는 (2), (5) 의 교점이므로

$$
\begin{aligned}
& d=\frac{y_{1}}{x_{1}} c \\
& dy_{2}=2 p\left(c+x_{2}\right)
\end{aligned}
$$

∴ 직선 YZ의 방정식은

$$
y=\frac{b-d}{a-c}(x-a)+b
$$

$\therefore YZ$ 의 $y$ 절편 $y^{\prime}$ 는

$$
\begin{aligned}
y^{\prime} & =-\frac{a(b-d)}{a-c}+b \\
& =\frac{a d-b c}{a-c} \\
& =\frac{a\left(\frac{y_{1}}{x_{1}} c\right)-\left(\frac{y_{2}}{x_{2}} a\right) c}{a-c} \\
& =\left(\frac{a c}{a-c}\right)\left(\frac{y_{1} x_{2}-x_{1} y_{2}}{x_{1} x_{2}}\right)
\end{aligned}
$$

그런데 (7) $\times y_{1}-$ ⑧에서

$$
\begin{aligned}
& a\left(\frac{y_{1} y_{2}}{x_{2}}-2 p\right)=2 p x_{1} \\
& \therefore a=\frac{2 p x_{1} x_{2}}{y_{1} y_{2}-2 p x_{2}}
\end{aligned}
$$

또한, (9) $\times y_{2}-$ ⑩ 에서

$$
\begin{aligned}
& c\left(\frac{y_{1} y_{2}}{x_{1}}-2 p\right)=2 px_{2} \\
& \therefore c=\frac{2 p x_{1} x_{2}}{y_{1} y_{2}-2 p x_{1}}
\end{aligned} .
$$

$$
\begin{aligned}
& \therefore \frac{a-c}{a c}=\frac{1}{c}-\frac{1}{a} \\
& =\frac{2 p\left(x_{2}-x_{1}\right)}{2 p x_{1} x_{2}} \\
& =\frac{x_{2}-x_{1}}{x_{1} x_{2}} \\
& \begin{aligned}
\therefore y^{\prime} & =\frac{a c}{a-c} \times \frac{y_{1} x_{2}-x_{1} y_{2}}{x_{1} x_{2}} \\
& =\frac{x_{1} x_{2}}{x_{2}-x_{1}} \times \frac{y_{1} x_{2}-x_{1} y_{2}}{x_{1} x_{2}} \\
& =\frac{x_{1} y_{2}-x_{2} y_{1}}{x_{1}-x_{2}}
\end{aligned}
\end{aligned}
$$

(6)과 (11)에서 X 는 직선 YZ 위에 있다.
$\therefore X , Y , Z$ 는 일직선 위의 점이다.

---

### 4-17. `JM1-04-17`

#### 문제
포물선 위의 점 P 에서의 접선과 축과의 교점을 T 라 하고 P 에서 축에 내린 수 선의 발을 Q, 꼭지점을 O라 하면 O는 TQ의 중점임을 보여라.

#### 풀이
포물선의 축을 $x$ 축으로, 꼭지점을 원점으 로 하고 초점을 $F ( p , 0)$ 으로 하는 직교좌 표를 잡으면 포물선의 방정식은

$$
y^{2}=4 p x
$$

![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/%EC%A6%9D%EB%AA%85%EC%88%98%ED%95%99_%EC%9D%BC%EB%B0%98%EC%88%98%ED%95%99/1797042682105_img_027.jpg)
포물선 위의 점 P 의 좌표를 $\left(x_{1}, y_{1}\right)$ 이라 하면 접선은

$$
y_{1} y=2 p\left(x+x_{1}\right)
$$

T 는 접선의 $x$ 절편이므로 $\quad T \left(-x_{1}, 0\right)$
Q 는 P 에서 $x$ 축에 내린 수선의 발 이므 로 $Q \left(x_{1}, 0\right)$
∴ TQ 의 중점은

$$
\left(\frac{-x_{1}+x_{1}}{2}, 0\right)=(0,0)
$$

$\therefore O$ 는 TQ 의 중점이다.

---

### 4-18. `JM1-04-18`

#### 문제
$y^{2}=4 p x$ 의 초점 $F (p, 0)$ 를 지나는 직선이 이 포물선과 두 점 $P , Q$ 에서 만날 때, $P , Q$ 에서 각각 그은 이 포물선의 두 접선은 준선위에서 만남을 보여 라.

#### 풀이
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/%EC%A6%9D%EB%AA%85%EC%88%98%ED%95%99_%EC%9D%BC%EB%B0%98%EC%88%98%ED%95%99/1797042682105_img_028.jpg)
$P \left(x_{1}, y_{1}\right), Q \left(x_{2}, y_{2}\right)$ 라 하면
$P , Q$ 는 $y=m(x-p)$ 와 $y^{2}=4 p x$ 의 교점이므로

$$
\begin{aligned}
& 4 p x=m^{2}\left(x^{2}-2 p x+p^{2}\right) \\
& m^{2} x^{2}-2 p\left(m^{2}+2\right) x+m^{2} p^{2}=0
\end{aligned}
$$

$x_{1}, x_{2}$ 가 방정식의 두 근이므로 근과 계수 의 관계에서

$$
\begin{aligned}
& x_{1}+x_{2}=\frac{2 p\left(m^{2}+2\right)}{m^{2}} \\
& x_{1} x_{2}=p^{2}
\end{aligned}
$$

P 에서의 접선을 $l_{1}, Q$ 에서의 접선을 $l_{2}$ 라 하면

$$
\begin{aligned}
& l_{1}: y_{1} y=2 p\left(x+x_{1}\right) \\
& l_{2}: y_{2} y=2 p\left(x+x_{2}\right)
\end{aligned}
$$

또한 $P , Q$ 는 포물선 위의 점이므로

$$
\begin{aligned}
& y_{1}^{2}=4 p x_{1}, y_{2}^{2}=4 p x_{2} \\
& (2) \times y_{2}-(3) \times y_{1} \\
& 2 p y_{2}\left(x+x_{1}\right)-2 p y_{1}\left(x+x_{2}\right)=0 \\
& \therefore x=\frac{y_{1} x_{2}-y_{2} x_{1}}{y_{2}-y_{1}} \\
& \quad=\frac{y_{1}\left(\frac{y_{2}^{2}}{4 p}\right)-y_{2}\left(\frac{y_{1}^{2}}{4 p}\right)}{y_{2}-y_{1}} \\
& \quad=\frac{y_{1} y_{2}}{4 p}
\end{aligned}
$$

그런데 $P , Q$ 는 $x$ 축에 대하여 서로 반대 편에 있으므로

$$
y_{1} y_{2}<0
$$

$p$ 가 양수라 하여도 일반성을 잃지 않는 다.

$$
\begin{aligned}
\therefore \frac{y_{1} y_{2}}{4 p} & =\frac{-\sqrt{4 p x_{1}} \sqrt{4 p x_{2}}}{4 p} \\
& =-\sqrt{x_{1} x_{2}} \\
& =-p(\because \text { (1) })
\end{aligned}
$$

$\therefore l_{1}, l_{2}$ 의 교점은 $x=-p$ 즉 준선위에 있다.

---

### 4-19. `JM1-04-19`

#### 문제
직선 $l$ 은 두 점 $A (-2,5), B (2,1)$ 을 지난다. 임의의 점 $P (a, 3-a)$ 는 이 직 선 위에 있음을 보여라.

#### 풀이
직선 $l$ 의 방정식은 기울기

$$
\begin{aligned}
& m=\frac{1-5}{2-(-2)}=-1 \text { 이므로 } \\
& y-5=-(x+2) \\
& \therefore y=-x+3
\end{aligned}
$$

점 $P (a, 3-a)$ 의 좌표를 직선의 식에 대입하면

$$
3-a=-a+3
$$

$\therefore a$ 에 관한 항등식이 된다.
$\therefore a$ 의 값에 관계없이 점 P 는 직선 $y=-x+3$ 위에 있다.
(별해)

두점 $A , B$ 를 지나는 직선위의 임의 의 점은 선분 AB 의 내분점 이거나 외분 점이다. 따라서
AB 를 $t:(1-t)$ 로 내분 또는 외분 하는 점 $P (x, y)$ 는

$$
\begin{aligned}
& x=\frac{2 t+(-2)(1-t)}{t+(1-t)}=4 t-2 \\
& y=\frac{t+5(1-t)}{1+(1-t)}=4 t+5
\end{aligned}
$$

$\therefore a=4 t-2$ 라 놓으면

$$
\begin{aligned}
y & =-4 t+5 \\
& =-(4 t-2)+3 \\
& =-a+3
\end{aligned}
$$

∴ 임의의 $a$ 에 대하여
$P (a,-a+3)$ 은 직선 AB 위에 있다.

---

### 4-20. `JM1-04-20`

#### 문제
다음 곡선이 주어진 직선에 대하여 대칭임을 보여라.
(1) $y=2 x-x^{2}, \quad x=1$
(2) $y^{2}-4 y-x+3=0, \quad y=2$

#### 풀이
(1) 임의의 $t$ 에 대하여

( i )
$$
\begin{aligned}
x & =1+t \text { 일 때 } \\
y & =2(t+1)-(t+1)^{2} \\
& =-t^{2}+1
\end{aligned}
$$
( ii )
$$
\begin{aligned}
x & =1-t \text { 일 때 } \\
y & =2(1-t)-(1-t)^{2} \\
& =-t^{2}+1
\end{aligned}
$$

임의의 $t$ 에 대하여 $x=1+t$ 일 때와 $x=1-t$ 일 때의 함수값이 항상 일정 하다.
∴ 준 방정식의 그래프는 $x=1$ 에 대하 여 대칭이다.

(2) 임의의 $t$ 에 대하여
( i )
$$
\begin{aligned}
& y=2+t \text { 일 때 } \\
& (2+t)^{2}-4(2+t)-x+3 \\
& =t^{2}-x-1 \\
& =0
\end{aligned}
$$
$$
\therefore x=t^{2}-1
$$
( ii )
$$
\begin{aligned}
& y=2-t \text { 일 때 } \\
& (2-t)^{2}-4(2-t)-x+3 \\
& =t^{2}-x-1 \\
& =0
\end{aligned}
$$
$$
\therefore x=t^{2}-1
$$

임의의 $t$ 에 대하여 $y=2+t$ 일 때와 $y=2-t$ 일 때의 $x$ 좌표가 항상 일정 하므로 준 방정식의 그래프는 $y=2$ 에 대하여 대칭이다.
(벌해)

(1) 준 방정식에 $x$ 대신 $2-x$ 를 대입 하면
$$
\begin{aligned}
y & =2(2-x)-(2-x)^{2} \\
& =2 x-x^{2}
\end{aligned}
$$
∴ 준 방정식의 그래프는 $x=1$ 에 대해 대칭인 그래프이다.
(2) 준식에 $y$ 대신 $4-y$ 를 대입하면
$$
\begin{aligned}
& (4-y)^{2}-4(4-y)-x+3 \\
& =y^{2}-4 y-x+3 \\
& =0
\end{aligned}
$$
∴ 준 방정식의 그래프는 $y=2$ 에 대칭이다.

---

### 4-21. `JM1-04-21`

#### 문제
원 $x^{2}+y^{2}=25$ 위의 세 점 $A (-5,0), B (0,5), C (3,4)$ 으로 결정되는 삼 각형 ABC 가 있다. 원주상의 임의의 점 P 에서 삼각형 ABC 의 각 변 또는 그 연장선에 수선을 그었을 때 그 수선의 발은 모두 일직선위에 있음을 보여라.

#### 풀이
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/%EC%A6%9D%EB%AA%85%EC%88%98%ED%95%99_%EC%9D%BC%EB%B0%98%EC%88%98%ED%95%99/1797042682105_img_029.jpg)
직선 $AB , BC , CA$ 의 방정식은 각각
$\overline{ AB }: y=x+5$
$\overline{ BC }: y=-\frac{1}{3} x+5$
$\overline{ CA }: y=\frac{1}{2} x+\frac{5}{2}$

따라서, 원주상의 점 $P (a, b)$ 에서 직선 $\overline{ AB }, \overline{ BC }, \overline{ CA }$ 에 내린 수선의 발을 각각 D, E, F 라 하면

$$
\begin{aligned}
PD: y & =-(x-a)+b \\
& =-x+a+b
\end{aligned}
$$

PE: $y=3(x-a)+b$

$$
=3 x-3 a+b
$$

$PF : y=-2(x-a)+b$

$$
=-2 x+2 a+b
$$

(1)과 (1)'에서

$$
\begin{array}{ll}
x=\frac{a+b-5}{2}, & y=\frac{a+b+5}{2} \\
\therefore D\left(\frac{a+b-5}{2},\right. & \left.\frac{a+b+5}{2}\right)
\end{array}
$$

(2)와 ②'에서

$$
\begin{array}{ll}
x=\frac{3(3 a-b+5)}{10}, & y=\frac{-3 a+b+45}{10} \\
\therefore E\left(\frac{9 a-3 b+15}{10},\right. & \left.\frac{-3 a+b+45}{10}\right)
\end{array}
$$

(3)과 (3) 에서

$$
\begin{array}{ll}
x=\frac{4 a+2 b-5}{5}, & y=\frac{2 a+b+10}{5} \\
\therefore F\left(\frac{4 a+2 b-5}{5},\right. & \left.\frac{2 a+b+10}{5}\right)
\end{array}
$$

직선 $\overline{ DE }, \overline{ EF }$ 의 기울기를 각각 $m_{1}, m_{2}$ 라 하면

$$
\begin{aligned}
& m_{1}=\frac{-2 a-b+5}{a-2 b+10} \\
& m_{2}=\frac{7 a+b-25}{-a+7 b-25}
\end{aligned}
$$

$$
\begin{aligned}
\therefore & \frac{m_{1}}{m_{2}} \\
& =\frac{-2 a-b+5}{a-2 b+10} \times \frac{-a+7 b-25}{7 a+b-25} \\
& =\frac{2 a^{2}-7 b^{2}-13 a b+45 a+60 b-125}{7 a^{2}-2 b^{2}-13 a b+45 a+60 b-250}
\end{aligned}
$$

그런데 $P (a, b)$ 는 원 $x^{2}+y^{2}=25$ 위 의 점이므로

$$
\begin{aligned}
& a^{2}+b^{2}=25 \\
& \therefore 2 a^{2}-7 b^{2}=2 a^{2}-7\left(25-a^{2}\right) \\
& \quad \begin{aligned}
& =9 a^{2}-175 \\
& 7 a^{2}-2 b^{2}= \\
& =9 a^{2}-2\left(25-a^{2}\right) \\
& =9 a^{2}-50
\end{aligned} \\
& \therefore 2 a^{2}-7 b^{2}-13 a b+45 a+60 b-125 \\
& =9 a^{2}-13 a b+45 a+60 b-300 \\
& 7 a^{2}-2 b^{2}-13 a b+45 a+60 b-250 \\
& =9 a^{2}-13 a b+45 a+60 b-300
\end{aligned}
$$

① = ②

$$
\begin{aligned}
& \therefore \frac{m_{1}}{m_{2}}=1 \\
& \therefore m_{1}=m_{2}
\end{aligned}
$$

∴ 점 $D , E , F$ 는 동일 직선위의 점이다.

---

### 4-22. `JM1-04-22`

#### 문제
점 $(a, b)$ 를 지나 직선 $A x+ B y+ C =0$ 에 평행한 직선은 $A x+ B y= A a+ B b$ 임을 보여라.

#### 풀이
직선 $A x+ B y+ C =0$ 에 평행한 직 선은
$A x+ B y+k=0$ ( $k$ 는 상수) 이다.

그런데 이 직선이 점 $(a, b)$ 를 지나므로

$$
\begin{aligned}
& A a+B b+k=0 \\
& \therefore k=-A a-B b \\
& \therefore A x+B y=A a+B b
\end{aligned}
$$

---

### 4-23. `JM1-04-23`

#### 문제
점 $(a, b)$ 를 지나 직선 $A x+ B y+ C =0$ 에 수직인 직선은 $B x- A y= B a- A b$ 임을 보여라.

#### 풀이
주어진 직선의 기울기는 $-\frac{ A }{ B }$ 이므로 구 하는 직선의 기울기는 $\frac{ B }{ A }$ 이다.
∴ 구하는 직선은 점 $(a, b)$ 를 지나므로

$$
y=\frac{B}{A}(x-a)+b
$$

양변에 A를 곱하여 정리하면

$$
B x-A y=B a-A b
$$

---

### 4-24. `JM1-04-24`

#### 문제
(1) 두 직선 $y=m x+n_{1}$ 과 $y=m x+n_{2}$ 가 이루는 각을 $\theta$ 라 하면 $\tan \theta=\frac{m_{1}-m_{2}}{1+m_{1} m_{2}}$ 임을 보여라.
(2) 두 직선 $A x+ B y+ C =0$ 와 $D x+ E y+ F =0$ 사이의 각을 $\theta$ 라 하면 $\tan \theta=\frac{ AE - BD }{ AD + BE }$ 임을 보여라.

#### 풀이
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/%EC%A6%9D%EB%AA%85%EC%88%98%ED%95%99_%EC%9D%BC%EB%B0%98%EC%88%98%ED%95%99/1797042682105_img_030.jpg)

(1) 두 직선을 평행이동하여 원점을 지나 도록 하면
$$
y=m_{1} x, \quad y=m_{2} x
$$
$m_{1}=\tan \alpha, \quad m_{2}=\tan \beta$ 라 하면 $\tan \theta=\tan (\alpha-\beta)$ 이다.

점 $(1,0)$ 를 P 라 하고 P 를 지나 $x$ 축에 수직인 직선과 $y=m_{1} x$ 와의 교점을 $Q , y=m_{2} x$ 와의 교점을 R 이라 하면 $Q , R$ 의 좌표는 각각 $\left(1, m_{1}\right),\left(1, m_{2}\right)$ 이므로

$$
\begin{aligned}
& \overline{OQ^{2}}=\overline{OP^{2}}+\overline{PQ^{2}}=1+m_{1}^{2} \\
& \overline{OR^{2}}=\overline{OP^{2}}+\overline{PR^{2}}=1+m_{2}^{2} \\
& \overline{QR^{2}}=\left(m_{1}-m_{2}\right)^{2}
\end{aligned}
$$

$$
\begin{aligned}
& \therefore \cos \theta=\frac{\cos (\alpha-\beta)}{\overline{OQ^{2}}+\overline{OR^{2}}-\overline{QR^{2}}} \\
& =\frac{2+m_{1}^{2}+m_{2}^{2}}{2 \sqrt{\left(1+m_{1}^{2}\right)\left(1+m_{2}^{2}\right)}} \\
& -\frac{\left(m_{1}-m_{2}\right)^{2}}{2 \sqrt{\left(1+m_{1}^{2}\right)\left(1+m_{2}^{2}\right)}} \\
& =\frac{1+m_{1} m_{2}}{\sqrt{\left(1+m_{1}^{2}\right)\left(1+m_{2}^{2}\right)}} \\
& \therefore \sin ^{2} \theta=1-\cos ^{2} \theta \\
& =1-\frac{\left(1+m_{1} m_{2}\right)^{2}}{\left(1+m_{1}^{2}\right)\left(1+m_{2}^{2}\right)} \\
& =\frac{m_{1}^{2}+m_{2}^{2}-2 m_{1} m_{2}}{\left(1+m_{1}^{2}\right)\left(1+m_{2}^{2}\right)} \\
& =\frac{\left(m_{1}-m_{2}\right)^{2}}{\left(1+m_{1}^{2}\right)\left(1+m_{2}^{2}\right)} \\
& \therefore \sin \theta=\frac{m_{1}-m_{2}}{\sqrt{\left(1+m_{1}^{2}\right)\left(1+m_{2}^{2}\right)}} \\
& \therefore \tan \theta=\frac{m_{1}-m_{2}}{1+m_{1} m_{2}}
\end{aligned}
$$

(2) 두 직선의 기울기를 각각 $m_{2}=-\frac{A}{B}, m_{1}=-\frac{ D }{ E }$ 이라 하면 위 (1)에서
$$
\begin{aligned}
\tan \theta & =\frac{m_{1}-m_{2}}{1+m_{1} m_{2}} \\
& =\frac{\left(-\frac{D}{E}\right)-\left(-\frac{A}{B}\right)}{1+\frac{A D}{B E}} \\
& =\frac{A E-B D}{A D+B E}
\end{aligned}
$$

(주) 두 직선이 교차할 때 이루는 각은 두 종 류가 있다.
$0<\theta \leqq \frac{\pi}{2}$ 가 하나의 교각이면 $\pi-\theta$ 도 교각이 되므로 위 문제에서 $\tan \theta$ 에 대한 부호를 불문에 부치고 있는 것이다.

---

### 4-25. `JM1-04-25`

#### 문제
$r, s$ 가 양수일 때 직선 $3 x-4 y+\frac{7 r+15 s}{r+s}=0$ 는 평행한 두 직선 $3 x-4 y+7=0$ 과 $3 x-4 y+15=0$ 사이에 있음을 보여라.

#### 풀이
세 직선

$$
\begin{aligned}
& 3 x-4 y+\frac{7 r+15 s}{r+s}=0 \\
& 3 x-4 y+7=0 \\
& 3 x-4 y+15=0 \text { 은 }
\end{aligned}
$$

모두 기울기가 $\frac{3}{4}$ 이므로 서로 평행하다.

그런데

$$
\begin{aligned}
& \frac{7 r+15 s}{r+s}-7=\frac{8 s}{r+s}>0 \\
& \frac{7 r+15 s}{r+s}-15=\frac{-8 r}{r+s}<0 \\
& \therefore 7<\frac{7 r+15 s}{r+s}<15
\end{aligned}
$$

∴ 직선 $3 x-4 y+\frac{7 r+15 s}{r+s}=0$ 은 두 직선의 사이에 있다.

---

### 4-26. `JM1-04-26`

#### 문제
점 $P (a, b)$ 가 직선 $A x+ C =0(A>0)$ 의 오른쪽에 있으면 $A a+ C >0$ 이고 왼쪽에 있으면 $A a+ C >0$ 임을 보여라.

#### 풀이
직선 $A x+ C =0$ 위의 임의의 점은 $x$ 좌표가 $-\frac{C}{A}$ 이다.

( i ) $P (a, b)$ 가 $A x+ C =0$ 의 오른쪽 에 있으면
$a=-\frac{ C }{ A }+\alpha(\alpha>0)$ 인 $\alpha$ 가 존재 한다.
$$
\begin{aligned}
\therefore A a+C & =A\left(-\frac{C}{A}+\alpha\right)+C \\
& =A \alpha>0
\end{aligned}
$$
( ii ) $P (a, b)$ 가 직선 $A x+ C =0$ 의 왼 편에 있으면
$a=-\frac{ C }{ A }-\alpha(\alpha>0)$ 인 $\alpha$ 가 존 재한다.
$$
\begin{aligned}
\therefore A a+C & =A\left(-\frac{C}{A}-\alpha\right)+C \\
& =-A \alpha<0
\end{aligned}
$$

---

### 4-27. `JM1-04-27`

#### 문제
$A (2,0), B (-2,0)$ 에 대하여 직선 AP 의 기울기가 직선 BP 의 기울기의 2 배 가 되는 점 P 의 자취는 직표하는 두 직선이 됨을 보여라.

#### 풀이
점 $P (x, y)$ 에 대해서 직선 AP 의 기울기를 $m_{1}$, 직선 BP 의 기 울기를 $m_{2}$ 라고 하면

$$
m_{1}=\frac{y-0}{x-2} \quad, \quad m_{2}=\frac{y-0}{x+2}
$$

$m_{1}=2 m_{2}$ 이므로

$$
\begin{aligned}
& \frac{y}{x-2}=2\left(\frac{y}{x+2}\right) \\
& \therefore y(x+2)=2 y(x-2) \\
& \therefore y(x-6)=0 \\
& \therefore y=0 \quad \text { or } \quad x=6
\end{aligned}
$$

∴ P 의 자취는 직교하는 두 직선 $y=0, \quad x=6$ 이 된다.

---

### 4-28. `JM1-04-28`

#### 문제
부등식의 영역을 이용하여 $a b \geqq 1$ 이면 $a^{2}+b^{2} \geqq a+b$ 임을 증명하여라.

#### 풀이
( i ) 아래 그림에서 부등식 $a b \geqq 1$ 을 만족하는 영역은 빗금친 부분이다. (경계포함)
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/%EC%A6%9D%EB%AA%85%EC%88%98%ED%95%99_%EC%9D%BC%EB%B0%98%EC%88%98%ED%95%99/1797042682105_img_031.jpg)
( ii )
$$
\begin{aligned}
& a^{2}+b^{2} \geqq a+b \text { 에서 } \\
& a^{2}-a+b^{2}-b \geqq 0 \\
& \therefore\left(a-\frac{1}{2}\right)^{2}+\left(b-\frac{1}{2}\right)^{2} \geqq \frac{1}{2} \\
& \quad=\left(\frac{1}{\sqrt{2}}\right)^{2}
\end{aligned}
$$
$\therefore a^{2}+b^{2} \geqq a+b$ 를 만족하는 영 역은 점 $\left(\frac{1}{2}, \frac{1}{2}\right)$ 을 중심으로 하 는 반지름 $\frac{1}{\sqrt{2}}$ 인 원의 외부이다. (경계포함)
(iii) 연립방정식
$$
\left\{\begin{array}{l}
a^{2}+b^{2}=a+b \\
a b=1
\end{array}\right.
$$
에서 $b=\frac{1}{a}$ 이므로
$$
a^{2}+\left(\frac{1}{a}\right)^{2}=a+\frac{1}{a}
$$
양변에 $a^{2}$ 을 곱하면
$$
\begin{aligned}
& a^{4}-a^{3}-a+1 \\
& =(a-1)^{2}\left(a^{2}+a+1\right)=0 \\
& \therefore a=1, \quad b=1
\end{aligned}
$$
∴ 두곡선 $a b=1$ 과 $a^{2}+b^{2}=a$ $+b$ 는 점 $(1,1)$ 에서 접한다.
$\therefore a b \geqq 1$ 을 만족하는 영역은 $a^{2}+b^{2} \geqq a+b$ 를 만족하는 영역의 부분집합이다.
$\therefore a b \geqq 1$ 이면 $a^{2}+b^{2} \geqq a+b$ 이다.

---

### 4-29. `JM1-04-29`

#### 문제
두 점 $A , B$ 에 대하여 선분 AB 를 $m: n$ 으로 내분하는 점을 $C , m: n$ 으로 외분하는 점을 D 라고 할 때, 선분 AB 와 CD 의 길이가 같도록 하려면 $m: n=(-1+\sqrt{2}): 1$ 이어야 한다. 이를 밝혀라.

#### 풀이
수직선 좌표에서 $A , B$ 의 좌표를 각각 $A (o), B (b)$, 점 C, D 의 좌표를 $C (x)$, $D (y)$ 라 하자.
$$
\begin{aligned}
x & =\frac{m b}{m+n}, \quad y=\frac{m b}{m-n} \\
\overline{CD} & =\frac{m b}{m+n}-\frac{m b}{m-n} \\
& =\frac{m b(m-n)-m b(m+n)}{m^{2}-n^{2}} \\
& =\frac{-2 m n b}{m^{2}-n^{2}}=b
\end{aligned}
$$
$$
\therefore \begin{aligned}
& m^{2}-n^{2}=-2 m n \\
& m^{2}+2 m n-n^{2}=0
\end{aligned}
$$
양변을 $n^{2}$ 으로 나누면
$$
\begin{aligned}
& \left(\frac{m}{n}\right)^{2}+2\left(\frac{m}{n}\right)-1=0 \\
\therefore & \frac{m}{n}=-1 \pm \sqrt{2}
\end{aligned}
$$
그런데 문제의 뜻에서 $\frac{m}{n}>0$ 이므로
$$
\begin{aligned}
& \frac{m}{n}=-1+\sqrt{2} . \\
& \therefore m: n=(-1+\sqrt{2}): 1
\end{aligned}
$$

---

### 4-30. `JM1-04-30`

#### 문제
$x^{2}+y^{2} \leqq 1$ 이면 $x+y \leqq \sqrt{2}$ 임을 부등식의 영역을 이용하여 증명하여 라.

#### 풀이
$x^{2}+y^{2} \leqq 1$ 은 $(0,0)$ 를 중심으로 하는 반지름 1 인 원의 내부이고,
$$
x+y \leqq \sqrt{2} \text { 는 }
$$
직선 $x+y=\sqrt{2}$ 의 아랫부분이다.
또한 원의 중심에서
직선 $x+y \leqq \sqrt{2}$ 에 이르는 거리 $d$ 는
$$
d=\frac{\sqrt{2}}{\sqrt{2}}=1
$$
이므로 원과 직선은 접한다.
$$
\begin{aligned}
& x+y=\sqrt{2} \lambda_{4}{ }^{y} \\
& \\
& -1
\end{aligned}
$$
그림에서 원의 내부는 $x+y \leqq \sqrt{2}$ 의 영역에 포함되므로 주어진 명제는 성립 한다.

---

### 4-31. `JM1-04-31`

#### 문제
$a x+b y+c=0(a b \neq 0)$ 의 웟부분은 다음 부등식을 만족함을 보여라.

(1) $b>0$ 일 때, $a x+b y+c>0$
(2) $b<0$ 일 때, $a x+b y+c<0$

#### 풀이
직선 $a x+b y+c z=0$ 의 윗부분에 있는 임의의 점 $P \left(x_{1}, y_{1}\right)$ 에서 $x$ 축에 수직인 직선을 그었을 때
직선 $a x+b y+c z=0$ 와 만나는 점을 $Q \left(x_{2}, y_{2}\right)$ 라 하면
$$
x_{1}=x_{2}, \quad y_{1}>y_{2}
$$
$Q \left(x_{2}, y_{2}\right)$ 는 직선 위의 점이므로
$$
a x_{2}+b y_{2}+c=0
$$
또한, $y_{1}>y_{2}$ 이므로 $y_{1}=y_{2}+\alpha$ 인 양수 $\alpha$ 가 존재한다.
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/%EC%A6%9D%EB%AA%85%EC%88%98%ED%95%99_%EC%9D%BC%EB%B0%98%EC%88%98%ED%95%99/1797042682105_img_032.jpg)
$$
\therefore \begin{aligned}
& a x_{1}+b y_{1}+c \\
& =a x_{2}+b\left(y_{2}+\alpha\right)+c \\
& =\left(a x_{2}+b y_{2}+c\right)+b \alpha \\
& =b \alpha
\end{aligned}
$$
(1) $b>0$ 일 때
$b \alpha>0$ 이므로
$$
a x_{1}+b y_{1}+c>0
$$
∴ 점 P 는 $a x+b y+c>0$ 을 만 족한다.
(2) $b<0$ 일 때
$b \alpha<0$ 이므로
$$
a x_{1}+b y_{1}+c<0
$$
∴ 점 P 는 $a x+b y+c<0$ 을 만 족한다.

---

### 4-32. `JM1-04-32`

#### 문제
다음을 증명하여라.

(1) $x \geqq 0, y \geqq 0, x+y \leqq 1$ 이면 $x^{2}+y^{2} \leqq 1$
(2) $x^{2}+y^{2}<1$ 이면 $x^{2}+y^{2}>4 x-3$ 이다.

#### 풀이
(1) $x \geqq 0, y \geqq 0, x+y \leqq 1$ 을 만족하 는 영역은 그림에서 빗금친 삼각형 의 내부(경계포함) 이고 $x^{2}+y^{2} \leqq 1$ 은 원의 내부이다. (경계포함)
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/%EC%A6%9D%EB%AA%85%EC%88%98%ED%95%99_%EC%9D%BC%EB%B0%98%EC%88%98%ED%95%99/1797042682105_img_033.jpg)
그런데 삼각형은 원의 내부에 존재 하므로 주어진 명제는 성립한다.
(2)
$$
\begin{aligned}
& x^{2}+y^{2}>4 x-3 \text { 에서 } \\
& (x-2)^{2}+y^{2}>1
\end{aligned}
$$
∴ $(2,0)$ 를 중심으로 하는 반지름 1 인 원의 외부이다.
$x^{2}+y^{2}<1$ 은 원점을 중심으로 하 는 반지름 1 인 원의 내부이다.
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/%EC%A6%9D%EB%AA%85%EC%88%98%ED%95%99_%EC%9D%BC%EB%B0%98%EC%88%98%ED%95%99/1797042682105_img_034.jpg)

두 부등식을 만족하는 영역은 그림과 같이
$x^{2}+y^{2}<1$ 의 영역이
$x^{2}+y^{2}>4 x-3$ 의 영역에 포함된다.
∴ 주어진 명제는 성립한다.
(별해)

(1)
$$
x \geqq 0, \quad y \geqq 0, x+y \leqq 1
$$
이므로
$$
y \leqq 1-x
$$
$$
\begin{aligned}
\therefore x^{2}+y^{2} & \leqq x^{2}+(1-x)^{2} \\
& =2 x^{2}-2 x+1 \\
& =2\left(x-\frac{1}{2}\right)^{2}+\frac{1}{2}
\end{aligned}
$$
그런데 $1-x \geqq y \geqq 0$ 이므로
$$
\begin{aligned}
& 1-x \geqq 0 \\
& \therefore 0 \leqq x \leqq 1 \\
& \therefore-\frac{1}{2} \leqq x-\frac{1}{2} \leqq \frac{1}{2} \\
& \therefore 2\left(x-\frac{1}{2}\right)^{2}+\frac{1}{2} \leqq 1 \\
& \therefore x^{2}+y^{2} \leqq 1
\end{aligned}
$$
(2)
$$
\begin{aligned}
& x^{2}+y^{2}<1 \text { 이므로 } \\
& x^{2}<1 \\
& \therefore-1<x<1 \\
& x^{2}+y^{2}>4 x-3 \\
& \Leftrightarrow x^{2}-4 x+y^{2}>-3 \\
& \Leftrightarrow(x-2)^{2}+y^{2}>1
\end{aligned}
$$

$-1<x<1$ 이므로
$$
-3<x-2<-1
$$
$$
\begin{aligned}
& \therefore 9>(x-2)^{2}>1 \\
& \therefore(x-2)^{2}+y^{2}>1
\end{aligned}
$$
$$
\therefore x^{2}+y^{2}>4 x-3
$$
$\therefore x^{2}+y^{2}<1$ 이면
$$
x^{2}+y^{2}>4 x-3
$$

---

### 4-33. `JM1-04-33`

#### 문제
임의의 실수 $m$ 에 대하여, 다음 두 직선의 교점은 항상 일정한 직선 위에 있음 을 보여라.

$$
\begin{aligned}
& 3 x+2 y=m+2 \\
& 2 x-3 y=5 m-5
\end{aligned}
$$

#### 풀이
$$
\begin{aligned}
& 3 x+2 y=m+2 \\
& 2 x-3 y=5 m-5
\end{aligned}
$$
에서
$$
\begin{aligned}
& 1 \times 3+(2) \times 2 \\
& 13 x=13 m-4 \\
& \therefore x=m-\frac{4}{13}
\end{aligned}
$$
$$
\begin{gathered}
\text { ① } \times 2-\text { ② } \times 3 \\
\begin{array}{c}
y y=-13 m+19 \\
y=-m+\frac{19}{13}
\end{array}
\end{gathered}
$$
∴ 두 직선의 교점 ( $X , Y$ ) 라 하면
$$
\begin{aligned}
& X=m-\frac{4}{13} \\
& Y=-m+\frac{19}{13} \\
\therefore X & +Y=\frac{15}{13}
\end{aligned}
$$
∴ 두 직선의 교점은 항상 직선 $x+y=\frac{15}{13}$ 위에 있다.

(별해)

두 직선의 교점을 $P (a, b)$ 라 하면

$$
\begin{aligned}
& 3 a+2 b=m+2 \\
& 2 a-3 b=5 m-5
\end{aligned}
$$

(1) × 5 - (2)

$$
13 a+13 b=15
$$

∴ 교점은 항상 직선 $13 x+13 y=15$ 위에 있다.
※ 참고
위 (별해) 의 과정을 염두에 두면 풀이의 식 (1), (2) 에서
(1) × 5- ② 로 부터

$$
13 x+13 y=15
$$

라는 결과를 직접 도출할 수도 있다.

---

### 4-34. `JM1-04-34`

#### 문제
다음 두 직선의 교점은 $m$ 이 변함에 따라서 원을 그리게 된다. 이를 증명하여 라.

$$
\begin{aligned}
& \max +b y+c=0 \\
& b x-m a y+d=0
\end{aligned}
$$

#### 풀이
두 직선의 교점을 $(p, q)$ 라 하면

$$
\begin{aligned}
& \operatorname{map}+b q+c=0 \\
& b p-\operatorname{maq}+d=0
\end{aligned}
$$

(1) $\times q+$ ② $\times p$

$$
\begin{aligned}
& b q^{2}+c q+b p^{2}+d p=0 \\
& \therefore b\left(q+\frac{c}{2 b}\right)^{2}+b\left(p+\frac{d}{2 b}\right)^{2}=\frac{c^{2}+d^{2}}{4 b} \\
& \therefore\left(p+\frac{d}{2 b}\right)^{2}+\left(q+\frac{c}{2 b}\right)^{2}=\frac{c^{2}+d^{2}}{4 b^{2}}
\end{aligned}
$$

∴ 두 직선의 교점은 원

$$
\left(x+\frac{d}{2 b}\right)^{2}+\left(y+\frac{c}{2 b}\right)^{2}=\frac{c^{2}+d^{2}}{4 b^{2}}
$$

위를 움직인다.

---

### 4-35. `JM1-04-35`

#### 문제
점 $P (a, b)$ 가 직선 $3 x+4 y=12$ 위를 움직인다.
이 때, 직선 $3 a x+4 b y=12$ 는 정점을 지난다. 이를 증명하여라.

#### 풀이
$P (a, b)$ 가 직선 $3 x+4 y=12$ 위를 움직이므로
$$
\begin{aligned}
& 3 a+4 b=12 \\
& \therefore 4 b=12-3 a
\end{aligned}
$$
$$
\begin{aligned}
\therefore 3 a x+4 b y & =3 a x+(12-3 a) y \\
& =12 \\
\therefore 3 a(x-y)+ & 12(y-1)=0
\end{aligned}
$$
$\therefore x=y, y=1$ 이면 $a$ 에 관계없이 성립한다.
∴ 주어진 직선은 항상 점 $(1,1)$ 을 지 난다.

---

### 4-36. `JM1-04-36`

#### 문제
점 $P (x, y)$ 에서 다음 두 원에 그은 접선의 길이가 같다고 한다.

$$
\begin{aligned}
& A: x^{2}+y^{2}+a_{1} x+b_{1} x+c_{1}=0 \\
& B: x^{2}+y^{2}+a_{2} x+b_{2} y+c_{2}=0
\end{aligned}
$$

이 때, 점 P 의 자취는 $\left(a_{1}-a_{2}\right) x+\left(b_{1}-b_{2}\right) y+\left(c_{1}-c_{2}\right)=0$ 임을 보여라.

#### 풀이
A : $\left(x+\frac{a_{1}}{2}\right)^{2}+\left(y+\frac{b_{1}}{2}\right)^{2}$
$$
=\frac{a_{1}^{2}+b_{1}^{2}-4 c_{1}}{4}
$$
B :
$$
\begin{aligned}
& \left(x+\frac{a_{2}}{2}\right)^{2}+\left(y+\frac{b_{2}}{2}\right)^{2} \\
& =\frac{a_{2}^{2}+b_{2}^{2}-4 c_{2}}{4}
\end{aligned}
$$
이므로
두 원 A, B 의 중심을
$$
C_{1}\left(-\frac{a_{1}}{2},-\frac{b_{1}}{2}\right), \quad C_{2}\left(-\frac{a_{2}}{2},-\frac{b_{2}}{2}\right)
$$
반지름을
$$
r_{1}=\sqrt{\frac{a_{1}^{2}+b_{1}^{2}-4 c_{1}}{4}}, r_{2}=\sqrt{\frac{a_{2}^{2}+b_{2}^{2}-4 c_{2}}{4}}
$$
라 하고
P 에서 그은 접점을 $T _{1}, T_{2}$ 라 하면
$$
\begin{aligned}
& \overline{PT}_{1}^{2} \\
& =\overline{PC}_{1}^{2}-r_{1}^{2} \\
& =\left(x+\frac{a_{1}}{2}\right)^{2}+\left(y+\frac{b_{1}}{2}\right)^{2}-\frac{a_{1}^{2}+b_{1}^{2}-4 c_{1}}{4} \\
& \overline{PT}_{2}^{2} \\
& =\overline{PC}_{2}^{2}-r_{2}^{2} \\
& =\left(x+\frac{a_{2}}{2}\right)^{2}+\left(y+\frac{b_{2}}{2}\right)^{2}-\frac{a_{2}^{2}+b_{2}^{2}-4 c_{2}}{4}
\end{aligned}
$$
$\overline{ PT }_{1}{ }^{2}=\overline{ PT }_{2}{ }^{2}$ 이므로
$$
\begin{aligned}
& \left(x+\frac{a_{1}}{2}\right)^{2}+\left(y+\frac{b_{1}}{2}\right)^{2}-\frac{a_{1}^{2}+b_{1}^{2}-4 c_{1}}{4} \\
& =\left(x+\frac{a_{2}}{2}\right)^{2}+\left(y+\frac{b_{2}}{2}\right)^{2}-\frac{a_{2}^{2}+b_{2}^{2}-4 c_{2}}{4}
\end{aligned}
$$
이를 정리하면 다음의 식을 얻게 된다.
$$
\left(a_{1}-a_{2}\right) x+\left(b_{1}-b_{2}\right) y+\left(c_{1}-c_{2}\right)=0
$$

---

### 4-37. `JM1-04-37`

#### 문제
기울기 $m(\neq 0)$ 인 직선과 $y^{2}=4 p x$ 의 접점은 $\left(\frac{p}{m^{2}}, \frac{2 p}{m}\right)$ 임을 보여라.

#### 풀이
접선을 $y=m x+n$ 이라 하면 $(m x+n)^{2}=4 p x$ 에서
$$
m^{2} x^{2}+2(m n-2 p) x+n^{2}=0
$$
이 방정식은 중근을 가지므로
$$
\begin{aligned}
D / 4 & =(m n-2 p)^{2}-m^{2} n^{2} \\
& =-4 m n p+4 p^{2} \\
& =0 \\
\therefore n & =\frac{p}{m}
\end{aligned}
$$
(1) 에 $n=\frac{p}{m}$ 를 대입하면
$$
\begin{aligned}
m^{2} x^{2}-2 p x+\frac{p^{2}}{m^{2}} & =\left(m x-\frac{p}{m}\right)^{2} \\
& =0 \\
\therefore x=\frac{p}{m^{2}} &
\end{aligned}
$$

$$
\begin{aligned}
\therefore y & =m x+n \\
& =m x+\frac{p}{m} \\
& =m\left(\frac{p}{m^{2}}\right)+\frac{p}{m} \\
& =\frac{2 p}{m}
\end{aligned}
$$

∴ 접점은 $\left(\frac{p}{m^{2}}, \frac{2 p}{m}\right)$ 이다.

---

### 4-38. `JM1-04-38`

#### 문제
세 점 $A \left(x_{1}, y_{1}\right), B \left(x_{2}, y_{2}\right), C \left(x_{3}, y_{3}\right)$ 에 의해 결정되는 $\triangle ABC$ 의 면적 $S$ 는 다음과 같음을 보여라.

$$
S=\frac{1}{2}\left|x_{1} y_{2}+x_{2} y_{3}+x_{3} y_{1}-x_{2} y_{1}-x_{3} y_{2}-x_{1} y_{3}\right|
$$

#### 풀이
직선 BC 의 방정식은

$$
\begin{aligned}
& y=\left(\frac{y_{3}-y_{2}}{x_{3}-x_{2}}\right)\left(x-x_{2}\right)+y_{2} \\
& \therefore\left(y_{3}-y_{2}\right) x-\left(x_{3}-x_{2}\right) y-x_{2}\left(y_{3}-y_{2}\right) \\
& \quad+y_{2}\left(x_{3}-x_{2}\right)=0
\end{aligned}
$$

![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/%EC%A6%9D%EB%AA%85%EC%88%98%ED%95%99_%EC%9D%BC%EB%B0%98%EC%88%98%ED%95%99/1797042682105_img_035.jpg)

점 A 에서 직선 $\overline{ BC }$ 에 내린 수선의 발을 D 라 하면

$$
\begin{aligned}
& \overline{AD} \\
& =\frac{\mid\left(y_{3}-y_{2}\right) x_{1}-\left(x_{3}-x_{2}\right) y_{1}-x_{2}\left(y_{3}-y_{2}\right)+\left(y_{2}\left(x_{3}-x_{2}\right) \mid\right.}{\sqrt{\left(y_{3}-y_{2}\right)^{2}+\left(x_{3}-x_{2}\right)^{2}}} \\
& =\frac{\left|-x_{1} y_{2}-x_{2} y_{3}-x_{3} y_{1}+x_{2} y_{1}+x_{3} y_{2}+x_{1} y_{3}\right|}{\sqrt{\left(y_{3}-y_{2}\right)^{2}+\left(x_{3}-x_{2}\right)^{2}}} \\
& =\frac{\left|x_{1} y_{2}+x_{2} y_{3}+x_{3} y_{1}-x_{2} y_{1}-x_{3} y_{2}-x_{1} y_{3}\right|}{\sqrt{\left(x_{3}-x_{2}\right)^{2}+\left(y_{3}-y_{2}\right)^{2}}} \\
& \overline{BC}=\sqrt{\left(x_{3}-x_{2}\right)^{2}+\left(y_{3}-y_{2}\right)^{2}}
\end{aligned}
$$

이므로 삼각형 ABC 의 면적을 S 라 하면

$$
\begin{aligned}
S & =\frac{1}{2} \overline{BC} \cdot \overline{AD} \\
& =\frac{1}{2}\left|x_{1} y_{2}+x_{2} y_{1}+x_{3} y_{1}-x_{2} y_{1}-x_{3} y_{2}-x_{1} y_{3}\right|
\end{aligned}
$$

---

### 4-39. `JM1-04-39`

#### 문제
원점에서 포물선 $y=x^{2}+a x+b$ 에 그은 두 개의 접선이 서로 수직일 때, $a, b$ 는 $4 b=a^{2}+1$ 의 관계를 가진다. 이를 증명하여라.

#### 풀이
접선을 $y=m x$ 라 하면

$$
\begin{aligned}
& m x=x^{2}+a x+b \\
& x^{2}+(a-m) x+b=0
\end{aligned}
$$

이것이 중근을 가지므로

$$
\begin{aligned}
D & =(a-m)^{2}-4 b \\
& =m^{2}-2 a m+a^{2}-4 b \\
& =0
\end{aligned}
$$

식 (1)을 만족하는 두 $m$ 값을 $m_{1}, m_{2}$ 라 하면 두 접선

$$
\begin{aligned}
& y=m_{1} x \\
& y=m_{2} x
\end{aligned}
$$

는 서로 수직이므로

$$
m_{1} \cdot m_{2}=-1
$$

(1) 에서 근과 계수의 관계에서

$$
\begin{aligned}
m_{1} \cdot m_{2} & =a^{2}-4 b \\
& =-1
\end{aligned}
$$

$$
\therefore 4 b=a^{2}+1
$$

---

### 4-40. `JM1-04-40`

#### 문제
평면 위의 두 점 $A , B$ 가 주어져 있을 때, 선분 AB 를 빗변으로 하는 직각삼각 형 ABC 의 꼭지점 C 의 자취는 $A , B$ 를 지름의 양끝으로 하는 원이 된다. 이를 증명하여라.

#### 풀이
$A , B$ 의 좌표를 $\left(x_{1}, y_{1}\right),\left(x_{2}, y_{2}\right)$ 라 하고 C 의 좌표를 $(x, y)$ 라 하면

$$
\begin{aligned}
& \overline{AB}^{2}=\overline{BC}^{2}+\overline{CA}^{2} \\
& \overline{AB}^{2} \\
& =\left(x_{1}-x_{2}\right)^{2}+\left(y_{1}-y_{2}\right)^{2} \\
& =x_{1}^{2}-2 x_{1} x_{2}+x_{2}^{2}+y_{1}^{2}-2 y_{1} y_{2}+y_{2}^{2}
\end{aligned}
$$

$$
\begin{aligned}
& \overline{BC}^{2}+\overline{CA}^{2} \\
& =\left(x-x_{1}\right)^{2}+\left(y-y_{1}\right)^{2}+\left(x-x_{2}\right)^{2}+\left(y-y_{2}\right)^{2} \\
& =2 x^{2}-2\left(x_{1}+x_{2}\right) x+x_{1}{ }^{2}+x_{2}{ }^{2}+2 y^{2} \\
& \quad-2\left(y_{1}+y_{2}\right) y+y_{1}{ }^{2}+y_{2}{ }^{2}
\end{aligned}
$$

① = ② 에서

$$
\left(x-x_{1}\right)\left(x-x_{2}\right)+\left(y-y_{1}\right)\left(y-y_{2}\right)=0
$$

$\therefore A \left(x_{1}, y_{1}\right), B \left(x_{2}, y_{2}\right)$ 를 지름의 양끝 으로 하는 원이다.

---

### 4-41. `JM1-04-41`

#### 문제
직선 $(x+2 y+3)+k(x-y+2)=0$ 에 대하여 다음을 증명하여라.

(1) 이 직선은 두 점 $A (1,2), B(3,4)$ 을 지나는 직선과 평행할 수 없다.
(2) 임의의 실수 $k$ 에 대하여 두 점 $P (1,2), Q (-1,4)$ 를 잇는 선분상의 점 중에 서 위 방정식의 근이 되지 못하는 점이 있다.

#### 풀이
(1) 준 방정식은 기울기가 $\frac{k+1}{k-2}$ 인 직 선이다. 두 점 $A , B$ 를 지나는 직 선의 기울기는

$$
\frac{4-2}{3-1}=1
$$

준 직선과 직선 $\overline{ AB }$ 가 평행하기 위해 서는 기울기가 같아야 하므로

$$
\frac{k+1}{k-2}=1
$$

$\therefore k+1=k-2$ 이므로 불능이다.
$\therefore k$ 가 어떠한 값을 갖더라도 준 직 선은 $\overline{ AB }$ 와 평행할 수 없다.

(2) 준 직선은 두 직선
$$
\begin{aligned}
& x+2 y+3=0 \\
& x-y+2=0
\end{aligned}
$$
의 교점을 지나는 직선이다.
그런데 주어진 직선은 $k$ 가 어떠한 값을 갖더라도
$$
x-y+2=0
$$
은 될 수 없다.
∴ 선분 $\overrightarrow{ PQ }$ 와 직선 $x-y+2=0$ 의 교점은
$$
x+2 y+3+k(x-y+2)=0
$$
위의 점이 될 수 없다.
그런데
$f(x, y)=x-y+2$ 라 하면
$$
\begin{aligned}
& f(1,2) \times f(-1,4) \\
& =(1-2+2)(-1-4+2) \\
& =-3<0 \text { 이므로 }
\end{aligned}
$$
두 점 $P (1,2), Q (-1,4)$ 는 직선 $x-y+2=0$
를 경계로 하여 반대쪽에 있다.
∴ 선분 $\overline{ PQ }$ 와 직선 $x-y+2=0$ 는 교점을 가지게 되고 이 교점 은 준 방정식의 근이 될 수 없 다.

---

### 4-42. `JM1-04-42`

#### 문제
주어진 원 O 위에 두 점 $A , B$ 가 있다. O 를 지나 직선 AB 에 수직인 직선을 $l$ 이라 하고 원위의 임의의 점 P 에 대해 직선 PA 와 PB 가 직선 $l$ 과 만나는 점 을 각각 $S , T$ 라 하면 선분 OS 와 OT 의 길이의 곱은 항상 일정함을 증명하여 라.

#### 풀이
점 O 를 원점, 직선 $l$ 을 $x$ 축으로 하는 직교 좌표를 설정하고 원의 반지름을 $r$ 이 라 하자. 원의 방정식은

$$
x^{2}+y^{2}=r^{2}
$$

![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/%EC%A6%9D%EB%AA%85%EC%88%98%ED%95%99_%EC%9D%BC%EB%B0%98%EC%88%98%ED%95%99/1797042682105_img_036.jpg)
그런데 $\overline{ AB }$ 가 $x$ 축에 수직이므로 A 와 B 는 $x$ 축에 대칭이다.

따라서, $A (a, b), B (a,-b), P \left(x_{1}, y_{1}\right)$ 이라 하면

$$
\overline{PA}: y-b=\frac{y_{1}-b}{x_{1}-a}(x-a)
$$

$\overline{ PB }: y+b=\frac{y_{1}+b}{x_{1}-a}(x-a)$
점 S 는 직선 $\overline{ PA }$ 의 $x$ 절편이므로 $x$ 절편 $x_{ S }$ 는 (1)에서

$$
x_{s}=\frac{-b\left(x_{1}-a\right)}{y_{1}-b}+a
$$

점 T 는 직선 $\overline{ PB }$ 의 $x$ 절편이므로 $x$ 절편 $x_{ T }$ 는 (2)에서

$$
x_{T}=\frac{b\left(x_{1}-a\right)}{y_{1}+b}+a
$$

$$
\begin{aligned}
& \overline{OS} \cdot \overline{OT} \\
= & x_{S} \cdot x_{T} \\
= & \frac{-b^{2}\left(x_{1}-a\right)^{2}}{\left(y_{1}-b\right)\left(y_{1}+b\right)}-\frac{a b\left(x_{1}-a\right)}{y_{1}-b}
\end{aligned}
$$

$$
\begin{aligned}
& +\frac{a b\left(x_{1}-a\right)}{y_{1}+b}+a^{2} \\
= & \frac{-b^{2}\left(x_{1}-a\right)^{2}}{\left(y_{1}-b\right)\left(y_{1}+b\right)}-\frac{2 a b^{2}\left(x_{1}-a\right)}{\left(y_{1}-b\right)\left(y_{1}+b\right)} \\
& +a^{2} \\
= & \frac{-b^{2} x_{1}^{2}+a^{2} b^{2}}{y_{1}^{2}-b^{2}}+a^{2} \\
= & -b^{2}\left(\frac{x_{1}^{2}-a^{2}}{y_{1}^{2}-b^{2}}\right)+a^{2}
\end{aligned}
$$

그런데 $P \left(x_{1}, y_{1}\right), A (a, b)$ 는 원주상의 점이므로

$$
\begin{aligned}
& x_{1}^{2}+y_{1}^{2}=r^{2} \\
& a^{2}+b^{2}=r^{2}
\end{aligned}
$$

$$
\begin{aligned}
\therefore & \left(x_{1}{ }^{2}+y_{1}{ }^{2}\right)-\left(a^{2}+b^{2}\right) \\
= & \left(x_{1}{ }^{2}-a^{2}\right)+\left(y_{1}{ }^{2}-b^{2}\right) \\
= & 0
\end{aligned}
$$

$$
\therefore \frac{x_{1}^{2}-a^{2}}{y_{1}^{2}-b^{2}}=-1
$$

$$
\begin{aligned}
\therefore \overline{OS} \cdot \overline{OT} & =-b^{2}\left(\frac{x_{1}{ }^{2}-a^{2}}{y_{1}{ }^{2}-b^{2}}\right)+a^{2} \\
& =b^{2}+a^{2} \\
& =r^{2}
\end{aligned}
$$

$\therefore \overline{ OS }, \overline{ OT }$ 의 곱은 일정하다.
(별해)
$\triangle OAP$ 는 2 등변 삼각형이므로 $\overline{ PA }$ 의 중점을 Q 라 하면

$$
\overline{OQ} \perp \overline{PA}
$$

$$
\therefore \begin{aligned}
& \angle OPA \\
& =\frac{\pi}{2}-\angle POQ \\
& =\frac{\pi}{2}-\frac{1}{2} \angle AOP
\end{aligned}
$$

![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/%EC%A6%9D%EB%AA%85%EC%88%98%ED%95%99_%EC%9D%BC%EB%B0%98%EC%88%98%ED%95%99/1797042682105_img_037.jpg)
$\Delta BOP$ 는 2등변 삼각형이므로

$$
\begin{aligned}
& \angle OPB=\angle OBP \\
& \angle BOP+OPB+\angle OBP \\
& =\angle BOP+2 \angle OPB \\
& =\pi
\end{aligned}
$$

$$
\therefore \angle OPB=\frac{\pi}{2}-\frac{1}{2} \angle BOP
$$

또한,

$$
\begin{aligned}
& \angle BOP \\
& =\angle BOS+\angle SOA+\angle AOP \\
& \angle BOS=\angle SOA
\end{aligned}
$$

$$
\therefore \angle BOP=2 \angle SOA+\angle AOP
$$

$$
\therefore \frac{1}{2} \angle BOP=\angle SOA+\frac{1}{2} \angle AOP
$$

$$
\begin{aligned}
\therefore & \angle OTP \\
= & \pi-(\angle SOP+\angle OPB) \\
= & \pi-\left(\angle SOA+\angle AOP+\frac{\pi}{2}\right. \\
& \left.-\angle SOA-\frac{1}{2} \angle AOP\right) \\
= & \frac{\pi}{2}-\frac{1}{2} \angle AOP
\end{aligned}
$$

$$
=\angle OPA
$$

$\therefore \triangle OPS \backsim \triangle OTP$

$$
\begin{aligned}
& \therefore \overline{OT}: \overline{OP}=\overline{OP}: \overline{OS} \\
& \therefore \overline{OT} \cdot \overline{OS}=\overline{OP}^{2}
\end{aligned}
$$

그런데 $\overline{ OP }$ 는 주어진 원의 반지름이 므로 일정하다.
$\therefore \overline{ OT } \cdot \overline{ OS }$ 는 일정하다.

---

## 5. 함수 (27문항)

### 5-1. `JM1-05-01`

#### 문제
$x \geqq 0$ 에서 정의된 이차함수 $f(x)=a x^{2}+b$ 는 $1: 1$ 함수임을 보여라.

#### 풀이
$x_{1} \neq x_{2}$ 이면
$$
\begin{aligned}
& f\left(x_{1}\right)-f\left(x_{2}\right) \\
& =a x_{1}^{2}+b-\left(a x_{2}^{2}+b\right) \\
& =a\left(x_{1}-x_{2}\right)\left(x_{1}+x_{2}\right)
\end{aligned}
$$
그런테
$x_{1} \neq x_{2}, \quad x_{1}+x_{2}>0$ 이므로
$$
\begin{aligned}
& a\left(x_{1}-x_{2}\right)\left(x_{1}+x_{2}\right) \neq 0 \\
& \therefore f\left(x_{1}\right) \neq f\left(x_{2}\right)
\end{aligned}
$$
$\therefore f(x)$ 는 일대일 함수이다.

---

### 5-2. `JM1-05-02`

#### 문제
일차함수 $y=f(x)$ 의 그래프를 $x$ 축과 $y$ 축 방향으로 각각 $a$ 와 $b$ 만큼 평행이동 하였더니 원래의 그래프와 일치하였다.
직선 $y=f(x)$ 의 기울기는 $\frac{b}{a}$ 임을 보여라.

#### 풀이
$f(x)=m x+n$ 이라 하면 $y=f(x)$ 의 그래프를 $x$ 축과 $y$ 축 방향 으로 각각 $a, b$ 만큼 평행이동한 그래프는
$$
\begin{aligned}
y-b & =f(x-a) \\
& =m(x-a)+n \\
\therefore y & =m x-m a+n+b
\end{aligned}
$$
이 그래프는 원래의 그래프와 일치하므로 $m x-m a+n+b=m x+n$
$$
\begin{aligned}
& \therefore n=-m a+n+b \\
& \therefore m a=b \\
& \therefore m=\frac{b}{a}
\end{aligned}
$$

---

### 5-3. `JM1-05-03`

#### 문제
한 점에서 어떤 도형에 이르는 기리는 도형위의 점에서 주어진 정점에 이르는 거 리가 가장 짧은 것을 의미한다. 원점에서 유리함수 $y=\frac{a}{x}$ 를 나타내는 곡선에 이르는 거리는 $\sqrt{2|a|}$ 임을 보여라.

#### 풀이
그래프 위의 임의의 점 $P (x, y)$ 에서 원 점에 이르는 거리를 $d$ 라 하면
$$
d^{2}=x^{2}+y^{2}
$$
그런데 $y=\frac{a}{x}$ 이므로
$$
\begin{aligned}
d^{2} & =x^{2}+y^{2} \\
& =x^{2}+\frac{a^{2}}{x^{2}} \\
& \geqq 2 \sqrt{x^{2} \cdot \frac{a^{2}}{x^{2}}} \\
& =2|a|
\end{aligned}
$$
$$
\therefore d \geqq \sqrt{2|a|}
$$

---

### 5-4. `JM1-05-04`

#### 문제
유리수의 집합 Q 에서 정의된 함수 $f(x)$ 가 임의의 두 유리수 $a, b$ 에 대하여 다음 등식을 만족할 필요충분조건은 $f(x)$ 가 1 차 함수임을 보여라.

$$
\frac{1}{2}[f(a)+f(b)]=f\left(\frac{a+b}{2}\right)
$$

#### 풀이
(i) $f(x)=m x+n(m \neq 0)$ 이라 하면
임의의 유리수 $a, b$ 에 대하여
$$
\begin{aligned}
& f\left(\frac{a+b}{2}\right)=m\left(\frac{a+b}{2}\right)+n \\
& \quad=\frac{m(a+b)+2 n}{2} \\
& \quad=\frac{(m a+n)+(m b+n)}{2} \\
& \quad=\frac{1}{2}[f(a)+f(b)]
\end{aligned}
$$
(ii) $\frac{1}{2}[f(a)+f(b)]=f\left(\frac{a+b}{2}\right)$ 라 하면
$$
f(a)+f(b)=2 f\left(\frac{a+b}{2}\right)
$$
자연수 $n$ 에 대하여
$$
\begin{aligned}
& f[(n+1) x]+f[(n-1) x] \\
& \quad=2 f(n x)
\end{aligned}
$$
$$
\begin{aligned}
\therefore & f[(n+1) x]-f(n x) \\
& =f(n x)-f[(n-1) x]
\end{aligned}
$$

이는 임의의 자연수에 대해서 성립 하므로

$$
\begin{aligned}
& f(n x)-f[(n-1) x] \\
& =f[(n-1) x]-f[(n-2) x] \\
& =f[(n-1) x]-f[(n-3) x] \\
& \quad \cdots \cdots \\
& =f(x)-f(0)
\end{aligned}
$$

$$
\begin{aligned}
& \therefore f(n x)-f[(n-1) x] \\
& \quad=f(x)-f(0) \\
& \quad f[(n-1) x]-f[(n-2) x] \\
& \quad=f(x)-f(0) \\
& \quad \ldots \ldots \\
& f(2 x)-f(x)=f(x)-f(0)
\end{aligned}
$$

양변을 변변 더하여 정리하면

$$
f(n x)=n(f(x)-f(0))+f(0)
$$

$$
\begin{aligned}
\therefore & f(n) \\
& =n(f(1)-f(0))+f(1)
\end{aligned}
$$

$$
\begin{aligned}
f(x) & =f\left(n \cdot \frac{x}{n}\right) \\
& =n\left(f\left(\frac{x}{n}\right)-f(0)\right)+f(0)
\end{aligned}
$$

$$
\begin{aligned}
& \therefore f\left(\frac{x}{n}\right)=\frac{1}{n}(f(x)-f(0))+f(0) \\
& \therefore f\left(\frac{1}{n}\right)=\frac{1}{n}(f(1)-f(0))+f(0)
\end{aligned}
$$

(1) 에서 $x=\frac{1}{m}$ 을 대입하면

$$
\begin{aligned}
& f\left(\frac{n}{m}\right) \\
& =f\left(n \cdot \frac{1}{m}\right) \\
& =n\left(f\left(\frac{1}{m}\right)-f(0)\right)+f(0)
\end{aligned}
$$

$$
\begin{aligned}
= & n\left\{\frac{1}{m}(f(1)-f(0))+f(0)\right. \\
& -f(0)+f(0) \\
= & \frac{n}{m}(f(1)-f(0))+f(0) \\
p & =f(1)-f(0), \quad q=f(0)
\end{aligned}
$$

라 놓으면

임의의 유리수 $x=\frac{n}{m}$ 에 대해

$$
\begin{aligned}
\therefore f(x) & =f\left(\frac{n}{m}\right) \\
& =\frac{n}{m} p+q \\
& =p x+q
\end{aligned}
$$

따라서, 주어진 조건이 성립할 필요충 분조건은 $f(x)$ 가 1 차 함수이다.
(별해) (미분법)
$\frac{1}{2}(f(a)+f(b))=f\left(\frac{a+b}{2}\right)$ 에서 양변을 $a$ 에 관하여 미분하면

$$
\frac{1}{2} f^{\prime}(a)=\frac{1}{2} f^{\prime}\left(\frac{a+b}{2}\right)
$$

$a=0$ 를 대입하면

$$
f^{\prime}\left(\frac{b}{2}\right)=f^{\prime}(0)
$$

식 (1) 은 임의의 $b$ 에 대하여 성립한다.
$\therefore x=\frac{b}{2}$ 라 놓으면

$$
f^{\prime}(x)=f^{\prime}(0)
$$

$f^{\prime}(0)$ 는 상수이므로

$$
f(x)=\left(f^{\prime}(0)\right) x+c
$$

$\therefore f(x)$ 는 1 차함수이다.

---

### 5-5. `JM1-05-05`

#### 문제
곡선 $y=\sqrt{4 x-8}$ 과 직선 $y=x+k$ 가 두 점에서 만날 때, $k$ 의 값의 범위 는 $-2 \leqq k<-1$ 임을 보여라.

#### 풀이
직선 $y=x+k$ 가 점 $(2,0)$ 를 지날 때 부터 곡선에 접할 때의 사이에 있을 때 곡선과 두 점에서 만난다.
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/%EC%A6%9D%EB%AA%85%EC%88%98%ED%95%99_%EC%9D%BC%EB%B0%98%EC%88%98%ED%95%99/1797042682105_img_038.jpg)

( i ) $y=x+k$ 가 점 $(2,0)$ 를 지날 때
$$
k=-2
$$
(ii) 직선이 곡선에 접할 때
$$
\begin{aligned}
& (x+k)^{2}=(\sqrt{4 x-8})^{2} \\
& \therefore x^{2}+2(k-2) x+k^{2}+8=0
\end{aligned}
$$
중근을 가지므로
$$
\begin{aligned}
D / 4 & =(k-2)^{2}-\left(k^{2}+8\right) \\
& =-4 k-4 \\
& =0
\end{aligned}
$$
$$
\therefore k=-1
$$
$\therefore-2 \leqq k<-1$ 일 때 두 점에서 만난다.

---

### 5-6. `JM1-05-06`

#### 문제
실수에서 실수로의 함수 $f$ 가 임의의 실수 $x, y$ 에 대하여 $f(x+y)=f(x)+f(y)$ 가 성립한다고 한다.
임의의 유리수 $r$ 에 대하여 $f(r x)=r f(x)$ 임을 보여라.

#### 풀이
( i ) 임의의 자연수 $n$ 과 실수 $x$ 에 대하여

$$
\begin{aligned}
f(n x) & =f((n-1) x+x) \\
& =f((n-1) x)+f(x)
\end{aligned}
$$

$$
\begin{aligned}
\therefore f(2 x) & =f(x)+f(x) \\
f(3 x) & =f(2 x)+f(x)
\end{aligned}
$$

$$
f(n x)=f((n-1) x)+f(x)
$$

좌변과 우변을 변변 더하면

$$
f(n x)=n f(x)
$$

또한 $f(0)=f(0)+f(0)$ 이므로

$$
f(0)=0
$$

$$
\begin{aligned}
f(0) & =f(n x-n x) \\
& =f(n x+(-n x)) \\
& =f(n x)+f(-n x) \\
& =n f(x)+f(-n x) \\
& =0
\end{aligned}
$$

$$
\therefore f(-n x)=-n f(x)
$$

∴ 임의의 정수 $n$ 에 대해
$f(n x)=n f(x)$ 가 성립한다.
( ii ) $r=\frac{q}{p}$ ( $p, q$ 는 정수)라 하면

$$
\begin{aligned}
& f(r x) \\
& =f\left(\frac{q x}{p}\right)=f\left(q\left(\frac{x}{p}\right)\right)=q f\left(\frac{x}{p}\right)
\end{aligned}
$$

그런데 정수 $p$ 에 대하여

$$
f(x)=f\left(p\left(\frac{x}{p}\right)\right)=p f\left(\frac{x}{p}\right)
$$

$$
\therefore f\left(\frac{1}{p} x\right)=\frac{1}{p} f(x)
$$

$$
\begin{aligned}
\therefore f(r x) & =q f\left(\frac{1}{p} x\right) \\
& =\frac{q}{p} f(x) \\
& =r f(x)
\end{aligned}
$$

---

### 5-7. `JM1-05-07`

#### 문제
전 실수구간에서 정의된 함수 $f$ 가 임의의 실수 $p, q$ 에 대하여 $f(p+q)=f(p)+f(q)-b$ 를 만족할 때, 적당한 실수 $a$ 에 대하여 $f(x)=a x+b$ 임을 증명하여라.

#### 풀이
$$
\begin{aligned}
& f(p+q)=f(p)+f(q)-b \text { 이므로 } \\
& f(0)=f(0)+f(0)-b \\
& \therefore f(0)=b \\
& \therefore f(p+1)=f(p)+f(1)-f(0) \\
& \therefore f(p+1)-f(p)=f(1)-f(0) \\
& \therefore \frac{f(p+1)-f(p)}{(p+1)-p} \\
& \quad=\frac{f(1)-f(0)}{1-0}
\end{aligned}
$$

∴ 좌표 평면상에서 두 점 $(0, f(0))$, $(1, f(1))$ 을 지나는 직선의 기울기와 $(p, f(p)),(p+1, f(p+1))$ 을 지나는 직선의 기울기가 항상 같다.
∴ 임의의 $p$ 에 대하여 성립하므로 점 $(p, f(p))$ 는 두 점 $(0, f(0))$, $(1, f(1))$ 을 지나는 직선 위에 있다.

따라서, $f(1)-f(0)=a$ 라 하면 (1) 에서 $y=f(x)$ 는 기울기가 $a$ 인 직선 이므로

$$
f(x)=a x+r
$$

그런데 $f(0)=b$ 이므로 $\quad r=b$

$$
\therefore f(x)=a x+b
$$

---

### 5-8. `JM1-05-08`

#### 문제
다항함수 $f(x)$ 에 대하여 $f(a) f(b) \neq 0$ 라 하자. $a$ 와 $b$ 사이에 $f(x)=0$ 의 근이 홀수개이면 $f(a) f(b)<0$ $f(x)=0$ 의 근이 없거나 짝수개이면 $f(a) f(b)>0$ 임을 보여라.

#### 풀이
$a<b$ 라고 하자.
또한 $a, b$ 사이에 있는 $f(x)=0$ 의 모든 근을 $\alpha_{1}, \alpha_{2}, \cdots \cdots$, $\alpha_{n}$ 이라 하자.
$$
\begin{aligned}
& f(\alpha i)=0 \text { 이므로 } \\
& f(x)=\left(x-\alpha_{1}\right)\left(x-\alpha_{2}\right) \cdots \cdots\left(x-\alpha_{n}\right) q(x) \\
& \therefore \frac{f(a)}{f(b)} \\
& \quad=\frac{a-\alpha_{1}}{b-\alpha_{1}} \cdot \frac{a-\alpha_{2}}{b-\alpha_{2}} \cdots \cdots \frac{a-\alpha_{n}}{b-\alpha_{n}} \cdot \frac{q(a)}{q(b)}
\end{aligned}
$$
그런데 $\frac{q(a)}{q(b)}>0$
왜냐하면, 만일 $\frac{q(a)}{q(b)}<0$ 라 하면 $a$ 와 $b$ 사이에 $q(x)=0$ 의 근이 존재하 게 되어
$f(x)=0$ 의 모든 근은 $\alpha_{1}, \cdots \cdots, \alpha_{n}$ 이 라는 가정에 모순이다.
$i=1,2, \cdots \cdots, n$ 에 대하여 $a<\alpha_{i}<b$ 이므로
$$
\frac{a-\alpha_{i}}{b-\alpha_{i}}<0
$$
$\therefore n$ 이 홀수이면 $\frac{f(a)}{f(b)}<0$
$$
\therefore f(a) \cdot f(b)<0
$$
$\therefore n$ 이 0 또는 짝수이면 $\frac{f(a)}{f(b)}>0$
$$
\therefore f(a) \cdot f(b)>0
$$

---

### 5-9. `JM1-05-09`

#### 문제
$f(x)=x^{2}+p x+q, \quad g(x)=x^{2}+r$ 에 대하여 $f \cdot g=g \cdot f$ 일 조건은 $p=0, q=r$ 임을 보여라.

#### 풀이
$f \cdot g(x)$
$$
\begin{aligned}
& =\left(x^{2}+r\right)^{2}+p\left(x^{2}+r\right)+q \\
& =x^{4}+(2 r+p) x^{2}+r^{2}+p r+q \\
& g \cdot f(x) \\
& =\left(x^{2}+p x+q\right)^{2}+r \\
& =x^{4}+2 p x^{3}+\left(p^{2}+2 q\right) x^{2}+2 p q x+q^{2}+r
\end{aligned}
$$
등식 $f \cdot g(x)=g(x)$ 는 항등식이므로
$$
\begin{aligned}
& 2 p=0 \\
& p^{2}+2 q=2 r+p \\
& \therefore p=0, \quad q=r
\end{aligned}
$$

---

### 5-10. `JM1-05-10`

#### 문제
$y=f(x)$ 는 $y$ 축 위에 꼭지점이 있는 포물선이라고 한다. $f(1)-f(0)=1$ 이고 $f(a)=b, f(b)=c, f(c)=a$ 이면 $(a+b)(b+c)(c+a)=1$ 임을 증명하여라. $(a, b, c$ 는 서로 다른 실수)

#### 풀이
$$
\begin{aligned}
& f(x)=m x^{2}+n(m \neq 1) \text { 이라 하면 } \\
& f(1)-f(0)=m=1 \\
& \therefore f(x)=x^{2}+n \\
& \therefore f(a)=a^{2}+n=b \\
& \quad f(b)=b^{2}+n=c \\
& \quad f(c)=c^{2}+n=a
\end{aligned}
$$
(1)-(2)
$$
b-c=a^{2}-b^{2}=(a+b)(a-b)
$$
(2) - ③
$$
c-a=b^{2}-c^{2}=(b+c)(b-c)
$$
(3)-(1)
$$
\begin{aligned}
& a-b=c^{2}-a^{2}=(c+a)(c-a) \\
& \therefore(a-b)(b-c)(c-a) \\
& =(a+b)(b+c)(c+a)(a-b)(b-c)(c-a)
\end{aligned}
$$
$(a-b)(b-c)(c-a) \neq 0$ 이므로
$$
(a+b)(b+c)(c+a)=1
$$

---

### 5-11. `JM1-05-11`

#### 문제
$f_{1}(x)=|x-1|, \quad f_{n+1}(x)=f\left(f_{n}(x)\right)$ 일 때 방정식 $f_{n}(x)=\frac{1}{2}$ 의 근은 $2 n$ 개 임을 증명하여라.

#### 풀이
자연수 $k$ 에 대하여
( i ) $f_{k}(a)=\frac{1}{2}$ 이면
$$
\begin{aligned}
& f_{k+1}(a) \\
& =\left|f_{k}(a)-1\right|=\left|\frac{1}{2}-1\right|=\frac{1}{2}
\end{aligned}
$$
( ii ) $f_{k}(a)=m+\frac{1}{2}$ ( $m$ 은 자연수) 이면
$$
\begin{aligned}
f_{k+1}(a) & =\left|f_{k}(a)-1\right| \\
& =\left|m+\frac{1}{2}-1\right| \\
& =(m-1)+\frac{1}{2}
\end{aligned}
$$
$\therefore 1 \leqq m \leqq n$ 이면
$$
\begin{aligned}
& f_{1}\left(m+\frac{1}{2}\right)=(m-1)+\frac{1}{2} \\
& f_{2}\left(m+\frac{1}{2}\right)=(m-2)+\frac{1}{2}
\end{aligned}
$$
$$
f_{m}\left(m+\frac{1}{2}\right)=\frac{1}{2}
$$
(1), (2) 에 의하여
$$
x=m+\frac{1}{2}
$$
$(m$ 은 $0 \leqq m \leqq n$ 인 정수)은
$f_{n}(x)=\frac{1}{2}$ 의 근이다.
(iii) $f_{k}(a)=-m+\frac{1}{2}$ ( $m$ 은 자연수) 이면
$$
\begin{aligned}
f_{k+1}(a) & =\left|f_{k}(a)-1\right| \\
& =\left|-m+\frac{1}{2}-1\right| \\
& =\left|-m-\frac{1}{2}\right|
\end{aligned}
$$
$$
\begin{aligned}
& =m+\frac{1}{2} \\
f_{k+2}(a) & =(m-1)+\frac{1}{2}
\end{aligned}
$$
따라서:
$$
\begin{aligned}
& f_{1}\left(-m+\frac{1}{2}\right)=m+\frac{1}{2} \\
& f_{2}\left(-m+\frac{1}{2}\right)=(m-1)+\frac{1}{2}
\end{aligned}
$$
$$
\begin{aligned}
& f_{m}\left(-m+\frac{1}{2}\right)=1+\frac{1}{2} \\
& f_{m+1}\left(-m+\frac{1}{2}\right)=\frac{1}{2}
\end{aligned}
$$
$$
\begin{aligned}
\therefore x=-m & +\frac{1}{2} \\
& (1 \leqq m \leqq n-1) \text { 은 }
\end{aligned}
$$
$f_{n}(x)=\frac{1}{2}$ 의 근이다.

(3), (4) 에 의하여
$f_{n}(x)=\frac{1}{2}$ 의 근은

$$
x=m+\frac{1}{2} \quad(-(n-1) \leqq m \leqq n)
$$

∴ 근의 갯수는 $2 n$ 개이다.
(참고)
$y=f_{n}(x)$ 의 그래프는 그림과 같다.
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/%EC%A6%9D%EB%AA%85%EC%88%98%ED%95%99_%EC%9D%BC%EB%B0%98%EC%88%98%ED%95%99/1797042682105_img_039.jpg)

$f_{n}(x)=\frac{1}{2}$ 의 근의 수는 $y=f_{n}(x)$ 와 $y=\frac{1}{2}$ 의 교점의 수와 일치하므로 근의 수는 $2 n$ 개 이다.

---

### 5-12. `JM1-05-12`

#### 문제
다음과 같은 관계를 가진 함수 $f_{i}(i=1,2, \cdots)$ 가 있다.
$$
f_{1}(x)=x-1, \quad f_{n}(x)=f \cdot f_{n-1}(x)
$$
다항함수 $g(x)$ 에 대하여 $y=f_{n} \cdot g(x)$ 와 $y=g \cdot f_{n}(x)$ 의 그래프는 $y=g(x)$ 의 그래프를 각각 $y$ 축 방향으로 $-n$ 과 $x$ 축 방향으로 $n$ 만큼씩 평 행이동한 것임을 보여라.

#### 풀이
$$
\begin{aligned}
f_{n}(x) & =f \cdot f_{n-1}(x) \\
& =f_{n-1}(x)-1 \\
& =f_{n-2}(x)-2 \\
& \cdots \cdots \\
& =f_{1}(x)-(n-1) \\
& =x-n
\end{aligned}
$$

따라서,

( i )
$$
\begin{aligned}
y & =f_{n} \cdot g(x) \\
& =g(x)-n
\end{aligned}
$$
( ii )
$$
\begin{aligned}
y & =g \cdot f_{n}(x) \\
& =g(x-n)
\end{aligned}
$$

$\therefore y=f_{n} \cdot g(x)$ 는 $y=g(x)$ 를 $y$ 축 방향으로 $-n$ 만큼 평행이동한 것이며

$$
\begin{aligned}
& y=g \cdot f_{n}(x) \text { 는 } \\
& y=g(x) \text { 를 } x \text { 축 방향으로 } n \text { 만큼 } \\
& \text { 평행이동한 것이다. }
\end{aligned}
$$

---

### 5-13. `JM1-05-13`

#### 문제
실수 $a, b, c, d$ 에 대하여 다음 함수 $f(x)$ 가 분수함수가 되기 위한 필요조건 은 $c \neq 0$ 이고 $a d-b c \neq 0$ 임을 보여라.
$$
f(x)=\frac{a x+b}{c x+d}
$$

#### 풀이
( i ) $c=0$ 이면

$$
f(x)=\frac{a x+b}{d}=\left(\frac{a}{d}\right) x+\left(\frac{b}{d}\right)
$$

이므로 분수함수가 아닌 다항함수 가 된다.

$$
\therefore c \neq 0
$$

( ii )
$$
\begin{aligned}
f(x) & =\frac{a x+b}{c x+d} \\
& =\frac{a}{c}+\frac{b+\frac{a b}{c}}{c x+d} \\
& =\frac{a}{c}+\frac{b c-a d}{c(c x+d)}
\end{aligned}
$$
$b c-a d=0$ 이면 $f(x)$ 는 상수 함수가 된다.
$$
\therefore a d-b c \neq 0
$$

( i ), ( ii ) 에서
$f(x)$ 가 분수함수일 필요 조건은

$$
c \neq 0, \quad a d-b c \neq 0
$$

---

### 5-14. `JM1-05-14`

#### 문제
$x$ 축 위의 $x$ 좌표가 양인 임의의 점 P 에서 직선 $l: m x-y=0$ 에 내린 수 선의 발을 Q 라고 할 때 삼각형 OPQ 의 넓이를 $f(x)$ 라 하면 $f(x)$ 는 2 차 함수 이며 $m \neq 0$ 이면 점 Q 의 $x$ 좌표 $g(m)$ 은 $m$ 에 관한 2 차 함수임을 보여라.

#### 풀이
( i ) P 의 좌표를 $(x, 0)$ 라 하면

$$
\begin{aligned}
& \overline{PQ}=\frac{|m x|}{\sqrt{m^{2} \mid 1}} \\
& \therefore \overline{OQ^{2}}=\overline{OP}^{2}-\overline{PQ}^{2} \\
& \quad=x^{2}-\frac{m^{2} x^{2}}{m^{2}+1} \\
& \quad=\frac{x^{2}}{m^{2}+1} \\
& \therefore \overline{OQ}=\frac{x}{\sqrt{m^{2}+1}} \\
& \therefore f(x)=\frac{1}{2} \overline{OQ} \cdot \overline{PQ} \\
& =\frac{|m| x^{2}}{2\left(m^{2}+1\right)}
\end{aligned}
$$

$\therefore f(x)$ 는 2 차 함수이다.

( ii )
$$
\begin{aligned}
& f(x)=m x \text { 에서 } \\
& \frac{m x^{2}}{2\left(m^{2}+1\right)}-m x \\
& =\frac{m x\left(x-2\left(m^{2}+1\right)\right)}{2\left(m^{2}+1\right)} \\
& =0 \\
& \therefore x=0 \text { or } x=2\left(m^{2}+1\right) \\
& \therefore g(m)=2\left(m^{2}+1\right) \text { 은 }
\end{aligned}
$$
$m$ 에 관한 2 차 함수이다.

---

### 5-15. `JM1-05-15`

#### 문제
전 실수구간에서 연속인 함수 $f(x)$ 와 2 차함수 $g(x)$ 에 대하여 함수 $y=f \cdot g(x)$ 의 그래프는 적당한 $a$ 에 대하여 $x=a$ 에 대칭이다. 이를 증명하여라.

#### 풀이
$g(x)$ 는 2 차 함수이므로 포물선의 축에 대해 대칭이다.
$y=g(x)$ 는 직선 $x=a$ 가 축이라 하면 $x=a$ 에 대칭이다.
$$
\begin{aligned}
& \therefore g(2 a-x)=g(x) \\
& \therefore f \cdot g(2 a-x)=f \cdot g(x)
\end{aligned}
$$
$\therefore y=f \cdot g(x)$ 는 $x=a$ 에 대칭이다.

---

### 5-16. `JM1-05-16`

#### 문제
합성함수 $f \cdot g(x)$ 에 대하여 다음을 증명하여라.
(1) $g(x)$ 가 기함수이고 $f \cdot g(x)$ 가 기함수이면 $f(x)$ 도 기함수이다.
(2) $g(x)$ 가 우함수이면 $f \cdot g(x)$ 는 우함수이다.

#### 풀이
(1) 함수 $g(x)$ 와 $f \cdot g(x)$ 가 기함수이므로
$$
\begin{aligned}
& g(-x)=-g(x) \\
& \begin{aligned}
(f \cdot g)(-x) & =-(f \cdot g)(x) \\
& =-f \cdot g(x)
\end{aligned}
\end{aligned}
$$
$$
\begin{aligned}
\therefore f(g(-x)) & =f(-g(x)) \\
& =-f(g(x))
\end{aligned}
$$
$g(x)=t$ 라 놓으면
$$
f(-t)=-f(t)
$$
$\therefore f(x)$ 는 기함수이다.
(2)
$$
\begin{aligned}
& g(-x)=g(x) \text { 이므로 } \\
& \begin{aligned}
f \cdot g(-x) & =f(g(-x)) \\
& =f(g(x)) \\
& =f \cdot g(x)
\end{aligned}
\end{aligned}
$$
$\therefore f \cdot g(x)$ 는 우함수이다.

---

### 5-17. `JM1-05-17`

#### 문제
기함수 $f(x)$ 의 역함수를 $g(x)$ 라고 할 때 방정식 $f(x)=g(x)$ 의 모든 근의 합은 0 임을 보여라.

#### 풀이
방정식 $f(x)=g(x)$ 의 한 근을 $\alpha$ 라 하면 $f(\alpha)=\beta, g(\alpha)=\beta$ 인 $\beta$ 가 존재한다.
$g=f^{-1}$ 이므로 $\quad f(\beta)=\alpha$
그런데 함수 $f(x)$ 는 기함수이므로
$$
\begin{aligned}
& f(-\alpha)=-f(\alpha)=-\beta, \\
& f(-\beta)=-f(\beta)=-\alpha \\
& \therefore g(-\alpha)=-\beta \\
& \therefore f(-\alpha)=g(-\alpha)
\end{aligned}
$$
$\therefore-\alpha$ 는 $f(x)=g(x)$ 의 근이다.
$\therefore \alpha$ 가 근이면 $-\alpha$ 도 근이므로 모든 근 의 합은 0 이다.

(별해)

( i ) $y=f(x)$ 가 $y=x$ 에 대칭일 때 즉, $f(x)=g(x)$ 일 때 임의의 실수 $x$ 에 대하여 $f(x)=g(x)$ 가 성립한다
또한, $f(x)$ 는 기함수이므로
$$
\begin{aligned}
f(-x) & =-f(x) \\
& =-g(x) \\
& =g(-x)
\end{aligned}
$$
∴ 모든 근의 합은 0
( ii ) $f(x) \neq g(x)$ 일 때 $y=f(x)$ 와 $y=g(x)$ 의 교점은 직 선 $y=x$ 위에 있다.
따라서, $f(x)=g(x)$ 의 한 근을 $\alpha$ 라 하면
$$
\begin{aligned}
& f(-\alpha)=-f(\alpha)=-\alpha \\
& \therefore g(-\alpha)=-\alpha \\
& \therefore f(-\alpha)=g(-\alpha)
\end{aligned}
$$
$\therefore-\alpha$ 도 근이다.
∴ 모든 근의 합은 0이다.

---

### 5-18. `JM1-05-18`

#### 문제
기함수 $f(x)$ 가 어떤 실수 $a$ 에 대하여 항상 다음 등식을 만족한다고 한다.
(a) $f(x)=f(a-x)$
(b) $f(x)=f(x+2 a)$
이 때
(1) $g(x)=f\left(x+\frac{a}{2}\right)$ 와 같이 정의된 함수 $g(x)$ 는 우함수임을 보여라.
(2) 정수 $n$ 에 대하여 $g_{n}(x)=f\left(x+n a+\frac{a}{2}\right)$ 는 우함수임을 보여라.

#### 풀이
(1)

$$
\begin{aligned}
g(-x) & =f\left(-x+\frac{a}{2}\right) \\
& =f\left(a-\left(-x+\frac{a}{2}\right)\right) \\
& =f\left(x+\frac{a}{2}\right) \\
& =g(x)
\end{aligned}
$$

$\therefore g(x)$ 는 우함수이다.

(2)
$$
\begin{aligned}
g_{n}(-x) & =f\left(-x+n a+\frac{a}{2}\right) \\
& =f\left(a-\left(-x+n a+\frac{a}{2}\right)\right. \\
& =f\left(x-n a+\frac{a}{2}\right)
\end{aligned}
$$

그런데

$$
\begin{aligned}
& f(x)=f(x+2 a) \\
& =f((x+2 a)+2 a) \\
& =f(x+4 a) \\
& \quad \cdots \cdots \cdots \\
& =f(x+2 n a) \text { 이므로 } \\
& f\left(x-n a+\frac{a}{2}\right) \\
& =f\left(\left(x-n a+\frac{a}{2}\right)+2 n a\right) \\
& =f\left(x+n a+\frac{a}{2}\right) \\
& =g_{n}(x) \\
& \therefore g_{n}(-x)=g_{n}(x)
\end{aligned}
$$

$\therefore g_{n}(x)$ 는 우함수이다.

---

### 5-19. `JM1-05-19`

#### 문제
자연수의 집합 N 에서 정의된 다음과 같은 두 함수가 있다.
(1) $f(n): n$ 을 자연수 $a$ 로 나눈 나머지
(2) $g(n): n^{2}$
이 때, 합성함수 $f \cdot g(n)$ 의 치역은 원소의 수가 $\frac{a}{2}+2$ 보다 작음을 증명 하여라.

#### 풀이
$f \cdot g(n)=f\left(n^{2}\right)$ 이므로 $f \cdot g(n)$ 의 치역은 $n^{2}$ 을 $a$ 로 나눈 나머 지들이다.
$n=a p \pm r(0 \leqq r<a)$ 이라 하면
$$
\begin{aligned}
n^{2} & =(a p \pm r)^{2} \\
& =a^{2} p^{2} \pm 2 a p r+r^{2} \\
& =a\left(a p^{2} \pm 2 p r\right)+r^{2}
\end{aligned}
$$
$\therefore n^{2}$ 을 $a$ 로 나눈 나머지는 $r^{2}$ 을 $a$ 로 나눈 나머지와 같다.
( i ) $a=2 k+1$ ( $k$ 는 정수) 이면 임의의 자연수 $n$ 은
$a p, \quad a p \pm 1, \quad a p \pm 2, \cdots \cdots, \quad a p \pm k$ 중의 하나이다.
$\therefore n^{2}=a q+r^{2}(0 \leqq r \leqq k)$ 와 같 이 나타내어 진다.
$\therefore n^{2}$ 을 $a$ 로 나눈 나머지들의 갯수를 $h(n)$ 이라 하면
$$
\begin{aligned}
h(n) & \leqq k+1 \\
& =\frac{a+1}{2}<\frac{a}{2}+2
\end{aligned}
$$
( ii ) $a=2 k$ ( $k$ 는 정수) 이면 임의의 자연수 $n$ 은
$a p, \quad a p \pm 1, \quad a p \pm 2, \cdots \cdots, \quad a p \pm(k$ $-1), a p \pm k$ 중의 하나이고
$$
n^{2}=a q+r^{2}(0 \leqq r \leqq k)
$$
$$
\begin{aligned}
\therefore h(n) & \leqq k+1 \\
& =\frac{a}{2}+1<\frac{a}{2}+2
\end{aligned}
$$

---

### 5-20. `JM1-05-20`

#### 문제
$x=y=0$ 는 아닌 실수 $x, y$ 에 대하여 $\frac{3 x^{2}+2 x y+y^{2}}{3 x^{2}+2 x y+3 y^{2}}$ 의 최대값이 1 임을 보여라.

#### 풀이
$x \neq 0$ 라 하면
$y=k x$ 인 실수 $k$ 가 존재한다.
$$
\begin{aligned}
\therefore \text { 준식 } & =\frac{3 x^{2}+2 k x^{2}+k^{2} x^{2}}{3 x^{2}+2 k x^{2}+3 k^{2} x^{2}} \\
& =\frac{3+2 k+k^{2}}{3+2 k+3 k^{2}} \\
& =t \text { 라 하면 }
\end{aligned}
$$
$$
\begin{aligned}
& t\left(3 k^{2}+2 k+3\right)=k^{2}+2 k+3 \\
& (3 t-1) k^{2}+2(t-1) k+3(t-1)=0
\end{aligned}
$$
이 방정식을 만족하는 $k$ 의 값이 존재 해야 하므로
$$
\begin{gathered}
D / 4=(t-1)^{2}-3(t-1)(3 t-1) \\
=-8 t^{2}+10 t-2 \geqq 0
\end{gathered}
$$
$$
\begin{aligned}
\therefore & 8 t^{2}-10 t+2 \\
& =2(4 t-1)(t-1) \leqq 0
\end{aligned}
$$
$$
\therefore \frac{1}{4} \leqq t \leqq 1
$$
∴ 준식의 최대값은 1 이다.

---

### 5-21. `JM1-05-21`

#### 문제
이차방정식 $x^{2}+x+1=0$ 의 두 근 $\alpha, \beta$ 에 대하여 $f(n)=\alpha^{n}+\beta^{n}$ 이 라고 하자. $f(n)$ 의 정의역이 정수일 때, 함수 $f(n)$ 은 주기함수임을 밝히고, 치 역의 모든 원소의 합은 0 임을 보여라.

#### 풀이
$\alpha, \beta$ 는 $x^{2}+x+1=0$ 의 두 근이므로
$$
\begin{aligned}
& \alpha^{2}+\alpha+1=0 \\
& \beta^{2}+\beta+1=0
\end{aligned}
$$
(1), (2)에 각각 $\alpha-1, \quad \beta-1$ 을 곱하면
$$
\begin{aligned}
& \alpha^{3}-1=0 \\
& \beta^{3}-1=0
\end{aligned}
$$

(1) 임의의 정수 $n$ 에 대해서
$$
\begin{aligned}
f(n+3) & =\alpha^{n+3}+\beta^{n+3} \\
& =\alpha^{n} \cdot \alpha^{3}+\beta^{n} \cdot \beta^{3} \\
& =\alpha^{n}+\beta^{n} \\
& =f(n)
\end{aligned}
$$
$\therefore f(n)$ 은 주기 3 인 주기함수이다.
(2) 함수 $f(n)$ 의 정의구역이 정수이고 주 기가 3 이므로 $f(n)$ 의 치역은
$\{f(0), f(1), f(2)\}$ 이다.
$$
\therefore \begin{aligned}
& f(0)+f(1)+f(2) \\
& =\left(\alpha^{0}+\beta^{0}\right)+(\alpha+\beta)+\left(\alpha^{2}+\beta^{2}\right) \\
& =\left(\alpha^{2}+\alpha+1\right)+\left(\beta^{2}+\beta+1\right) \\
& =0
\end{aligned}
$$

---

### 5-22. `JM1-05-22`

#### 문제
$f(x)=\left(a_{1} x+b_{1}\right)^{2}+\left(a_{2} x+b_{2}\right)^{2}+\cdots+\left(a_{n} x+b_{n}\right)^{2}$ 을 이용하여 다음 부등식을 증명하여라.
$$
\begin{aligned}
\left(a_{1} b_{1}\right. & \left.+a_{2} b_{2}+\cdots+a_{n} b_{n}\right)^{2} \\
& \leqq\left(a_{1}^{2}+a_{2}^{2}+\cdots+a_{n}^{2}\right)\left(b_{1}^{2}+b_{2}^{2}+\cdots+b_{n}^{2}\right)
\end{aligned}
$$

#### 풀이
22

$$
\begin{aligned}
f(x)= & \left(a_{1} x+b_{1}\right)^{2}+\cdots+\left(a_{n} x+b_{n}\right)^{2} \\
= & \left(a_{1}^{2} x^{2}+2 a_{1} b_{1} x+b_{1}^{2}\right)+\cdots \\
& +\left(a_{n}^{2} x^{2}+2 a_{n} b_{n} x+b_{n}^{2}\right) \\
= & \left(a_{1}^{2}+a_{2}^{2}+\cdots+a_{n}^{2}\right) x^{2} \\
& +2\left(a_{1} b_{1}+a_{2} b_{2}+\cdots+a_{n} b_{n}\right) x \\
& +\left(b_{1}^{2}+\cdots+b_{n}^{2}\right) \\
= & \left(a_{1}^{2}+a_{2}^{2}+\cdots+a_{n}^{2}\right) \\
& \times\left(x+\frac{a_{1} b_{1}+\cdots+a_{n} b_{n}}{a_{1}^{2}+\cdots+a_{n}^{2}}\right)^{2} \\
& +\left(b_{1}^{2}+\cdots+b_{n}^{2}\right) \\
& -\frac{\left(a_{1} b_{1}+\cdots+a_{n} b_{n}\right)^{2}}{a_{1}^{2}+\cdots+a_{n}^{2}}
\end{aligned}
$$

그런데 임의의 $x$ 에 대하여
$f(x) \geqq 0$ 이므로

$$
\begin{aligned}
& f\left(-\frac{a_{1} b_{1}+\cdots+a_{n} b_{n}}{a_{1}^{2}+\cdots+a_{n}^{2}}\right) \\
& =\left(b_{1}^{2}+\cdots+b_{n}^{2}\right)-\frac{\left(a_{1} b_{1}+\cdots+a_{n} b_{n}\right)^{2}}{a_{1}^{2}+\cdots+a_{n}^{2}} \\
& \geqq 0
\end{aligned}
$$

양변에 $a_{1}{ }^{2}+\cdots+a_{n}{ }^{2}$ 을 곱하여 정리하 면

$$
\begin{aligned}
\left(a_{1}^{2}+\cdots+a_{n}^{2}\right)\left(b_{1}^{2}\right. & \left.+\cdots+b_{n}^{2}\right) \\
& \geqq\left(a_{1} b_{1}+\cdots+a_{n} b_{n}\right)^{2}
\end{aligned}
$$

---

### 5-23. `JM1-05-23`

#### 문제
다음과 같은 두 집합 $A , B$ 에 대하여 $f(x)=a x+b$ ( $a, b$ 는 자연수) 가 A 에서 B 로의 $1: 1$ 함수가 되도록 $a, b$ 의 값을 정할 때 다음을 증명하여라.
$$
\begin{aligned}
& A=\{1,2, \cdots, m\} \\
& B=\{1,2, \cdots, n\}, \quad m+1<n
\end{aligned}
$$
(1) $a$ 가 취할 수 있는 최대값은 $\left[\frac{n-1}{m}\right]$ 이다. (단, $[x]$ 는 $x$ 를 넘지 않는 최대의 정수이다.)
(2) $b$ 의 최대값은 $n-m$ 이다.
(3) $b$ 의 최대값은 $a$ 가 최대일 때 최소이고, 그 때 $b$ 의 값은 $m$ 보다 크지 않다.

#### 풀이
(1) $f(x)$ 는 1 차함수이고 1 차항의 계 수 $a$ 가 자연수이므로 단조증가함 수이다.
$$
\begin{aligned}
& f(m)=a m+b \leqq n \text { 에서 } \\
& m a \leqq n-b \\
& \therefore a \leqq \frac{n-b}{m}
\end{aligned}
$$
그런데 $a$ 는 정수이므로
$$
a \leqq\left(\frac{n-b}{m}\right)
$$
또한 $b$ 는 자연수이므로
$a$ 의 최대값은
$$
b=1 \text { 일 때 }\left(\frac{n-1}{m}\right)
$$
(2)
$$
\begin{aligned}
& f(m)=a m+b \leqq n \text { 에서 } \\
& b \leqq n-m a
\end{aligned}
$$
$\therefore a=1$ 일 때 $b$ 의 최대값은
$$
n-m
$$

(3) (i) $b$ 의 칩대값은 $n-m a$ 이므로 $g(a)=n-m a$ 라 하면
$g(a)$ 는 단조감소함수이다.
$\therefore a$ 가 최대일 때 $g(a)$ 는 최소이 다.
(ii) $a$ 의 최대값은 $\left[\frac{n-1}{m}\right]$ 이므로
$$
g\left(\left(\frac{n-1}{m}\right)\right)=n-m\left(\frac{n-1}{m}\right)
$$
이 때
$$
\begin{aligned}
& n-1=m g+r \\
& (0 \leqq r<m) \text { 이라 하면 } \\
& \begin{aligned}
m\left[\frac{n-1}{m}\right] & =m g \\
& =n-r-1 \text { 이므로 }
\end{aligned}
\end{aligned}
$$
$$
\begin{aligned}
n-m\left(\frac{n-1}{m}\right) & =n-m g \\
& =r+1 \leqq m
\end{aligned}
$$
$\therefore b$ 의 최대값은 $m$ 보다 크지 않 다.

---

### 5-24. `JM1-05-24`

#### 문제
$\frac{n-1}{n}<a \leqq \frac{n}{n+1}$ ( $n$ 은 자연수) 일 때, 두 함수 $y=[x]$ 와 $y=a x$ 의 그래프의 교점은 $n$ 개임을 밝혀라.

#### 풀이
$\frac{n-1}{n}<a \leqq \frac{n}{n+1}$ 이므로
$y=a x$ 의 그래프는

$$
y=\frac{n-1}{n} x \text { 와 } y=\frac{n}{n+1} x
$$

사이에 위치한다.
$[x]=m$ 이면
$m \leqq x<m+1$ 이므로

(1) $x>0$ 이면
$$
\frac{n-1}{n} x<a x=[x] \leqq \frac{n}{n+1} x
$$
이므로
$$
\begin{aligned}
& \left(\frac{n-1}{n}\right) m<m<\left(\frac{n}{n+1}\right)(m+1) \\
& \therefore\left(\frac{n-1}{n}-1\right) m=\frac{-m}{n}<0 \\
& \left(1-\frac{n}{n+1}\right) m=\frac{m}{n+1}<\frac{n}{n+1}
\end{aligned}
$$
에서
$$
0<m<n
$$
$\therefore y=a x$ 와 $y=[x]$ 는 $\quad n-1$ 개의 교점을 갖는다.
(2) $x=0$ 이면
$$
a x=[x]=0
$$
$\therefore x=0$ 에서 교점을 갖는다.
(3) $x<0$ 이면
$$
0 \leqq \frac{n-1}{n}<a \leqq \frac{n}{n+1}
$$
$m \leqq x<m+1 \leqq 0$ 이므로
$$
\begin{aligned}
& \left(\frac{n-1}{n}\right)(m+1)>a x \geqq\left(\frac{n}{n+1}\right) m \\
& \therefore\left(\frac{n-1}{n}\right)(m+1)>m \geqq\left(\frac{n}{n+1}\right) m \\
& \therefore m-\left(\frac{n}{n+1}\right) m=\frac{m}{n+1} \geqq 0
\end{aligned}
$$

그런테 $n+1>0, m<0$ 이므로 불능
∴ 두 그래프는 교점을 갖지 않는다.
(1), (2), (3) 에 의해
$y=a x$ 와 $y=[x]$ 는 $n$ 개의 교점을 갖 는다.

---

### 5-25. `JM1-05-25`

#### 문제
$P _{i}=\left\{x \left\lvert\, \frac{i(i-1)}{2}<x \leqq \frac{i(i+1)}{2}\right., x\right.$ 는 자연수 $\}(i=1,2, \cdots)$ 에 대하 여 $i \neq j$ 이면 $P _{i} \cap P _{j}=\phi$ 임을 보여라.

#### 풀이
$i<j$ 인 정수 $i, j$ 에 대하여 $x \in P _{i}, \quad y \in P _{j}$ 라 하자.

$$
\begin{aligned}
& \frac{i(i-1)}{2}<x \leqq \frac{i(i+1)}{2} \\
& \frac{j(j-1)}{2}<y \leqq \frac{j(j+1)}{2} \\
& \begin{aligned}
\frac{i(i+1)}{2}-\frac{j(j-1)}{2} & =\frac{i^{2}+i-j^{2}+j}{2} \\
& =\frac{(i+j)(i-j+1)}{2}
\end{aligned}
\end{aligned}
$$

그런데 $j>i$ 이므로

$$
\begin{aligned}
& j \geqq i+1 \\
& \therefore i+1-j \leqq 0
\end{aligned}
$$

$\therefore x \leqq \frac{i(i+1)}{2}<y$ 이므로
$x \in P _{j}, \quad y \in P _{i}$
$\therefore P _{i} \cap P _{j}=\phi$

---

### 5-26. `JM1-05-26`

#### 문제
자연수의 집합 N 에 대해서 $N \times N$ 에서 N 으로의 함수 $f$ 가 $f(m, n)=\frac{1}{2}(m+n-2)(m+n-1)+m$ 와 같이 정의되어 있다.
위 25 번 문제를 이용하여 다음을 증명하여라.
$f(m, n)=f(p, q)$ 이면 $m=p, n=q$ 이다.

#### 풀이
$m+n-1=i$ 라 하면

$$
\begin{aligned}
& m \geqq 1, \quad n \geqq 1 \text { 이므로 } i \geqq 1 \\
& \begin{aligned}
f(m, n) & =\frac{1}{2}(m+n-2)(m+n-1)+m \\
& =\frac{i(i-1)}{2}+m
\end{aligned} \\
& \quad \cdots \cdots \cdots \cdots \text { (1) }
\end{aligned}
$$

$p+q-1=j$ 라 하면

$$
f(p, q)=\frac{j(j-1)}{2}+p
$$

$j>i$ 이면 $j \geqq i+1$ 이므로

$$
\begin{aligned}
& f(p, q)-f(m, n) \\
& \geqq \frac{i(i+1)}{2}-\frac{i(i-1)}{2}+p-m \\
& =i+p-m>0 \\
& (\because i \geqq m, p>0)
\end{aligned}
$$

$\therefore f(m, n)=f(p, q)$ 이면 $i=j$

$$
\therefore m+n=p+q
$$

(1), (2) 에서 $m=p$

$$
\therefore n=q
$$

따라서,

$$
\begin{aligned}
& f(m, n)=f(p, q) \text { 이면 } \\
& m=p, \quad n=q
\end{aligned}
$$

---

### 5-27. `JM1-05-27`

#### 문제
직선 $f(k) y+x+k=0$ 이 모든 실수 $k$ 에 대하여 항상 일정한 점을 지날 필요충분조건은 $f(t)$ 가 1 차 함수이다. 이를 증명하여라.

#### 풀이
(i) 직선 $f(k) y+x+k=0$ 이 모든 실수 $k$ 에 대하여 일정한 점 $(a, b)$ 를 지난다고 하면

$$
f(k) b+a+k=0
$$

이 등식은 $k$ 에 관한 항등식이다. $b=0$ 이면 $a+k=0$ 가 되어 항등식이 되지 못한다.

$$
\therefore b \neq 0
$$

등식 (1)의 양변을 $b$ 로 나누면

$$
f(k)=-\left(\frac{1}{b}\right) k-\frac{a}{b}
$$

$\therefore f(t)=-\left(\frac{1}{b}\right) t-\frac{a}{b}$ 는 $t$ 에 관 한 1차함수이다.

(ii )
$$
\begin{aligned}
& f(t)=a t+b \quad(a \neq 0) \text { 라고 하자. } \\
& f(k) y+x+k \\
& =(a k+b) y+x+k \\
& =k(a y+1)+(b y+x) \\
& =0
\end{aligned}
$$
이는 $k$ 에 관한 항등식이므로
$$
\begin{array}{ll}
a y+1=0, & b y+x=0 \\
\therefore y=-\frac{1}{a}, & x=\frac{b}{a}
\end{array}
$$
∴ 직선 $f(k) y+x+k=0$ 은 항상 $k$ 에 관계없이
정점 $\left(\frac{b}{a},-\frac{1}{a}\right)$ 을 지난다.

( i ), ( ii ) 에 의해 조건을 만족할 필요충 분 조건은 $f(t)$ 가 1 차 함수일 경우이다.

---

## 6. 지수와 로그 (20문항)

### 6-1. `JM1-06-01`

#### 문제
$a>0, b>0$ 일 때, 임의의 유리수 $r, s$ 에 대하여 다음을 증명하여라.
(1) $a^{r} a^{s}=a^{r+s}$
(2) $\left(a^{r}\right) s=a^{r s}$
(3) $(a b)^{r}=a^{r} b^{r}$

#### 풀이
(1) $r, s$ 가 유리수 이므로 정수 $m, n$ 과 자 연수 $p$ 에 대하여
$r=\frac{m}{p}, s=\frac{n}{p}$ 과 같이 나타낼 수 있다.
따라서,
$$
\begin{aligned}
a^{r} \cdot a^{s} & =a^{\frac{m}{p}} \cdot a^{\frac{n}{p}} \\
& =\sqrt[p]{a^{m}} \cdot \sqrt[p]{a^{n}} \\
& =\sqrt[p]{a^{m} \cdot a^{n}} \\
& =\sqrt[p]{a^{m+n}} \\
& =a^{\frac{m+n}{p}} \\
& =a^{\frac{m}{p}+\frac{n}{p}} \\
& =a^{r+s}
\end{aligned}
$$
(2) 임의의 유리수 $r$ 에 대하여 $a^{r} a^{-r}=a^{r-r}=a^{0}=1$ 이므로
$$
a^{-r}=\frac{1}{a^{r}}
$$
$m, n, p, q$ 는 정수이고 $p>0, q>0$ 라 고 하자.
( i ) $r=\frac{m}{p}, s=n>0$ 일 때
$$
\begin{aligned}
\left(a^{r}\right)^{s} & =\left(a^{\frac{m}{p}}\right)^{s} \\
& =\left(\sqrt[p]{a^{m}}\right)^{n} \\
& =\sqrt[p]{\left(a^{m) n}\right.} \\
& =\sqrt[p]{a^{m n}} \\
& =a^{\frac{m}{p}} \\
& =a^{\frac{m}{p}} \cdot n \\
& =a^{r s}
\end{aligned}
$$
(ii) $r$ 은 유리수, $s=n<0$ 일 때 $-s=-n>0$ 이므로 위의 (1) 과 ( i ) 에 의해서

$$
\begin{aligned}
\left(a^{r}\right)^{s} & =\frac{1}{\left(a^{r}\right)^{-s}} \\
& =\frac{1}{a^{r(-s)}} \\
& =\frac{1}{a^{-r s}} \\
& =a^{r s}
\end{aligned}
$$
(iii) $r$ 은 유리수, $s=\frac{n}{q}$ 일 때
$$
\begin{aligned}
\left(a^{r}\right)^{s} & =\left(a^{r}\right)^{\frac{n}{q}} \\
& =\sqrt[q]{\left(a^{r n}\right)} \\
& =\sqrt[q]{a^{r n}} \\
& =a^{\frac{r n}{q}} \\
& =a^{r} \cdot \frac{n}{q} \\
& =a^{r s}
\end{aligned}
$$

위 ( i ), ( ii ), (iii) 에 의하여

$$
\left(a^{r}\right)^{s}=a^{r s}
$$

(3) $r=\frac{m}{p}, m, n$ 은 정수, $p>0$ 라고 하자.
$$
\begin{aligned}
(a b)^{r} & =(a b)^{\frac{m}{p}} \\
& =\sqrt[p]{(a b)^{m}} \\
& =\sqrt[p]{a^{m} b^{m}} \\
& =\sqrt[p]{a^{m}} \sqrt[p]{b^{m}} \\
& =a^{\frac{m}{p}} b^{\frac{m}{p}} \\
& =a^{r} b^{r}
\end{aligned}
$$

---

### 6-2. `JM1-06-02`

#### 문제
$0<a<1$ 일 때 $\log _{a} x>\log _{a} y$ 일 필요충분조건은 $x<y$ 임을 보여라.

#### 풀이
$\log _{a} x=m$
$\log _{a} y=n$ 이라 하자.
( i ) $m>n$ 이라 하면
$$
\begin{aligned}
& x=a^{m}, \quad y=a^{n} \text { 이므로 } \\
& \begin{aligned}
x-y & =a^{m}-a^{n} \\
& =a^{n}\left(a^{m-n}-1\right)
\end{aligned}
\end{aligned}
$$
그런데
$$
\begin{aligned}
& 0<a<1, m-n>0 \text { 이므로 } \\
& a^{m-n}<1 \\
& \therefore a^{n}\left(a^{m-n}-1\right)<0 \\
& \therefore x<y
\end{aligned}
$$
( ii ) $x<y$ 라 하면
$$
\begin{aligned}
x-y & =a^{m}-a^{n} \\
& =a^{n}\left(a^{m-n}-1\right)<0
\end{aligned}
$$
$a^{n}>0$ 이므로 $\quad a^{m-n}<1$
그런데 $0<a<1$ 이므로
$$
m-n>0
$$
$\therefore \log _{a} x>\log _{a} y$
$\therefore \log _{a} x>\log _{a} y$ 일 필요충분 조건은 $x<y$ 이다.

---

### 6-3. `JM1-06-03`

#### 문제
$x$ 가 정수가 아닌 유리수일 때 $15^{x}$ 은 무리수임을 보여라.

#### 풀이
$15^{x}$ 이 유리수라고 하자.
( i ) $x>0$ 이면
$x=\frac{n}{m}(m, n$ 은 서로 소, $m \neq 1)$ 인 자연수 $m, n$ 이 존재한다.
또한 $15^{x}$ 이 유리수이므로
$$
15^{x}=\frac{q}{p}
$$
인 자연수 $p, q$ 가 존재한다. $(p, q$ 는 서로 소)

$\therefore\left(15^{x}\right)^{m}=\left(15^{\frac{n}{m}}\right)^{m}=\left(\frac{q}{p}\right)^{m}$ 에서
$$
15^{n}=\frac{q^{m}}{p^{m}}
$$
$$
\begin{aligned}
\therefore q^{m} & =15^{n} p^{m} \\
& =3^{n} \cdot 5^{n} \cdot p^{m}
\end{aligned}
$$
$\therefore q^{m}$ 은 $p$ 의 배수이다.
그런데 $p, q$ 는 서로 소이므로
$$
p=1
$$
$$
\therefore q^{m}=3^{n} \cdot 5^{n}
$$
$\therefore q^{m}$ 은 3 과 5 의 배수이고, 3 과 5 가 소수이므로
$q$ 는 3 과 5 의 배수이다.
$\therefore q=3^{a} \cdot 5^{b}$ 인 자연수 $a, b$ 가 존재 하며
$q^{m}=3^{m a} \cdot 5^{m b}=3^{n} \cdot 5^{n}$ 이므로 $a=b$ 이고 $\quad n=m a$
$\therefore \frac{n}{m}=a$ (자연수) 가 되어 가정에 모순
$\therefore 15^{x}$ 은 무리수이다.
(ii) $x<0$ 이면 $-x>0$ 이므로
$$
15^{x}=\frac{1}{15^{-x}}
$$
그런데 위의 ( i ) 에서 $15^{-x}$ 은 무리수 이므로 $\frac{1}{15^{-x}}$ 은 무리수이다.
$\therefore 15^{x}$ 은 무리수이다.

---

### 6-4. `JM1-06-04`

#### 문제
방정식 $\left(4^{x}+4^{-x}\right)-k\left(2^{x}+2^{-x}\right)+11=0$ 의 실근이 존재할 $k$ 의 조건은 $k \geqq 6$ 이다. 이를 증명하여라.

#### 풀이
$2^{x}+2^{-x}=t$ 라 하면
$2^{x}+2^{-x} \geqq 2 \sqrt{2^{x} \cdot 2^{-x}}=2$ 이므로 $t \geqq 2$ 이고

$$
\begin{aligned}
4^{x}+4^{-x} & =\left(2^{x}+2^{-x}\right)^{2}-2 \\
& =t^{2}-2
\end{aligned}
$$

$$
\therefore \begin{aligned}
& \left(4^{x}+4^{-x}\right)-k\left(2^{x}+2^{-x}\right)+11 \\
& =t^{2}-2-k t+11 \\
& =t^{2}-k t+9 \\
& =0 \text { 에서 }
\end{aligned}
$$

이 방정식은 $t \geqq 2$ 인 실근을 가져야 한다.
$f(t)=t^{2}-k t+9$ 라 놓으면

( i ) $\frac{k}{2}<2$ 즉, $k<4$ 이면
$$
f\left(\frac{k}{2}\right)<0, \quad f(2) \leqq 0
$$
이어야 한다.
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/%EC%A6%9D%EB%AA%85%EC%88%98%ED%95%99_%EC%9D%BC%EB%B0%98%EC%88%98%ED%95%99/1797042682105_img_040.jpg)
$$
\begin{aligned}
& \therefore f\left(\frac{k}{2}\right)=\frac{k^{2}}{4}-\frac{k^{2}}{2}+9<0 \\
& f(2)=4-2 k+9 \leqq 0
\end{aligned}
$$
$\therefore k^{2}>36$ 이고 $k \geqq \frac{13}{2}$
$k<4$ 이므로 해가 없다.
( ii ) $k \geqq 4$ 이면 $f\left(\frac{k}{2}\right) \leqq 0$ 이면 된다.
$$
\begin{aligned}
f\left(\frac{k}{2}\right) & =\frac{k^{2}}{4}-\frac{k^{2}}{2}+9 \\
& =-\frac{k^{2}}{4}+9 \leqq 0
\end{aligned}
$$

![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/%EC%A6%9D%EB%AA%85%EC%88%98%ED%95%99_%EC%9D%BC%EB%B0%98%EC%88%98%ED%95%99/1797042682105_img_041.jpg)

$$
\begin{aligned}
& \therefore k^{2} \geqq 36 \\
& \therefore k \geqq 6
\end{aligned}
$$

∴ 준 방정식이 실근을 가질 조건은 $k \geqq 6$ 이다.

---

### 6-5. `JM1-06-05`

#### 문제
$5^{x}=2^{y}=\sqrt{10^{z}}, \quad x y z \neq 0$ 이면 등식 $\frac{1}{x}+\frac{1}{y}=\frac{2}{z}$ 가 성립함을 보여라.

#### 풀이
$$
\begin{aligned}
& 5^{x}=2^{y}=\sqrt{10^{z}}=10^{\frac{z}{2}}=k \text { 라 하면 } \\
& 5=k^{\frac{1}{x}} \\
& 2=k^{\frac{1}{y}} \\
& 10=k^{\frac{2}{z}} \text { 이다. } \\
& \therefore 10=2 \times 5=k^{\frac{1}{x}} \cdot k^{\frac{1}{y}}=k^{\frac{1}{x}+\frac{1}{y}} \\
& \therefore k^{\frac{1}{x}+\frac{1}{y}}=k^{\frac{2}{z}}
\end{aligned}
$$

그런데 $k \neq 1$ 이므로

$$
\frac{1}{x}+\frac{1}{y}=\frac{2}{z}
$$

---

### 6-6. `JM1-06-06`

#### 문제
지수함수 $f(x)=a^{x}$ 은 $1: 1$ 함수임을 보여라. (단, $a>0, a \neq 1$ )

#### 풀이
임의의 서로 다른 두 실수 $x_{1}, x_{2}$ 에 대하여

$$
\begin{aligned}
f\left(x_{1}\right)-f\left(x_{2}\right) & =a^{x_{1}}-a^{x_{2}} \\
& =a^{x_{2}}\left(a^{x_{1}-x_{2}}-1\right)
\end{aligned}
$$

그런데 $x_{1}-x_{2} \neq 0, a \neq 1$ 이므로

$$
a^{x_{1}-x_{2}}-1 \neq 0
$$

$$
\therefore f\left(x_{1}\right) \neq f\left(x_{2}\right)
$$

$\therefore f(x)$ 는 $1: 1$ 함수이다.

---

### 6-7. `JM1-06-07`

#### 문제
$a>1>b>0$ 이고 $a b>1$ 일 때 $A =\log a^{2} b, \quad B=\log a b^{2}, \quad C =$ $\log b a^{2}$ 이라 한다. $A > B > C$ 임을 보여라.

#### 풀이
( i )

$$
\begin{aligned}
A-B & =\log _{a^{2}} b-\log _{a} b^{2} \\
& =\frac{1}{2} \log _{a} b-2 \log _{a} b \\
& =-\frac{3}{2} \log _{a} b
\end{aligned}
$$

그런데 $a>1>b$ 이므로

$$
\begin{aligned}
& \log _{a} b<0 \\
& \therefore-\frac{3}{2} \log _{a} b>0 \\
& \therefore A-B>0
\end{aligned}
$$

(ii )

$$
\begin{aligned}
& B-C \\
= & \log _{a} b^{2}-\log _{b} a^{2} \\
= & 2 \log b-2 \log b \\
= & \frac{2 \log b}{\log a}-\frac{2 \log a}{\log b} \\
= & \frac{2(\log b)^{2}-2(\log a)^{2}}{\log a \cdot \log b} \\
= & \frac{2(\log b+\log a)(\log b-\log a)}{\log a \cdot \log b} \\
= & \frac{2 \log a b \cdot \log \frac{a}{b}}{\log a \cdot \log b}
\end{aligned}
$$

그런데 $a>1>b>0$ 이므로

$$
0<\frac{b}{a}<1 \text { 이고 }
$$

또한 $a b>1$ 이므로

$$
\begin{aligned}
& \log a b>0, \quad \log \frac{b}{a}<0, \\
& \log a>0, \quad \log b<0 \\
& \therefore \quad \frac{2 \log a b \cdot \log \frac{b}{a}}{\log a \cdot \log b}>0 \\
& \therefore B>C
\end{aligned}
$$

∴ ( i ), ( ii )에 의하여

$$
A>B>C
$$

---

### 6-8. `JM1-06-08`

#### 문제
다음 명제의 참, 거짓을 판정하고 참이면 참임을 증명하고, 거짓이면 반례를 들어 라.
$$
a>0, \quad b>0 \text { 일 때 } a^{a} b^{b} \geqq(a b)^{c}, \quad \text { 단 } c=\frac{a+b}{2}
$$

#### 풀이
$A =a^{a} b^{b}, B=(a b)^{c}$ 이라 하면
$\log A =a \log a+b \log b$
$\log B=c(\log a+\log b)$
$=\frac{a+b}{2}(\log a+\log b)$ 이므로

$$
\begin{aligned}
& \log A-\log B \\
= & \frac{a-b}{2} \log a+\frac{b-a}{2} \log b \\
= & \frac{a-b}{2}(\log a-\log b) \\
= & \frac{a-b}{2} \log \frac{a}{b}
\end{aligned}
$$

( i ) $a \geqq b$ 이면

$$
\frac{a}{b} \geqq 1 \text { 이므로 } \log \frac{a}{b} \geqq 0
$$

또한 $\frac{a-b}{2} \geqq 0$ 이므로

$$
\begin{aligned}
& \frac{a-b}{2} \log \frac{a}{b} \geqq 0 \\
& \therefore \log A-\log B \geqq 0 \\
& \therefore A \geqq B
\end{aligned}
$$

( ii )

$$
\begin{aligned}
& a<b \text { 이면 } \\
& 0<\frac{a}{b}<1 \text { 이므로 } \log \frac{a}{b}<0
\end{aligned}
$$

또한 $\frac{a-b}{2}<0$ 이므로

$$
\begin{aligned}
& \frac{a-b}{2} \log \frac{a}{b}>0 \\
& \therefore A>B
\end{aligned}
$$

( i ) 과 (ii) 에서 $a^{a} b^{b} \geqq(a b)^{c}$
∴ 주어진 명제는 참이다.

---

### 6-9. `JM1-06-09`

#### 문제
$x>2, y>2$ 인 두 실수 $x, y$ 에 대하여
$A =\log (x+y), \quad B =\log x+\log y$ 이면 $\quad A < B$ 임을 증명하여라.

#### 풀이
$$
\begin{aligned}
A-B & =\log (x+y)-\{\log x+\log y\} \\
& =\log (x+y)-\log x y \\
& =\log \frac{x+y}{x y} \\
& =\log \left(\frac{1}{x}+\frac{1}{y}\right)
\end{aligned}
$$

그런데 $x>2, y>2$ 이므로

$$
\begin{aligned}
& 0<\frac{1}{x}<\frac{1}{2}, 0<\frac{1}{y}<\frac{1}{2} \\
& \therefore 0<\frac{1}{x}+\frac{1}{y}<1 \\
& \therefore \log \left(\frac{1}{x}+\frac{1}{y}\right)<0 \\
& \therefore A<B
\end{aligned}
$$

---

### 6-10. `JM1-06-10`

#### 문제
$a, b, c$ 는 1 이 아닌 양수이고, $x, y$ 는 $a, b$ 와는 다른 양수이다.
$y=b^{\frac{1}{1-\log a x}}, \quad z=c^{\frac{1}{1-\log b y}}$ 이면 $\quad x=a^{\frac{1}{1-\log c z}}$ 임을 증명하여라.

#### 풀이
$y=b^{\frac{1}{1-\log _{a} x}}$ 에서 양변에 상용 $\log$ 를 취하면

$$
\log y=\frac{1}{1-\log _{a} x} \log b
$$

$z=c^{\frac{1}{1-\log _{a} y}}$ 에서 양변에 상용 $\log$ 를 취 하면

$$
\log z=\frac{1}{1-\log _{b} y} \log c
$$

(1) 에서

$$
\begin{aligned}
& 1-\log _{a} x=\frac{\log b}{\log y}=\log _{y} b \\
& \therefore \log _{a} x=1-\log _{y} b
\end{aligned}
$$

(2)에서

$$
\begin{aligned}
& 1-\log _{b} y=\frac{\log c}{\log z}=\log _{z} c \\
& \therefore \log _{b} y=1-\log _{z} c \\
& \therefore \begin{aligned}
\log _{a} x & =1-\log _{y} b \\
& =1-\frac{1}{\log _{b} y} \\
& =1-\frac{1}{1-\log _{z} c} \\
& =1-\frac{1}{1-\frac{1}{\log _{c} z}} \\
& =1-\frac{\log _{c} z}{\log _{c} z-1} \\
& =\frac{-1}{\log _{c} z-1} \\
& =\frac{1}{1-\log _{c} z}
\end{aligned}
\end{aligned}
$$

$$
\therefore x=a^{\frac{1}{1-\log \alpha}}
$$

---

### 6-11. `JM1-06-11`

#### 문제
$n \geqq 2, \quad 0<a<1$ 일 때 다음 부등식이 성립함을 보여라.
$$
\sqrt[n]{a^{n+1}}<\sqrt[n+1]{a^{n}}<\sqrt[n]{a^{n-1}}
$$

#### 풀이
$$
\begin{aligned}
& A=\sqrt[n]{a^{n+1}}, B=\sqrt[n+1]{a^{n}}, \\
& C=\sqrt[n]{a^{n-1}} \text { 이라 하면 } \\
& \log A=\frac{n+1}{n} \log a \\
& \log B=\frac{n}{n+1} \log a \\
& \log C=\frac{n-1}{n} \log a
\end{aligned}
$$

( i )
$$
\begin{aligned}
& \log A-\log B \\
& =\left(\frac{n+1}{n}-\frac{n}{n+1}\right) \log a \\
& =\frac{(n+1)^{2}-n^{2}}{n(n+1)} \log a \\
& =\frac{2 n+1}{n(n+1)} \log a
\end{aligned}
$$
그런데 $0<a<1$ 이므로
$$
\begin{aligned}
& \log a<0 \\
& \therefore \log A<\log B \\
& \therefore A<B
\end{aligned}
$$
(ii)
$$
\begin{aligned}
& \log B-\log C \\
& =\frac{n}{n+1} \log a-\frac{n-1}{n} \log a \\
& =\left(\frac{n}{n+1}-\frac{n-1}{n}\right) \log a \\
& =\frac{1}{n(n+1)} \log a<0 \\
& \therefore \log B<\log C \\
& \therefore B<C
\end{aligned}
$$
( i ), (ii)에서 $A < B < C$

---

### 6-12. `JM1-06-12`

#### 문제
함수 $f(x)=a^{x}(a>1)$ 은 증가함수임을 보여라.

#### 풀이
$x>y$ 라 하면

$$
\begin{aligned}
f(x)-f(y) & =a^{x}-a^{y} \\
& =a^{y}\left(a^{x-y}-1\right)
\end{aligned}
$$

그런데 $a>1$ 이고 $\quad x>y$ 이므로 $a^{x-y}>1$

$$
\therefore f(x)>f(y)
$$

$\therefore f(x)$ 는 증가함수이다.

---

### 6-13. `JM1-06-13`

#### 문제
유리수의 집합 Q 위에서 정의된 함수 $f(x)$ 가 임의의 $x, y$ 에 대하여
(1) $f(x+y)=f(x) f(y)$
(2) $f(1)=a(a>0)$
을 만족하면
$f(x)=a^{x}$ 임을 증명하여라.

#### 풀이
$f(0)=f(0) \cdot f(0)$ 이므로

$$
f(0)=0 \text { or } 1
$$

그런데

$$
\begin{aligned}
& f(1+0)=f(1) f(0) \text { 이고 } \\
& f(1)=a \text { 이므로 } \\
& f(0)=1
\end{aligned}
$$

(i) 자연수 $n$ 에 대하여
$$
\begin{aligned}
f(n) & =f(n-1) \cdot f(1) \\
& =f(n-2) \cdot f(1) \cdot f(1) \\
& =f(n-2) \cdot(f(1))^{2} \\
& =f(n-3) \cdot(f(1))^{3} \\
& \cdots \cdots \\
& =(f(1))^{n}=a^{n}
\end{aligned}
$$
또한
$$
\begin{aligned}
f(0) & =f(1-1) \\
& =f(1) f(-1) \\
& =a \cdot f(-1) \text { 이므로 }
\end{aligned}
$$
$$
f(-1)=a^{-1}
$$
$$
\begin{aligned}
\therefore f(-n) & =f(n \times(-1)) \\
& =\left(a^{-1}\right)^{n} \\
& =a^{-n}
\end{aligned}
$$
(ii) 유리수 $r=\frac{n}{m}(m, n$ 은 정수)에 대하여
$$
\begin{aligned}
f(r) & =f\left(\frac{n}{m}\right) \\
& =f\left(n\left(\frac{1}{m}\right)\right) \\
& =f\left(\frac{1}{m}\right) \cdot f\left(\frac{1}{m}\right) \cdots f\left(\frac{1}{m}\right) \\
& =\left(f\left(\frac{1}{m}\right)\right)^{n}
\end{aligned}
$$
그런데
$$
\begin{aligned}
f(1) & =f\left(m \cdot \frac{1}{m}\right) \\
& =\left(f\left(\frac{1}{m}\right)\right)^{m} \\
& =a
\end{aligned}
$$
$$
\therefore f\left(\frac{1}{m}\right)=a^{\frac{1}{m}}
$$
$$
\begin{aligned}
& \therefore f(r) \\
& \quad=\left(f\left(\frac{1}{m}\right)\right)^{n}=\left(a^{\frac{1}{m}}\right)^{n}=a^{\frac{n}{m}}=a^{r}
\end{aligned}
$$
$\therefore f(x)=a^{x}$ 이다.

---

### 6-14. `JM1-06-14`

#### 문제
다음 등식을 증명하여라.
(1) $\log _{a} \frac{n}{m}=\log _{a} n-\log _{a} m$
(2) $\log _{a} m^{P}=P \cdot \log _{a} m$
(3) $\log _{a} b=\frac{\log _{c} b}{\log _{c} a}$

#### 풀이
(1) $\log _{a} n=x$
$\log _{a} m=y$ 라 하면

$$
\begin{aligned}
& n=a^{x}, m=a^{y} \\
& \therefore \frac{n}{m}=\frac{a^{x}}{a^{y}}=a^{x-y}
\end{aligned}
$$

$$
\begin{aligned}
\therefore \log _{a} \frac{n}{m} & =x-y \\
& =\log _{a} n-\log _{a} m
\end{aligned}
$$

(2) $\log _{a} m=x$ 라 하면

$$
\begin{aligned}
& m=a^{x} \\
& \therefore m^{p}=\left(a^{x}\right)^{p}=a^{p x}
\end{aligned}
$$

$$
\begin{aligned}
\therefore \log _{a} m^{p} & =\log _{a} a^{p x} \\
& =p x \\
& =p \cdot \log _{a} m
\end{aligned}
$$

(3) $\log _{a} b=x$ 라 하면

$$
b=a^{x}
$$

양변에 밑이 $c$ 인 $\log$ 를 취하면

$$
\begin{aligned}
\log _{c} b & =\log _{c} a^{x} \\
& =x \log _{c} a
\end{aligned}
$$

$$
\therefore x=\frac{\log _{c} b}{\log _{c} a}
$$

$$
\therefore \log _{a} b=\frac{\log _{c} b}{\log _{c} a}
$$

---

### 6-15. `JM1-06-15`

#### 문제
함수 $f(x)$ 가 임의의 양수 $a, x, y(a \neq 1)$ 에 대하여 다음을 만족하면 $f(x)$ $=\log _{a} x$ 임을 보여라.
(1) $f(x y)=f(x)+f(y)$
(2) $f(a)=1$
(3) $n$ 이 무리수이면 $f\left(x^{n}\right)=n f(x)$

#### 풀이
( i ) $m, n$ 을 자연수라 하자.
임의의 $n$ 에 대하여

$$
\begin{aligned}
f\left(x^{n}\right) & =f\left(x^{n-1} \cdot x\right) \\
& =f\left(x^{n-1}\right)+f(x) \text { 이므로 }
\end{aligned}
$$

$$
\begin{aligned}
& f\left(x^{n}\right)=f\left(x^{n-1}\right)+f(x) \\
& f\left(x^{n-1}\right)=f\left(x^{n-2}\right)+f(x) \\
& f\left(x^{n-2}\right)=f\left(x^{n-3}\right)+f(x) \\
& \cdots \cdots \\
& f\left(x^{2}\right)=f(x)+f(x)
\end{aligned}
$$

좌변과 우변을 각각 더하면

$$
f\left(x^{n}\right)=n f(x)
$$

$$
\therefore f(x)=f\left(\left(x^{\frac{1}{n}}\right)^{n}\right)=n f\left(x^{\frac{1}{n}}\right)
$$

$$
\therefore f\left(x^{\frac{1}{n}}\right)=\frac{1}{n} f(x)
$$

$$
\begin{aligned}
\therefore f\left(x^{\frac{m}{n}}\right) & \left.=f\left(\left(x^{\frac{1}{n}}\right)^{m}\right)\right) \\
& =m f\left(x^{\frac{1}{n}}\right) \\
& =\frac{m}{n} f(x) \text { 이므로 }
\end{aligned}
$$

양의 유리수 $r$ 에 대하여

$$
f\left(x^{r}\right)=r f(x)
$$

또한

$$
\begin{aligned}
& f\left(1^{2}\right)=f(1)+f(1) \text { 이므로 } \\
& f(1)=0
\end{aligned}
$$

$$
\begin{aligned}
\therefore f(1) & =f\left(x^{r} \cdot x^{-r}\right) \\
& =f\left(x^{r}\right)+f\left(x^{-r}\right) \\
& =r f(x)+f\left(x^{-r}\right) \\
& =0
\end{aligned}
$$

$$
\therefore f\left(x^{-r}\right)=-r f(x)
$$

∴ 임의의 유리수 $r$ 에 대하여

$$
f\left(x^{r}\right)=r f(x)
$$

그런데 조건에서 $r$ 이 무리수이면 $f\left(x^{r}\right)=r f(x)$ 이므로 임의의 실수 $n$ 에 대하여

$$
f\left(x^{n}\right)=n f(x)
$$

( ii ) $x \neq 1$ 이면 $\quad f(x) \neq 0$ 이다. 왜냐하면, 만일 $f(x)=0$ 라 하면 임의의 실수 $y$ 에 대하여 $y=x^{r}$ 과 같이 나타낼 수 있으므로
$$
\begin{aligned}
f(y) & =f\left(x^{r}\right) \\
& =r f(x) \\
& =0 \text { 가 되어 }
\end{aligned}
$$
$f(a)=1$ 이라는 조건에 위배된다.
(iii) 유리수 $x, y$ 에 대하여 $x \neq y$ 이면 $y=k x(k \neq 1)$ 인 유 리수 $k$ 가 존재한다.
$$
\therefore f(y)=f(k x)=f(k)+f(x)
$$
그런 데 $f(k) \neq 0$ 이므로
$$
f(x) \neq f(y)
$$
$\therefore f(x)$ 는 $1: 1$ 함수이다.
따라서 $f(x)=s$ 라 하면 $x=a^{t}$ 인 $t$ 가 존재하므로
$$
\begin{aligned}
f(x) & =f\left(a^{t}\right) \\
& =t f(a) \\
& =t
\end{aligned}
$$
그런데 $f(x)$ 는 $1: 1$ 함수이므로
$$
s=t
$$
$$
\begin{aligned}
\therefore x & =a^{s} \\
s & =\log _{a} x
\end{aligned}
$$
$$
\therefore f(x)=\log _{a} x
$$

---

### 6-16. `JM1-06-16`

#### 문제
자연수 $a$ 에 대해 $\log a$ 는 정수 아니면 무리수이다.
$c$ 가 유리수이면 $\quad \log c$ 는 정수 아니면 무리수임을 증명하여라.

#### 풀이
임의의 자연수 $a$ 에 대하여 $\log a$ 는 정수 또는 무리수이므로
$\log a=n+\alpha$ ( $\alpha$ 는 가수) 라 하면 $\alpha=0$ 또는
$0<\alpha<1$ 인 무리수이다.
$c=\frac{p}{q}(p, q$ 는 서로 소인 자연수)라 고 하자.
$$
\begin{aligned}
& \log c=\log \frac{p}{q}=\log p-\log q \\
& \log p=m_{1}+\beta_{1} \\
& \log q=m_{2}+\beta_{2}\left(\beta_{1}, \beta_{2} \text { 는 가수 }\right)
\end{aligned}
$$
라 하면
(1)에서 $\beta_{1}, \beta_{2}$ 는
0 또는 $0<\beta_{1}, \beta_{2}<1$ 인 무리수이다.
( i )
$$
\begin{aligned}
& \beta_{1}=\beta_{2}=0 \text { 이면 } \\
& \log p-\log q=m_{1}-m_{2}
\end{aligned}
$$
$\therefore \log c$ 는 정수
( ii )
$$
\begin{aligned}
& \beta_{1}=0, \beta_{2} \neq 0 \text { 이면 } \\
& \log p-\log q=m_{1}-m_{2}-\beta_{2}
\end{aligned}
$$
$\therefore \log c$ 는 무리수

(iii)
$$
\begin{aligned}
& \beta_{1} \neq 0, \beta_{2}=0 \text { 이면 } \\
& \log p-\log q=m_{1}-m_{2}-\beta_{1}
\end{aligned}
$$
$\therefore \log c$ 는 무리수
(iv)
$$
\begin{aligned}
& \beta_{1} \neq 0, \beta_{2} \neq 0 \text { 이면 } \\
& \log p-\log q=m_{1}-m_{2}-\left(\beta_{1}-\beta_{2}\right)
\end{aligned}
$$
$\therefore \beta_{1}=\beta_{2}$ 이면 $\log c$ 는 정수 $\beta_{1} \neq \beta_{2}$ 이면 $\log c$ 는 무리수

( i ), ( ii ), ( iii ), (iv) 에 의해 $\log c$ 는 정수아니면 무리수이다.

---

### 6-17. `JM1-06-17`

#### 문제
임의의 두 양수 $x, y$ 에 대하여 다음 부등식이 성립함을 증명하여라.
$$
x^{y} y^{x} \leqq x^{x} y^{y}
$$

#### 풀이
$A =x^{y} y^{x}, B=x^{x} y^{y}$ 이라 하면 $\log A =y \log x+x \log y$ $\log B =x \log x+y \log y$
$\therefore \log A -\log B$ $=(y-x) \log x+(x-y) \log y$ $=(y-x)(\log x-\log y)$ $=(y-x) \log \frac{x}{y}$

( i )
$$
\begin{aligned}
& x=y \text { 이면 } \\
& \log A=\log B
\end{aligned}
$$
( ii ) $y>x$ 이면 $y-x>0$ 이고 $0<\frac{x}{y}<1$ 이므로 $\log \frac{x}{y}<0$
$\therefore(y-x) \log \frac{x}{y}<0$
(iii)
$$
\begin{aligned}
& y<x \text { 이면 } \\
& y-x<0, \quad \frac{x}{y}>1 \text { 이므로 } \\
& \log \frac{x}{y}>0 \\
& \therefore(y-x) \log \frac{x}{y}<0
\end{aligned}
$$
위 ( i ), ( ii ), ( iii) 에 의하여 $\log A \leqq \log B$
$$
\therefore A \leqq B
$$

---

### 6-18. `JM1-06-18`

#### 문제
다항식 $f(x), g(x)$ 에 대하여 다음 등식이 항등식이 될 조건은 $f(x)=g(x)=0$ 임을 보여라. (단, $a$ 와 $b$ 는 서로 다른 양수)
$$
f(x) \cdot a^{x}=g(x) \cdot b^{x}
$$

#### 풀이
$f(x)=0$ 의 근을 $\alpha_{1}, \cdots \cdots$, $\alpha_{n}$ $g(x)=0$ 의 근을 $\beta_{1}, \cdots \cdots, \beta_{m}$ 이라 하면
$$
\begin{aligned}
& f(x) \cdot a^{x}=p\left(x-\alpha_{1}\right) \cdots \cdots\left(x-\alpha_{n}\right) a^{x} \\
& g(x) \cdot b^{x}=q\left(x-\beta_{1}\right) \cdots \cdots\left(x-\beta_{m}\right) b^{x}
\end{aligned}
$$
등식 $f(x) a^{x}=g(x) b^{x}$ 은 항등식이고 $a^{x} \neq 0, b^{x} \neq 0$ 이므로
임의의 $\alpha i, \beta i$ 에 대하여
$$
\begin{aligned}
& f\left(\alpha_{i}\right)=g\left(\alpha_{i}\right)=0 \\
& f\left(\beta_{i}\right)=g(\beta i)=0 \text { 이어야 한다. } \\
& \therefore\left\{\alpha_{1}, \alpha_{2}, \cdots, \alpha_{n}\right\}=\left\{\beta_{1}, \beta_{2}, \cdots, \beta_{m}\right\}
\end{aligned}
$$
$\therefore f(x)=r g(x)$ ( $r$ 은 상수) 이다.
$\therefore f(x) a^{x}=r g(x) a^{x}=g(x) b^{x}$ 에서 $f(x) \neq 0, g(x) \neq 0$ 라 하면
임의의 $x$ 에 대해
$$
\frac{b^{x}}{a^{x}}=\left(\frac{b}{a}\right)^{x}=r
$$
그런데 $\frac{b}{a} \neq 1$ 이므로 모순
$\therefore f(x)=g(x)=0$ 이다.

---

### 6-19. `JM1-06-19`

#### 문제
자연수 $n$ 에 대하여 다음 등식이 성립함을 보여라.
$$
\log _{a} \tan \frac{\pi}{2 n}+\log _{a} \tan \frac{2 \pi}{2 n}+\cdots+\log _{a} \tan \frac{(n-1) \pi}{2 n}=0
$$

#### 풀이
$$
\begin{aligned}
\log _{a} \tan \frac{\pi}{2 n}+ & \log _{a} \tan \frac{2 \pi}{2 n} \\
& +\cdots+\log _{a} \tan \frac{n-1}{2 n} \pi \\
=\log _{a} \tan \frac{\pi}{2 n} & \cdot \tan \frac{2 \pi}{2 n} \cdots \tan \frac{n-1}{2 n} \pi
\end{aligned}
$$

(i )
$$
\begin{aligned}
& n=2 m(m \text { 은 정수 }) \text { 이면 } \\
& \begin{aligned}
\tan \frac{\pi}{2 n} \cdot \tan \frac{2 \pi}{2 n} \cdots & \tan \frac{n-1}{2 n} \pi \\
= & \tan \frac{\pi}{4 m} \cdot \tan \frac{2 \pi}{4 m} \\
& \quad \cdots \tan \frac{2 m-1}{4 m} \pi \\
= & \left(\tan \frac{\pi}{4 m} \cdot \tan \frac{2 m-1}{4 m} \pi\right) \\
& \cdot\left(\tan \frac{2 \pi}{4 m} \cdot \tan \frac{2 m-2 \pi}{4 m}\right) \\
& \cdots\left(\tan \frac{(m-1) \pi}{4 m} \cdot \tan \frac{m+1}{4 m} \pi\right. \\
& \tan \frac{m}{4 m} \pi
\end{aligned}
\end{aligned}
$$
그런데
$$
\begin{aligned}
& \tan \frac{k \pi}{4 m} \cdot \tan \frac{2 m-k}{4 m} \pi \\
& =\tan \frac{k \pi}{4 m} \cdot \cot \frac{k \pi}{4 m} \\
& =1 \text { 이므로 } \\
& \text { (1) }=1 \\
& \therefore \text { 준식 }=0
\end{aligned}
$$
(ii)
$$
\begin{aligned}
& n=2 m-1(m \text { 은 정수)이면 } \\
& \tan \frac{\pi}{2 n} \cdot \tan \frac{2 \pi}{2 n} \cdots \tan \frac{n-1}{2 n} \pi \\
& =\tan \frac{\pi}{4 m-2} \cdot \tan \frac{2 \pi}{4 m-2} \\
& \cdots \tan \frac{2 m-2}{4 m-2} \pi
\end{aligned}
$$
$$
\begin{aligned}
= & \left(\tan \frac{\pi}{4 m-2} \cdot \tan \frac{2 m-2}{4 m-2} \pi\right) \cdot \\
& \left(\tan \frac{2 \pi}{4 m-2} \cdot \tan \frac{2 m-3}{4 m-2} \pi\right) \cdots \\
& \quad\left(\tan \frac{m-1}{4 m-2} \pi \cdot \tan \frac{m}{4 m-2} \pi\right) \\
= & 1 \\
\therefore & \text { 준식 }=0
\end{aligned}
$$

---

### 6-20. `JM1-06-20`

#### 문제
임의의 정수 $m$ 에 대하여 $\log 2^{m}$ 의 가수 중에는 최대값 또는 최소값이 존 재하지 않는다. $\log 2$ 가 무리수임을 이용하여 이를 증명하여라.

## (7)

#### 풀이
( i ) 적당한 정수 $m$ 에 대하여 $\log 2^{m}=n+\alpha$ ( $n$ 은 지표, $\alpha$ 는 가수) 일 때 $\alpha$ 가 최대의 가수라고 하자.

$$
\begin{aligned}
\log 2^{-m} & =-\log 2^{m} \\
& =-n-\alpha \\
& =-(n+1)+(1-\alpha)
\end{aligned}
$$

그런데 $\log 2$ 가 무리수이므로 $\log 2^{m}=m \log 2=n+\alpha$ 에서 $\alpha$ 가 무리수이다. 따라서, $1-\alpha$ 도 무리수이다.
어떤 정수 $p$ 에 대하여 $p(1-\alpha)=$ $\alpha$ 라 하면
$\alpha=\frac{p}{p+1}$ 가 되어 $\alpha$ 가 무리수라 는데 모순.
따라서, $p(1-\alpha)<\alpha,(p+1)(1-\alpha)>\alpha$ 인 정수 $p$ 가 존재한다.

$$
\therefore \frac{p}{p+1}<\alpha<\frac{p+1}{p+2}
$$

만일 $(p+1)(1-\alpha) \geqq 1$ 이라 하면
$\alpha \leqq \frac{p}{p+1}$ 가 되어 모순

$$
\therefore \alpha<(p+1)(1-\alpha)<1
$$

$$
\therefore \begin{aligned}
& \log 2^{-m(p+1)} \\
& =(p+1) \log 2^{-m} \\
& =-(p+1)(n+1)+(p+1)(1 \\
& \quad-\alpha) \quad \ldots \ldots \ldots \ldots \ldots \ldots \ldots \ldots
\end{aligned}
$$

$-m(p+1)$ 은 정수이므로
(1) 과 (2)에서 $\alpha$ 가 최대의 가수라 는 가정에 모순
∴ 최대의 가수는 존재하지 않는다.
( ii ) $\log 2^{m}=n+\beta$ ( $\beta$ 는 가수)일 때 $\beta$ 가 최소의 가수라 하면

$$
\begin{aligned}
\log 2^{-m} & =-n-\beta \\
& =-(n+1)+(1-\beta) \text { 에서 }
\end{aligned}
$$

$(1-\beta)$ 가 가수이므로 ( i ) 로 부터

$$
\begin{aligned}
& \log 2^{k}=l+r \text { ( } r \text { 는 가수) } \\
& r>(1-\beta) \quad \ldots \ldots \ldots \ldots \ldots \ldots . .
\end{aligned}
$$

를 만족하는 정수 $k$ 가 존재한다.

이 때

$$
\begin{aligned}
\log 2^{-k} & =-l-r \\
& =-(l+1)+(1-r)
\end{aligned}
$$

또한 (3)에서

$$
0<1-r<\beta
$$

$\therefore \beta$ 가 최소의 가수라는 가정에 모순
∴ 최소의 가수는 존재하지 않는다.

---

## 7. 삼각함수 (39문항)

### 7-1. `JM1-07-01`

#### 문제
다음 등식이 성립함을 증명하여라.
(1) $\frac{\cos \theta}{1-\tan \theta}+\frac{\sin \theta}{1-\cot \theta}=\sin \theta+\cos \theta$
(2) $(1+\tan \theta+\sec \theta)(1+\cot \theta-\operatorname{cosec} \theta)=2$

#### 풀이
(1)

$$
\begin{aligned}
& \frac{\cos \theta}{1-\tan \theta}+\frac{\sin \theta}{1-\cot \theta} \\
& =\frac{\cos \theta}{1-\frac{\sin \theta}{\cos \theta}}+\frac{\sin \theta}{1-\frac{\cos \theta}{\sin \theta}} \\
& =\frac{\cos ^{2} \theta}{\cos \theta-\sin \theta}+\frac{\sin ^{2} \theta}{\sin \theta-\cos \theta} \\
& =\frac{\cos ^{2} \theta-\sin ^{2} \theta}{\cos \theta-\sin \theta} \\
& =\frac{(\cos \theta-\sin \theta)(\cos \theta+\sin \theta)}{\cos \theta-\sin \theta} \\
& =\cos \theta+\sin \theta
\end{aligned}
$$

(2)

$$
\begin{aligned}
& 1+\tan \theta+\sec \theta \\
& =1+\frac{\sin \theta}{\cos \theta}+\frac{1}{\cos \theta} \\
& =\frac{1+\sin \theta+\cos \theta}{\cos \theta}
\end{aligned}
$$

$$
\begin{aligned}
& 1+\cot \theta-\operatorname{cosec} \theta \\
& =1+\frac{\cos \theta}{\sin \theta}-\frac{1}{\sin \theta} \\
& =\frac{\sin \theta+\cos \theta-1}{\sin \theta}
\end{aligned}
$$

$$
\therefore \begin{aligned}
& (1+\tan \theta+\sec \theta) \\
& \quad \times(1+\cot \theta-\operatorname{cosec} \theta) \\
& =\frac{\sin \theta+\cos \theta+1}{\cos \theta} \cdot \\
& \frac{\sin \theta+\cos \theta-1}{\sin \theta} \\
& =\frac{(\sin \theta+\cos \theta)^{2}-1}{\cos \theta \sin \theta} \\
& =\frac{\cos ^{2} \theta+2 \sin \theta \cos \theta+\sin ^{2} \theta-1}{\sin \theta \cos \theta} \\
& =\frac{2 \sin \theta \cos \theta}{\sin \theta \cos \theta} \\
& =2
\end{aligned}
$$

---

### 7-2. `JM1-07-02`

#### 문제
$\triangle ABC$ 에 대하여 다음 등식이 성립하면 이 삼각형은 직각삼각형임을 보여라.

(1) $\sin ^{2} A=\sin ^{2} B+\sin ^{2} C$
(2) $a \cos A+b \cos B=c \cos C$

#### 풀이
(1) $\triangle ABC$ 의 외접원의 반지름을 R 이라 하면 Sine 법칙으로부터

$$
\begin{aligned}
& \sin A=\frac{a}{2 R}, \quad \sin B=\frac{b}{2 R}, \\
& \sin C=\frac{c}{2 R} \\
& \therefore\left(\frac{a}{2 R}\right)^{2}=\left(\frac{b}{2 R}\right)^{2}+\left(\frac{c}{2 R}\right)^{2} \\
& \therefore a^{2}=b^{2}+c^{2}
\end{aligned}
$$

$\therefore \angle A$ 가 직각인 직각 삼각형이다.
(2)

$$
\begin{aligned}
& a \cos A=\frac{a\left(b^{2}+c^{2}-a^{2}\right)}{2 b c} \\
& b \cos B=\frac{b\left(c^{2}+a^{2}-b^{2}\right)}{2 c a} \\
& c \cos C=\frac{c\left(a^{2}+b^{2}-c^{2}\right)}{2 a b} \text { 이므로 } \\
& \frac{a\left(b^{2}+c^{2}-a^{2}\right)}{2 b c}+\frac{b\left(c^{2}+a^{2}-b^{2}\right)}{2 c a} \\
& =\frac{c\left(a^{2}+b^{2}-c^{2}\right)}{2 a b}
\end{aligned}
$$

양변에 $2 a b c$ 를 곱하면

$$
\begin{aligned}
& a^{2}\left(b^{2}+c^{2}-a^{2}\right)+b^{2}\left(c^{2}+a^{2}-b^{2}\right) \\
& =c^{2}\left(a^{2}+b^{2}-c^{2}\right) \\
& \therefore 2 a^{2} b^{2}-a^{4}-b^{4}=-c^{4} \\
& \quad c^{4}=\left(a^{2}-b^{2}\right)^{2} \\
& c^{2}=\left|a^{2}-b^{2}\right|
\end{aligned}
$$

$$
\therefore a>b \text { 이면 } \quad \begin{aligned}
a^{2} & =b^{2}+c^{2} \\
a<b \text { 이면 } & b^{2}=a^{2}+c^{2}
\end{aligned}
$$

$\therefore \triangle ABC$ 는 직각 삼각형이다.

---

### 7-3. `JM1-07-03`

#### 문제
$\triangle ABC$ 에서 다음 등식이 성립하면, 이 삼각형은 정삼각형임을 보여라.

$$
a \sin A=b \sin B=c \sin C
$$

#### 풀이
$\triangle ABC$ 의 외접원의 반지름을 R 이라 하면

$$
\sin A=\frac{a}{2 R}, \quad \sin B=\frac{b}{2 R}, \quad \sin C=\frac{c}{2 R}
$$

이므로

$$
\begin{aligned}
& a \sin A=b \sin B=c \sin C \text { 에서 } \\
& \frac{a^{2}}{2 R}=\frac{b^{2}}{2 R}=\frac{c^{2}}{2 R} \\
& \therefore a^{2}=b^{2}=c^{2}
\end{aligned}
$$

$\therefore \triangle ABC$ 는 정삼각형이다.

---

### 7-4. `JM1-07-04`

#### 문제
$\triangle ABC$ 에서 다음 등식이 성립함을 증명하여라.

(1) $\frac{a-b}{c}=\frac{\cos B-\cos A}{1+\cos C}$
(2) $a \sin C =(b-a \cos C ) \tan A$

#### 풀이
(1)

$$
\begin{aligned}
& \cos B-\cos A \\
& =\frac{c^{2}+a^{2}-b^{2}}{2 c a}-\frac{b^{2}+c^{2}-a^{2}}{2 b c} \\
& =\frac{b\left(c^{2}+a^{2}-b^{2}\right)-a\left(b^{2}+c^{2}-a^{2}\right)}{2 a b c} \\
& =\frac{(a-b)\left\{(a+b)^{2}-c^{2}\right\}}{2 a b c} \\
& 1+\cos C=1+\frac{a^{2}+b^{2}-c^{2}}{2 a b} \\
& =\frac{a^{2}+2 a b+b^{2}-c^{2}}{2 a b} \\
& =\frac{(a+b)^{2}-c^{2}}{2 a b}
\end{aligned}
$$

$$
\begin{aligned}
\therefore & \frac{\cos B-\cos A}{1+\cos C} \\
& =\frac{(a-b)\left\{(a+b)^{2}-c^{2}\right\}}{c\left\{(a+b)^{2}-c^{2}\right\}} \\
& =\frac{a-b}{c}
\end{aligned}
$$

(2)
$$
\begin{aligned}
& b=c \cos A+a \cos C \text { 이므로 } \\
& b-a \cos C=c \cos A \\
& \therefore(b-a \cos C) \tan A
\end{aligned}
$$
$\therefore c \cos A \tan A$
$$
\begin{aligned}
& =c \sin A=\left(\frac{c a}{2 R}\right) \\
& =a\left(\frac{c}{2 R}\right) \\
& =a \sin C
\end{aligned}
$$

---

### 7-5. `JM1-07-05`

#### 문제
$\triangle ABC$ 의 넓이를 $S$ 라 하면 $S=\frac{a^{2} \sin B \sin C }{2 \sin (B+ C )}$ 임을 증명하여라.

#### 풀이
$$
\begin{aligned}
S & =\frac{1}{2} a b \sin C \\
& =\frac{1}{2} a b \cdot \frac{c}{2 R} \\
& =\frac{a b c}{4 R}
\end{aligned}
$$
$$
\begin{aligned}
\sin (B+C) & =\sin (\pi-A) \\
& =\sin A \text { 이므로 } \\
\frac{a^{2} \sin B \sin C}{2 \sin (B+C)} & =\frac{a^{2} \sin B \sin C}{2 \sin A} \\
& =\frac{a^{2}\left(\frac{b}{2 R}\right)\left(\frac{c}{2 R}\right)}{2 \cdot\left(\frac{a}{2 R}\right)} \\
& =\frac{a b c}{4 R}
\end{aligned}
$$
(1) , (2)에서
$$
S=\frac{a^{2} \sin B \sin C}{2 \sin (B+C)}
$$

---

### 7-6. `JM1-07-06`

#### 문제
정삼각형 ABC 의 내부의 한 점 P 에서 각변에 내린 수선의 길이의 합은 언제나 삼각형의 높이와 같음을 증명하여라.

#### 풀이
P 에서 변 $BC , CA , AB$ 위에 내린 수선 의 발을 각각 $D , E , F$ 라 하자.
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/%EC%A6%9D%EB%AA%85%EC%88%98%ED%95%99_%EC%9D%BC%EB%B0%98%EC%88%98%ED%95%99/1797042682105_img_042.jpg)
$\triangle PAB , \triangle PBC , \triangle PCA$ 의 면적 $S_{1}, S_{2}$, $S_{3}$ 는
$$
\begin{aligned}
& S_{1}=\frac{1}{2} \overline{AB} \cdot \overline{PF} \\
& S_{2}=\frac{1}{2} \overline{BC} \cdot \overline{PD} \\
& S_{3}=\frac{1}{2} \overline{CA} \cdot \overline{PE}
\end{aligned}
$$
$\triangle ABC$ 의 높이를 $h$, 면적을 $S$ 라 하면
$$
S=\frac{1}{2} \overline{BC} \cdot h
$$
$S=S_{1}+S_{2}+S_{3}$ 이므로
$$
\begin{aligned}
& \frac{1}{2} \overline{BC} \cdot h \\
& =\frac{1}{2}(\overline{AB} \cdot \overline{PF}+\overline{BC} \cdot \overline{PD}+\overline{CA} \cdot \overline{PE}) \\
& =\frac{1}{2} \overline{BC} \cdot(\overline{PF}+\overline{PD}+\overline{PE})
\end{aligned}
$$
( $\because \triangle ABC$ 는 정삼각형이므로
$$
\overline{AB}=\overline{BC}=\overline{CA})
$$
$$
\therefore h=\overline{PF}+\overline{PD}+\overline{PE}
$$

---

### 7-7. `JM1-07-07`

#### 문제
$\triangle ABC$ 의 넓이를 $S$ 라 하고, $2 s=a+b+c$ 라 놓으면 $S=\sqrt{s(s-a)(s-b)(s-c)}$ 임을 보여라.

#### 풀이
$$
\begin{aligned}
& S=\frac{1}{2} b c \sin A \\
& \cos A=\frac{b^{2}+c^{2}-a^{2}}{2 b c} \text { 이므로 } \\
& \sin ^{2} A \\
& =1-\cos ^{2} A \\
& =\left(1-\cos ^{2} A\right)(1+\cos A) \\
& =\left(1-\frac{b^{2}+c^{2}-a^{2}}{2 b c}\right)\left(1+\frac{b^{2}+c^{2}-a^{2}}{2 b c}\right) \\
& =\frac{-(b-c)^{2}+a^{2}}{2 b c} \times \frac{(b+c)^{2}-a^{2}}{2 b c} \\
& =\frac{(a+b-c)(a-b+c)}{2 b c} \\
& \quad \times \frac{(a+b+c)(b+c-a)}{2 b c}
\end{aligned}
$$
여기서
$$
\begin{aligned}
& 2 s=a+b+c \text { 라 놓으면 } \\
& a+b-c=2 s-2 c=2(s-c) \\
& a-b+c=2 s-2 b=2(s-b) \\
& b+c-a=2 s-2 a=2(s-a)
\end{aligned}
$$
따라서,
$$
\sin ^{2} A=\frac{16 s(s-a)(s-b)(s-c)}{4 b^{2} c^{2}}
$$
$\sin A >0$ 이므로
$$
\sin A=\frac{2 \sqrt{s(s-a)(s-b)(s-c)}}{b c}
$$
$$
\begin{aligned}
\therefore \quad S & =\frac{1}{2} bc \sin A \\
& =\sqrt{s(s-a)(s-b)(s-c)}
\end{aligned}
$$

---

### 7-8. `JM1-07-08`

#### 문제
$AB =5, BC =7, CA =6$ 인 ABC 가 있다. 선분 $AB , AC$ 위의 두 점 $E , F$ 에 대하여 AEF 의 넓이가 ABC 의 넓이가 $\frac{1}{2}$ 일 때, 선분 EF 의 길이의 최 소값은 $\quad 3 \sqrt{3}$ 임을 보여라.

#### 풀이
$AE =x, AF =y, \quad EF =z$ 라 하고 $\triangle ABC$ 와 $\triangle AEF$ 의 넓이를 $S_{1}, S_{2}$ 라 하자.
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/%EC%A6%9D%EB%AA%85%EC%88%98%ED%95%99_%EC%9D%BC%EB%B0%98%EC%88%98%ED%95%99/1797042682105_img_043.jpg)
$$
\begin{aligned}
& S_{1}=\frac{1}{2} \cdot 5 \cdot 6 \cdot \sin A \\
& S_{2}=\frac{1}{2} x y \sin A
\end{aligned}
$$
그런데 $S_{2}=\frac{1}{2} S_{1}$ 이므로
$$
x y=15
$$
$\triangle ABC$ 에서
$$
\cos A=\frac{5^{2}+6^{2}-7^{2}}{2 \times 5 \times 6}=\frac{12}{60}=\frac{1}{5}
$$
이므로
$$
\begin{aligned}
z^{2} & =x^{2}+y^{2}-2 x y \cos A \\
& =x^{2}+y^{2}-\frac{1}{5} x y \\
& \geqq 2 x y-\frac{1}{5} x y \\
& =\frac{9}{5} x y \\
& =\frac{9}{5} \times 15=27
\end{aligned}
$$
$\therefore z$ 의 최소값은 $3 \sqrt{3}$

---

### 7-9. `JM1-07-09`

#### 문제
$x$ 에 대한 방정식 $\frac{x}{9}-\sin \frac{\pi x}{6}=0$ 의 가장 큰 근에 가까운 정수는 5 이다. 이를 증명하여라.

#### 풀이
$f(x)=\frac{x}{9}-\sin \frac{\pi x}{6}$ 라 하자.
$-1 \leqq \sin \frac{\pi}{6} x \leqq 1$ 이므로
$f(x)=0$ 가 근을 가지기 위해서는 $x \leqq 9$ 이어야 한다.
그런데
$x=3$ 일 때 $\sin \frac{\pi x}{6}=\sin \frac{\pi}{2}=1$
$x=9$ 일 때 $\sin \frac{\pi x}{6}=\sin \frac{3 \pi}{2}=-1$ 이며
또한 $\sin \frac{\pi}{6} x$ 는 주기가 12 이므로 구간 (3, 9)에서 단조감소함수이다.
$\therefore-\sin \frac{\pi}{6} x$ 는 단조증가
$\therefore f(x)$ 는 구간 $(3,9)$ 에서 단조증가한다.
$$
\begin{aligned}
f(3) & =\frac{1}{3}-\sin \frac{3}{6} \pi \\
& =\frac{1}{3}-1 \\
& =-\frac{2}{3}<0
\end{aligned}
$$
$$
\begin{aligned}
f(9) & =1-\sin \frac{9}{6} \pi \\
& =1-(-1) \\
& =2>0 \text { 이므로 }
\end{aligned}
$$
$f(x)=0$ 의 최대근은 구간 $(3,9)$ 에 있고 구간 $(3,9)$ 에서 하나의 근만 가진다.
그런데 $f(4)=\frac{4}{9}-\sin \frac{2}{3} \pi$
$$
\begin{aligned}
& =\frac{4}{9}-\frac{\sqrt{3}}{2}<0 \\
f(5) & =\frac{5}{9}-\sin \frac{5 \pi}{6} \\
& =\frac{5}{9}-\frac{1}{2}>0
\end{aligned}
$$
$\therefore f(x)=0$ 의 근은 4 와 5 사이에 있다.
또한
$$
\begin{aligned}
f(4.5) & =\frac{1}{2}-\sin \frac{4.5}{6} \pi \\
& =\frac{1}{2}-\sin \frac{3}{4} \pi \\
& =\frac{1}{2}-\frac{\sqrt{2}}{2}<0
\end{aligned}
$$
$\therefore f(x)=0$ 의 최대인 근은 구간 (4.5, 5)에 있다.
∴ 최대 근에 가장 가까운 정수는 5이다.

---

### 7-10. `JM1-07-10`

#### 문제
사각형 ABCD 에서 두 대각선 $AC , BD$ 의 교점을 O 라 한다. $\triangle OAB , \triangle OCD$ 의 넓이를 각각 25,16 이라 할 때, 사각형 ABCD 의 넓이의 최소값은 81 임을 보여라.

#### 풀이
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/%EC%A6%9D%EB%AA%85%EC%88%98%ED%95%99_%EC%9D%BC%EB%B0%98%EC%88%98%ED%95%99/1797042682105_img_044.jpg)
$\overline{ OA }=a, \overline{ OC }=b$ 라 하고
$\Delta OAB , \Delta OBC , \Delta OCD , \Delta ODA$ 의 면적 을 각각 $S_{1}, S_{2}, S_{3}, S_{4}$ 라 하면
$$
\begin{aligned}
& S_{1}: S_{2}=a: b \\
& S_{3}: S_{4}=b: a \\
& \therefore S_{2}=\frac{b}{a} S_{1} \\
& \quad S_{4}=\frac{a}{b} S_{3} \\
& \therefore S_{2}+S_{4}=\frac{b}{a} S_{1}+\frac{a}{b} S_{3}
\end{aligned}
$$

$$
\begin{aligned}
& \geqq 2 \sqrt{\frac{b}{a} S_{1} \cdot \frac{a}{b} S_{3}} \\
& =2 \sqrt{S_{1} \cdot S_{3}}
\end{aligned}
$$

그런데 $S_{1}=25, S_{3}=16$ 이므로

$$
2 \sqrt{S_{1} S_{3}}=40
$$

$\therefore S_{2}+S_{4}$ 의 최소값은 40
∴ 사각형 ABCD 의 면적 $S$ 는

$$
\begin{aligned}
S & =S_{1}+S_{2}+S_{3}+S_{4} \\
& =25+16+S_{2}+S_{4} \\
& \geqq 25+16+41 \\
& =81
\end{aligned}
$$

$\therefore S$ 의 최소값은 81 이다.

---

### 7-11. `JM1-07-11`

#### 문제
$\angle AOB =120^{\circ}, \angle AOB$ 의 이등분선을 OC 라 한다. 임의의 직선이 반직선 $OA , OB , OC$ 와 만나는 점을 $P , Q , R$ 이라 하고 $OP , OQ , OR$ 의 길이를 각각 $p, q, r$ 이라 할 때 $\frac{1}{p}+\frac{1}{q}=\frac{1}{r}$ 임을 증명하여라.

#### 풀이
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/%EC%A6%9D%EB%AA%85%EC%88%98%ED%95%99_%EC%9D%BC%EB%B0%98%EC%88%98%ED%95%99/1797042682105_img_045.jpg)

$$
\begin{aligned}
& \triangle OPQ=\triangle OPR+\Delta OQR \text { 이고 } \\
& \Delta OPQ \text { 의 면적 }=\frac{1}{2} p q \sin 120^{\circ} \\
& \Delta OPR \text { 의 면적 }=\frac{1}{2} p r \sin 60^{\circ} \\
& \Delta OQR \text { 의 면적 }=\frac{1}{2} q r \sin 60^{\circ}
\end{aligned}
$$

이므로

$$
\begin{aligned}
\frac{1}{2}(p r+q r) \sin 60^{\circ} & =\frac{1}{2} p q \sin 120^{\circ} \\
& =\frac{1}{2} p q \sin 60^{\circ}
\end{aligned}
$$

$$
\therefore \begin{aligned}
& p r+q r=p q \\
& \text { 양변을 } p q r \text { 로 나누면 } \\
& \frac{1}{p}+\frac{1}{q}=\frac{1}{r}
\end{aligned}
$$

---

### 7-12. `JM1-07-12`

#### 문제
자연수의 집합에서 정의된 함수 $f(x)=\cos x$ 은 일대일 함수임을 보여라.

#### 풀이
$m, n$ 은 $m \neq n$ 인 자연수라 하자.
$f(m)=f(n)$ 이라 하면
$\cos m=\cos n$ 에서
$m=2 k \pi \pm n$ ( $k$ 는 정수)

$$
\therefore m \mp n=2 k \pi
$$

( i ) $k \neq 0$ 이면
좌변은 유리수, 우변은 무리수이므로 모순
( ii ) $k=0$ 이면
$m, n$ 은 자연수이므로
$$
m-n=0
$$
$\therefore m=n$ 이 되어 $m \neq n$ 이라는 가 정에 모순
$$
\therefore \cos m \neq \cos n
$$
$\therefore f(x)$ 는 $1: 1$ 함수이다.

---

### 7-13. `JM1-07-13`

#### 문제
$y=\sin \theta$ 의 주기가 $2 \pi$ 임을 이용하여 $y=\cos \theta$ 의 주기가 $2 \pi$ 임을 보여라.

#### 풀이
$$
\begin{aligned}
f(\theta) & =\sin \theta \\
g(\theta) & =\cos \theta \text { 라 하면 } \\
g(\theta) & =\cos \theta \\
& =\sin \left(\frac{\pi}{2}-\theta\right) \\
& =-\sin \left(\theta-\frac{\pi}{2}\right) \\
& =-f\left(\theta-\frac{\pi}{2}\right)
\end{aligned}
$$
그런테 $f(\theta)$ 가 주기 $2 \pi$ 인 함수이므로 임의의 $\theta$ 에 대하여
$$
f(\theta+2 \pi)=f(\theta)
$$
$$
\begin{aligned}
\therefore g(\theta+2 \pi) & =-f\left((\theta+2 \pi)-\frac{\pi}{2}\right) \\
& =-f\left(\left(\theta-\frac{\pi}{2}\right)+2 \pi\right) \\
& =-f\left(\theta-\frac{\pi}{2}\right) \\
& =g(\theta)
\end{aligned}
$$
$\therefore g(\theta)$ 의 주기가 $2 \pi$ 이다.

---

### 7-14. `JM1-07-14`

#### 문제
$f(x)=\frac{\sqrt{1+\cos x+\tan x}}{2+\sin x}$ 가 주기 $p$ 인 함수라 한다. $\frac{\sqrt{1+\cos p+\tan p}}{2+\sin p}=\frac{\sqrt{2}}{2}$ 임을 밝혀라.

#### 풀이
$f(x)$ 는 주기가 $p$ 인 주기함수이므로 임의의 $x$ 에 대하여
$$
\begin{aligned}
& f(x+p)=f(x) \text { 이다. } \\
& \therefore f(0+p)=f(0) \text { 이므로, } \\
& f(p)=\frac{\sqrt{1+\cos p+\tan p}}{2+\sin p} \\
& f(0)=\frac{\sqrt{1+\cos 0+\tan 0}}{2+\sin 0}=\frac{\sqrt{2}}{2}
\end{aligned}
$$
에서

$$
\frac{\sqrt{1+\cos p+\tan p}}{2+\sin p}=\frac{\sqrt{2}}{2}
$$

---

### 7-15. `JM1-07-15`

#### 문제
상수함수가 아닌 $f(x)$ 가 임의의 실수 $x$ 에 대해

(1) $f(x-1)=f(-x-1)$
(2) $f(x+1)=f(-x+1)$ 을 만족한다.
$f(x)$ 는 주기함수임을 밝혀라.

#### 풀이
$$
\begin{aligned}
f(x) & =f((x+1)-1) \\
& =f(-(x+1)-1) \\
& =f(-x-2) \\
& =f((-x-3)+1) \\
& =f(-(-x-3)+1) \\
& =f(x+4)
\end{aligned}
$$
이 등식은 임의의 $x$ 에 대하여 성립하므 로 $f(x)$ 는 주기가 4 인 주기함수이다.

---

### 7-16. `JM1-07-16`

#### 문제
삼각형 ABC 의 각 C 의 이등분선이 변 AB 와 만나는 점을 D 라 할 때 $CD ^{2}< CA \cdot CB$ 임을 보여라.

#### 풀이
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/%EC%A6%9D%EB%AA%85%EC%88%98%ED%95%99_%EC%9D%BC%EB%B0%98%EC%88%98%ED%95%99/1797042682105_img_046.jpg)
16. $\triangle ABC$ 의 외접원을 O 라 하자.
$\overline{ CD }$ 의 연장선이 원 O 와 만나는 점을 E 라 하면
$$
\begin{aligned}
& \angle CBA=\angle CEA \\
& \angle ACE=\angle ECB \\
& \therefore \triangle CBD \backsim \triangle CEA \\
& \therefore \overline{CB}: \overline{CD}=\overline{CE}: \overline{CA}
\end{aligned}
$$

$$
\therefore \overline{CD} \cdot \overline{CE}=\overline{CA} \cdot \overline{CB}
$$

그런데 $\overline{ CD }<\overline{ CE }$ 이므로

$$
\overline{CD}^{2}<\overline{CD} \cdot \overline{CE}=\overline{CA} \cdot \overline{CB}
$$

---

### 7-17. `JM1-07-17`

#### 문제
$\tan (\alpha-\beta)=\frac{\tan \alpha-\tan \beta}{1+\tan \alpha \tan \beta}$ 가 성립한다.
이를 이용하여 서로 다른 네개의 실수 중에서 $0<\frac{a-b}{1+a b}<\sqrt{3}$ 을 만족하 는 두 개의 실수 $a, b$ 가 반드시 존재함을 보여라.

#### 풀이
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/%EC%A6%9D%EB%AA%85%EC%88%98%ED%95%99_%EC%9D%BC%EB%B0%98%EC%88%98%ED%95%99/1797042682105_img_047.jpg)
$-\frac{\pi}{2}<x<\frac{\pi}{2}$ 인 범위에서 $\tan x$ 는 모든 실수값을 다 갖는다.

따라서, 서로 다른 임의의 실수를 $\tan x_{1}, \tan x_{2}, \tan x_{3}, \tan x_{4}$ $\left(-\frac{\pi}{2}<x_{i}<\frac{\pi}{2}\right)$ 라 하면 $x_{1}, x_{2}, x_{3}, x_{4}$ 중에는 그 차가 $\frac{\pi}{3}$ 보다 작은 것이 반드시 존재한다.
이를 $\alpha, \beta(\alpha>\beta)$ 라 하면
$\tan x$ 는 $-\frac{\pi}{2}<x<\frac{\pi}{2}$ 에서 증가함수 이므로

$$
0<\tan (\alpha-\beta)<\tan \frac{\pi}{3}=\sqrt{3}
$$

그런데
$\tan (\alpha-\beta)=\frac{\tan \alpha-\tan \beta}{1+\tan \alpha \tan \beta}$ 이므로

$\tan \alpha=a, \quad \tan \beta=b$ 라 하면

$$
0<\frac{a-b}{1+a b}<\sqrt{3}
$$

---

### 7-18. `JM1-07-18`

#### 문제
삼각형의 한 변의 길이가 다른 두 변의 길이의 산술평균보다 작으면, 그 변에 대응하는 각의 크기도 다른 두 각의 크기의 산술평균보다 작음을 증명하여라.

#### 풀이
$$
\begin{aligned}
c< & \frac{a+b}{2} \text { 라 하면 } \\
\cos C & =\frac{a^{2}+b^{2}-c^{2}}{2 a b} \\
& >\frac{a^{2}+b^{2}-\left(\frac{a+b}{2}\right)^{2}}{2 a b} \\
& =\frac{3\left(a^{2}+b^{2}\right)-2 a b}{8 a b} \\
& \geqq \frac{3 \times 2 a b-2 a b}{8 a b} \\
& =\frac{1}{2}
\end{aligned}
$$

$\cos C >\frac{1}{2}$ 이고 $\quad C >0$ 이므로

$$
C<60^{\circ}
$$

$$
\begin{aligned}
\therefore & A+B+C=180^{\circ} \text { 이므로 } \\
& A+B>120^{\circ} \\
\therefore & C<60^{\circ}<\frac{A+B}{2}
\end{aligned}
$$

---

### 7-19. `JM1-07-19`

#### 문제
삼각형 ABC 에서 변 $BC , CA , AB$ 의 길이를 각각 $a, b, c$ 라 한다. BC 위에 점 P 를 잡을 때 $b^{2} \overline{ BP }+c^{2} \overline{ CP }=a\left(\overline{ AP ^{2}}+\overline{ BP } \cdot \overline{ CP }\right)$ 임을 증명하여라.

#### 풀이
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/%EC%A6%9D%EB%AA%85%EC%88%98%ED%95%99_%EC%9D%BC%EB%B0%98%EC%88%98%ED%95%99/1797042682105_img_048.jpg)
$\angle APB =\theta$ 라 하면
$\triangle ABP$ 와 $\triangle APC$ 에서
$$
\begin{aligned}
c^{2} & =AP^{2}+BP^{2}-2 AP \cdot BP \cos \theta \\
b^{2} & =AP^{2}+CP^{2}-2 AP \cdot CP \cos (\pi-\theta) \\
& =AP^{2}+CP^{2}+2 AP \cdot CP \cos \theta
\end{aligned}
$$
$$
\begin{aligned}
& \text { (1) } \times \overline{CP}+\text { (2) } \times \overline{BP} \\
& c^{2} \overline{CP}+b^{2} \overline{BP} \\
= & \overline{CP}\left(\overline{AP}^{2}+\overline{BP}^{2}\right)+\overline{BP}\left(\overline{AP}^{2}+\overline{CP}^{2}\right) \\
= & \overline{CP} \overline{AP}^{2}+\overline{CP}^{2}+\overline{BP}{ }^{2}+\overline{AP^{2}}+\overline{BP} \overline{CP}^{2} \\
= & (\overline{BP}+\overline{CP})\left(\overline{AP}{ }^{2}\right)+\overline{BP} \cdot \overline{CP}(\overline{BP}+\overline{CP}) \\
= & (\overline{BP}+\overline{CP})\left(\overline{AP}{ }^{2}+\overline{BP} \cdot \overline{CP}\right) \\
= & a\left(\overline{AP}{ }^{2}+\overline{BP} \cdot \overline{CP}\right)
\end{aligned}
$$

---

### 7-20. `JM1-07-20`

#### 문제
정사면체 ABCD 내부에 두 점 $P , Q$ 가 있을 때 $\angle PAQ <60^{\circ}$ 임을 증명하여라.

#### 풀이
선분 $\overline{ AP }, \overline{ AQ }$ 의 연장선이 $\triangle BCD$ 와 만나는 점을 각각 $P ^{\prime}, Q ^{\prime}$ 라 하자.
또한, 선분 $\overline{ P ^{\prime} Q ^{\prime}}$ 의 연장선이 $\overline{ BC }, \overline{ CD }$ 와 만나는 점을 각각 $R , S$ 라고 하자.
$\triangle ABR$ 과 $\triangle DBR$ 에서
$\overline{ AB }=\overline{ BD }, \overline{ BR }$ 은 공통
$$
\begin{aligned}
& \angle ABR=\angle DBR \\
& \therefore \triangle ABR \equiv \triangle DBR \\
& \therefore AR=DR
\end{aligned}
$$
$\therefore \triangle ADR$ 은 이등변 삼각형
△CDR 에서
S 는 변 $\overline{ CD }$ 위의 점이므로 $\overline{ RD }>\overline{ RS }$
$$
\therefore \overline{AR}>\overline{RS}
$$
같은 방법으로 $\overline{ AS }>\overline{ RS }$
$$
\begin{aligned}
\cos \angle RAS & =\frac{\overline{AR}^{2}+\overline{AS}^{2}-\overline{RS}^{2}}{2 \overline{AR} \cdot \overline{AS}} \\
& \geqq \frac{2 \overline{AR} \cdot \overline{AS}-\overline{RS}}{2 \overline{AR} \cdot \overline{AS}} \\
& >\frac{\overline{AR} \cdot \overline{AS}}{2 \overline{AR} \cdot \overline{AS}} \\
& =\frac{1}{2}
\end{aligned}
$$
$$
\begin{aligned}
\therefore \angle RAS & <60^{\circ} \\
\angle PAQ & <\angle RAS \text { 이므로 } \\
\angle PAQ & <60^{\circ}
\end{aligned}
$$

---

### 7-21. `JM1-07-21`

#### 문제
각 변의 길이가 자연수이고 내접원의 반지름의 길이가 1 인 삼각형의 각 변의 길이를 구하여라.

#### 풀이
삼각형의 각 변의 길이를 $a, b, c$
내접원의 반지름을 $r$
$$
2 s=a+b+c
$$
삼각형의 넓이를 $S$ 라 하면
$$
\begin{aligned}
S & =\sqrt{s(s-a)(s-b)(s-c)} \\
& =\frac{r}{2}(a+b+c) \\
& =r s
\end{aligned}
$$
$r=1$ 이므로
$$
\begin{aligned}
& S^{2}=s^{2}=s(s-a)(s-b)(s-c) \\
& \therefore s=(s-a)(s-b)(s-c)
\end{aligned}
$$

$\alpha=s-a, \quad \beta=s-b, \quad \gamma=s-c$ 라 놓 으면

$$
\begin{aligned}
\alpha+\beta+\gamma= & 3 s-(a+b+c) \\
& =3 s-2 s=s
\end{aligned}
$$

$$
\begin{aligned}
& \therefore \alpha+\beta+\gamma=\alpha \beta \gamma \\
& \therefore \frac{1}{\alpha \beta}+\frac{1}{\beta \gamma}+\frac{1}{\gamma \alpha}=1
\end{aligned}
$$

$2 s=a+b+c$ 이므로
(1)에서 $s$ 는 정수임을 알 수 있다.
∴ (2)로 부터 $\alpha, \beta, \gamma$ 는 정수이다.
$\alpha \leqq \beta \leqq \gamma$ 라 하면
$\alpha \beta \leqq \alpha \gamma \leqq \beta \gamma$ 이므로
(3)에서

( i ) $\alpha \beta \geqq 3$ 이면
$$
\begin{aligned}
\frac{1}{\alpha \beta}+\frac{1}{\beta \gamma}+\frac{1}{\alpha \gamma} & \leqq \frac{1}{3}+\frac{1}{3}+\frac{1}{3} \\
& =1
\end{aligned}
$$
$\therefore \alpha \beta=\beta \gamma=\gamma \alpha=3$ 이 되어 모순 이다.
또한 $\alpha \beta=1$ 이면 $\frac{1}{\alpha \beta}=1$ 이 되어 모순이다.
$$
\therefore \alpha \beta=2
$$
(ii) $\alpha \gamma \geqq 4$ 이면
$$
\begin{aligned}
\frac{1}{\alpha \beta}+\frac{1}{\beta \gamma}+\frac{1}{\alpha \gamma} & \leqq \frac{1}{2}+\frac{1}{4}+\frac{1}{4} \\
& =1
\end{aligned}
$$
$\therefore \alpha \gamma=\beta \gamma=4$ 가 되어 모순.
$$
\begin{aligned}
& \therefore \alpha \gamma=3 \\
& \therefore \beta \gamma=6
\end{aligned}
$$
$\alpha \beta=2, \beta \gamma=6, \gamma \alpha=3$ 이므로
$$
\begin{aligned}
& \alpha=1, \beta=2, \gamma=3 \\
& \therefore \alpha+\beta+\gamma=6=s
\end{aligned}
$$
$$
\begin{aligned}
& s=(s-a)(s-b)(s-c) \text { 이므로 } \\
& s-a=1, s-b=2, \\
& s-c=3 \text { 에서, } \\
& a=s-1=5 \\
& b=s-2=4 \\
& c=s-3=3
\end{aligned}
$$

∴ 삼각형의 세변은 각각 $3,4,5$ 이다.
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/%EC%A6%9D%EB%AA%85%EC%88%98%ED%95%99_%EC%9D%BC%EB%B0%98%EC%88%98%ED%95%99/1797042682105_img_049.jpg)

---

### 7-22. `JM1-07-22`

#### 문제
$BC =a, \quad CA =b, \quad AB =c$ 인 $\triangle ABC$ 의 내부의 한 점 P 에서 각 변 $BC , CA , AB$ 에 내린 수선의 발을 각각 $D , E , F$ 라 하고 $EF =d$, $FD =e, DE =f$ 라 할 때 $\frac{d}{a}+\frac{e}{b}+\frac{f}{c}<2$ 임을 보여라.

#### 풀이
$\triangle ABC$ 의 외접원의 반지름을 R 이라 하 면
$$
\frac{a}{\sin A}=\frac{b}{\sin B}=\frac{c}{\sin C}=2 R
$$

사각형 AFDE 에서

$$
\angle AFP=\angle AEP=\angle R
$$

∴ 사각형 AFPE 는 AP 를 지름으로 하 는 원에 내접한다.
$\therefore \triangle AFE$ 에서 $\frac{d}{\sin A}= AP$
같은 방법으로

$$
\frac{e}{\sin B}=BP, \quad \frac{f}{\sin C}=CP
$$

(1), (2), (3)에 의해서

$$
\frac{d}{a}+\frac{e}{b}+\frac{f}{c}=\frac{AP+BP+CP}{2 R}
$$

그런데 외접원의 중심을 O 라 할 때 P 가 $\triangle OAC$ 안에 있으면

$$
\begin{aligned}
& BP>OB \\
& AP+CP<OA+OC=2 R
\end{aligned}
$$

또한 $BP <2 OB =2 R$ 이므로

$$
\begin{aligned}
\frac{A P+B P+C P}{2 R} & =\frac{B P}{2 R}+\frac{A P+C P}{2 R} \\
& <\frac{2 O B}{2 R}+\frac{O A+O C}{2 R} \\
& =2
\end{aligned}
$$

P 가 $\triangle OAB$ 또는 $\triangle OBC$ 안에 있을 때 도 같은 방법으로 부등식이 성립한다.

$$
\therefore \frac{d}{a}+\frac{e}{b}+\frac{f}{c}<2
$$

---

### 7-23. `JM1-07-23`

#### 문제
삼각형의 한 꼭지점에서 대변에 내린 수선, 각의 이등분선, 중선이 이 꼭지각을 4 등분한다고 한다. 이 때, 이 꼭지각의 크기를 구하여라.

#### 풀이
그림과 같이 $\triangle ABC$ 의 꼭지점 A 에서 $\overline{ BC }$ 에 내린 수선, 각의 이등분선, 중선이 $\overline{ BC }$ 와 만나는 점을 $D , E , F$ 라 하고 선 분 $\overline{ AD }, \overline{ AE }, \overline{ AF }$ 의 연장선이 $\triangle ABC$ 의 외접원과 만나는 점을 $D ^{\prime}, E ^{\prime}, F ^{\prime}$ 라 하 자.
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/%EC%A6%9D%EB%AA%85%EC%88%98%ED%95%99_%EC%9D%BC%EB%B0%98%EC%88%98%ED%95%99/1797042682105_img_050.jpg)
$\angle BAE ^{\prime}=\angle E ^{\prime} AC$ 이므로

$$
\overline{BE^{\prime}}=\overline{E^{\prime} C}
$$

$\therefore \triangle BE ^{\prime} C$ 는 2등변 삼각형이다.
$\therefore E ^{\prime}$ 에서 변 $\overline{ BC }$ 에 내린 수선의 발은 $\overline{ BC }$ 의 중점 F 가 된다.

$$
\begin{aligned}
& \overline{AD} \perp \overline{BC}, \overline{E^{\prime} F} \perp \overline{BC} \\
& \therefore \overline{AD} / / \overline{E^{\prime} F}
\end{aligned}
$$

$\therefore \triangle ADE \backsim \triangle E ^{\prime} FE$

$$
\begin{aligned}
& \angle FAE=\angle FE{ }^{\prime} E \\
& (\because \angle FAE=\angle EAD)
\end{aligned}
$$

$\therefore \triangle AFE ^{\prime}$ 는 2 등변 삼각형이다.
$\therefore \overline{ AE ^{\prime}}$ 의 중점을 $E ^{\prime \prime}$ 라 하면 $\overline{ FE ^{\prime \prime}}$ 는 현 $\overline{ AE ^{\prime}}$ 의 수직 이등분선

(1) , (2)에 의해서 F 는 원의 현 BC 와 $AE ^{\prime}$ 의 수직 이등분선의 교점이므로 원 의 중심이다.
$\therefore \overline{ BC }$ 는 원의 지름이다.
$$
\therefore \angle BAC=90^{\circ}
$$

---

### 7-24. `JM1-07-24`

#### 문제
A 가 에각인 $\triangle ABC$ 가 있다. 이 삼각형 외부에 선분 AB 와 선분 AC 를 빗변 으로 하는 직각이등변 삼각형 ABD 와 ACE 를 만들때 다음 등식을 증명하여라.
$$
8 \triangle ADE=b^{2}+c^{2}-a^{2}
$$

#### 풀이
$\triangle ABD , \triangle ACE$ 는 직각이등변 삼각형이 므로
$$
\begin{aligned}
& A D=B D, \quad A E=C E \\
& A D^{2}+B D^{2}=A B^{2}=c^{2} \\
& A E^{2}+C E^{2}=A C^{2}=b^{2}
\end{aligned}
$$
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/%EC%A6%9D%EB%AA%85%EC%88%98%ED%95%99_%EC%9D%BC%EB%B0%98%EC%88%98%ED%95%99/1797042682105_img_051.jpg)
$$
\begin{aligned}
& \therefore A D^{2}=\frac{c^{2}}{2}, \quad A E^{2}=\frac{b^{2}}{2} \\
& \therefore AD=\frac{c}{\sqrt{2}}, \quad AE=\frac{b}{\sqrt{2}}
\end{aligned}
$$
또한 $\angle EAC =\angle BAD =\frac{\pi}{4}$ 이므로 $\angle CAB =0$ 롸 하면
$$
\angle EAD=\frac{\pi}{2}+\theta
$$
$$
\begin{aligned}
\therefore \triangle ADE & =\frac{1}{2} AD \cdot AE \sin \left(\frac{\pi}{2}+0\right) \\
& =\frac{b c}{4} \cos 0 \\
& =\frac{b c}{4} \cdot \frac{b^{2}+c^{2}-a^{2}}{2 b c} \\
& =\frac{1}{8}\left(b^{2}+c^{2}-a^{2}\right) \\
\therefore 8 \triangle ADE & =b^{2}+c^{2}-a^{2}
\end{aligned}
$$

---

### 7-25. `JM1-07-25`

#### 문제
중심각이 $2 \theta$ 인 부채끌에 내접하는 원의 넓이는 부채끌 넓이의 $\frac{\pi \sin ^{2} \theta}{\theta(1+\sin \theta)^{2}}$ 임 을 보여라.

#### 풀이
부채꼴인 원의 반지름을 1 , 내접원의 반지 름을 $r$, 부채꼴의 넓이를 $S$, 내접원의 넓 이를 $S^{\prime}$ 라 하자.
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/%EC%A6%9D%EB%AA%85%EC%88%98%ED%95%99_%EC%9D%BC%EB%B0%98%EC%88%98%ED%95%99/1797042682105_img_052.jpg)
$$
\begin{aligned}
& r=(1-r) \sin \theta \text { 이므로 } \\
& r=\frac{\sin \theta}{1+\sin \theta} \\
& \therefore S^{\prime}=\pi r^{2} \\
& \quad=\frac{\pi \sin ^{2} \theta}{(1+\sin \theta)^{2}}
\end{aligned}
$$
그런데
$S=\frac{1}{2} 1^{2}(2 \theta)=\theta$ 이므로
$S^{\prime}=k S$ 에서
$$
k=\frac{S^{\prime}}{S}=\frac{\pi \sin ^{2} \theta}{\theta(1+\sin \theta)^{2}}
$$

---

### 7-26. `JM1-07-26`

#### 문제
오른쪽 그림을 이용하여 $\tan \frac{\alpha}{2}$ 가 유리수 이면 $\sin \alpha$ 도 유리수임을 보여라. 또한, $\sin \alpha$ 와 $\cos \alpha$ 가 유리수이면 $\tan \frac{\alpha}{2}$ 도 유 리수임을 보여라.
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/%EC%A6%9D%EB%AA%85%EC%88%98%ED%95%99_%EC%9D%BC%EB%B0%98%EC%88%98%ED%95%99/1797042682105_img_008.jpg)

#### 풀이
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/%EC%A6%9D%EB%AA%85%EC%88%98%ED%95%99_%EC%9D%BC%EB%B0%98%EC%88%98%ED%95%99/1797042682105_img_053.jpg)

(1) 그림에서 $\tan \frac{\alpha}{2}=m$ 이므로 $m$ 은 유리수이다.
$$
\begin{aligned}
AB^{2} & =BC^{2} \\
& =BM^{2}+AM^{2} \\
& =1+m^{2}
\end{aligned}
$$
$$
\begin{aligned}
\therefore \cos \alpha & =\frac{AB^{2}+BC^{2}-AC^{2}}{2 AB \cdot BC} \\
& =\frac{2\left(1+m^{2}\right)-(2 m)^{2}}{2\left(1+m^{2}\right)} \\
& =\frac{2\left(1-m^{2}\right)}{2\left(1+m^{2}\right)} \\
& =\frac{1-m^{2}}{1+m^{2}}
\end{aligned}
$$
$$
\begin{aligned}
\therefore \sin ^{2} \alpha & =1-\cos ^{2} \alpha \\
& =1-\left(\frac{1-m^{2}}{1+m^{2}}\right)^{2} \\
& =\frac{\left(1+m^{2}\right)^{2}-\left(1-m^{2}\right)^{2}}{(1+m)^{2}} \\
& =\frac{4 m^{2}}{\left(1+m^{2}\right)^{2}}
\end{aligned}
$$
$$
\therefore \sin \alpha=\frac{2 m}{1+m^{2}}(\because 0 \leqq \alpha<\pi)
$$
$\therefore \sin \alpha$ 는 유리수이다.
(2) $\sin \alpha, \cos \alpha$ 가 유리수이면
$\frac{2 m}{1+m^{2}}=t$ 인 유리수 $t$ 가 존제한다. 양변에 $1+m^{2}$ 을 곱하여 정리하면
$$
\begin{aligned}
& t m^{2}-2 m+t=0 \\
& \therefore m=\frac{1 \pm \sqrt{1-t^{2}}}{t}
\end{aligned}
$$
그런데 $1-t^{2}=\cos ^{2} \alpha$ 이고, $\cos \alpha$ 는 유리수이므로
$\tan \frac{\alpha}{2}=m=\frac{1 \pm \cos \alpha}{t}$ 는 유리수 이다.

---

### 7-27. `JM1-07-27`

#### 문제
$PQ =2 km$ 를 지름으로 하는 원형의 연못이 있다. P 에서 Q 까지 가는데, 그림과 같이 연못가의 한 점 X 까지는 수영으로, X 에서 Q 까지는 연못가에 있는 길을 걸어서 가기로 한다. 수영 은 매시 2 km , 보행은 매시 4 km 의 빠르기로 간다. P 에서 Q 까지 가는 데 걸리는 시간은 적어도 $\frac{\pi}{4}$ 이상 소요 됨을 증명하여라.
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/%EC%A6%9D%EB%AA%85%EC%88%98%ED%95%99_%EC%9D%BC%EB%B0%98%EC%88%98%ED%95%99/1797042682105_img_009.jpg)

#### 풀이
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/%EC%A6%9D%EB%AA%85%EC%88%98%ED%95%99_%EC%9D%BC%EB%B0%98%EC%88%98%ED%95%99/1797042682105_img_054.jpg)
$\overline{ PQ }$ 의 중점을 $O , \angle POX =2 \theta$ 라 하 면 $0 \leqq \theta \leqq \frac{\pi}{2}$

$$
\begin{aligned}
& \overline{PX}=2 \sin \theta \\
& \widehat{XQ}=\pi-2 \theta
\end{aligned}
$$

P 에서 Q 까지 가는 데 소요되는 시간을 $f(\theta)$ 라 하면

$$
\begin{aligned}
f(\theta) & =\frac{2 \sin \theta}{2}+\frac{\pi-2 \theta}{4} \\
& =\frac{\pi}{4}+\sin \theta-\frac{\theta}{2}
\end{aligned}
$$

( i ) $\theta=0$ 이면 $\quad f(\theta)=\frac{\pi}{4}$

( ii ) $0<\theta \leqq \frac{\pi}{2}$ 이면
그림에서 $\overline{ PX }<\widehat{ PX }<2 \overline{ PX }$ 이므로
$$
\begin{aligned}
& \sin \theta>\frac{\theta}{2} \\
& \therefore f(\theta)>\frac{\pi}{4}
\end{aligned}
$$
( i ) 과 ( ii) 에서 $f(\theta) \geqq \frac{\pi}{4}$

(별해) (미분법)
$f(\theta)=\frac{\pi}{4}+\sin \theta-\frac{\theta}{2}$ 에서
$f^{\prime}(\theta)=\cos \theta-\frac{1}{2}$
$\therefore \theta=\frac{\pi}{3}$ 에서 극대값을 갖는다.

또한 정의역 $0 \leqq \theta \leqq \frac{\pi}{2}$ 에서 극대값 을 하나만 가지므로
$f(0)$ 또는 $f\left(\frac{\pi}{2}\right)$ 가 최소값이다.

$$
\therefore f(0)=\frac{\pi}{4}, \quad f\left(\frac{\pi}{2}\right)=1>\frac{\pi}{4}
$$

∴ P 에서 Q 까지 가는데 소요되는 시 간은 최소한 $\frac{\pi}{4}$ 이상이다.

---

### 7-28. `JM1-07-28`

#### 문제
$x-y=\frac{\pi}{2}$ 가 성립할 때, $-\sqrt{2} \leqq \cos x+\sin x \leqq \sqrt{2}$ 임을 이용하여 두 점 $P (x, \sin x), Q (y,-\sin y)$ 사이의 거리가 최대인 $x$ 의 값은 $x=\left(k+\frac{1}{4}\right) \pi$ ( $k$ 는 정수) 임을 보여라.

#### 풀이
$$
\begin{aligned}
PQ^{2} & =(x-y)^{2}+(\sin x+\sin y)^{2} \\
& =\frac{\pi^{2}}{4}+\left(\sin x+\sin \left(x-\frac{\pi}{2}\right)\right)^{2} \\
& =\frac{\pi^{2}}{4}+(\sin x-\cos x)^{2} \\
& =\frac{\pi^{2}}{4}+1-2 \sin x \cos x \cdots \text { (1) }
\end{aligned}
$$
$t=\sin x+\cos x$ 라 하면
$$
\begin{gathered}
t^{2}=(\sin x+\cos x)^{2} \\
\quad=1+2 \sin x \cos x \\
\therefore 2 \sin x \cos x=t^{2}-1
\end{gathered}
$$

그런데 (1)에서 PQ 의 거리가 최대이기 위 해서는 $2 \sin x \cos x$ 가 최소일 때이다.
∴ (2)에서 $t=0$ 일 때 즉,
$\sin x+\cos x=0$ 일 때 PQ 가 최대가 된 다.

$$
\therefore \sin x=-\cos x=\sin \left(\frac{\pi}{2}+x\right)
$$

$\therefore \frac{\pi}{2}+x=n \pi+(-1)^{n} x \quad(n$ 은 정수 $)$

( i )
$$
\begin{aligned}
& n=2 k \text { 이면 }(k \text { 는 정수 }) \\
& \frac{\pi}{2}+x=2 k \pi+x
\end{aligned}
$$
∴ 만족하는 $x$ 값 없다.
(ii)
$$
\begin{aligned}
& n=2 k+1 \text { 이면 }(k \text { 는 정수 }) \\
& \frac{\pi}{2}+x=(2 k+1)-x \\
& \therefore 2 x=\left(2 k+\frac{1}{2}\right) \pi
\end{aligned}
$$

$$
\begin{aligned}
& \therefore x=\left(k+\frac{1}{4}\right) \pi \\
& \therefore x=\left(k+\frac{1}{4}\right) \pi \text { 일 때 } \\
& \quad PQ \text { 의 거리가 최대가 된다. }
\end{aligned}
$$

---

### 7-29. `JM1-07-29`

#### 문제
$\cos \theta+\cos 2 \theta+\cdots+\cos (n-1) \theta=0$ (단, $n \theta=\pi$ ) 임을 증명하여라.

#### 풀이
$$
\begin{aligned}
\cos (n-k) \theta & =\cos (n \theta-k \theta) \\
& =\cos (\pi-k \theta) \\
& =-\cos k \theta \text { 이므로 } \\
\cos (n-k) \theta & +\cos k \theta=0
\end{aligned}
$$

( i ) $n=2 m$ ( $m$ 은 자연수) 이면 준식
$$
\begin{aligned}
= & \cos \theta+\cos 2 \theta+\ldots+\cos (2 m-1) \theta \\
= & \{\cos \theta+\cos (2 m-1) \theta\} \\
& +\{\cos 2 \theta+\cos (2 m-2) \theta\}+\ldots \ldots \\
& +\{\cos (m-1) \theta+\cos (m+1) \theta\} \\
& +\cos m \theta \\
= & \cos m \theta \\
= & \cos \frac{n \theta}{2} \\
= & \cos \frac{\pi}{2} \\
= & 0
\end{aligned}
$$
( ii ) $n=2 m+1(m \geqq 0$ 인 정수) 이면 준식
$$
\begin{aligned}
= & \cos \theta+\cos 2 \theta+\cdots+\cos 2 m \theta \\
= & (\cos \theta+\cos 2 m \theta)+(\cos 2 \theta+ \\
& \cos (m-1) \theta)+\cdots+(\cos m \theta+ \\
& \cos (m+1) \theta) \\
= & 0
\end{aligned}
$$
( i ), ( ii ) 에 의하여
$$
\cos \theta+\cos 2 \theta+\cdots+\cos (n-1) \theta=0
$$

---

### 7-30. `JM1-07-30`

#### 문제
함수 $y=\sin \omega x$ 의 주기가 $\frac{2 \pi}{\omega}$ 임을 증명하여라.

#### 풀이
$\omega x=t$ 라 하면
$\sin \omega x=\sin t$
그런데 $\sin t$ 는 주기가 $2 \pi$ 이므로 임의의 $t$ 에 대하여
$$
\begin{aligned}
& \sin (t+2 \pi)=\sin t \text { 이다. } \\
& \therefore \sin (t+2 \pi)=\sin (\omega x+2 \pi) \\
& =\sin \omega\left(x+\frac{2 \pi}{\omega}\right) \\
& =\sin t \\
& =\sin \omega x
\end{aligned}
$$
∴ 임의의 $x$ 에 대하여
$$
\sin \omega\left(x+\frac{2 \pi}{\omega}\right)=\sin \omega x
$$
즉, $f(x)=\sin \omega x$ 라 하면
$$
\begin{aligned}
f\left(x+\frac{2 \pi}{\omega}\right) & =\sin \omega\left(x+\frac{2 \pi}{\omega}\right) \\
& =\sin \omega x \\
& =f(x)
\end{aligned}
$$
$\therefore \sin \omega x$ 의 주기는 $\frac{2 \pi}{\omega}$ 이다.

---

### 7-31. `JM1-07-31`

#### 문제
$f(x)$ 는 주기가 $\pi$ 인 함수라고 한다. 구간 $\left[-\frac{\pi}{2}, \frac{\pi}{2}\right]$ 에서 $f(x)=\left|\frac{2 x}{\pi}\right|$ 로 표시될 때, 방정식 $f(x)=\frac{x}{n}$ 의 근의 갯수는 $2\left[\frac{\pi}{n}+\frac{1}{2}\right]$ 개임을 증명하여라. (단, $n$ 은 2 보다 큰 양의 유리수이고, $[x]$ 는 $x$ 보다 작거나 같은 최대정수이다.)

#### 풀이
$f(x)$ 는 주기가 $\pi$ 인 주기함수이므로
$$
\begin{aligned}
f(\pi) & =f\left((k-1) \pi+\frac{\pi}{2}\right) \\
& =f\left((k-2) \pi+\frac{\pi}{2}\right) \\
& =f\left(\frac{\pi}{2}\right) \\
& =1
\end{aligned}
$$
$$
f(0)=0
$$
따라서
$y=f(x)$ 와 $\quad y=\frac{x}{n}$ 의 그래프는 다음과 같다.
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/%EC%A6%9D%EB%AA%85%EC%88%98%ED%95%99_%EC%9D%BC%EB%B0%98%EC%88%98%ED%95%99/1797042682105_img_055.jpg)
그런데 $y=\frac{x}{n}$ 에서
$x=n$ 일 때 $\quad y=1$ 이므로
$k \pi-\frac{\pi}{2}<n<k \pi+\frac{\pi}{2}$ 일 때
두 그래프의 교점의 수는 $2 k$ 개이다.
$\therefore k \pi-\frac{\pi}{2}<n$ 에서 $k<\frac{n}{\pi}+\frac{1}{2}$
$n<k \pi+\frac{\pi}{2}$ 에서 $k>\frac{n}{\pi}-\frac{1}{2}$
$$
\therefore \frac{n}{\pi}-\frac{1}{2}<k<\frac{n}{\pi}+\frac{1}{2}
$$
그런데 $k$ 는 정수이고
$$
\begin{aligned}
& \left(\frac{n}{\pi}+\frac{1}{2}\right)-\left(\frac{n}{\pi}-\frac{1}{2}\right)=1 \text { 이므로 } \\
& k=\left\{\frac{n}{\pi}+\frac{1}{2}\right\}
\end{aligned}
$$
∴ 근의 갯수는 $2 k=2\left(\frac{n}{\pi}+\frac{1}{2}\right)$

---

### 7-32. `JM1-07-32`

#### 문제
두 함수 $y=\cos x$ 와 $y=\sin x$ 는 직선 $x=a_{i}(i=1,2,3, \cdots)$ 에 대하 여 대칭이라고 할 때 임의의 $i, j$ 에 대하여 $a_{i}-a_{j}$ 는 $\pi$ 의 정수배임을 증명하 여라.

#### 풀이
$y=\sin x$ 와 $y=\cos x$ 가 직선 $x=a i$ 에 대해서 대칭이므로
임의의 실수 $x$ 에 대하여
$$
\begin{aligned}
\sin x & =\cos (2 a i-x) \\
& =\sin \left(\frac{\pi}{2}-(2 a i-x)\right) \\
& =\sin \left(x+\left(\frac{\pi}{2}-2 a i\right)\right)
\end{aligned}
$$
그런데 $\sin x$ 는 주기가 $2 \pi$ 이므로
$$
\frac{\pi}{2}-2 a i=2 k \pi(k \text { 는 정수 })
$$
$x=a_{j}$ 에 대해서 대칭이면 같은 방법으로
$$
\frac{\pi}{2}-2 a j=2 l \pi(l \text { 은 정수 })
$$
(2)-(1) 에서
$$
\begin{aligned}
2\left(a_{i}-a_{j}\right) & =2(l-k) \pi \\
\therefore a_{i}-a_{j} & =(l-k) \pi \\
& =n \pi(n=l-k)
\end{aligned}
$$
$\therefore a_{i}-a_{j}$ 는 $\pi$ 의 정수배이다.

(별해)

$$
\begin{aligned}
\sin x= & \cos \left(\frac{\pi}{2}-x\right) \\
= & \cos \left(\left(\frac{\pi}{2}-x\right)+2 n \pi\right) \\
& (n \text { 은 정수 }) \\
= & \cos \left(2\left(n \pi+\frac{\pi}{4}\right)-x\right)
\end{aligned}
$$

$\therefore \sin x$ 는 $\cos x$ 와 $x=n \pi+\frac{\pi}{4}$ 에 대하여 대칭이다.

따라서

$$
\begin{aligned}
& a_{i}=n_{i} \pi+\frac{\pi}{4} \\
& a_{j}=n_{j \pi}+\frac{\pi}{4}\left(n_{i}, n_{j} \text { 는 정수 }\right) \text { 라 하면 } \\
& \begin{aligned}
a_{i}-a_{j} & =\left(n_{i}-n_{j}\right) \pi \\
& =n \pi\left(n=n_{i}-n_{j}\right)
\end{aligned}
\end{aligned}
$$

$\therefore a_{i}-a_{j}$ 는 $\pi$ 의 정수배이다.

---

### 7-33. `JM1-07-33`

#### 문제
$\triangle ABC$ 에서 $B =60^{\circ}$ 이고 삼각형의 변의 길이 $a, b, c$ 는 정수이다. $a$ 와 $c$ 가 소수이면 삼각형은 정삼각형임을 증명하여라.

#### 풀이
Cosine 법칙에 의해서

$$
\begin{aligned}
b^{2} & =a^{2}+c^{2}-2 a c \cos 60^{\circ} \\
& =a^{2}+c^{2}-a c \\
& =(a-c)^{2}+a c
\end{aligned}
$$

$$
\begin{aligned}
\therefore a c & =b^{2}-(a-c) \\
& =(b+a+c)(b-a+c)
\end{aligned}
$$

$a \geqq c$ 라 하면
$a-c \geqq 0,-a+c \leqq 0$ 이므로

$$
b+a-c \geqq b-a+c
$$

또한 $a, c$ 는 소수이므로
$b-a+c=1$ 이거나
$b+a-c=a, b-a+c=c$ 이어야 한다.
( i ) $b-a+c=1$ 이면

$$
\begin{aligned}
a c & =b+a-c \\
& =(1+a-c)+a-c \\
& =2 a-2 c+1
\end{aligned}
$$

$\therefore a c-2 a+2 c=1$ 에서

$$
(a+2)(c-2)=-3
$$

$\therefore a=1, c=1$ 이어야 한다.

그런데 이는 $a, c$ 가 소수라는 가정에 모순
( ii ) $b+a-c=a, b-a+c=c$ 라 하면

$$
b=c, \quad b=a
$$

$\therefore \triangle ABC$ 는 정삼각형이다.

---

### 7-34. `JM1-07-34`

#### 문제
둘레의 길이가 일정한 직각삼각형 중에서 면적이 최대가 되는 것은 직각 이등 변 삼각형이다. 이를 증명하여라.

#### 풀이
직각 삼각형의 빗변을 $c$, 나머지 두 변을 $a, b$, 삼각형의 면적을 $S$ 라 하면
$a+b+c=r(r$ 은 상수 $)$

$$
\begin{aligned}
& a^{2}+b^{2}=c^{2} \\
& S=\frac{1}{2} a b
\end{aligned}
$$

$c=r-(a+b)$ 이므로

$$
\begin{aligned}
& (r-(a+b))^{2} \\
& =r^{2}-2(a+b) r+\left(a^{2}+2 a b+b^{2}\right) \\
& =a^{2}+b^{2}
\end{aligned}
$$

$$
\therefore r^{2}-2(a+b) r+2 a b=0
$$

그런데 $a+b \geqq 2 \sqrt{a b}$ 이므로

$$
\begin{aligned}
& r^{2}-2(a+b) r+2 a b \\
& \leqq r^{2}-4 \sqrt{a b} r+2 a b
\end{aligned}
$$

$\therefore \sqrt{a b}=t$ 라 하면

$$
2 t^{2}-4 r t+r^{2} \geqq 0
$$

$$
\therefore t \geqq \frac{(2+\sqrt{2}) r}{2}
$$

or

$$
t \leqq \frac{(2-\sqrt{2}) r}{2}
$$

$t \geqq \frac{(2+\sqrt{2}) r}{2}$ 이면
$S=\frac{1}{2} a b=\frac{1}{2} t^{2}>\frac{r^{2}}{2}$ 이 되어 모순

$$
\therefore t \leqq \frac{(2-\sqrt{2}) r}{2}
$$

$$
\begin{aligned}
\therefore S=\frac{1}{2} a b= & \frac{1}{2} t^{2} \\
& \leqq \frac{1}{2} \cdot \frac{(2-\sqrt{2})^{2} r^{2}}{4}
\end{aligned}
$$

∴ 면적의 최대값은 $a=b$ 일 때이며

$$
\therefore a=b=\frac{2-\sqrt{2}}{2} r
$$

$$
\begin{aligned}
\therefore a & +b+c=r \text { 에서 } \\
c & =r-(a+b) r \\
& =(\sqrt{2}-1) r
\end{aligned}
$$

$$
\begin{aligned}
a^{2}+b^{2} & =2\left(\frac{2-\sqrt{2}}{2} r\right)^{2} \\
& =(3-2 \sqrt{2}) r^{2} \\
& =(\sqrt{2}-1)^{2} r^{2} \\
& =c^{2}
\end{aligned}
$$

∴ 면적이 최대가 되는 것은 직각 이등변 일 때이다.

---

### 7-35. `JM1-07-35`

#### 문제
구간 $[0, \pi]$ 에서 다음 부등식이 성립함을 보여라.
(1) $\sin x \leqq x$
(2) $\sin (\cos x)<\cos (\sin x)$

#### 풀이
(1) ( i ) $x=0$ 일 때 $\sin x=0$

$$
\therefore \sin x \leqq x
$$

( ii ) $0<x \leqq \frac{\pi}{2}$ 일 때
그림과 같은 부채꼴 OAB 에서
$$
x=\overparen{AB}, \quad \sin x=BB^{\prime}
$$
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/%EC%A6%9D%EB%AA%85%EC%88%98%ED%95%99_%EC%9D%BC%EB%B0%98%EC%88%98%ED%95%99/1797042682105_img_056.jpg)

$$
\begin{aligned}
& \therefore BB^{\prime}<\overparen{AB} \\
& \therefore \sin x<x
\end{aligned}
$$

(iii)

$$
\begin{aligned}
& \frac{\pi}{2}<x \leqq \pi \text { 일 때 } \\
& \sin x<\sin \frac{\pi}{2}=1<\frac{\pi}{2}<x
\end{aligned}
$$

( i ), ( ii ), ( iii) 에서 $\sin x \leqq x$
(별해)

(1) ( i )
$$
\begin{aligned}
& x=0, \text { 또는 } \pi \text { 일 때 } \\
& \sin x=0 \\
& \therefore \sin x \leqq x
\end{aligned}
$$
( ii ) $0<x<\pi$ 일 때
( $\triangle OAB$ 의 면적)
< (부채꼴 OAB 의 면적)
이므로
$$
\begin{aligned}
& \frac{1}{2} \cdot 1^{2} \cdot \sin x<\frac{1}{2} \cdot 1^{2} \cdot x \\
& \therefore \sin x<x
\end{aligned}
$$
( i ), ( ii ) 에서 $\sin x \leqq x$
(2) ( i )
$$
\begin{aligned}
& 0 \leqq x<\frac{\pi}{2} \text { 일 때 } \\
& 0 \leqq \sin x \leqq x
\end{aligned}
$$
$\cos x$ 는 단조감소 함수이므로
$$
\cos (\sin x) \geqq \cos x
$$
또한 $t=\cos x$ 라 하면
$$
\begin{aligned}
& t>0 \text { 이므로 } \\
& t>\sin t \\
& \therefore \cos x>\sin (\cos x)
\end{aligned}
$$
(1) , ②) 에서
$$
\cos (\sin x)>\sin (\cos x)
$$
( ii )
$$
\begin{aligned}
& \frac{\pi}{2} \leqq x \leqq \pi \text { 일 때 } \\
& 0 \leqq \sin x \leqq 1,-1 \leqq \cos x \leqq 0 \\
& \text { 이므로 } \\
& \cos (\sin x)>0 \\
& \sin (\cos x) \leqq 0 \\
& \therefore \cos (\sin x)>\sin (\cos x)
\end{aligned}
$$
( i ), ( ii )에서
$$
\sin x(\cos x)<\cos (\sin x)
$$

---

### 7-36. `JM1-07-36`

#### 문제
다음 함수는 주기함수가 될 수 없음을 보여라.
$$
f(x)=\sin \left(a x+\frac{\pi}{2}\right)+\cos x \text { ( } a \text { 는 무리수) }
$$

#### 풀이
$f(x)$ 가 주기함수라고 하면
임의의 실수 $x$ 에 대하여
$f(x+p)=f(x)$ 인 양수 $p$ 가 존재한다.
$$
\therefore f(p)=f(0)
$$
그런데
$$
\begin{aligned}
f(0) & =\sin \frac{\pi}{2}+\cos 0=2 \text { 이므로 } \\
f(p) & =\sin \left(a p+\frac{\pi}{2}\right)+\cos p \\
& =\cos a p+\cos p \\
& =2
\end{aligned}
$$
이어야 한다.

$$
\therefore \cos a p=1, \quad \cos p=1
$$
$\therefore p=2 n \pi, a p=2 m \pi(m, n$ 은 정수 $)$
$\therefore a=\frac{2 m \pi}{2 n \pi}=\frac{m}{n}$ (유리수) 가 되어 $a$ 가 무리수라는 가정에 모순
$\therefore f(x)$ 는 주기함수가 아니다.

---

### 7-37. `JM1-07-37`

#### 문제
$\triangle ABC$ 에서 $B \leqq \frac{\pi}{2}$ 일 때 다음 부등식을 증명하여라.
$$
A \cdot \cos B+\sin A \cdot \cos C>0
$$

#### 풀이
A 는 삼각형의 내각이므로
$$
\begin{aligned}
& 0<A<\pi \\
& \therefore A>\sin A
\end{aligned}
$$
또한, $B \leqq \frac{\pi}{2}$ 이므로
$\cos B \geqq 0$
$\therefore A \cos B \geqq \sin A \cos B$
$$
\therefore \quad \begin{aligned}
& A \cos B+\sin A \cdot \cos C \\
& \geqq \sin A \cos B+\sin A \cos C \\
& =\sin A(\cos B+\cos (\pi-A-B)) \\
& =\sin A(\cos B-\cos (A+B))
\end{aligned}
$$
그런데
$0<x<\pi$ 에서 $\sin x>0$ 이고 $\cos x$ 는 감소함수이므로
$\cos B >\cos ( A + B )$
$\therefore \sin A (\cos B -\cos ( A + B ))>0$
$\therefore A \cos B +\sin A \cdot \cos C >0$

---

### 7-38. `JM1-07-38`

#### 문제
정사면체 OABC 의 변 $OA , OB , OC$ 위에 각각 점 $P , Q , R$ 을 다음과 같이 잡는다.
$$
O<OP \leqq OQ \leqq OR
$$
(1) $\angle QPR , \angle QRP$ 는 모두 예각임을 보여라.
(2) $\angle PQR$ 이 직각이 되는 경우가 있는가 ?

#### 풀이
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/%EC%A6%9D%EB%AA%85%EC%88%98%ED%95%99_%EC%9D%BC%EB%B0%98%EC%88%98%ED%95%99/1797042682105_img_057.jpg)
(1) OABC 는 정사면체이므로
$$
\angle AOB=\angle BOC=\angle COA=60^{\circ}
$$
이다.
$\Delta OPQ$ 에서 Cosine 법칙에 의해
$$
\begin{aligned}
\overline{PQ}^{2} & =\overline{OP}^{2}+\overline{OQ}^{2}-2 \overline{OP} \cdot \overline{OQ} \cos 60^{\circ} \\
& =\overline{OP}^{2}+\overline{OQ}^{2}-\overline{OP} \cdot \overline{OQ} \cdots \text { (1) }
\end{aligned}
$$
같은 방법으로 $\triangle OQR , \triangle OPR$ 에서
$$
\begin{aligned}
& \overline{QR}^{2}=\overline{OQ}^{2}+\overline{OR}^{2}-\overline{OQ} \cdot \overline{OR} \\
& \overline{PR^{2}}=\overline{OP}^{2}+\overline{OR}^{2}-\overline{OP} \cdot \overline{OR}
\end{aligned}
$$
$$
\begin{aligned}
& \text { ① }+ \text { ③ }- \text { ② } \\
& \overline{PQ}{ }^{2}+\overline{PR}^{2}-\overline{QR}^{2} \\
& =2 \overline{OP}{ }^{2}-\overline{OP}(\overline{OQ}+\overline{OR})+\overline{OQ} \cdot \overline{OR} \\
& =(\overline{OP}-\overline{OQ})(\overline{OP}-\overline{OR})+\overline{OP}^{2}
\end{aligned}
$$
그런데
$\overline{ OP } \leqq \overline{ OQ }, \overline{ OP } \leqq \overline{ OR }$ 이므로
$$
\begin{aligned}
& (\overline{OP}-\overline{OQ})(\overline{OP}-\overline{OR})+\overline{OP}^{2}>0 \\
& \therefore \overline{PQ}^{2}+\overline{PR}^{2}>\overline{QR}^{2}
\end{aligned}
$$
$\therefore \angle QPR$ 은 예각이다.
같은 방법으로
②+③ - ① 에서

$$
\overline{QR}^{2}+\overline{PR}^{2}>\overline{PQ}^{2}
$$

$\therefore \angle QRP$ 는 예각
(2) 위 (1) 의 식 ①, ②, ③ 에서

$$
\begin{aligned}
& \text { (1) }+ \text { (2) }- \text { (3) } \\
& \overline{PQ}{ }^{2}+\overline{QR}^{2}-\overline{PR}^{2} \\
& =\frac{2 \overline{OQ}^{2}-\overline{OQ} \cdot \overline{OP}-\overline{OQ} \cdot \overline{OR}+}{\quad \overline{OP} \cdot \overline{OR}=0 \text { 라 놓으면 }} \\
& (\overline{OQ}-\overline{OP}) \cdot \overline{OR}=\overline{OQ}(2 \overline{OQ}-\overline{OP}) \\
& \therefore \overline{OR}=\frac{\overline{OQ}(2 \overline{OQ}-\overline{OP})}{\overline{OQ}-\overline{OP}}
\end{aligned}
$$

그런데
$\overline{ OP } \leqq \overline{ OQ } \leqq \overline{ OR }$ 이므로
$\overline{ OP }<\overline{ OQ }$ 가 되도록 점 $P , Q$ 를 잡 으면

$$
\begin{aligned}
& \frac{2 \overline{OQ}-\overline{OP}}{\overline{OQ}-\overline{OP}}>1 \\
& \therefore \overline{OR}>\overline{OQ}
\end{aligned}
$$

즉, $\overline{ OP }<\overline{ OQ }$ 일 때
$\overline{ OR }=\frac{\overline{ OQ }(2 \overline{ OQ }-\overline{ OP })}{\overline{ OQ }-\overline{ OP }}$ 가 되도록 R을 잡으면
$\overline{ PQ }^{2}+\overline{ QR }^{2}=\overline{ PR }^{2}$ 이 되어 $\angle PQR$ 은 직각이 된다.

---

### 7-39. `JM1-07-39`

#### 문제
$\overline{ AB }=\overline{ CD }, \overline{ AC }=\overline{ BD } . \overline{ AD }=\overline{ BC }$ 인 사면체 ABCD 가 있다. 이 사면체의 면은 모두 예각 삼각형임을 증명하여라.

#### 풀이
$\triangle ABC$ 와 $\triangle DBC$ 에서

$$
\begin{aligned}
& \overline{AB}=\overline{CD} \\
& \overline{AC}=\overline{BD}
\end{aligned}
$$

$\overline{ BC }$ 는 공통

$$
\therefore \triangle ABC \equiv \triangle DBC
$$

같은 방법으로 한 변을 공유하는, 이웃 하는 두 삼각형은 합동이다.
∴ 사면체의 각 면은 모두 합동이다.

변 BC 의 중점을 M 이라 하면 $\triangle AMD$ 에서

$$
\overline{AM}+\overline{MD}>\overline{AD}
$$

그런데

$$
\overline{AD}=\overline{BC}=2 \overline{BM}
$$

$\Delta ABC \equiv \Delta DCB$ 이므로 $AM = DM$

$$
\therefore AM>BM
$$

$$
\begin{aligned}
\therefore \overline{BC}^{2} & =4 \overline{BM}^{2} \\
& <2\left(\overline{BM}^{2}+\overline{AM}^{2}\right) \\
& =\overline{AB}^{2}+\overline{AC}^{2} \text { (Pappus의 정리) }
\end{aligned}
$$

$\overline{ BC }^{2}<\overline{ AB }^{2}+\overline{ AC }^{2}$ 이므로

$$
\angle BAC<90^{\circ}
$$

같은 방법으로 각 면의 꼭지각은 모두 예각이다.
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/%EC%A6%9D%EB%AA%85%EC%88%98%ED%95%99_%EC%9D%BC%EB%B0%98%EC%88%98%ED%95%99/1797042682105_img_058.jpg)
(별해)
$\triangle ABC$ 와 동일 평면위에 $\overline{ BC }$ 를 지름 으로 하는 원을 그렸을 때
M 은 원의 중심이므로 $\overline{ BM }$ 이 반지름 이다.

그런데 위의 풀이의 (1) 에서
$\overline{ AM }>\overline{ BM }, \overline{ AM }>\overline{ CM }$ 이므로 A 는 원박의 점이다.

$$
\therefore \angle BAC<90^{\circ}
$$

같은 방법으로 모든 꼭지각은 예각이다.
![](https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images/mathpix/%EC%A6%9D%EB%AA%85%EC%88%98%ED%95%99_%EC%9D%BC%EB%B0%98%EC%88%98%ED%95%99/1797042682105_img_059.jpg)

---
