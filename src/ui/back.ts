/** Qué hacer al pulsar «atrás» (del navegador o del sistema Android). */
export type BackAction =
  /** La pantalla actual lo gestiona (p. ej. el juego pide confirmación). */
  | 'screen'
  /** Volver a la pantalla anterior. */
  | 'pop'
  /** Ya estamos en Inicio: no hay pantalla anterior. */
  | 'root';

export function decideBack(state: { hasScreenHandler: boolean; stackDepth: number }): BackAction {
  if (state.hasScreenHandler) return 'screen';
  if (state.stackDepth > 1) return 'pop';
  return 'root';
}
