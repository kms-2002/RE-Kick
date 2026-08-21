"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";

export type CameraCaptureHandle = {
  capture: () => string | null;
};

export default forwardRef<CameraCaptureHandle, { active: boolean; onError: (msg: string | null) => void }>(
  function CameraCapture({ active, onError }, ref) {
    const videoRef = useRef<HTMLVideoElement>(null);
    const streamRef = useRef<MediaStream | null>(null);

    useEffect(() => {
      if (!active) return;
      if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
        onError("이 브라우저에서는 카메라를 사용할 수 없어요.");
        return;
      }

      let cancelled = false;
      onError(null);

      navigator.mediaDevices
        .getUserMedia({ video: { facingMode: "user" }, audio: false })
        .then((stream) => {
          if (cancelled) {
            stream.getTracks().forEach((t) => t.stop());
            return;
          }
          streamRef.current = stream;
          if (videoRef.current) videoRef.current.srcObject = stream;
        })
        .catch(() => {
          onError("카메라 권한이 필요해요. 브라우저 설정에서 카메라 접근을 허용해주세요.");
        });

      return () => {
        cancelled = true;
        streamRef.current?.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      };
    }, [active, onError]);

    useImperativeHandle(ref, () => ({
      capture() {
        const video = videoRef.current;
        if (!video || video.readyState < 2 || !video.videoWidth) return null;
        const canvas = document.createElement("canvas");
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const ctx = canvas.getContext("2d");
        if (!ctx) return null;
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        return canvas.toDataURL("image/jpeg", 0.85);
      },
    }));

    return <video ref={videoRef} autoPlay playsInline muted className="camera-video" />;
  }
);
