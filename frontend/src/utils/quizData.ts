import type { Ideology } from '../types'

export interface QuizOption {
  label: string
  /** Partial contribution to one or more ideologies (points). */
  weights: Partial<Record<Ideology, number>>
}

export interface QuizQuestionData {
  id: number
  topic: string
  question: string
  options: QuizOption[]
}

/**
 * 10 questions. Each has 5 options. Each option contributes points to
 * 1-2 ideologies. `calculateDNA` tallies and normalizes to 100%.
 */
export const QUIZ_QUESTIONS: QuizQuestionData[] = [
  {
    id: 1,
    topic: 'Marxismo / Capitalismo',
    question: '¿El capitalismo es fundamentalmente explotador?',
    options: [
      { label: 'Totalmente: el capital explota el trabajo', weights: { marxismo: 10, critica: 4 } },
      { label: 'En gran parte, pero es reformable', weights: { marxismo: 6, liberalismo: 2 } },
      { label: 'Es neutral, depende de la regulación', weights: { pragmatismo: 6, liberalismo: 3 } },
      { label: 'No: los mercados crean prosperidad', weights: { liberalismo: 7, libertarianismo: 4 } },
      { label: 'El mercado libre es lo más justo', weights: { libertarianismo: 10, liberalismo: 3 } },
    ],
  },
  {
    id: 2,
    topic: 'Libertad vs Igualdad',
    question: 'Si tuvieras que elegir, ¿qué priorizas?',
    options: [
      { label: 'Igualdad material ante todo', weights: { marxismo: 8, critica: 4 } },
      { label: 'Igualdad de oportunidades', weights: { liberalismo: 6, pragmatismo: 3 } },
      { label: 'Un equilibrio pragmático', weights: { pragmatismo: 8 } },
      { label: 'Libertad individual sobre todo', weights: { liberalismo: 5, libertarianismo: 6 } },
      { label: 'Libertad absoluta, mínimo Estado', weights: { libertarianismo: 10 } },
    ],
  },
  {
    id: 3,
    topic: 'Libre Albedrío vs Determinismo',
    question: '¿Somos verdaderamente libres al decidir?',
    options: [
      { label: 'No: las estructuras nos determinan', weights: { marxismo: 6, postestructuralismo: 6 } },
      { label: 'Estamos condicionados, no determinados', weights: { critica: 6, postestructuralismo: 4 } },
      { label: 'Depende del contexto', weights: { pragmatismo: 7 } },
      { label: 'Somos radicalmente libres', weights: { existencialismo: 9 } },
      { label: 'Libres y responsables de crear sentido', weights: { existencialismo: 10 } },
    ],
  },
  {
    id: 4,
    topic: 'Individuo vs Colectivo',
    question: '¿Qué es primero, el individuo o la comunidad?',
    options: [
      { label: 'El colectivo define al individuo', weights: { marxismo: 8, critica: 3 } },
      { label: 'La comunidad y la tradición importan', weights: { conservadurismo: 8 } },
      { label: 'Ambos se necesitan por igual', weights: { pragmatismo: 6, liberalismo: 2 } },
      { label: 'El individuo es la unidad básica', weights: { liberalismo: 7, existencialismo: 3 } },
      { label: 'Solo el individuo es real', weights: { libertarianismo: 8, existencialismo: 3 } },
    ],
  },
  {
    id: 5,
    topic: 'Naturaleza del Poder',
    question: '¿Cómo entiendes el poder en la sociedad?',
    options: [
      { label: 'Es dominación de clase', weights: { marxismo: 9 } },
      { label: 'Circula en todo discurso y saber', weights: { postestructuralismo: 10 } },
      { label: 'Debe ser criticado y desenmascarado', weights: { critica: 8 } },
      { label: 'Es necesario y debe limitarse', weights: { liberalismo: 6, conservadurismo: 3 } },
      { label: 'Cuanto menos poder estatal, mejor', weights: { libertarianismo: 8 } },
    ],
  },
  {
    id: 6,
    topic: 'Naturaleza Humana',
    question: '¿La naturaleza humana es fija o construida?',
    options: [
      { label: 'Totalmente construida socialmente', weights: { postestructuralismo: 8, critica: 4 } },
      { label: 'Moldeada por las relaciones materiales', weights: { marxismo: 7 } },
      { label: 'No hay esencia: nos hacemos a nosotros mismos', weights: { existencialismo: 9 } },
      { label: 'Hay rasgos humanos permanentes', weights: { conservadurismo: 7, liberalismo: 2 } },
      { label: 'Fija: la tradición la reconoce', weights: { conservadurismo: 9 } },
    ],
  },
  {
    id: 7,
    topic: 'Objetividad de la Moral',
    question: '¿Existe una moral objetiva y universal?',
    options: [
      { label: 'No: toda moral es relativa al discurso', weights: { postestructuralismo: 9 } },
      { label: 'La moral sirve a intereses de clase', weights: { marxismo: 6, critica: 4 } },
      { label: 'La moral se prueba por sus consecuencias', weights: { pragmatismo: 9 } },
      { label: 'Cada quien crea sus valores', weights: { existencialismo: 8 } },
      { label: 'Sí, hay valores morales permanentes', weights: { conservadurismo: 7, liberalismo: 3 } },
    ],
  },
  {
    id: 8,
    topic: 'Eficiencia de los Mercados',
    question: '¿Los mercados asignan recursos eficientemente?',
    options: [
      { label: 'No, generan crisis y desigualdad', weights: { marxismo: 8, critica: 3 } },
      { label: 'Solo con fuerte regulación', weights: { liberalismo: 4, pragmatismo: 4 } },
      { label: 'Funcionan según el caso concreto', weights: { pragmatismo: 8 } },
      { label: 'Sí, mejor que la planificación', weights: { liberalismo: 7, libertarianismo: 3 } },
      { label: 'Sí, siempre: dejarlos libres', weights: { libertarianismo: 10 } },
    ],
  },
  {
    id: 9,
    topic: 'La Razón y la Verdad',
    question: '¿Puede la razón alcanzar la verdad?',
    options: [
      { label: 'La "verdad" es un efecto del poder', weights: { postestructuralismo: 10 } },
      { label: 'La razón debe ser crítica de sí misma', weights: { critica: 9 } },
      { label: 'La verdad es lo que funciona', weights: { pragmatismo: 9 } },
      { label: 'La razón ilustra y libera', weights: { liberalismo: 7 } },
      { label: 'La verdad se vive, no solo se piensa', weights: { existencialismo: 7 } },
    ],
  },
  {
    id: 10,
    topic: 'Jerarquías',
    question: '¿Están justificadas las jerarquías sociales?',
    options: [
      { label: 'Nunca: deben abolirse', weights: { marxismo: 8, critica: 4 } },
      { label: 'Son construcciones a deconstruir', weights: { postestructuralismo: 8 } },
      { label: 'Solo si son útiles y revisables', weights: { pragmatismo: 6, liberalismo: 3 } },
      { label: 'Algunas jerarquías son naturales', weights: { conservadurismo: 8 } },
      { label: 'Las del mérito y el mercado, sí', weights: { libertarianismo: 7, liberalismo: 3 } },
    ],
  },
]
