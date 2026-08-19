import { useTheme } from './useTheme';
import type { SoundEffectType } from '../context/themeContextDef';

export type SoundEffect = SoundEffectType;

export const useChessAudio = () => {
  const { playSound, soundPack } = useTheme();

  return { 
    playSound, 
    currentSoundPack: soundPack 
  };
};