'use client';
import { useEffect, useRef, useState } from 'react';
import { makeAudio } from '@/app/_utils/settings';

const VIDEO = '/assets/intro.mp4';
const AUDIO = encodeURI("/assets/menuaudio/There's nowhere to run [5N5JhJY4iOc].mp3");

const TEXT_IN = 1200;   // "presented by" fades in
const TEXT_HOLD = 2800; // ...and stays visible
const TEXT_OUT = 800;   // ...then fades out before the video starts
const VIDEO_MAX = 14000; // safety net if the video never reports "ended"
const OUT = 1500;       // final fade out of the whole intro

/*
  step 0 : "presented by" text
  step 1 : text fading out (black screen)
  step 2 : video plays (it is already preloaded, so no stutter)
  step 3 : whole intro fades out, then onDone()
*/
export default function Intro({ onDone, lowMemory = false }) {
  const [step, setStep] = useState(0);
  const done = useRef(onDone);
  done.current = onDone;
  const videoRef = useRef(null);
  const timers = useRef([]);
  const called = useRef(false);

  const callDone = () => {
    if (called.current) return;
    called.current = true;
    done.current();
  };

  const finish = () => {
    if (called.current) return;
    setStep(3);
    timers.current.push(window.setTimeout(callDone, OUT));
  };

  useEffect(() => {
    let audio;
    if (lowMemory) {
      timers.current.push(window.setTimeout(callDone, TEXT_IN));
    } else {
      audio = makeAudio(AUDIO);
      audio.play().catch(() => {});
      timers.current.push(
        window.setTimeout(() => setStep(1), TEXT_IN + TEXT_HOLD),
        window.setTimeout(() => setStep(2), TEXT_IN + TEXT_HOLD + TEXT_OUT),
      );
    }
    const skip = () => callDone();
    window.addEventListener('keydown', skip);
    window.addEventListener('pointerdown', skip);
    return () => {
      timers.current.forEach(clearTimeout);
      audio?.pause();
      window.removeEventListener('keydown', skip);
      window.removeEventListener('pointerdown', skip);
    };
  }, []);

  useEffect(() => {
    if (step !== 2) return;
    const v = videoRef.current;
    if (v) {
      v.currentTime = 0;
      v.play().catch(finish);
    } else {
      finish();
    }
    const id = window.setTimeout(finish, VIDEO_MAX);
    return () => clearTimeout(id);
  }, [step]);

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 100,
        backgroundColor: '#000',
        overflow: 'hidden',
        opacity: step === 3 ? 0 : 1,
        transition: `opacity ${OUT}ms ease-in-out`,
      }}
    >
      {/* mounted from the start so it is buffered while the text is shown */}
      {!lowMemory && <video
        ref={videoRef}
        src={VIDEO}
        muted
        playsInline
        preload="auto"
        disablePictureInPicture
        disableRemotePlayback
        controlsList="nodownload nofullscreen noremoteplayback"
        onEnded={finish}
        onError={finish}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'contain', // whole frame always visible, any window size
          backgroundColor: '#000',
          pointerEvents: 'none',
          opacity: step >= 2 ? 1 : 0,
          transition: 'opacity 600ms ease-in',
        }}
      />}

      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          padding: '0 5%',
          pointerEvents: 'none',
        }}
      >
        <span
          style={{
            color: '#ff6a00',
            fontFamily: "'Franklin Gothic Medium', 'Arial Narrow', Arial, sans-serif",
            fontWeight: 700,
            fontSize: 'clamp(16px, 4vw, 60px)',
            letterSpacing: '0.2em',
            paddingLeft: '0.2em',
            textAlign: 'center',
            maxWidth: '100%',
            textShadow: '0 0 40px rgba(255, 106, 0, 0.4), 0 4px 20px rgba(0, 0, 0, 0.9)',
            opacity: step === 0 ? 1 : 0,
            transition: `opacity ${TEXT_OUT}ms ease-in-out`,
            animation: `introTextIn ${TEXT_IN}ms ease-in backwards`,
          }}
        >
          presented : by Hani Al-Ajailat
        </span>
      </div>

      {/* Skip indicator */}
      <div
        style={{
          position: 'absolute',
          bottom: 24,
          right: 28,
          fontFamily: "Consolas, 'Courier New', monospace",
          fontSize: 12,
          letterSpacing: '0.1em',
          color: 'rgba(255, 255, 255, 0.35)',
          pointerEvents: 'none',
          animation: 'fadeIn 1s ease',
        }}
      >
        [SPACE / CLICK TO SKIP]
      </div>

      <style>{`@keyframes introTextIn { 0% { opacity: 0; } 100% { opacity: 1; } }`}</style>
    </div>
  );
}
