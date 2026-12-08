import { describe, expect, it } from 'vitest';
import { decideBack } from '../src/ui/back';

describe('decideBack', () => {
  it('durante una partida delega en la pantalla (confirmación de salir)', () => {
    expect(decideBack({ hasScreenHandler: true, stackDepth: 4 })).toBe('screen');
  });

  it('en una pantalla secundaria vuelve a la anterior', () => {
    expect(decideBack({ hasScreenHandler: false, stackDepth: 2 })).toBe('pop');
    expect(decideBack({ hasScreenHandler: false, stackDepth: 3 })).toBe('pop');
  });

  it('en Inicio indica que no hay pantalla anterior', () => {
    expect(decideBack({ hasScreenHandler: false, stackDepth: 1 })).toBe('root');
  });
});
