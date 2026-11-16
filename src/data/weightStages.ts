/**
 * Echte Gewichtsstufen je Übung (Stand 06.11.2026).
 *
 * BH: 110-kg-Block der neuen schwarzen Generation, Beschriftung abgelesen von Sebastians
 * Foto am Kabelturm im Studio (09.11.2026). Die frühere Reihe (5, 7,5, 10, 12,5, 17,5 …)
 * gehörte zum alten silbernen 90-kg-Block und gilt im Studio nicht.
 * Technogym: offizielle Ersatzteillisten und Blockfoto. Blöcke in 5-kg-Schritten plus
 * gelber Zusatzknopf 2,5 kg, dadurch 2,5-kg-Schritte. Die Beinpresse hat keinen Zusatzknopf.
 * Herleitung: ~/dokumente/gesundheit/training/gewichtsstufen.md
 */

function ladder(from: number, to: number, step: number): number[] {
  const stages: number[] = []
  for (let w = from; w <= to; w += step) stages.push(w)
  return stages
}

const TECHNOGYM_MIT_ZUSATZ = ladder(2.5, 132.5, 2.5)
const TECHNOGYM_BEINPRESSE = [5, ...ladder(10, 250, 10)]
const BH_BLOCK = [5, 10, 17.5, 25, 32.5, 40, 45, 52.5, 60, 67.5, 75, 80, 87.5, 95, 102.5, 110]
const SCHEIBEN = ladder(2.5, 150, 2.5)
const KURZHANTELN = ladder(2.5, 50, 2.5)

const WEIGHT_STAGES: Record<string, number[]> = {
  'latzug-technogym': TECHNOGYM_MIT_ZUSATZ,
  'brustpresse-technogym': TECHNOGYM_MIT_ZUSATZ,
  'rudern-technogym': TECHNOGYM_MIT_ZUSATZ,
  'beinbeuger-technogym': TECHNOGYM_MIT_ZUSATZ,
  'bauchmaschine-technogym': TECHNOGYM_MIT_ZUSATZ,
  'beinpresse-technogym': TECHNOGYM_BEINPRESSE,
  // Die ID ist historisch: Das Gerät im Studio ist ein BH-Beinstrecker.
  'beinstrecker-technogym': BH_BLOCK,
  'beinbeuger-l030': BH_BLOCK,
  'hintere-schulter-l410': BH_BLOCK,
  'kabel-crunches-l480': BH_BLOCK,
  'trizeps-kabel-l480': BH_BLOCK,
  'bizeps-kabel-l480': BH_BLOCK,
  'latzug-pl110': SCHEIBEN,
  'kh-schraegbank': KURZHANTELN,
}

/** Nächste echte Stufe; liegt ein Wert genau dazwischen, gilt die leichtere. */
export function snapToStage(exerciseId: string, kg: number): number {
  const stages = WEIGHT_STAGES[exerciseId]
  if (!stages || kg <= 0) return kg
  return stages.reduce((best, s) => (Math.abs(s - kg) < Math.abs(best - kg) ? s : best))
}

/** Erste echte Stufe über `kg`, oder null ohne Stufenliste bzw. am Blockende. */
export function nextStage(exerciseId: string, kg: number): number | null {
  const stages = WEIGHT_STAGES[exerciseId]
  if (!stages) return null
  return stages.find(s => s > kg) ?? null
}

/** Echte Stufe direkt unter `kg`, oder null ohne Stufenliste bzw. am Blockanfang. */
export function stageBelow(exerciseId: string, kg: number): number | null {
  const stages = WEIGHT_STAGES[exerciseId]
  if (!stages) return null
  const lower = stages.filter(s => s < kg)
  return lower.length > 0 ? lower[lower.length - 1] : null
}

/** Anteil des Arbeitsgewichts für den Aufwärmsatz (Sebastian 16.11.2026: „ca. 2/3 des Maximalgewichts“). */
export const WARMUP_SHARE = 2 / 3

/**
 * Aufwärmgewicht zu einem Arbeitsgewicht: echte Stufe nahe 2/3 davon, immer unter dem
 * Arbeitsgewicht (sonst die Stufe direkt darunter; am Blockanfang dieselbe Stufe).
 * Ohne Stufenliste auf 0,5 kg gerundet.
 */
export function warmupWeight(exerciseId: string, top: number): number {
  if (top <= 0) return 0
  const raw = top * WARMUP_SHARE
  if (!WEIGHT_STAGES[exerciseId]) return Math.round(raw * 2) / 2
  const snapped = snapToStage(exerciseId, raw)
  return snapped < top ? snapped : stageBelow(exerciseId, top) ?? top
}

/**
 * Reihe einer Übung aus dem schwersten Satz der letzten Einheit: Alle Arbeitssätze
 * liegen auf diesem Gewicht, der Aufwärmsatz bei ca. 2/3 davon (warmupWeight).
 */
export function setWeights(exerciseId: string, heaviest: number, warmupCount: number, workSets: number): number[] | null {
  if (!WEIGHT_STAGES[exerciseId] || heaviest <= 0) return null
  const top = snapToStage(exerciseId, heaviest)
  const work = Array.from({ length: workSets }, () => top)
  if (warmupCount === 0) return work
  return [warmupWeight(exerciseId, top), ...work]
}
