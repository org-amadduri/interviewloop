import { useState, useRef, useEffect, useCallback } from 'react';

const MAX_RECORDING_MS = 3 * 60 * 1000; // 3 minutes

function getSupportedMimeType(): string {
  // Safari records audio/mp4; Chrome/Firefox prefer audio/webm
  const types = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'];
  return types.find((t) => MediaRecorder.isTypeSupported(t)) ?? '';
}

export type RecorderState = 'idle' | 'requesting' | 'recording' | 'stopped' | 'denied';

export function useRecorder() {
  const [state, setState] = useState<RecorderState>('idle');
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [elapsed, setElapsed] = useState(0); // seconds
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const autoStopRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimers = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (autoStopRef.current) clearTimeout(autoStopRef.current);
  };

  useEffect(() => () => clearTimers(), []);

  const start = useCallback(async () => {
    setState('requesting');
    setAudioBlob(null);
    setElapsed(0);

    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      setState('denied');
      return;
    }

    const mimeType = getSupportedMimeType();
    const mr = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
    mediaRecorderRef.current = mr;
    chunksRef.current = [];

    mr.ondataavailable = (e) => {
      if (e.data.size > 0) chunksRef.current.push(e.data);
    };

    mr.onstop = () => {
      stream.getTracks().forEach((t) => t.stop());
      const blob = new Blob(chunksRef.current, { type: mimeType || 'audio/webm' });
      setAudioBlob(blob);
      setState('stopped');
      clearTimers();
    };

    mr.start(250); // collect chunks every 250ms
    setState('recording');

    timerRef.current = setInterval(() => setElapsed((s) => s + 1), 1000);
    autoStopRef.current = setTimeout(() => mr.stop(), MAX_RECORDING_MS);
  }, []);

  const stop = useCallback(() => {
    mediaRecorderRef.current?.stop();
  }, []);

  const reset = useCallback(() => {
    mediaRecorderRef.current?.stop();
    clearTimers();
    setAudioBlob(null);
    setElapsed(0);
    setState('idle');
  }, []);

  const remaining = Math.max(0, MAX_RECORDING_MS / 1000 - elapsed);

  return { state, audioBlob, elapsed, remaining, start, stop, reset };
}
