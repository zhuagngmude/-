"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";

type Frame = {
  start: number;
  duration: number;
  title: string;
  text: string;
  caption: string;
  visual: string;
};

type Timeline = Frame[];

function parseTimeline(raw: string | null): { frames: Timeline; totalDuration: number } | null {
  if (!raw) return null;
  try {
    let json = raw.trim();
    if (json.startsWith("```")) {
      json = json.replace(/^```\w*\n?/, "").replace(/\n?```$/, "");
    }
    const frames: Frame[] = JSON.parse(json);
    if (!Array.isArray(frames) || frames.length === 0) return null;
    const totalDuration = frames.reduce((sum, f) => sum + (f.duration || 5), 0);
    return { frames, totalDuration };
  } catch {
    return null;
  }
}

function formatTime(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

const ANIM_STYLES = `
@keyframes vp-float {
  0%, 100% { transform: translateY(0) scale(1); opacity: 0.3; }
  50% { transform: translateY(-20px) scale(1.5); opacity: 0.6; }
}
@keyframes vp-fadeIn {
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: translateY(0); }
}
@keyframes vp-slideUp {
  from { opacity: 0; transform: translateY(24px); }
  to { opacity: 1; transform: translateY(0); }
}
.vp-anim-fadeIn { animation: vp-fadeIn 0.4s ease-out both; }
.vp-anim-slideUp { animation: vp-slideUp 0.5s ease-out both; }
`;

export function VideoPlayer({ timeline: rawTimeline }: { timeline: string | null }) {
  const timeline = parseTimeline(rawTimeline);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const animFrameRef = useRef<number>(0);
  const startTimeRef = useRef<number>(0);
  const accumulatedRef = useRef<number>(0);
  const router = useRouter();

  // 注入动画 keyframes（避免 styled-jsx 和 Tailwind 冲突）
  useEffect(() => {
    const id = "vp-anim-styles";
    if (document.getElementById(id)) return;
    const style = document.createElement("style");
    style.id = id;
    style.textContent = ANIM_STYLES;
    document.head.appendChild(style);
    return () => {
      const el = document.getElementById(id);
      if (el) el.remove();
    };
  }, []);

  const totalDuration = timeline?.totalDuration ?? 60;

  const animate = useCallback(
    (timestamp: number) => {
      if (!startTimeRef.current) startTimeRef.current = timestamp;
      const elapsed = accumulatedRef.current + (timestamp - startTimeRef.current) / 1000;
      if (elapsed >= totalDuration) {
        setCurrentTime(totalDuration);
        setPlaying(false);
        accumulatedRef.current = 0;
        startTimeRef.current = 0;
        return;
      }
      setCurrentTime(elapsed);
      animFrameRef.current = requestAnimationFrame(animate);
    },
    [totalDuration],
  );

  useEffect(() => {
    if (playing) {
      startTimeRef.current = 0;
      animFrameRef.current = requestAnimationFrame(animate);
    } else {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      if (startTimeRef.current) {
        accumulatedRef.current += (performance.now() - startTimeRef.current) / 1000;
        startTimeRef.current = 0;
      }
    }
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [playing, animate]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === " ") { e.preventDefault(); setPlaying((p) => !p); }
      if (e.key === "Escape") {
        if (window.opener) {
          window.close();
        } else {
          router.back();
        }
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [router]);

  if (!timeline) {
    return (
      <div className="fixed inset-0 flex flex-col items-center justify-center bg-black text-white gap-4" style={{ zIndex: 99999 }}>
        <p className="text-xl font-bold">无法解析分镜数据</p>
        <p className="text-sm text-slate-400 text-center max-w-md">
          请确保工作流中包含「视频渲染 Agent」步骤，且该步骤生成的分镜 JSON 格式正确。
        </p>
        <div className="flex gap-2 mt-2">
          <button className="rounded-lg bg-white/10 px-4 py-2 text-sm font-bold text-white hover:bg-white/20 transition" onClick={() => router.back()}>
            返回
          </button>
          <button className="rounded-lg bg-white/10 px-4 py-2 text-sm font-bold text-white hover:bg-white/20 transition" onClick={() => window.open("http://localhost:3000/runs", "_self")}>
            🏠 回首页
          </button>
        </div>
      </div>
    );
  }

  let frameIndex = 0;
  let frameStart = 0;
  for (let i = 0; i < timeline.frames.length; i++) {
    const frameEnd = frameStart + timeline.frames[i].duration;
    if (currentTime >= frameStart && currentTime < frameEnd) {
      frameIndex = i;
      break;
    }
    frameStart = frameEnd;
  }
  const frame = timeline.frames[Math.min(frameIndex, timeline.frames.length - 1)];
  const progress = (currentTime / totalDuration) * 100;
  const frameProgress = timeline.frames[frameIndex]
    ? ((currentTime - frameStart) / timeline.frames[frameIndex].duration) * 100
    : 0;

  return (
    <div
      className="fixed inset-0 flex flex-col items-center justify-center text-white overflow-hidden select-none"
      style={{ zIndex: 99999, background: `linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #0f172a 100%)` }}
      onClick={() => setPlaying((p) => !p)}
    >
      <div className="absolute inset-0 opacity-20 pointer-events-none">
        {[...Array(12)].map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 rounded-full bg-white"
            style={{
              left: `${((i * 37 + 13) % 100)}%`,
              top: `${((i * 53 + 7) % 100)}%`,
              animation: `vp-float ${3 + (i % 4)}s ease-in-out infinite`,
              animationDelay: `${i * 0.3}s`,
            }}
          />
        ))}
      </div>

      <div
        key={`title-${frameIndex}`}
        className="absolute top-[16%] text-[13px] font-bold tracking-[0.3em] text-slate-400 uppercase vp-anim-fadeIn"
      >
        {frame.title}
      </div>

      <div
        key={`caption-${frameIndex}`}
        className="absolute top-1/2 -translate-y-1/2 text-center px-8 max-w-[90vw]"
      >
        <h2 className="text-4xl md:text-6xl font-black leading-tight tracking-tight vp-anim-slideUp">
          {frame.caption}
        </h2>
      </div>

      <div
        key={`text-${frameIndex}`}
        className="absolute bottom-[22%] text-center px-8 max-w-[80vw]"
      >
        <p className="text-lg md:text-xl text-slate-300 font-medium vp-anim-fadeIn">
          {frame.text}
        </p>
      </div>

      <div className="absolute bottom-[14%] text-xs text-slate-600">
        🎬 {frame.visual}
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/10">
        <div
          className="h-full bg-gradient-to-r from-blue-500 to-purple-500 transition-[width] duration-75"
          style={{ width: `${Math.min(frameProgress, 100)}%` }}
        />
      </div>
      <div className="absolute bottom-2 left-0 right-0 h-0.5 bg-white/5">
        <div
          className="h-full bg-white/30"
          style={{ width: `${Math.min(progress, 100)}%` }}
        />
      </div>

      <div className="absolute bottom-8 left-8 text-sm text-slate-500 font-mono">
        {formatTime(currentTime)} / {formatTime(totalDuration)}
      </div>
      <div className="absolute bottom-8 right-8 text-sm text-slate-500 font-mono">
        帧 {frameIndex + 1}/{timeline.frames.length}
      </div>

      <div className="absolute top-6 right-6 flex gap-2" style={{ zIndex: 10 }} onClick={(e) => e.stopPropagation()}>
        <button
          className="rounded-lg bg-white/10 px-4 py-2 text-sm font-bold text-white hover:bg-white/20 transition"
          onClick={() => setPlaying((p) => !p)}
        >
          {playing ? "⏸ 暂停" : "▶ 播放"}
        </button>
        <button
          className="rounded-lg bg-white/10 px-4 py-2 text-sm font-bold text-white hover:bg-white/20 transition"
          onClick={() => {
            accumulatedRef.current = 0;
            setCurrentTime(0);
            setPlaying(true);
          }}
        >
          ↺ 重播
        </button>
        <button
          className="rounded-lg bg-white/10 px-4 py-2 text-sm font-bold text-white hover:bg-white/20 transition"
          onClick={() => {
            if (window.opener) {
              window.close();
            } else {
              router.back();
            }
          }}
        >
          ✕ 关闭
        </button>
      </div>

      <div className="absolute bottom-16 left-1/2 -translate-x-1/2 flex gap-2" onClick={(e) => e.stopPropagation()}>
        {timeline.frames.map((f, i) => (
          <button
            key={i}
            className={`w-2.5 h-2.5 rounded-full transition ${
              i === frameIndex ? "bg-white scale-125" : "bg-white/30 hover:bg-white/60"
            }`}
            onClick={() => {
              let offset = 0;
              for (let j = 0; j < i; j++) offset += timeline.frames[j].duration;
              accumulatedRef.current = offset;
              setCurrentTime(offset);
              setPlaying(true);
            }}
          />
        ))}
      </div>
    </div>
  );
}
