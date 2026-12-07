import trex from './trex.svg';
import triceratops from './triceratops.svg';
import brachiosaurus from './brachiosaurus.svg';
import stegosaurus from './stegosaurus.svg';
import pterodactyl from './pterodactyl.svg';
import babyDino from './baby-dino.svg';
import volcano from './volcano.svg';
import ankylosaurus from './ankylosaurus.svg';

export interface BuiltinImage {
  id: string;
  name: string;
  url: string;
  width: number;
  height: number;
}

/** Ilustraciones originales creadas para este proyecto (ver CREDITS.md). */
export const BUILTIN_IMAGES: readonly BuiltinImage[] = [
  { id: 'b:trex', name: 'T-Rex', url: trex },
  { id: 'b:baby-dino', name: 'Dino bebé', url: babyDino },
  { id: 'b:triceratops', name: 'Triceratops', url: triceratops },
  { id: 'b:brachiosaurus', name: 'Braquiosaurio', url: brachiosaurus },
  { id: 'b:stegosaurus', name: 'Estegosaurio', url: stegosaurus },
  { id: 'b:pterodactyl', name: 'Pterodáctilo', url: pterodactyl },
  { id: 'b:volcano', name: 'Volcán', url: volcano },
  { id: 'b:ankylosaurus', name: 'Anquilosaurio', url: ankylosaurus },
].map((i) => ({ ...i, width: 1200, height: 900 }));

export function getBuiltin(id: string): BuiltinImage | undefined {
  return BUILTIN_IMAGES.find((i) => i.id === id);
}
