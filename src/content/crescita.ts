/* Funzioni per la scala di crescita. Stesso gradino = stesso ordine (Θ). */
export interface Fn {
  tex: string
  rank: number
  why?: string // perché sta lì, quando non è ovvio
}
export const RANKS = ['1', '\\log\\log n', '\\log n', '\\log^2 n', '\\sqrt n', 'n', 'n\\log n', 'n^{\\log_2 3}', 'n^2', 'n^2\\log n', 'n^3', '1{,}618^n', '2^n', '3^n', '4^n', 'n!', 'n^n']

const g = (rank: number, ...fs: [string, string?][]): Fn[] => fs.map(([tex, why]) => ({ tex, rank, why }))
export const FNS: Fn[] = [
  ...g(0, ['42', 'Una costante, per quanto grande, non cresce.'], ['\\frac{n+1}{n}', 'Tende a $1$, quindi è limitata da due costanti.']),
  ...g(1, ['\\log\\log n', 'È il logaritmo di un logaritmo. Per $n = 2^{64}$ vale appena $6$.']),
  ...g(2, ['\\log_{2} n'], ['\\log_{10} n', 'Cambiare base moltiplica per una costante.'], ['\\log n^3', '$\\log n^3 = 3\\log n$, perché l’esponente scende e diventa una costante.']),
  ...g(3, ['\\log^2 n', 'Più di $\\log n$, ma meno di qualsiasi potenza di $n$.']),
  ...g(4, ['\\sqrt n', 'È $n^{1/2}$, e ogni potenza positiva batte i logaritmi.'], ['\\sqrt n + \\log n', 'Conta solo il termine più grande, $\\sqrt n$.']),
  ...g(5, ['n'], ['3n + \\log n', 'Conta solo il termine più grande.'], ['2^{\\log_2 n}', 'Esponenziale e logaritmo si annullano, e resta $n$.'], ['\\sum_{i=0}^{\\log_2 n} 2^i', 'È una somma geometrica, circa il doppio dell’ultimo termine, $2n - 1$.']),
  ...g(6, ['n\\log n'], ['\\log(n!)', 'Per Stirling $\\log(n!) = \\Theta(n\\log n)$.'], ['n\\log n^2', '$n\\log n^2 = 2n\\log n$.']),
  ...g(7, ['n^{\\log_2 3}', 'È circa $n^{1{,}585}$, tra $n\\log n$ e $n^2$. È Karatsuba.']),
  ...g(8, ['n^2 + 100n'], ['\\frac{n(n-1)}{2}', 'È la somma dei primi $n-1$ interi, cioè $\\Theta(n^2)$.'], ['\\sum_{i=1}^{n} i', 'Vale $n(n+1)/2$.'], ['4^{\\log_2 n}', '$4^{\\log_2 n} = n^{\\log_2 4} = n^2$.']),
  ...g(9, ['n^2\\log n', 'Un logaritmo in più di $n^2$, ma meno di $n^3$.']),
  ...g(10, ['n^3'], ['8^{\\log_2 n}', '$8^{\\log_2 n} = n^{\\log_2 8} = n^3$.'], ['\\sum_{i=1}^{n} i^2', 'Vale circa $n^3/3$.']),
  ...g(11, ['1{,}618^n', 'Un esponenziale con base piccola batte comunque ogni polinomio. È Fibonacci ricorsivo.']),
  ...g(12, ['2^n'], ['2^{n+5}', '$2^{n+5} = 32 \\cdot 2^n$, cambia solo una costante.'], ['\\sum_{i=0}^{n} 2^i', 'Vale $2^{n+1} - 1$.']),
  ...g(13, ['3^n', 'La base conta, perché $3^n / 2^n = 1{,}5^n$, che va all’infinito.']),
  ...g(14, ['2^{2n}', '$2^{2n} = 4^n$, quindi il $2$ all’esponente non è una costante moltiplicativa.']),
  ...g(15, ['n!', 'Batte ogni esponenziale, perché i fattori continuano a crescere.']),
  ...g(16, ['n^n', '$n^n / n!$ va all’infinito, perché qui tutti i fattori valgono $n$.']),
]
