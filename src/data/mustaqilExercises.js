const r = String.raw;

/**
 * Har bir bo'lim (1–17) uchun "Mustaqil yechish uchun misol va masalalar" to'plami.
 * 1–15-bo'limlar chiz.zip darslik PDF laridagi rasmiy topshiriqlardan olingan,
 * 16–17-bo'limlar esa kurs dasturiga mos mustaqil masalalar bilan to'ldirilgan.
 */
export const MUSTAQIL_EXERCISES_BY_SECTION = {
  1: {
    deadline: '1-hafta',
    items: [
      {
        num: '1',
        group: 'Berilgan matritsalar ustida amallarni bajaring:',
        prompt: r`$$A = \begin{pmatrix} 1 & 2 & 4 \\ 3 & -2 & 6 \\ 1 & 0 & 4 \end{pmatrix},\quad B = \begin{pmatrix} 2 & -3 & 2 \\ 1 & 5 & 6 \\ 4 & 2 & 0 \end{pmatrix},\quad C = 2A - 3B$$`,
      },
      {
        num: '2',
        prompt: r`$$A = \begin{pmatrix} 2 & 1 & -2 & -3 \\ 2 & 1 & 5 & -4 \\ 0 & 0 & 1 & 3 \end{pmatrix},\quad B = \begin{pmatrix} -1 & 5 & 7 & 2 \\ 6 & -4 & 2 & 7 \\ 5 & 2 & 3 & 6 \end{pmatrix},\quad C = A - 2B$$`,
      },
      {
        num: '3',
        prompt: r`$$A = \begin{pmatrix} 2 & 1 & 1 \\ 7 & 6 & 8 \\ 9 & 2 & 3 \end{pmatrix},\quad B = \begin{pmatrix} 2 & -3 & -5 \\ -1 & -4 & -7 \\ -3 & 0 & 4 \end{pmatrix},\quad 2A + B = ?$$`,
      },
      {
        num: '4',
        prompt: r`$$A = \begin{pmatrix} 2 & 1 \\ 3 & 4 \\ 5 & 2 \end{pmatrix},\quad B = \begin{pmatrix} -5 & 6 \\ 7 & -2 \\ 3 & -8 \end{pmatrix},\quad 3A - 4B = ?$$`,
      },
      {
        num: '5',
        prompt: r`$$\begin{pmatrix} 3 & 2 & 5 \\ 7 & 4 & 6 \\ 1 & 2 & 8 \end{pmatrix} + 2\begin{pmatrix} 2 & 5 & 6 \\ 4 & 3 & 1 \\ 8 & 7 & 2 \end{pmatrix} + \begin{pmatrix} 0 & 2 & 0 \\ 6 & 0 & 5 \\ 0 & 4 & 0 \end{pmatrix}$$`,
      },
      {
        num: '6',
        prompt: r`$$\begin{pmatrix} 2 & 0 \\ 1 & 6 \\ 4 & 2 \end{pmatrix} - 3\begin{pmatrix} 3 & 2 \\ \sqrt{2}-2 & 3 \\ 5 & 4 \end{pmatrix} + \begin{pmatrix} 2 & 3 \\ -7 & 8 \\ 5 & 4 \end{pmatrix}$$`,
      },
      {
        num: '7',
        prompt: r`$$A = \begin{pmatrix} 2 & 3 & 4 \\ 6 & 2 & 8 \\ 1 & 2 & 7 \end{pmatrix},\quad B = \begin{pmatrix} 0 & 2 & 4 \\ 3 & 0 & 1 \\ 7 & 3 & 2 \end{pmatrix},\quad AB = ?$$`,
      },
      {
        num: '8',
        prompt: r`$$A = \begin{pmatrix} 2 & 1 & 6 \\ 3 & 4 & 5 \\ 2 & 7 & 8 \end{pmatrix},\quad B = \begin{pmatrix} 2 & 1 \\ 6 & 3 \\ 4 & 5 \end{pmatrix},\quad AB = ?$$`,
      },
      {
        num: '9',
        group: r`$A$ va $B$ matritsalarni ko‘paytiring:`,
        prompt: r`$$A = \begin{pmatrix} 2 & 5 \\ 3 & -4 \end{pmatrix},\quad B = \begin{pmatrix} 2 & 3 & 4 & 6 \\ 5 & 1 & 2 & 3 \end{pmatrix}$$`,
      },
      {
        num: '10',
        prompt: r`$$A = \begin{pmatrix} 5 & 3 & 4 & 6 \end{pmatrix},\quad B = \begin{pmatrix} 2 & -4 & 6 \\ -3 & 5 & -2 \\ 1 & -8 & 7 \\ 9 & 6 & -4 \end{pmatrix}$$`,
      },
      {
        num: '11',
        prompt: r`$$A = \begin{pmatrix} 2 & -5 \\ 6 & 1 \end{pmatrix},\quad B = \begin{pmatrix} 2 & -5 & 1 \\ -6 & 4 & 8 \end{pmatrix}$$`,
      },
      {
        num: '12',
        prompt: r`$$A = \begin{pmatrix} 2 & 4 & 3 \\ 1 & 2 & 7 \end{pmatrix},\quad B = \begin{pmatrix} 2 & 1 & -4 \\ -3 & 5 & 7 \\ -2 & -1 & -9 \end{pmatrix}$$`,
      },
      {
        num: '13',
        prompt: r`$$A = \begin{pmatrix} 2 & 1 & 5 \\ 3 & 4 & 6 \\ 8 & 2 & 7 \end{pmatrix},\quad B = \begin{pmatrix} -1 & -4 \\ -3 & -6 \\ -2 & -7 \end{pmatrix}$$`,
      },
      {
        num: '14',
        prompt: r`$$A = \begin{pmatrix} 2 & 1 & 8 \\ 3 & 2 & 7 \end{pmatrix},\quad B = \begin{pmatrix} -5 & 3 \\ 2 & 4 \\ 7 & 1 \end{pmatrix}$$`,
      },
      {
        num: '15',
        prompt: r`$$A = \begin{pmatrix} 2 & 1 & 6 & 5 \\ 4 & 3 & 8 & 7 \\ 5 & 6 & 2 & 5 \\ 3 & 4 & 5 & 6 \end{pmatrix},\quad B = \begin{pmatrix} 2 \\ -4 \\ 5 \\ 3 \end{pmatrix}$$`,
      },
      {
        num: '16',
        group: r`$A$ va $B$ matritsalar berilgan. Quyidagi tenglamani qanoatlantiruvchi $X$ matritsani toping:`,
        prompt: r`$$2X + A - 3B = 0,\quad A = \begin{pmatrix} 2 & -3 & 0 \\ -1 & 5 & 4 \\ 0 & 7 & 3 \end{pmatrix},\quad B = \begin{pmatrix} -1 & 5 & 3 \\ -6 & 9 & 8 \\ 7 & -2 & 4 \end{pmatrix}$$`,
      },
      {
        num: '17',
        prompt: r`$$3A + 3X - 4B = 0,\quad A = \begin{pmatrix} 2 & 3 \\ 4 & 5 \\ 8 & 2 \\ 7 & 1 \end{pmatrix},\quad B = \begin{pmatrix} -6 & 2 \\ 5 & -3 \\ 8 & 2 \\ 4 & 6 \end{pmatrix}$$`,
      },
      {
        num: '18',
        group: 'Matritsalar ustida amallarni bajaring:',
        prompt: r`$A = \begin{pmatrix} 2 & 1 & 1 \\ 1 & 3 & 2 \\ 3 & 1 & 1 \end{pmatrix}$, $E$ — birlik matritsa bo‘lsa, $2A^2 + 2A + 3E = ?$`,
      },
      {
        num: '19',
        prompt: r`$$A = \begin{pmatrix} 2 & 1 & 1 \\ 3 & 1 & 2 \end{pmatrix},\quad B = \begin{pmatrix} 1 & 0 \\ 3 & 1 \\ 0 & 1 \end{pmatrix},\quad C = \begin{pmatrix} 1 & 3 \\ 2 & 1 \end{pmatrix},\quad AB - C^2 = ?$$`,
      },
      {
        num: '20',
        prompt: r`Quyidagi matritsalar berilgan: $A = \begin{pmatrix} 2 & 3 \\ 5 & 4 \end{pmatrix}$, $B = \begin{pmatrix} 2 & 1 \\ 5 & 6 \end{pmatrix}$, $C = \begin{pmatrix} -3 & 1 \\ -1 & 4 \end{pmatrix}$. Agar $\lambda_1 = 3$, $\lambda_2 = -2$, $\lambda_3 = 2$ bo‘lsa, $D = \lambda_1 A + \lambda_2 B + \lambda_3 C$ matritsani toping.`,
      },
    ],
  },
  2: {
    deadline: '2-hafta',
    items: [
      {
        num: '1',
        group: 'Ikkinchi tartibli determinantlarni hisoblang:',
        prompt: r`$$\begin{vmatrix} -2 & 1 \\ 2 & -3 \end{vmatrix}$$`,
      },
      {
        num: '2',
        prompt: r`$$\begin{vmatrix} 2 & 4 \\ -5 & 3 \end{vmatrix}$$`,
      },
      {
        num: '3',
        prompt: r`$$\begin{vmatrix} \frac{1}{3} & -\frac{1}{3} \\ 2\frac{1}{3} & \frac{2}{3} \end{vmatrix}$$`,
      },
      {
        num: '4',
        prompt: r`$$\begin{vmatrix} \sqrt{a}-\sqrt{b} & \sqrt{a}+\sqrt{b} \\ \sqrt{a}+\sqrt{b} & \sqrt{a}-\sqrt{b} \end{vmatrix}$$`,
      },
      {
        num: '5',
        prompt: r`$$\begin{vmatrix} \cos 89^\circ & -\cos 1^\circ \\ \sin 89^\circ & \sin 1^\circ \end{vmatrix}$$`,
      },
      {
        num: '6',
        prompt: r`$$\begin{vmatrix} \log_b a & 1 \\ 1 & \log_a b \end{vmatrix}$$`,
      },
      {
        num: '7',
        prompt: r`$$\begin{vmatrix} ab & ac \\ bd & cd \end{vmatrix}$$`,
      },
      {
        num: '8',
        prompt: r`$$\begin{vmatrix} 1 & \operatorname{ctg}\alpha \\ -\operatorname{tg}\alpha & 1 \end{vmatrix}$$`,
      },
      {
        num: '9',
        group: 'Tenglamalarni yeching:',
        prompt: r`$$\begin{vmatrix} x & x-1 \\ 1 & x+1 \end{vmatrix} = 3$$`,
      },
      {
        num: '10',
        prompt: r`$$\begin{vmatrix} x & 2x \\ 5 & 3 \end{vmatrix} = -21$$`,
      },
      {
        num: '11',
        prompt: r`$$\begin{vmatrix} x & -1 \\ 2 & x \end{vmatrix} = 18$$`,
      },
      {
        num: '12',
        prompt: r`$$\begin{vmatrix} \cos 8x & \sin 5x \\ -\sin 8x & \cos 5x \end{vmatrix} = 0$$`,
      },
      {
        num: '13',
        prompt: r`$$\begin{vmatrix} x+6 & x+1 \\ 4-x & x+1 \end{vmatrix} = 0$$`,
      },
      {
        num: '14',
        prompt: r`$$\begin{vmatrix} 2x-1 & x+1 \\ x+2 & x-1 \end{vmatrix} = -6$$`,
      },
      {
        num: '15',
        group: 'Uchinchi tartibli determinantlarni hisoblang:',
        prompt: r`$$\begin{vmatrix} 1 & 1 & 1 \\ 3 & 2 & -1 \\ 5 & -2 & -4 \end{vmatrix}$$`,
      },
      {
        num: '16',
        prompt: r`$$\begin{vmatrix} 2 & 1 & -9 \\ 5 & 3 & 4 \\ 6 & 5 & 2 \end{vmatrix}$$`,
      },
      {
        num: '17',
        prompt: r`$$\begin{vmatrix} -2 & 3 & 5 \\ -7 & 3 & 6 \\ 4 & 2 & 4 \end{vmatrix}$$`,
      },
      {
        num: '18',
        prompt: r`$$\begin{vmatrix} 2 & 6 & 5 \\ 7 & 8 & 4 \\ 3 & 2 & -5 \end{vmatrix}$$`,
      },
      {
        num: '19',
        prompt: r`$$\begin{vmatrix} 3 & 2 & 5 \\ 6 & 4 & 7 \\ 2 & 1 & -4 \end{vmatrix}$$`,
      },
      {
        num: '20',
        prompt: r`$$\begin{vmatrix} -2 & 3 & 4 \\ 5 & -4 & 5 \\ 2 & 6 & 4 \end{vmatrix}$$`,
      },
      {
        num: '21',
        prompt: r`$$\begin{vmatrix} 1 & a & -1 \\ a & a & a \\ 2 & a & 0 \end{vmatrix}$$`,
      },
      {
        num: '22',
        prompt: r`$$\begin{vmatrix} x & 1 & x \\ 1 & x & -2 \\ x & 1 & x \end{vmatrix}$$`,
      },
      {
        num: '23',
        prompt: r`$$\begin{vmatrix} 1 & 2 & 1 \\ x & y & z \\ x^2 & y^2 & z^2 \end{vmatrix}$$`,
      },
      {
        num: '24',
        prompt: r`$$\begin{vmatrix} \sin\alpha & \cos\alpha & 1 \\ \sin\beta & \cos\beta & 1 \\ \sin\gamma & \cos\gamma & 1 \end{vmatrix}$$`,
      },
      {
        num: '25',
        group: 'Tenglamalarni yeching:',
        prompt: r`$$\begin{vmatrix} 1 & 1 & 1 \\ x^2 & 4 & 9 \\ x & 2 & 3 \end{vmatrix} = 0$$`,
      },
      {
        num: '26',
        prompt: r`$$\begin{vmatrix} 6 & 3 & x-1 \\ 4 & x+2 & 2 \\ 2x & 1 & 0 \end{vmatrix} = 0$$`,
      },
    ],
  },
  3: {
    deadline: '3-hafta',
    items: [
      {
        num: '1',
        group: 'Berilgan matritsalarning rangini aniqlang:',
        prompt: r`$$\begin{pmatrix} 2 & 1 & 3 \\ 5 & 4 & 2 \\ 2 & 7 & 3 \end{pmatrix}$$`,
      },
      {
        num: '2',
        prompt: r`$$\begin{pmatrix} 2 & 3 & 5 \\ 1 & 6 & 4 \\ 2 & 3 & 5 \end{pmatrix}$$`,
      },
      {
        num: '3',
        prompt: r`$$\begin{pmatrix} -2 & 3 & 4 & 6 & 5 \\ 2 & 1 & 7 & 8 & -5 \\ 4 & 2 & -3 & 6 & 5 \end{pmatrix}$$`,
      },
      {
        num: '4',
        prompt: r`$$\begin{pmatrix} 3 & 1 & 1 & 2 & 1 \\ 5 & 2 & 1 & 1 & 2 \\ 0 & 3 & 2 & 0 & 1 \end{pmatrix}$$`,
      },
      {
        num: '5',
        prompt: r`$$\begin{pmatrix} 2 & 1 & 3 \\ -1 & 2 & 4 \\ 1 & -2 & 3 \\ 3 & 4 & 1 \end{pmatrix}$$`,
      },
      {
        num: '11',
        group: 'Matritsalar rangini ko‘rsatuvchi eng yuqori tartibli minorni aniqlang:',
        prompt: r`$$\begin{pmatrix} 0 & -1 \\ 2 & 0 \end{pmatrix}$$`,
      },
      {
        num: '12',
        prompt: r`$$\begin{pmatrix} 2 & 5 \\ -1 & 3 \\ 1 & 2 \end{pmatrix}$$`,
      },
      {
        num: '14',
        prompt: r`$$\begin{pmatrix} 0 & 0 & 2 \\ 1 & 0 & 0 \\ 0 & 0 & 0 \end{pmatrix}$$`,
      },
      {
        num: '19',
        group: 'Matritsalar rangini eng yuqori tartibli minor yordamida aniqlang:',
        prompt: r`$$\begin{pmatrix} 4 & 3 & 7 & 11 \\ 5 & 1 & 6 & 11 \\ 1 & -2 & 1 & 0 \end{pmatrix}$$`,
      },
      {
        num: '23*',
        group: 'Elementar almashtirishlar yordamida matritsaning rangini aniqlang:',
        prompt: r`$$\begin{pmatrix} 2 & 1 & 3 & -1 \\ -1 & 0 & 2 & 4 \\ -4 & -2 & -6 & 2 \\ 1 & 1 & 5 & 3 \\ 0 & 1 & 7 & 7 \end{pmatrix}$$`,
      },
      {
        num: '27',
        prompt: r`$\gamma$ ning qanday qiymatida $\begin{pmatrix} \gamma & 1 \\ 1 & 2 \end{pmatrix}$ matritsa rangi $1$ ga teng bo‘ladi?`,
      },
      {
        num: '28',
        group: r`$A$ matritsa rangi $2$ ga teng bo‘ladigan $\gamma$ ning qiymatlarini toping:`,
        prompt: r`$$A = \begin{pmatrix} \gamma & 0 & 1 \\ 1 & 3 & -4 \\ 4 & 3 & -3 \end{pmatrix}$$`,
      },
      {
        num: '32',
        group: r`Berilgan $A$ matritsaga teskari matritsa toping:`,
        prompt: r`$$A = \begin{pmatrix} 3 & 2 \\ 5 & 4 \end{pmatrix}$$`,
      },
      {
        num: '33',
        prompt: r`$$A = \begin{pmatrix} 2 & 4 \\ 4 & 1 \end{pmatrix}$$`,
      },
      {
        num: '36',
        prompt: r`$$A = \begin{pmatrix} 2 & 1 & 6 \\ 4 & -3 & 5 \\ 2 & 1 & 3 \end{pmatrix}$$`,
      },
      {
        num: '37',
        prompt: r`$$A = \begin{pmatrix} 2 & 3 & 1 \\ 5 & 2 & 6 \\ -2 & 1 & 3 \end{pmatrix}$$`,
      },
      {
        num: '40',
        prompt: r`$$A = \begin{pmatrix} 1 & 1 & 3 \\ 3 & 3 & 2 \\ 4 & 2 & 3 \end{pmatrix}$$`,
      },
      {
        num: '46',
        group: 'Berilgan matritsaga teskari matritsani toping va ko‘paytirish bilan tekshiring:',
        prompt: r`$$\begin{pmatrix} -1 & 1 & 1 \\ 2 & -1 & -2 \\ 1 & 3 & 2 \end{pmatrix}$$`,
      },
      {
        num: '52*',
        group: r`$a, b$ va $c$ parametrlarning qanday qiymatlarida $A$ va $B$ matritsalar o‘zaro teskari matritsalar bo‘ladi?`,
        prompt: r`$$A = \begin{pmatrix} a-1 & -2 & 3 \\ 0 & -1 & c-2 \\ 4 & b & -3 \end{pmatrix},\quad B = \begin{pmatrix} 1 & 0 & 1 \\ -8 & 3 & -6 \\ -4 & 2 & -3 \end{pmatrix}$$`,
      },
      {
        num: '54',
        group: r`$a$ ning qanday qiymatlarida berilgan matritsaga teskari matritsa mavjudligini aniqlang:`,
        prompt: r`$$\begin{pmatrix} 1 & 2 & -2 \\ a-1 & 2 & 3 \\ 1 & 0 & 3 \end{pmatrix}$$`,
      },
    ],
  },
  4: {
    deadline: '4-hafta',
    items: [
      {
        num: '1',
        group: 'Chiziqli tenglamalar sistemasini Kramer qoidasi bilan yeching:',
        prompt: r`$$\begin{cases} 5x_1 + 2x_2 + 5x_3 = 4 \\ -2x_1 - 4x_2 + 3x_3 = 1 \\ 3x_1 + 5x_2 - 3x_3 = 1 \end{cases}$$`,
      },
      {
        num: '2',
        prompt: r`$$\begin{cases} 5x_1 + 3x_2 - 2x_3 = 2 \\ 4x_1 + x_2 - x_3 = 1 \\ 3x_1 + 2x_2 - 3x_3 = 0 \end{cases}$$`,
      },
      {
        num: '3',
        prompt: r`$$\begin{cases} x_1 - x_2 + 3x_3 = 7 \\ 3x_1 + x_2 - 3x_3 = 1 \\ 2x_1 + x_2 - 3x_3 = -3 \end{cases}$$`,
      },
      {
        num: '4',
        prompt: r`$$\begin{cases} x_1 + 2x_2 - x_3 = 3 \\ 3x_1 + 8x_2 - 10x_3 = 1 \\ 2x_1 + 5x_2 - 6x_3 = 1 \end{cases}$$`,
      },
      {
        num: '5',
        group: 'Chiziqli tenglamalar sistemasini matritsa usulida yeching:',
        prompt: r`$$\begin{cases} 2x_1 - x_2 + x_3 = 8 \\ 3x_1 - 2x_2 + x_3 = 24 \\ 3x_1 + 4x_2 - x_3 = 2 \end{cases}$$`,
      },
      {
        num: '6',
        prompt: r`$$\begin{cases} x_1 - 2x_2 + x_3 = 0 \\ 3x_1 + 2x_2 - x_3 - 4 = 0 \\ 2x_1 - x_2 - 1 = 0 \end{cases}$$`,
      },
      {
        num: '7',
        prompt: r`$$\begin{cases} 6x_1 - x_2 + x_3 = 10 \\ 5x_1 + x_2 + 2x_3 = 20 \\ 3x_1 + x_2 + x_3 = 15 \end{cases}$$`,
      },
      {
        num: '8',
        prompt: r`$$\begin{cases} x_1 + 2x_2 + 3x_3 = 2 \\ x_1 - x_2 + x_3 = -2 \\ 2x_1 + x_2 - 2x_3 = 6 \end{cases}$$`,
      },
      {
        num: '12',
        prompt: r`$$\begin{cases} x + y - 3z = -1 \\ 3x + 2y - 4z = 1 \\ 2x - y + z = 2 \end{cases}$$`,
      },
      {
        num: '15',
        group: 'Chiziqli tenglamalar sistemasini Gauss usulida yeching:',
        prompt: r`$$\begin{cases} 2x_1 + x_2 - x_3 = -3 \\ x_1 - x_2 + 3x_3 = 7 \\ 3x_1 + x_2 - 3x_3 = 1 \end{cases}$$`,
      },
      {
        num: '17',
        prompt: r`$$\begin{cases} 3x_1 + 5x_2 - 3x_3 = -1 \\ -2x_1 - 4x_2 + 3x_3 = 1 \\ 5x_1 + 2x_2 + 5x_3 = 4 \end{cases}$$`,
      },
      {
        num: '18',
        prompt: r`$$\begin{cases} 3x_1 + 2x_2 - 3x_3 = 0 \\ 4x_1 + 2x_2 - x_3 = 1 \\ 5x_1 + 3x_2 - 2x_3 = 2 \end{cases}$$`,
      },
      {
        num: '19',
        group: 'Tenglamalar sistemasining birgalikda yoki birgalikda emasligini tekshiring:',
        prompt: r`$$\begin{cases} -5x_1 + 7x_2 - 3x_3 + 5x_4 = 2 \\ -x_1 + 4x_2 + x_3 + 3x_4 = 1 \\ 3x_1 + x_2 + 5x_3 + x_4 = 2 \end{cases}$$`,
      },
      {
        num: '22',
        group: r`$a$ parametrning qanday qiymatlarida tenglamalar sistemasi birgalikda bo‘ladi?`,
        prompt: r`$$\begin{cases} 2x_1 + 5x_3 = 7 \\ x_1 + x_2 + (a+9)x_3 = 6 \\ x_1 - x_2 + 2x_3 = 3 \end{cases}$$`,
      },
      {
        num: '29',
        group: 'Kroneker–Kapelli teoremasi yordamida tekshiring va birgalikda bo‘lganlarini yeching:',
        prompt: r`$$\begin{cases} x_1 - 2x_2 + x_3 + x_4 = 2 \\ 3x_1 - x_2 + 2x_4 = 0 \\ 2x_1 + x_2 - x_3 + x_4 = 1 \end{cases}$$`,
      },
      {
        num: '30',
        prompt: r`$$\begin{cases} 4x_1 + x_2 + 4x_3 = 4 \\ x_1 - x_2 + 3x_3 = 1 \\ 2x_1 + 3x_2 - 2x_3 = 2 \end{cases}$$`,
      },
    ],
  },
  5: {
    deadline: '5-hafta',
    items: [
      {
        num: '1',
        group: 'Berilgan chiziqli tenglamalar sistemalarining fundamental yechimlarini quring va umumiy yechimini toping:',
        prompt: r`$$\begin{cases} x_1 - x_2 + x_3 - x_4 = 0 \\ x_1 + 2x_2 + 2x_3 + x_4 = 0 \end{cases}$$`,
      },
      {
        num: '2',
        prompt: r`$$\begin{cases} 2x_1 + x_2 + 2x_3 - 3x_4 = 0 \\ 3x_1 + x_2 + x_3 + x_4 = 0 \end{cases}$$`,
      },
      {
        num: '3',
        prompt: r`$$\begin{cases} x_1 + x_2 - x_3 + x_4 - x_5 = 0 \\ x_1 - x_2 + 3x_3 - 2x_4 + x_5 = 0 \\ x_1 + x_2 + 2x_3 - 3x_4 - 4x_5 = 0 \end{cases}$$`,
      },
      {
        num: '4',
        prompt: r`$$\begin{cases} 2x_1 + x_2 - 3x_3 + x_4 - 2x_5 = 0 \\ 3x_1 - x_2 + 3x_3 - 2x_4 + 3x_5 = 0 \\ x_1 + 3x_2 + 2x_3 - x_4 - x_5 = 0 \end{cases}$$`,
      },
      {
        num: '5',
        prompt: r`$$\begin{cases} x + 2y + 2z = 1 \\ x + y - z = 3 \\ 2x - y + z = -1 \end{cases}$$`,
      },
      {
        num: '6',
        prompt: r`$$\begin{cases} 3x + 4y - z = 3 \\ 2x - 5y + 3z = 2 \\ x + y + z = 1 \end{cases}$$`,
      },
      {
        num: '7',
        prompt: r`$$\begin{cases} 2x_1 - x_2 + 2x_4 = 3 \\ 5x_2 - 6x_3 + 4x_4 = 5 \\ x_1 + 2x_2 - 3x_3 + x_4 = 1 \end{cases}$$`,
      },
      {
        num: '10',
        prompt: r`$$\begin{cases} x_1 + x_2 + x_3 = 6 \\ x_1 - x_2 + 2x_3 = 3 \\ 2x_1 + 5x_3 = 7 \end{cases}$$`,
      },
      {
        num: '19',
        prompt: r`$$\begin{cases} x_1 + x_2 - x_3 + x_4 = 1 \\ x_1 - 2x_2 + x_3 + x_4 = 2 \\ 3x_1 - x_2 + 2x_4 = 0 \end{cases}$$`,
      },
      {
        num: '20',
        prompt: r`$$\begin{cases} 4x_1 + x_2 + 4x_3 = 0 \\ x_1 - x_2 + 3x_3 = 0 \\ 2x_1 + 3x_2 - 2x_3 = 0 \end{cases}$$`,
      },
      {
        num: '22',
        prompt: r`$$\begin{cases} 2x_1 + 3x_2 - x_3 = 0 \\ 3x_1 + 5x_2 + 2x_3 = 0 \\ x_1 + 2x_2 + 3x_3 = 0 \end{cases}$$`,
      },
      {
        num: '24',
        prompt: r`$$\begin{cases} 2x_1 + 3x_2 + 4x_3 = 0 \\ 3x_1 + 5x_2 + 5x_3 = 0 \\ x_1 + 2x_2 + x_3 = 0 \end{cases}$$`,
      },
      {
        num: '25',
        prompt: r`$$\begin{cases} 2x_1 - 4x_2 + x_3 - x_4 = 3 \\ x_1 - 2x_2 + 3x_3 + 4x_4 = -2 \end{cases}$$`,
      },
      {
        num: '28',
        prompt: r`$$\begin{cases} 2x_1 - 3x_2 + 2x_3 + x_4 - x_5 = 3 \\ x_1 + 2x_2 - x_3 + 4x_4 + x_5 = 1 \end{cases}$$`,
      },
    ],
  },
  6: {
    deadline: '6-hafta',
    items: [
      {
        num: '1',
        prompt: r`$\vec{a} = (6; 3; -2)$ vektorning uzunligini toping.`,
      },
      {
        num: '2',
        prompt: r`Vektorning $x=1$ va $y=-2$ koordinatalari berilgan. $|\vec{a}| = 9$ bo‘lsa, uning uchinchi koordinatasini toping.`,
      },
      {
        num: '3',
        prompt: r`$A=(2;-7;4)$ va $B=(8;12;15)$ nuqtalarning koordinatalari berilgan bo‘lsa, $\overrightarrow{AB}$ va $\overrightarrow{BA}$ vektorlarning koordinatalarini toping.`,
      },
      {
        num: '4',
        prompt: r`$\vec{a}=(3;2;-1)$ vektorning boshi $M=(2;-3;4)$ nuqtada bo‘lsa, uning oxiri $N$ nuqtaning koordinatalarini toping.`,
      },
      {
        num: '7',
        prompt: r`$\vec{a} = (12; -15; -16)$ vektorning yo‘naltiruvchi kosinuslarini aniqlang.`,
      },
      {
        num: '14',
        prompt: r`Quyidagilar berilgan: $|\vec{a}| = 13$, $|\vec{b}| = 19$ va $|\vec{a}+\vec{b}| = 24$. $|\vec{a}-\vec{b}|$ ni hisoblang.`,
      },
      {
        num: '16',
        prompt: r`$\vec{a}$ va $\vec{b}$ vektorlar o‘zaro perpendikulyar bo‘lib, $|\vec{a}| = 5$ va $|\vec{b}| = 12$ bo‘lsa, $|\vec{a}+\vec{b}|$ va $|\vec{a}-\vec{b}|$ ni toping.`,
      },
      {
        num: '21',
        prompt: r`$\alpha, \beta$ ning qanday qiymatlarida $\vec{a} = 4\vec{i} + 5\vec{j} + \beta\vec{k}$ va $\vec{b} = \alpha\vec{i} - 3\vec{j} + 4\vec{k}$ vektorlar kollinear bo‘ladi?`,
      },
      {
        num: '23',
        prompt: r`$\vec{a}$ va $\vec{b}$ vektorlar $\varphi = \frac{2\pi}{3}$ burchak hosil qiladi. $|\vec{a}| = 3$ va $|\vec{b}| = 4$ bo‘lsa, $\vec{a}\cdot\vec{b}$ va $(\vec{a}+\vec{b})^2$ ni hisoblang.`,
      },
      {
        num: '29',
        prompt: r`$|\vec{a}| = 3$, $|\vec{b}| = 5$ bo‘lsa, $\alpha$ ning qanday qiymatlarida $\vec{a}+\alpha\vec{b}$ va $\vec{a}-\alpha\vec{b}$ vektorlar perpendikulyar bo‘ladi?`,
      },
      {
        num: '34',
        prompt: r`$\alpha$ ning qanday qiymatlarida $\vec{a} = \alpha\vec{i} - 3\vec{j} + 2\vec{k}$ va $\vec{b} = \vec{i} + 2\vec{j} - \alpha\vec{k}$ vektorlar o‘zaro perpendikulyar bo‘ladi?`,
      },
      {
        num: '40',
        prompt: r`$\vec{a}$ va $\vec{b}$ vektorlar $\varphi = \frac{\pi}{6}$ burchak hosil qiladi. $|\vec{a}| = 6$, $|\vec{b}| = 5$ bo‘lsa, $|[\vec{a}\vec{b}]|$ ni hisoblang.`,
      },
      {
        num: '50',
        prompt: r`$\vec{a}=(3;-1;-2)$ va $\vec{b}=(1;2;-1)$ vektorlar berilgan. $[\vec{a}\vec{b}]$ hamda $[(2\vec{a}+\vec{b})\vec{b}]$ ni aniqlang.`,
      },
      {
        num: '54',
        prompt: r`$\vec{a}=(1;-1;3)$, $\vec{b}=(-2;2;1)$, $\vec{c}=(3;-2;5)$ bo‘lsa, aralash ko‘paytma $\vec{a}\vec{b}\vec{c}$ ni hisoblang.`,
      },
      {
        num: '56',
        prompt: r`$A=(1;2;-1)$, $B=(0;1;5)$, $C=(-1;2;1)$, $D=(2;1;3)$ nuqtalar bir tekislikda yotishini ko‘rsating.`,
      },
    ],
  },
  7: {
    deadline: '7-hafta',
    items: [
      {
        num: '1',
        prompt: r`Quyida keltirilgan sonli to‘plamlardan qaysilari haqiqiy chiziqli fazoni tashkil etadi? a) $\mathbb{N}$; b) $\mathbb{Z}$; c) $\mathbb{Q}$; d) $\mathbb{R}$; e) $\mathbb{R}_+$`,
      },
      {
        num: '3',
        prompt: r`Matritsalarni qo‘shish va $\mathbb{R}$ dagi songa ko‘paytirish amallariga bo‘ysunadigan $\left\{\begin{pmatrix} 0 & \alpha \\ \beta & \gamma \end{pmatrix} : \alpha,\beta,\gamma \in \mathbb{R}\right\}$ hamda $\left\{\begin{pmatrix} 1 & \alpha \\ \beta & \gamma \end{pmatrix} : \alpha,\beta,\gamma \in \mathbb{R}\right\}$ to‘plamlar $\mathbb{R}$ ustida chiziqli fazo tashkil etadimi?`,
      },
      {
        num: '5',
        prompt: r`$\vec{a}, \vec{b}, \vec{c}$ — chiziqli bog‘lanmagan vektorlar sistemasi bo‘lsin. Quyidagi vektorlar sistemalari chiziqli erkli bo‘la oladimi? a) $\vec{a},\, \vec{a}+\vec{b},\, \vec{a}+\vec{b}+\vec{c}$; b) $\vec{a}+\vec{b},\, \vec{b}+\vec{c},\, \vec{c}+\vec{a}$; c) $\vec{a}-\vec{b},\, \vec{b}-\vec{c},\, \vec{c}-\vec{a}$.`,
      },
      {
        num: '6',
        prompt: r`$\mathbb{R}^3$ fazoda berilgan $\vec{a}_1 = (\alpha;1;0)$, $\vec{a}_2 = (1;\alpha;1)$, $\vec{a}_3 = (0;1;\alpha)$ vektorlar sistemasi chiziqli bog‘liq bo‘lishi uchun $\alpha$ son qanday shartni qanoatlantirishi kerak?`,
      },
      {
        num: '7a',
        prompt: r`$\vec{a}_1 = (1;2;5)$, $\vec{a}_2 = (5;3;1)$, $\vec{a}_3 = (-15;-2;21)$ vektorlar sistemasi chiziqli bog‘langan ekanini ko‘rsatib, $\vec{0}$ vektorga teng notrivial chiziqli kombinatsiyasini toping.`,
      },
      {
        num: '8a',
        prompt: r`Haqiqiy chiziqli fazoda $(5;3;1)$, $(1;1;1)$, $(1;4;2)$ vektorlar sistemasi chiziqli erkli ekanini ko‘rsating.`,
      },
      {
        num: '9',
        prompt: r`Keltirilgan chiziqli fazolarning o‘lchovini va biror bazisini ko‘rsating: a) $x+2,\, x-2$; b) $6x+9,\, 8x+12$; c) $\sin x,\, \cos x$; d) $1,\, (x-1)^2,\, (x-1)$.`,
      },
      {
        num: '10',
        prompt: r`$A = \begin{pmatrix} 3 & 4 \\ -4 & 1 \end{pmatrix}$, $B = \begin{pmatrix} 2 & 5 \\ -4 & 2 \end{pmatrix}$ vektorlarning $L = \left\{\begin{pmatrix} \alpha & \beta \\ -\beta & \gamma \end{pmatrix} : \alpha,\beta,\gamma \in \mathbb{R}\right\}$ haqiqiy chiziqli fazoning $\begin{pmatrix} 1 & 0 \\ 0 & 1 \end{pmatrix}, \begin{pmatrix} 0 & 1 \\ -1 & 0 \end{pmatrix}, \begin{pmatrix} 0 & 0 \\ 0 & 1 \end{pmatrix}$ bazisdagi koordinatalarini toping.`,
      },
      {
        num: '11',
        prompt: r`$\vec{a} = (3; 7; 13)$ vektorning quyidagi $\mathbb{R}^3$ bazislardagi koordinatalarini toping: a) $e_1=(1;0;0),\, e_2=(0;1;0),\, e_3=(0;0;1)$; b) $e_1=(1;0;0),\, e_2=(1;1;0),\, e_3=(1;1;1)$; c) $e_1=(1;1;1),\, e_2=(1;2;3),\, e_3=(1;4;9)$.`,
      },
      {
        num: '12a',
        prompt: r`$e_1 = i - j,\; e_2 = 2i + j$ bazisdan $f_1 = 5i - 2j,\; f_2 = -5i - 4j$ bazisga o‘tish matritsasini toping va $a = 10i - j,\; b = 2i$ vektorlarning shu bazisdagi koordinatalarini aniqlang.`,
      },
      {
        num: '14',
        prompt: r`Berilgan vektorlar sistemalarini $\mathbb{R}^3$ yoki $\mathbb{R}^4$ fazoning bazisigacha to‘ldiring: a) $a_1=(1,2,1),\; a_2=(2,4,3)$; b) $a_1=(2,3,1,1),\; a_2=(2,4,1,0)$.`,
      },
    ],
  },
  8: {
    deadline: '8-hafta',
    items: [
      {
        num: '1a',
        group: r`$b_1, b_2$ vektorlarga mos ravishda $a_1, a_2$ vektorlarni o‘tkazuvchi ikki o‘lchovli fazoda chiziqli operatorning mavjudligini aniqlang va $e_1, e_2$ bazisda operatorning matritsasini toping:`,
        prompt: r`$$\begin{cases} a_1 = e_1 + 2e_2 \\ a_2 = 3e_1 - e_2 \end{cases} \qquad \begin{cases} b_1 = 6e_1 + 9e_2 \\ b_2 = 11e_1 - 8e_2 \end{cases}$$`,
      },
      {
        num: '1b',
        prompt: r`$$\begin{cases} a_1 = e_1 + 2e_2 \\ a_2 = 2e_1 + 4e_2 \end{cases} \qquad \begin{cases} b_1 = 2e_1 - e_2 \\ b_2 = e_1 + e_2 \end{cases}$$`,
      },
      {
        num: '2',
        prompt: r`$\varphi$ chiziqli operator $e_1, e_2$ bazisda $\begin{pmatrix} 2 & -1 \\ 3 & 4 \end{pmatrix}$ matritsaga ega bo‘lsa, $a_1 = 2e_1 - e_2,\; a_2 = e_1 + 2e_2$ bazisdagi matritsasini toping.`,
      },
      {
        num: '3',
        prompt: r`$\varphi$ chiziqli operator $e_1, e_2, e_3$ bazisda $\begin{pmatrix} 15 & -11 & 5 \\ 20 & -15 & 8 \\ 8 & -7 & 6 \end{pmatrix}$ matritsaga ega bo‘lsa, $a_1 = 2e_1+3e_2+e_3$, $a_2 = 3e_1+4e_2+e_3$, $a_3 = e_1+2e_2+2e_3$ bazisdagi matritsasini toping.`,
      },
      {
        num: '4',
        prompt: r`$\varphi$ chiziqli operator $a_1=(1,2),\; a_2=(1,1)$ bazisda $\begin{pmatrix} 0 & 1 \\ 1 & 2 \end{pmatrix}$ matritsaga ega bo‘lsa, $b_1=(2,3),\; b_2=(0,1)$ bazisdagi matritsasini toping.`,
      },
      {
        num: '6',
        prompt: r`$\varphi$ chiziqli operator $a_1=(1,2),\; a_2=(2,3)$ bazisda $\begin{pmatrix} 3 & 5 \\ 4 & 3 \end{pmatrix}$ matritsaga, $\psi$ chiziqli operator $b_1=(3,1),\; b_2=(4,2)$ bazisda $\begin{pmatrix} 4 & 6 \\ 6 & 9 \end{pmatrix}$ matritsaga ega bo‘lsa, $b_1, b_2$ bazisda $\varphi + \psi$ operatorning matritsasini toping.`,
      },
      {
        num: '8',
        group: r`1) $\mathbb{Q}$, 2) $\mathbb{R}$, 3) $\mathbb{C}$ maydonlarda chiziqli operatorning xos soni va xos vektorlarini toping:`,
        prompt: r`a) $\begin{pmatrix} 1 & -2 \\ 2 & -3 \end{pmatrix}$;\quad b) $\begin{pmatrix} 3 & -2 \\ 4 & -1 \end{pmatrix}$;\quad c) $\begin{pmatrix} 0 & 1 \\ 2 & 0 \end{pmatrix}$;\quad d) $\begin{pmatrix} 0 & 1 \\ 1 & 0 \end{pmatrix}$.`,
      },
      {
        num: '9',
        prompt: r`$\mathbb{C}$ maydonda xos son va xos vektorlarni toping: a) $\begin{pmatrix} 1 & 2 \\ -1 & -1 \end{pmatrix}$;\quad b) $\begin{pmatrix} 3 & -1 & 0 \\ 6 & -3 & 2 \\ 8 & -6 & 5 \end{pmatrix}$.`,
      },
      {
        num: '10',
        prompt: r`Operatorlarning xos soni va xos vektorlarini toping hamda yangi bazisga o‘tish orqali diagonal ko‘rinishga keltirish mumkinligini tekshiring: a) $\begin{pmatrix} 1 & -1 \\ -4 & 4 \end{pmatrix}$;\quad d) $\begin{pmatrix} 3 & 12 & -4 \\ -1 & -3 & 1 \\ -1 & -12 & 6 \end{pmatrix}$.`,
      },
    ],
  },
  9: {
    deadline: '9-hafta',
    items: [
      { num: '1', group: 'Quyidagi differensial tenglamalarning yechimini toping:', prompt: r`$$y' = 2\sin x + 5x$$` },
      { num: '2', prompt: r`$$y' = 3\cos x - 6x$$` },
      { num: '3', prompt: r`$$y' = 5x + 6$$` },
      { num: '4', prompt: r`$$y' = 6x^2 + 5x + 6$$` },
      { num: '5', prompt: r`$$y' = 7x + 9$$` },
      { num: '6', prompt: r`$$y' = 8x^3 + 6x + 7$$` },
      { num: '7', prompt: r`$$y' = 3x + 8$$` },
      { num: '8', prompt: r`$$y' = 2\sin 2x + x^2 - 2$$` },
      { num: '9', prompt: r`$$y' = 3^{2x} + e^{-x} + 1,\quad y(0) = -1$$` },
      { num: '10', prompt: r`$$y' = \frac{x^2}{1+x^2} + x\sqrt{1+x}$$` },
      { num: '11', prompt: r`$$y' = x e^{2x},\quad y(0) = 1$$` },
      { num: '12', prompt: r`$$y' = \sin^2 x$$` },
      { num: '13', prompt: r`$$y' = \left(x + \frac{1}{x}\right)^2 + \sin x \cdot \cos x$$` },
    ],
  },
  10: {
    deadline: '10-hafta',
    items: [
      {
        num: '1',
        group: 'O‘zgaruvchilari ajralgan differensial tenglamalarni yeching:',
        prompt: r`$$\sqrt{1-x^2}\,dx + \sqrt{1-y^2}\,dy = 0$$`,
      },
      { num: '2', prompt: r`$$(1-x^2)\,dx + (1+y)\,dy = 0$$` },
      { num: '3', prompt: r`$$x(1+x^2)\,dx - y\,dy = 0$$` },
      { num: '4', prompt: r`$$e^x\,dx + e^y\,dy = 0$$` },
      { num: '5', prompt: r`$$\frac{dy}{\sqrt{1-y^2}} - \frac{x\,dx}{\sqrt{1+x^2}} = 0$$` },
      { num: '6', prompt: r`$$(1-x)\,dx + \frac{dy}{1+y^2} = 0$$` },
      {
        num: '7',
        group: 'O‘zgaruvchilari ajraladigan differensial tenglamalarni yeching:',
        prompt: r`$$\sqrt{1-y^2}\,dx + \sqrt{1-x^2}\,dy = 0$$`,
      },
      { num: '8', prompt: r`$$y' = \frac{1+y}{1-x^2}$$` },
      { num: '9', prompt: r`$$x(1+y^2)\,dx = y\,dy$$` },
      { num: '10', prompt: r`$$y' = 10^{x+y}$$` },
      { num: '11', prompt: r`$$(1+x^2)\,dy + y\,dx = 0,\quad y(1) = 1$$` },
      { num: '12', prompt: r`$$\frac{y}{y'} = \ln y,\quad y(2) = 1$$` },
      {
        num: '13',
        group: 'Quyidagi bir jinsli differensial tenglamalarni yeching:',
        prompt: r`$$(x^2 + 2xy)\,dx + xy\,dy = 0$$`,
      },
      { num: '14', prompt: r`$$y' = \frac{y}{x} + \sin\!\left(\frac{y}{x}\right),\quad y(1) = \frac{\pi}{2}$$` },
      { num: '15', prompt: r`$$xyy' = y^2 + 2x^2$$` },
      { num: '16', prompt: r`$$(x+y+2)\,dx + (2x+2y-1)\,dy = 0$$` },
      { num: '17', prompt: r`$$2(x+y)\,dy + (3x+3y-1)\,dx = 0,\quad y(0) = 2$$` },
      { num: '18', prompt: r`$$(x^2 - 2y^2)\,dx + 2xy\,dy = 0$$` },
    ],
  },
  11: {
    deadline: '11-hafta',
    items: [
      { num: '1', group: 'Quyidagi chiziqli va Bernulli tenglamalarini yeching:', prompt: r`$$y'\cos^2 x + y = \operatorname{tg} x,\quad y(0) = 0$$` },
      { num: '2', prompt: r`$$y' - y\operatorname{th} x = \operatorname{ch}^2 x$$` },
      { num: '3', prompt: r`$$y' + \frac{xy}{1-x^2} = \arcsin x + x$$` },
      { num: '4', prompt: r`$$xy' - y = x^2\cos x$$` },
      { num: '5', prompt: r`$$y' + 2xy = x e^{-x^2}$$` },
      { num: '6', prompt: r`$$y'\cos x + y = 1 - \sin x$$` },
      { num: '7', prompt: r`$$y' + \frac{y}{x} = x^2 y^4$$` },
      { num: '8', prompt: r`$$4xy' + 3y = -e^x x^4 y^5$$` },
      { num: '9', prompt: r`$$y' + \frac{2y}{x} = 3x^2 y^{\frac{4}{3}}$$` },
      { num: '10', prompt: r`$$y' - \frac{y}{x-1} = \frac{y^2}{x-1}$$` },
      { num: '11*', prompt: r`$$(x^2\ln y - x)y' = y$$` },
      { num: '12*', prompt: r`$$y\,dx + (x + x^2 y^2)\,dy = 0$$` },
      { num: '13*', prompt: r`$$y' + \frac{3x^2 y}{x^3 + 1} = y^2(x^3 + 1)\sin x,\quad y(0) = 1$$` },
      { num: '14', group: 'Quyidagi differensial tenglamalarning umumiy yechimini toping:', prompt: r`$$y' - \frac{2y}{x} = x^3$$` },
      { num: '15', prompt: r`$$y' - \frac{3}{x-1}y = (x-1)^5$$` },
      { num: '16', prompt: r`$$y' - \frac{3}{x}y = x$$` },
      { num: '17', prompt: r`$$y' + \frac{2}{x}y = \frac{e^{-x^2}}{x}$$` },
      { num: '18', prompt: r`$$y' - y\operatorname{tg} x = \frac{1}{\cos x}$$` },
      { num: '19', prompt: r`$$y' = \frac{y+1}{x}$$` },
    ],
  },
  12: {
    deadline: '12-hafta',
    items: [
      {
        num: '1',
        prompt: r`Jism to‘g‘ri chiziq bo‘ylab harakat qilmoqda. Agar uning tezlanishi $20\,\text{m/sek}^2$ bo‘lsa, uni bosib o‘tgan $S$ yo‘lini va $t$ vaqtning funksiyasi sifatida aniqlang, xususan $t = 2$ sekundda $S = 150\,\text{m}$ va $S' = v = 80\,\text{m/sek}$ bo‘lgan holda.`,
      },
      { num: '2', group: 'Quyidagi tenglamalarni yeching:', prompt: r`$$y'' = \sin 2x$$` },
      { num: '3', prompt: r`$$x^2 y'' = 2$$` },
      { num: '4', prompt: r`$$y'' = e^{-3x}$$` },
      { num: '5', prompt: r`$$y'' = 5^{-x}$$` },
      {
        num: '6',
        prompt: r`Moddiy nuqta $a(t) = 12\,\text{m/min}^2$ tezlanish bilan to‘g‘ri chiziqli harakat qilmoqda. $t = 5$ minutda $S = 320\,\text{m}$ masofani o‘tgan va $90\,\text{m/min}$ tezlikka erishgan bo‘lsa, uning harakat tenglamasini aniqlang.`,
      },
      { num: '7', prompt: r`$y = C_1 e^{-2x} + C_2 e^{3x}$ ($C_1, C_2 = \text{const}$) funksiya $y'' - y' - 6y = 0$ tenglamaning umumiy yechimi ekanligini ko‘rsating.` },
      { num: '8', prompt: r`$y = e^x(C_1\cos x + C_2\sin x)$ ($C_1, C_2 = \text{const}$) funksiya $y'' - 2y' + 2y = 0$ tenglamaning umumiy yechimi ekanligini ko‘rsating.` },
      { num: '9', prompt: r`$y'' + 3y' + 2y = 0$ tenglamaning $x = 0$ da $y = -1$ va $y' = -3$ shartlarni qanoatlantiruvchi xususiy yechimini toping.` },
      { num: '10', prompt: r`$$y'' + 4y' + 8y = 0$$` },
      { num: '11', prompt: r`$y'' + 6y' + 9y = 0$ tenglamaning $x = 0$ da $y = 2$ va $y' = 1$ boshlang‘ich shartlarni qanoatlantiruvchi yechimini toping.` },
      { num: '12', prompt: r`$y = 3\sin(2t + \varphi_0)$ funksiya $y'' + 4y = 0$ tenglamaning yechimi ekanligini tekshiring.` },
      { num: '13', prompt: r`Garmonik tebranishlarning differensial tenglamasini yozing: a) $y = 3\sin(2t - 1)$;\quad b) $y = 3{,}2\sin\!\left(0{,}5t + \frac{\pi}{6}\right)$.` },
      { num: '14', prompt: r`Tebranish amplitudasi, boshlang‘ich fazasi va chastotasini ko‘rsating: a) $y = 0{,}9\sin\!\left(\frac{1}{7}t + \pi\right)$;\quad b) $y = \frac{3}{2}\cos(2t) + \frac{3\sqrt{3}}{2}\sin(2t)$.` },
    ],
  },
  13: {
    deadline: '13-hafta',
    items: [
      { num: '1', group: 'Quyidagi differensial tenglamalarni to‘la differensialga tekshiring va umumiy yechimlarini toping:', prompt: r`$$(e^y x + x\cos y)\,dy + (e^x + y + \sin y)\,dx = 0$$` },
      { num: '2', prompt: r`$$(e^y + x)\,dy + (x + y - 1)\,dx = 0$$` },
      { num: '3', prompt: r`$$(x\sin y + y\cos y)\,dx + (x\cos y - y\sin y)\,dy = 0$$` },
      { num: '4', prompt: r`$$(x^2 - y^2)\,dy + 2xy\,dx = 0$$` },
      { num: '5', prompt: r`$$(2 - 9xy^2)x\,dx - (6x^3 - 4y^2)y\,dy = 0$$` },
      { num: '6', prompt: r`$$\frac{y}{x}\,dx + (\ln x + y^3)\,dy = 0$$` },
      { num: '7', prompt: r`$$(1 - 8y + 10xy)\,dx + (3 + 5x^2 - 8x)\,dy = 0$$` },
      { num: '8', prompt: r`$$3(1 + \ln y)x^2\,dx + \left(\frac{x^3}{y} - 2y\right)dy = 0$$` },
      { num: '9', prompt: r`$$2x\cos^2 y\,dx - (x^2\sin^2 y - 2y)\,dy = 0$$` },
      { num: '10', prompt: r`$$\frac{2y}{x}\,dy - \left(\frac{y^2}{x^2} - 4\right)dx = 0$$` },
      { num: '11', prompt: r`$$3x^2 e^y\,dx - (1 - x^3 e^y)\,dy = 0$$` },
      { num: '12', prompt: r`$$e^{-y}\,dx - (x e^{-y} - 1)\,dy = 0$$` },
      { num: '13', prompt: r`$$x\,dy - (y - x^2)\,dx = 0$$` },
      { num: '14', prompt: r`$$(xy - 1)\,dy + y^2\,dx = 0$$` },
      { num: '15', prompt: r`$$(x + x^2 + y^2)\,dx + y\,dy = 0$$` },
      { num: '18', prompt: r`$$y\,dx - (x + y^2)\,dy = 0$$` },
      { num: '21*', prompt: r`$$(e^y + \sin x)\,dx + \cos x\,dy = 0$$` },
      { num: '22*', prompt: r`$$2x\operatorname{tg} y\,dx - (2\sin y - x^2)\,dy = 0$$` },
    ],
  },
  14: {
    deadline: '14-hafta',
    items: [
      { num: '1', group: 'Quyidagi differensial tenglamalarni yeching:', prompt: r`$$y'^2 - y^3 + y^2 = 0$$` },
      { num: '3', prompt: r`$$y'^3 + xy'^2 - y = 0$$` },
      { num: '5', prompt: r`$$xy'^2 + xy' - y = 0$$` },
      { num: '11', prompt: r`$$y'^3 - 2xy'^2 + y' = 2x$$` },
      { num: '14', prompt: r`$$y'^2 = 4$$` },
      { num: '23', prompt: r`$$x(y'^2 - 1) = 2y'$$` },
      { num: '25', prompt: r`$$x = y'^3 + y'$$` },
      { num: '33', group: 'Umumiy va maxsus integrallarini toping (Lagranj va Klero tenglamalari):', prompt: r`$$y = xy' - y'^2$$` },
      { num: '34', prompt: r`$$y = 2xy' - \frac{1}{y'}$$` },
      { num: '38', prompt: r`$$y = xy'^2 + y'^2$$` },
      { num: '41', prompt: r`$$xy' - y = \ln y'$$` },
      { num: '46', prompt: r`$$y = xy' - e^{y'}$$` },
      { num: '51', group: 'Yuqori tartibli chiziqli bir jinsli tenglamalarning umumiy yechimini toping:', prompt: r`$$y'' - 4y' + 3y = 0$$` },
      { num: '52', prompt: r`$$y'' - 4y' + 13y = 0$$` },
      { num: '54', prompt: r`$$y'' - 4y' + 4y = 0$$` },
      { num: '62', prompt: r`$$y^{(4)} - 2y''' + y'' = 0$$` },
      { num: '64', prompt: r`$$y^{(4)} + 5y'' + 4y = 0$$` },
      { num: '67', group: 'Boshlang‘ich yoki chegaraviy shartlarni qanoatlantiruvchi yechimini toping:', prompt: r`$$y'' + 5y' + 6y = 0,\quad y(0) = 1,\; y'(0) = -6$$` },
      { num: '83', prompt: r`$$y'' - 10y' + 25y = 0,\quad y(0) = 0,\; y'(0) = 1$$` },
      { num: '90', prompt: r`$$y'' + 2y' + 2y = 0,\quad y(0) = 1,\; y'(0) = 1$$` },
    ],
  },
  15: {
    deadline: '15-hafta',
    items: [
      {
        num: '1',
        group: 'Quyidagi differensial tenglamalar sistemasini o‘rniga qo‘yish usuli bilan yeching:',
        prompt: r`$$\begin{cases} \dfrac{dx}{dt} = y + t \\[6pt] \dfrac{dy}{dt} = x - t \end{cases}$$`,
      },
      {
        num: '2',
        prompt: r`$$\begin{cases} \dfrac{dx}{dt} = -9y \\[6pt] \dfrac{dy}{dt} = x \end{cases}$$`,
      },
      {
        num: '3',
        prompt: r`$$\begin{cases} \dfrac{dx}{dt} = x + 5y,\quad x(0) = -2 \\[6pt] \dfrac{dy}{dt} = -x - 3y,\quad y(0) = 1 \end{cases}$$`,
      },
      {
        num: '5',
        prompt: r`$$\begin{cases} \dfrac{dx}{dt} = 3 - 2y \\[6pt] \dfrac{dy}{dt} = 2x - 2t \end{cases}$$`,
      },
      {
        num: '6',
        prompt: r`$$\begin{cases} \dfrac{dx}{dt} + 3x + y = 0 \\[6pt] \dfrac{dy}{dt} = x - y \end{cases}$$`,
      },
      {
        num: '11',
        prompt: r`$$\begin{cases} \dfrac{dx}{dt} = 2x + y \\[6pt] \dfrac{dy}{dt} = x - 3y \end{cases}$$`,
      },
      {
        num: '12',
        prompt: r`$$\begin{cases} \dfrac{dx}{dt} = -x + 8y \\[6pt] \dfrac{dy}{dt} = x + y \end{cases}$$`,
      },
      {
        num: '14',
        prompt: r`$$\begin{cases} \dfrac{dx}{dt} = x + y,\quad x(0) = 0 \\[6pt] \dfrac{dy}{dt} = -2x + 4y,\quad y(0) = 0 \end{cases}$$`,
      },
      {
        num: '22',
        group: 'Sistemaning birinchi integralini topish usuli bilan yeching:',
        prompt: r`$$\begin{cases} \dfrac{dx}{dt} = x^2 + y^2 \\[6pt] \dfrac{dy}{dt} = 2xy \end{cases}$$`,
      },
      {
        num: '23',
        prompt: r`$$\begin{cases} \dfrac{dx}{dt} = \dfrac{y}{x-y} \\[6pt] \dfrac{dy}{dt} = \dfrac{x}{x-y} \end{cases}$$`,
      },
      {
        num: '28',
        group: 'O‘zgarmasni variatsiyalash usuli bilan yeching:',
        prompt: r`$$\begin{cases} \dfrac{dx}{dt} + 2x - y = -e^{2t} \\[6pt] \dfrac{dy}{dt} + 3x - 2y = 6e^{2t} \end{cases}$$`,
      },
      {
        num: '35',
        group: 'Aniqmas koeffitsiyentlar usuli bilan yeching:',
        prompt: r`$$\begin{cases} \dfrac{dx}{dt} = -y + \sin t \\[6pt] \dfrac{dy}{dt} = x + \cos t \end{cases}$$`,
      },
      {
        num: '40',
        prompt: r`$$\begin{cases} \dfrac{dx}{dt} = 5x + 4y \\[6pt] \dfrac{dy}{dt} = x + 2y \end{cases}$$`,
      },
      {
        num: '41',
        prompt: r`$$\begin{cases} \dfrac{dx}{dt} = 6x + y \\[6pt] \dfrac{dy}{dt} = 4x + 3y \end{cases}$$`,
      },
    ],
  },
  16: {
    deadline: '16-hafta',
    items: [
      {
        num: '1',
        group: 'Fazoda tekislik va to‘g‘ri chiziq tenglamalariga oid masalalar:',
        prompt: r`$M_0(2; -1; 3)$ nuqtadan o‘tuvchi va normal vektori $\vec{n} = (3; -4; 5)$ bo‘lgan tekislik tenglamasini tuzing.`,
      },
      {
        num: '2',
        prompt: r`$M_0(1; 2; 2)$ nuqtadan $2x - y + 2z - 1 = 0$ tekislikkacha bo‘lgan masofani hisoblang.`,
      },
      {
        num: '3',
        prompt: r`$x + 2y - 2z + 5 = 0$ va $2x - y + 2z - 3 = 0$ tekisliklar orasidagi burchak kosinusini toping.`,
      },
      {
        num: '4',
        prompt: r`$A(1; 0; 2)$, $B(3; -1; 4)$ va $C(0; 2; 1)$ nuqtalardan o‘tuvchi tekislik tenglamasini yozing.`,
      },
      {
        num: '5',
        prompt: r`$P(1; -2; 4)$ nuqtadan o‘tuvchi va $\vec{s} = (2; 3; -1)$ yo‘naltiruvchi vektorga parallel to‘g‘ri chiziqning kanonik va parametrik tenglamalarini yozing.`,
      },
      {
        num: '6',
        prompt: r`$\dfrac{x-1}{2} = \dfrac{y+2}{-1} = \dfrac{z}{3}$ to‘g‘ri chiziq va $4x - 2y + 6z - 7 = 0$ tekislik o‘zaro perpendikulyar ekanini tekshiring.`,
      },
    ],
  },
  17: {
    deadline: '17-hafta',
    items: [
      {
        num: '1',
        group: 'Kvadratik shakllar va Silvestr mezoni:',
        prompt: r`$Q(x_1, x_2) = 3x_1^2 + 4x_1 x_2 + 5x_2^2$ kvadratik shaklning simmetrik matritsasini tuzing.`,
      },
      {
        num: '2',
        prompt: r`$Q(x_1, x_2, x_3) = x_1^2 - 4x_1 x_2 + 6x_2 x_3 + 2x_2^2 - 5x_3^2$ kvadratik shaklning matritsasini yozing.`,
      },
      {
        num: '3',
        prompt: r`Silvestr mezonidan foydalanib $Q(x_1, x_2) = 2x_1^2 + 6x_1 x_2 + 2x_2^2$ shaklning ishora aniqligini aniqlang.`,
      },
      {
        num: '4',
        prompt: r`$Q(x_1, x_2, x_3) = 2x_1^2 + 5x_2^2 + 3x_3^2 + 2x_1 x_2$ kvadratik shakl musbat aniqlangan ekanini tekshiring.`,
      },
      {
        num: '5',
        prompt: r`Lagranj usuli bilan $Q(x_1, x_2) = x_1^2 + 4x_1 x_2 + 7x_2^2$ kvadratik shaklni kanonik ko‘rinishga keltiring.`,
      },
      {
        num: '6',
        prompt: r`$A = \begin{pmatrix} 5 & 2 \\ 2 & 2 \end{pmatrix}$ matritsaning xos qiymatlari orqali $Q(x_1,x_2) = 5x_1^2 + 4x_1 x_2 + 2x_2^2$ shaklning ortogonal kanonik ko‘rinishini yozing.`,
      },
    ],
  },
};
