import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
  BOARD_THEMES, 
  PIECE_SETS, 
  SOUND_PACKS, 
  type BoardThemeId, 
  type PieceSetId, 
  type SoundPackId 
} from '../types/theme.types';
import { ThemeContext, type SoundEffectType } from './themeContextDef';

const THEME_KEY = 'chesscraft_board_theme';
const PIECE_SET_KEY = 'chesscraft_piece_set';
const SOUND_PACK_KEY = 'chesscraft_sound_pack';

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const audioCtxRef = useRef<AudioContext | null>(null);

  const [themeId, setThemeId] = useState<BoardThemeId>(() => {
    try {
      const saved = localStorage.getItem(THEME_KEY) as BoardThemeId;
      if (saved && BOARD_THEMES[saved]) return saved;
    } catch (e) {
      console.error(e);
    }
    return 'green';
  });

  const [pieceSetId, setPieceSetId] = useState<PieceSetId>(() => {
    try {
      const saved = localStorage.getItem(PIECE_SET_KEY) as PieceSetId;
      if (saved && PIECE_SETS[saved]) return saved;
    } catch (e) {
      console.error(e);
    }
    return 'neo';
  });

  const [soundPackId, setSoundPackId] = useState<SoundPackId>(() => {
    try {
      const saved = localStorage.getItem(SOUND_PACK_KEY) as SoundPackId;
      if (saved && SOUND_PACKS[saved]) return saved;
    } catch (e) {
      console.error(e);
    }
    return 'standard';
  });

  const soundPackRef = useRef<SoundPackId>(soundPackId);
  useEffect(() => {
    soundPackRef.current = soundPackId;
    localStorage.setItem(SOUND_PACK_KEY, soundPackId);
  }, [soundPackId]);

  useEffect(() => {
    localStorage.setItem(THEME_KEY, themeId);
  }, [themeId]);

  useEffect(() => {
    localStorage.setItem(PIECE_SET_KEY, pieceSetId);
  }, [pieceSetId]);

  const createNoiseBuffer = (ctx: AudioContext) => {
    const bufferSize = ctx.sampleRate * 0.05;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }
    return buffer;
  };

  const playSound = useCallback((
    type: SoundEffectType,
    packOverride?: SoundPackId
  ) => {
    try {
      if (!audioCtxRef.current) {
        const AudioCtxClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        audioCtxRef.current = new AudioCtxClass();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume();
      }

      const activePack = packOverride || soundPackRef.current;
      const now = ctx.currentTime;

      // Нормализуем синонимы
      const isSuccess = type === 'success' || type === 'correct' || type === 'victory';
      const isBlunder = type === 'blunder' || type === 'wrong';

      if (activePack === 'wood') {
        // --- ДЕРЕВЯННАЯ ДОСКА ---
        if (type === 'move' || type === 'capture' || type === 'check') {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(type === 'capture' ? 140 : type === 'check' ? 240 : 180, now);
          osc.frequency.exponentialRampToValueAtTime(30, now + 0.06);

          gain.gain.setValueAtTime(type === 'check' ? 0.9 : 0.7, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.06);

          const noise = ctx.createBufferSource();
          noise.buffer = createNoiseBuffer(ctx);
          const filter = ctx.createBiquadFilter();
          filter.type = 'bandpass';
          filter.frequency.setValueAtTime(type === 'capture' ? 900 : 1200, now);
          filter.Q.setValueAtTime(3, now);

          const noiseGain = ctx.createGain();
          noiseGain.gain.setValueAtTime(0.4, now);
          noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);

          noise.connect(filter);
          filter.connect(noiseGain);
          noiseGain.connect(ctx.destination);
          noise.start(now);
          noise.stop(now + 0.04);
        } else if (isSuccess) {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(392, now); // G4
          osc.frequency.setValueAtTime(523.25, now + 0.08); // C5
          gain.gain.setValueAtTime(0.3, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.25);
        } else if (isBlunder) {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(130, now);
          osc.frequency.linearRampToValueAtTime(70, now + 0.15);
          gain.gain.setValueAtTime(0.4, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.15);
        }
      } else if (activePack === 'arcade') {
        // --- 8-BIT АРКАДА ---
        if (type === 'move') {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'square';
          osc.frequency.setValueAtTime(320, now);
          osc.frequency.setValueAtTime(640, now + 0.03);
          gain.gain.setValueAtTime(0.12, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.06);
        } else if (type === 'capture' || type === 'check') {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(180, now);
          osc.frequency.linearRampToValueAtTime(480, now + 0.05);
          gain.gain.setValueAtTime(0.18, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.09);
        } else if (isSuccess) {
          const notes = [523.25, 659.25, 783.99, 1046.5];
          notes.forEach((freq, i) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'square';
            osc.frequency.setValueAtTime(freq, now + i * 0.06);
            gain.gain.setValueAtTime(0.12, now + i * 0.06);
            gain.gain.exponentialRampToValueAtTime(0.001, now + (i + 1) * 0.06);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(now + i * 0.06);
            osc.stop(now + (i + 1) * 0.06);
          });
        } else if (isBlunder) {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(220, now);
          osc.frequency.linearRampToValueAtTime(80, now + 0.18);
          gain.gain.setValueAtTime(0.18, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.18);
        }
      } else {
        // --- СТАНДАРТНЫЙ ЭЛЕКТРОННЫЙ КЛИК ---
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        if (type === 'move') {
          osc.type = 'sine';
          osc.frequency.setValueAtTime(800, now);
          osc.frequency.exponentialRampToValueAtTime(200, now + 0.04);
          gain.gain.setValueAtTime(0.25, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.04);
        } else if (type === 'capture' || type === 'check') {
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(450, now);
          osc.frequency.exponentialRampToValueAtTime(90, now + 0.06);
          gain.gain.setValueAtTime(0.35, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.06);
        } else if (isSuccess) {
          osc.type = 'sine';
          osc.frequency.setValueAtTime(587.33, now);
          osc.frequency.setValueAtTime(880, now + 0.07);
          gain.gain.setValueAtTime(0.22, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.2);
        } else if (isBlunder) {
          osc.type = 'sine';
          osc.frequency.setValueAtTime(240, now);
          osc.frequency.setValueAtTime(140, now + 0.08);
          gain.gain.setValueAtTime(0.3, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.16);
        }
      }
    } catch (e) {
      console.warn('Audio playback error', e);
    }
  }, []);

  return (
    <ThemeContext.Provider
      value={{
        boardTheme: BOARD_THEMES[themeId] || BOARD_THEMES.green,
        pieceSet: PIECE_SETS[pieceSetId] || PIECE_SETS.neo,
        soundPack: SOUND_PACKS[soundPackId] || SOUND_PACKS.standard,
        setBoardThemeId: setThemeId,
        setPieceSetId,
        setSoundPackId,
        playSound,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};