// The learner's own recording (Stage D6a). MediaRecorder in the browser; the sound is kept only as an in-memory blob
// URL while the page shows it. Nothing is uploaded or saved, and the microphone is released as soon as recording stops.
// "No microphone" (refused, missing or not supported) is a state of its own so the page can explain it in Turkish.
import { useCallback, useEffect, useRef, useState } from 'react';

export type RecorderStatus = 'idle' | 'asking' | 'recording' | 'ready' | 'denied' | 'unsupported';

export function recordingSupported(): boolean {
  return typeof window !== 'undefined' && typeof window.MediaRecorder !== 'undefined' && Boolean(navigator.mediaDevices?.getUserMedia);
}

export function useRecorder(maxSeconds: number) {
  const [status, setStatus] = useState<RecorderStatus>(() => (recordingSupported() ? 'idle' : 'unsupported'));
  const [elapsed, setElapsed] = useState(0);
  const [url, setUrl] = useState<string | null>(null);
  const recorder = useRef<MediaRecorder | null>(null);
  const stream = useRef<MediaStream | null>(null);
  const timer = useRef<number | null>(null);
  const urlRef = useRef<string | null>(null);

  const release = () => {
    if (timer.current !== null) window.clearInterval(timer.current);
    timer.current = null;
    stream.current?.getTracks().forEach((t) => t.stop());
    stream.current = null;
  };

  const stop = useCallback(() => {
    if (recorder.current?.state === 'recording') recorder.current.stop();
    else release();
  }, []);

  const start = useCallback(async () => {
    if (!recordingSupported()) return setStatus('unsupported');
    setStatus('asking');
    try {
      const media = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.current = media;
      const chunks: Blob[] = [];
      const rec = new MediaRecorder(media);
      recorder.current = rec;
      rec.ondataavailable = (e) => {
        if (e.data.size) chunks.push(e.data);
      };
      rec.onstop = () => {
        release();
        if (urlRef.current) URL.revokeObjectURL(urlRef.current);
        const next = URL.createObjectURL(new Blob(chunks, { type: rec.mimeType || 'audio/webm' }));
        urlRef.current = next;
        setUrl(next);
        setStatus('ready');
      };
      const began = Date.now();
      setElapsed(0);
      rec.start();
      setStatus('recording');
      timer.current = window.setInterval(() => {
        const seconds = Math.min(maxSeconds, (Date.now() - began) / 1000);
        setElapsed(seconds);
        if (seconds >= maxSeconds && rec.state === 'recording') rec.stop();
      }, 200);
    } catch (e) {
      release();
      const name = (e as { name?: string })?.name;
      setStatus(name === 'NotAllowedError' || name === 'SecurityError' || name === 'NotFoundError' ? 'denied' : 'unsupported');
    }
  }, [maxSeconds]);

  /** Forgets the recording (new sentence or "Tekrar kaydet"). */
  const clear = useCallback(() => {
    if (recorder.current?.state === 'recording') {
      recorder.current.onstop = null;
      recorder.current.stop();
    }
    release();
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    urlRef.current = null;
    setUrl(null);
    setElapsed(0);
    setStatus((s) => (s === 'denied' || s === 'unsupported' ? s : 'idle'));
  }, []);

  useEffect(() => () => {
    if (recorder.current?.state === 'recording') {
      recorder.current.onstop = null;
      recorder.current.stop();
    }
    release();
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
  }, []);

  return { status, elapsed, url, start, stop, clear };
}
