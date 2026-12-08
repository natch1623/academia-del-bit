import {useCallback, useEffect, useRef, useState} from "react";

const key = "academia-del-bit-sonido";
const effects = {
  preview:"prueba",
  win:"victoria",
  fail:"error",
  miss:"error",
  step:"avance",
  tick:"pulso",
  ui:"control",
};

function readPreference() {
  try { return localStorage.getItem(key) === "on"; }
  catch { return false; }
}

export function useArcadeAudio() {
  const [status, setStatus] = useState(() => readPreference() ? "pending" : "off");
  const [signal, setSignal] = useState(false);
  const [playing, setPlaying] = useState(false);
  const enabled = useRef(status !== "off");
  const player = useRef(null);
  const request = useRef(0);
  const lastCue = useRef(-Infinity);

  const play = useCallback(kind => {
    if (!enabled.current) return;
    const now = performance.now();
    if (kind === "ui" && now - lastCue.current < 85) return;
    lastCue.current = now;
    const id = ++request.current;
    const current = () => enabled.current && request.current === id;
    const fail = () => {
      if (!current()) return;
      setStatus("blocked");
      setPlaying(false);
    };
    try {
      const media = player.current ??= new Audio();
      const file = new URL(`audio/${effects[kind] ?? effects.tick}.wav`, document.baseURI).href;
      media.pause();
      if (media.src !== file) media.src = file;
      else media.currentTime = 0;
      media.volume = 1;
      media.onerror = fail;
      media.onended = () => { if (current()) setPlaying(false); };
      media.ontimeupdate = () => {
        if (current() && media.currentTime > 0) setSignal(true);
      };
      void media.play().then(() => {
        if (!current()) return;
        setStatus("on");
        setPlaying(true);
      }).catch(fail);
    } catch {
      fail();
    }
  }, []);

  function toggle() {
    const activate = !enabled.current || status === "blocked" || status === "pending";
    enabled.current = activate;
    try { localStorage.setItem(key, activate ? "on" : "off"); }
    catch { /* Audio still works without persistent storage. */ }
    if (activate) {
      setSignal(false);
      setStatus("pending");
      play("preview");
      return;
    }
    ++request.current;
    player.current?.pause();
    setPlaying(false);
    setSignal(false);
    setStatus("off");
  }

  useEffect(() => () => {
    ++request.current;
    const media = player.current;
    if (!media) return;
    media.pause();
    media.onended = null;
    media.onerror = null;
    media.ontimeupdate = null;
  }, []);

  return {status, playing, signal, play, toggle};
}
