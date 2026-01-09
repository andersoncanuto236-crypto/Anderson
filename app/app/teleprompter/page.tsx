"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

type ReportOption = {
  id: string;
  teleprompter_script: string | null;
  created_at: string;
};

export default function TeleprompterPage() {
  const searchParams = useSearchParams();
  const initialReportId = searchParams.get("report") ?? "";
  const [reports, setReports] = useState<ReportOption[]>([]);
  const [selectedReportId, setSelectedReportId] = useState(initialReportId);
  const [scrollSpeed, setScrollSpeed] = useState(20);
  const [fontSize, setFontSize] = useState(28);
  const [opacity, setOpacity] = useState(0.6);
  const [blur, setBlur] = useState(4);
  const [mirror, setMirror] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [recording, setRecording] = useState(false);
  const [recordedUrl, setRecordedUrl] = useState<string | null>(null);
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
  const [backgroundVideoUrl, setBackgroundVideoUrl] = useState<string | null>(null);

  const scrollRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const chunksRef = useRef<Blob[]>([]);

  const selectedScript = useMemo(() => {
    return reports.find((report) => report.id === selectedReportId)?.teleprompter_script ?? "";
  }, [reports, selectedReportId]);

  const loadReports = async () => {
    const supabase = createSupabaseBrowserClient();
    const { data } = await supabase
      .from("reports")
      .select("id, teleprompter_script, created_at")
      .not("teleprompter_script", "is", null)
      .order("created_at", { ascending: false });

    if (data) {
      setReports(data as ReportOption[]);
      if (!selectedReportId && data.length > 0) {
        setSelectedReportId(data[0].id);
      }
    }
  };

  useEffect(() => {
    loadReports();
  }, []);

  useEffect(() => {
    let interval: NodeJS.Timeout | undefined;
    if (isPlaying && scrollRef.current) {
      interval = setInterval(() => {
        if (scrollRef.current) {
          scrollRef.current.scrollTop += scrollSpeed / 10;
        }
      }, 50);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isPlaying, scrollSpeed]);

  const startCamera = async () => {
    const media = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
    setStream(media);
    if (videoRef.current) {
      videoRef.current.srcObject = media;
    }
  };

  const stopCamera = () => {
    stream?.getTracks().forEach((track) => track.stop());
    setStream(null);
  };

  const startRecording = () => {
    if (!stream) return;
    const recorder = new MediaRecorder(stream);
    chunksRef.current = [];

    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) {
        chunksRef.current.push(event.data);
      }
    };

    recorder.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: "video/webm" });
      const url = URL.createObjectURL(blob);
      setRecordedUrl(url);
    };

    recorder.start();
    setMediaRecorder(recorder);
    setRecording(true);
  };

  const stopRecording = () => {
    mediaRecorder?.stop();
    setRecording(false);
  };

  const resetRecording = () => {
    if (recordedUrl) {
      URL.revokeObjectURL(recordedUrl);
    }
    setRecordedUrl(null);
  };

  const handleBackgroundVideo = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setBackgroundVideoUrl(url);
  };

  useEffect(() => {
    return () => {
      if (recordedUrl) URL.revokeObjectURL(recordedUrl);
      if (backgroundVideoUrl) URL.revokeObjectURL(backgroundVideoUrl);
      stopCamera();
    };
  }, [recordedUrl, backgroundVideoUrl]);

  return (
    <div className="space-y-6">
      <div>
        <p className="label">Teleprompter</p>
        <h1 className="text-2xl font-semibold">Record locally with a premium overlay</h1>
      </div>

      <div className="grid gap-6 lg:grid-cols-[0.4fr_0.6fr]">
        <div className="card p-6 space-y-5">
          <div className="space-y-2">
            <label className="label">Script source</label>
            <select
              className="input"
              value={selectedReportId}
              onChange={(event) => setSelectedReportId(event.target.value)}
            >
              {reports.map((report) => (
                <option key={report.id} value={report.id}>
                  {new Date(report.created_at).toLocaleString()}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label className="label">Scroll speed</label>
            <input
              className="input"
              type="range"
              min={10}
              max={80}
              value={scrollSpeed}
              onChange={(event) => setScrollSpeed(Number(event.target.value))}
            />
          </div>

          <div className="space-y-2">
            <label className="label">Font size</label>
            <input
              className="input"
              type="range"
              min={20}
              max={48}
              value={fontSize}
              onChange={(event) => setFontSize(Number(event.target.value))}
            />
          </div>

          <div className="space-y-2">
            <label className="label">Camera opacity</label>
            <input
              className="input"
              type="range"
              min={0.2}
              max={1}
              step={0.1}
              value={opacity}
              onChange={(event) => setOpacity(Number(event.target.value))}
            />
          </div>

          <div className="space-y-2">
            <label className="label">Camera blur</label>
            <input
              className="input"
              type="range"
              min={0}
              max={10}
              value={blur}
              onChange={(event) => setBlur(Number(event.target.value))}
            />
          </div>

          <div className="flex items-center justify-between">
            <label className="label">Mirror mode</label>
            <button className="btn-secondary" onClick={() => setMirror(!mirror)}>
              {mirror ? "On" : "Off"}
            </button>
          </div>

          <div className="space-y-3">
            {!stream ? (
              <button className="btn-primary" onClick={startCamera}>
                Start camera
              </button>
            ) : (
              <button className="btn-secondary" onClick={stopCamera}>
                Stop camera
              </button>
            )}
            <div>
              <label className="label">Optional background video</label>
              <input className="input" type="file" accept="video/*" onChange={handleBackgroundVideo} />
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="card relative overflow-hidden p-0">
            <div className="relative h-[420px] bg-black">
              {backgroundVideoUrl ? (
                <video
                  className="absolute inset-0 h-full w-full object-cover"
                  src={backgroundVideoUrl}
                  autoPlay
                  loop
                  muted
                />
              ) : (
                <video
                  ref={videoRef}
                  className={`absolute inset-0 h-full w-full object-cover ${
                    mirror ? "scale-x-[-1]" : ""
                  }`}
                  autoPlay
                  muted
                  playsInline
                  style={{ opacity, filter: `blur(${blur}px)` }}
                />
              )}
              <div
                ref={scrollRef}
                className="absolute inset-0 overflow-y-hidden px-8 py-10"
              >
                <div
                  className="whitespace-pre-wrap text-white"
                  style={{ fontSize: `${fontSize}px`, lineHeight: 1.6 }}
                >
                  {selectedScript || "Select a teleprompter script from history."}
                </div>
              </div>
            </div>
            <div className="flex items-center justify-between border-t border-white/10 p-4">
              <button className="btn-secondary" onClick={() => setIsPlaying(!isPlaying)}>
                {isPlaying ? "Pause" : "Play"}
              </button>
              <div className="flex items-center gap-3">
                {!recording ? (
                  <button className="btn-primary" onClick={startRecording}>
                    Record
                  </button>
                ) : (
                  <button className="btn-secondary" onClick={stopRecording}>
                    Stop
                  </button>
                )}
                {recordedUrl && (
                  <>
                    <a className="btn-primary" href={recordedUrl} download="gera-recording.webm">
                      Download
                    </a>
                    <button className="btn-secondary" onClick={resetRecording}>
                      Record again
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>

          {recordedUrl && (
            <div className="card p-4">
              <p className="label">Preview</p>
              <video className="mt-3 w-full rounded-xl" src={recordedUrl} controls />
              <p className="mt-3 text-xs text-white/60">
                Recording is stored locally only. No uploads or database entries are created.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
