import type { Puzzle } from '../../tipi'

/** Funzioni da ricomporre. In `free` i gruppi di righe consecutive che si possono scambiare. */
export const PUZZLE: Puzzle[] = [
  { id: 'operazione', algo: 'somma-macchina', fn: 'operazione', name: 'Somma in macchina', level: 1, free: [{ lines: ['fx = fl(x, t)', 'fy = fl(y, t)'] }] },
  { id: 'avanti', algo: 'avanti', fn: 'avanti', name: 'Sostituzione in avanti', level: 1 },
  { id: 'punto-fisso', algo: 'punto-fisso', fn: 'punto_fisso', name: 'Punto fisso', level: 1 },
  { id: 'eulero', algo: 'eulero', fn: 'eulero', name: 'Eulero esplicito', level: 1, free: [{ lines: ['y = y + h * m', 't = t + h'] }] },
  { id: 'implicito', algo: 'eulero-implicito', fn: 'eulero_implicito', name: 'Eulero implicito', level: 1 },
  { id: 'armijo', algo: 'armijo', fn: 'armijo', name: 'Backtracking di Armijo', level: 1, free: [{ lines: ['fx = f(x)', 'm = np.sum(grad(x) * p)'] }] },
  { id: 'prodotto', algo: 'prodotto', fn: 'prodotto', name: 'Prodotto di matrici', level: 1, free: [{ lines: ['m, n = A.shape', 'n, p = B.shape'] }] },
  { id: 'indietro', algo: 'indietro', fn: 'indietro', name: 'Sostituzione all’indietro', level: 2 },
  { id: 'autovalori', algo: 'autovalori', fn: 'autovalori', name: 'Autovalori di una 2 per 2', level: 2, free: [{ lines: ['tr = a + d', 'det = a * d - b * c'] }, { lines: ['l1 = ', 'l2 = '] }] },
  { id: 'svd', algo: 'svd-mano', fn: 'svd_a_mano', name: 'Valori singolari a mano', level: 2, free: [{ lines: ['s = np.sqrt', 'V = V[:, ordine]'] }] },
  { id: 'normali', algo: 'normali', fn: 'minimi_quadrati', name: 'Equazioni normali', level: 2, free: [{ lines: ['C = A.T @ A', 'd = A.T @ b', 'L = np.linalg'], before: [[0, 2]] }] },
  { id: 'retta', algo: 'regressione', fn: 'retta', name: 'La retta dei minimi quadrati', level: 2, free: [{ lines: ['m = len(x)', 'sx, sy', 'sxx, sxy'] }, { lines: ['t0 = ', 't1 = '] }] },
  { id: 'bisezione', algo: 'bisezione', fn: 'bisezione', name: 'Bisezione', level: 2 },
  { id: 'newton', algo: 'newton', fn: 'newton', name: 'Metodo di Newton', level: 2 },
  { id: 'gradiente', algo: 'gradiente', fn: 'gradiente', name: 'Metodo del gradiente', level: 2 },
  { id: 'filtra', algo: 'convoluzione', fn: 'filtra', name: 'Applicare un nucleo', level: 2, free: [{ lines: ['M, N = A.shape', 'P = np.pad', 'B = np.zeros'], before: [[0, 2]] }] },
  { id: 'norme', algo: 'norme', fn: 'norme', name: 'Le quattro norme', level: 3, free: [{ lines: ['colonne = ', 'uno = ', 'righe = ', 'inf = ', 'fro = ', 'autovalori = ', 'due = '], before: [[0, 1], [2, 3], [5, 6]] }] },
  { id: 'cholesky', algo: 'cholesky', fn: 'cholesky', name: 'Fattorizzazione di Cholesky', level: 3 },
  { id: 'lu', algo: 'lu', fn: 'lu_pivoting', name: 'LU con gli scambi', level: 3, free: [{ lines: ['U[[k, r], k:]', 'L[[k, r], :k]', 'P[[k, r]]'] }] },
]
