"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";

type Heard = { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }>; resultIndex: number };
type Listener = {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((event: Heard) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
};
const maker = () => {
  const w = window as unknown as { SpeechRecognition?: new () => Listener; webkitSpeechRecognition?: new () => Listener };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
};
const never = () => () => {};

const PROBLEMS: Record<string, string> = {
  "not-allowed": "The microphone is off for this site. You can allow it in your browser, or type instead.",
  "service-not-allowed": "The microphone is off for this site. You can allow it in your browser, or type instead.",
  "audio-capture": "No microphone found. You can type instead.",
  network: "Dictation needs a connection in this browser. You can type instead.",
};

/**
 * Talking instead of typing. The browser turns speech into text, and some browsers send the sound to their own service for it.
 * onText gets finished pieces. saying is what's being heard right now.
 */
export function useDictation(onText: (text: string) => void) {
  const can = useSyncExternalStore(never, () => Boolean(maker()), () => false);
  const [on, setOn] = useState(false);
  const [saying, setSaying] = useState("");
  const [problem, setProblem] = useState("");
  const live = useRef<Listener | null>(null);
  const give = useRef(onText);
  useEffect(() => {
    give.current = onText;
  });
  useEffect(() => () => live.current?.abort(), []);

  const start = useCallback(() => {
    const Make = maker();
    if (!Make || live.current) return;
    const listener = new Make();
    listener.continuous = true;
    listener.interimResults = true;
    listener.lang = navigator.language || "en-US";
    listener.onresult = (event) => {
      let rest = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const text = event.results[i][0].transcript;
        if (event.results[i].isFinal) give.current(text.trim());
        else rest += text;
      }
      setSaying(rest.trim());
    };
    listener.onerror = ({ error }) => setProblem(PROBLEMS[error] ?? "");
    listener.onend = () => {
      live.current = null;
      setOn(false);
      setSaying("");
    };
    live.current = listener;
    setProblem("");
    try {
      listener.start();
      setOn(true);
    } catch {
      live.current = null;
    }
  }, []);
  const stop = useCallback(() => live.current?.stop(), []);
  return { can, on, saying, problem, start, stop, toggle: on ? stop : start };
}
