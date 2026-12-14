import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { SoundEngine, type SoundSettings } from './SoundEngine';

interface SoundContextValue {
  settings: SoundSettings;
  muted: boolean;
  setMuted: (muted: boolean) => void;
  setVolume: (volume: number) => void;
  setAmbience: (enabled: boolean) => void;
  setInterfaceSounds: (enabled: boolean) => void;
  playHover: () => void;
  playClick: () => void;
  playModalOpen: () => void;
  playModalClose: () => void;
  playConfirm: () => void;
}

const SoundContext = createContext<SoundContextValue | null>(null);

export function SoundProvider({ children }: { children: ReactNode }): ReactNode {
  const engineRef = useRef<SoundEngine | null>(null);
  const [muted, setMutedState] = useState(true);
  const [settings, setSettings] = useState<SoundSettings>({
    volume: 55,
    ambience: false,
    interfaceSounds: true,
  });

  /* The engine is created per mount so StrictMode remounts stay healthy. */
  useEffect(() => {
    const engine = new SoundEngine();
    engineRef.current = engine;
    return () => {
      engine.dispose();
      if (engineRef.current === engine) engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    engineRef.current?.setVolume(settings.volume);
  }, [settings.volume]);

  useEffect(() => {
    engineRef.current?.setInterfaceSounds(settings.interfaceSounds);
  }, [settings.interfaceSounds]);

  useEffect(() => {
    void engineRef.current?.setAmbience(settings.ambience);
  }, [settings.ambience]);

  useEffect(() => {
    engineRef.current?.setMuted(muted);
  }, [muted]);

  const setMuted = useCallback((next: boolean) => {
    setMutedState(next);
  }, []);

  const setVolume = useCallback((volume: number) => {
    setSettings((current) => ({ ...current, volume }));
  }, []);

  const setAmbience = useCallback((enabled: boolean) => {
    setSettings((current) => ({ ...current, ambience: enabled }));
  }, []);

  const setInterfaceSounds = useCallback((enabled: boolean) => {
    setSettings((current) => ({ ...current, interfaceSounds: enabled }));
  }, []);

  const playHover = useCallback(() => engineRef.current?.playHover(), []);
  const playClick = useCallback(() => engineRef.current?.playClick(), []);
  const playModalOpen = useCallback(() => engineRef.current?.playModalOpen(), []);
  const playModalClose = useCallback(() => engineRef.current?.playModalClose(), []);
  const playConfirm = useCallback(() => engineRef.current?.playConfirm(), []);

  const value = useMemo<SoundContextValue>(
    () => ({
      settings,
      muted,
      setMuted,
      setVolume,
      setAmbience,
      setInterfaceSounds,
      playHover,
      playClick,
      playModalOpen,
      playModalClose,
      playConfirm,
    }),
    [
      settings,
      muted,
      setMuted,
      setVolume,
      setAmbience,
      setInterfaceSounds,
      playHover,
      playClick,
      playModalOpen,
      playModalClose,
      playConfirm,
    ],
  );

  return <SoundContext.Provider value={value}>{children}</SoundContext.Provider>;
}

export function useSound(): SoundContextValue {
  const context = useContext(SoundContext);
  if (!context) throw new Error('useSound must be used inside <SoundProvider>.');
  return context;
}
