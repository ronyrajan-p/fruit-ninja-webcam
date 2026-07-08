import { useCallback, useEffect, useRef, useState } from "react";

// Index-fingertip landmark in the MediaPipe Hand Landmarker's 21-point model.
const INDEX_FINGERTIP = 8;

const WASM_BASE =
  "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.17/wasm";
const MODEL_URL =
  "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task";

// Points older than this fall out of the slice trail buffer.
const TRAIL_MAX_AGE_MS = 250;

/**
 * Captures the webcam, runs MediaPipe's HandLandmarker on each frame, and
 * exposes the mirrored index-fingertip position plus a short motion trail
 * used by SliceDetector for velocity-based slice recognition.
 */
export function useHandTracking({ enabled }) {
  const videoRef = useRef(null);
  const landmarkerRef = useRef(null);
  const rafRef = useRef(null);
  const streamRef = useRef(null);
  const trailRef = useRef([]);
  const lastVideoTimeRef = useRef(-1);

  const [isReady, setIsReady] = useState(false);
  const [handDetected, setHandDetected] = useState(false);
  const [error, setError] = useState(null);
  const [fingertip, setFingertip] = useState(null); // {x, y} in normalized [0,1] mirrored space

  const loadModel = useCallback(async () => {
    const { HandLandmarker, FilesetResolver } = await import(
      "@mediapipe/tasks-vision"
    );
    const vision = await FilesetResolver.forVisionTasks(WASM_BASE);
    landmarkerRef.current = await HandLandmarker.createFromOptions(vision, {
      baseOptions: {
        modelAssetPath: MODEL_URL,
        delegate: "GPU",
      },
      runningMode: "VIDEO",
      numHands: 1,
      minHandDetectionConfidence: 0.5,
      minTrackingConfidence: 0.5,
    });
  }, []);

  const startCamera = useCallback(async () => {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { width: 640, height: 480, facingMode: "user" },
      audio: false,
    });
    streamRef.current = stream;
    if (videoRef.current) {
      videoRef.current.srcObject = stream;
      await videoRef.current.play();
    }
  }, []);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (!enabled) return undefined;
    let cancelled = false;

    (async () => {
      try {
        await Promise.all([loadModel(), startCamera()]);
        if (cancelled) return;
        setIsReady(true);
      } catch (err) {
        if (!cancelled) {
          setError(
            err?.name === "NotAllowedError"
              ? "Camera permission was denied. Allow camera access and reload."
              : "Could not start hand tracking. Check your camera and connection."
          );
        }
      }
    })();

    return () => {
      cancelled = true;
      stopCamera();
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      landmarkerRef.current?.close();
      landmarkerRef.current = null;
      setIsReady(false);
    };
  }, [enabled, loadModel, startCamera, stopCamera]);

  useEffect(() => {
    if (!isReady) return undefined;

    const tick = () => {
      const video = videoRef.current;
      const landmarker = landmarkerRef.current;

      if (video && landmarker && video.currentTime !== lastVideoTimeRef.current) {
        lastVideoTimeRef.current = video.currentTime;
        const result = landmarker.detectForVideo(video, performance.now());

        if (result.landmarks && result.landmarks.length > 0) {
          const tip = result.landmarks[0][INDEX_FINGERTIP];
          // Mirror horizontally so the feed behaves like a mirror to the player.
          const mirroredX = 1 - tip.x;
          setFingertip({ x: mirroredX, y: tip.y });
          setHandDetected(true);

          const now = performance.now();
          const trail = trailRef.current;
          trail.push({ x: mirroredX, y: tip.y, t: now });
          while (trail.length && now - trail[0].t > TRAIL_MAX_AGE_MS) {
            trail.shift();
          }
        } else {
          setHandDetected(false);
          trailRef.current = [];
        }
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [isReady]);

  return {
    videoRef,
    isReady,
    handDetected,
    error,
    fingertip,
    trailRef,
  };
}
