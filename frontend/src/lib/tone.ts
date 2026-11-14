export type Tone = "navy" | "gold" | "success" | "destructive"

const TONES: Tone[] = ["navy", "gold", "success", "destructive"]

/** A stable tone for a name, so the same class always gets the same colour. */
export function toneFor(name: string): Tone {
  const sum = [...name].reduce((total, char) => total + char.charCodeAt(0), 0)
  return TONES[sum % TONES.length]
}
