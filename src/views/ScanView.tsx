import React, { useEffect, useRef, useState } from 'react';
import { Camera, QrCode, Radio, Copy, ArrowRight, CheckCircle2, StopCircle } from 'lucide-react';
import { EXPLORATION_SPOTS } from '../data/dragonPalaceData';
import type { VisitorState } from '../lib/storage';

interface ScanViewProps {
  state: VisitorState;
  onOpenSpot: (spotId: string, via?: string) => void;
  onCopySpotLink: (spotId: string) => void;
  onNotify: (msg: string) => void;
}

export const ScanView: React.FC<ScanViewProps> = ({
  state,
  onOpenSpot,
  onCopySpotLink,
  onNotify,
}) => {
  const [codeInput, setCodeInput] = useState('');
  const [codeErr, setCodeErr] = useState('');
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraHint, setCameraHint] = useState('优先使用真实摄像头扫码；不支持时可直接点击框内体验模拟扫码。');
  const [scanSuccess, setScanSuccess] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const scanTimerRef = useRef<number | null>(null);

  const stopCamera = () => {
    if (scanTimerRef.current) {
      window.clearInterval(scanTimerRef.current);
      scanTimerRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    return () => stopCamera();
  }, []);

  const triggerMatch = (spotId: string, via: string) => {
    stopCamera();
    setScanSuccess(spotId);
    window.setTimeout(() => {
      setScanSuccess(null);
      onOpenSpot(spotId, via);
    }, 850);
  };

  const handleStartCamera = async () => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraHint('当前浏览器环境不支持摄像头调用，请使用下方编号直达或模拟扫码。');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false,
      });
      streamRef.current = stream;
      setCameraActive(true);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => {});
      }

      const BarcodeDetectorCtor = (window as unknown as {
        BarcodeDetector?: new (opts?: { formats?: string[] }) => {
          detect: (source: HTMLVideoElement) => Promise<Array<{ rawValue?: string }>>;
        };
      }).BarcodeDetector;

      if (BarcodeDetectorCtor) {
        setCameraHint('摄像头已开启，请对准探索牌二维码自动识别。');
        const detector = new BarcodeDetectorCtor({ formats: ['qr_code'] });
        scanTimerRef.current = window.setInterval(async () => {
          if (!videoRef.current) return;
          try {
            const codes = await detector.detect(videoRef.current);
            if (codes.length > 0 && codes[0].rawValue) {
              const raw = codes[0].rawValue.toUpperCase();
              const matched = EXPLORATION_SPOTS.find((s) => raw.includes(s.id));
              if (matched) {
                triggerMatch(matched.id, '摄像头扫码');
              } else {
                setCameraHint(`已读取到二维码内容，但未匹配探索牌编号：${codes[0].rawValue.slice(0, 24)}`);
              }
            }
          } catch {
            // Keep scanning
          }
        }, 650);
      } else {
        setCameraHint('摄像头已开启；当前浏览器暂无原生二维码解码器，可点击取景框模拟识别。');
      }
    } catch {
      setCameraHint('未能开启摄像头（可能未授权或设备无摄像头），可使用模拟扫码或编号直达。');
    }
  };

  const handleSimulatedScan = () => {
    const nextUnvisited =
      EXPLORATION_SPOTS.find((s) => !state.visitedSpots.includes(s.id)) || EXPLORATION_SPOTS[0];
    triggerMatch(nextUnvisited.id, '模拟扫码');
  };

  const handleNfcDemo = () => {
    const sampleSpot = EXPLORATION_SPOTS[Math.floor(Math.random() * 4)];
    onNotify(`NFC 演示：已感应探索牌 ${sampleSpot.id}`);
    triggerMatch(sampleSpot.id, 'NFC 触碰');
  };

  const handleCodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = codeInput.trim().toUpperCase();
    if (!cleaned) {
      setCodeErr('请输入探索牌编号，例如 MG-A01');
      return;
    }
    const found = EXPLORATION_SPOTS.find((s) => s.id === cleaned);
    if (!found) {
      setCodeErr('未找到该编号，可选范围：MG-A01 至 MG-F02');
      return;
    }
    setCodeErr('');
    onOpenSpot(found.id, '编号直达');
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-ice/10 pb-5">
        <div className="text-xs text-ink-muted">多种进入方式 · 扫码 / NFC / 编号 / 链接</div>
        <h1 className="mt-1 font-serif text-3xl font-semibold text-ink">扫描探索牌</h1>
        <p className="mt-2 text-sm text-ink-secondary max-w-2xl leading-relaxed">
          无论通过手机扫码、NFC 感应、手动输编号还是分享直达链接，都能一键打开对应探索点的图文、语音讲解与关联任务。
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Camera & Simulated Scanner */}
        <section className="lg:col-span-6 cave-surface rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-ink">摄像头扫码 / 模拟识别</h2>
            <span className="text-xs text-ink-muted">{cameraActive ? '取景中' : '就绪'}</span>
          </div>

          <div
            onClick={() => {
              if (!scanSuccess) handleSimulatedScan();
            }}
            role="button"
            tabIndex={0}
            aria-label="点击模拟扫描探索牌"
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleSimulatedScan();
              }
            }}
            className="relative h-64 sm:h-72 w-full overflow-hidden rounded-xl border border-ice/20 bg-[#040A14] flex items-center justify-center cursor-pointer select-none"
          >
            <video
              ref={videoRef}
              playsInline
              muted
              className={`absolute inset-0 h-full w-full object-cover ${cameraActive ? 'opacity-100' : 'opacity-0'}`}
            />

            {!cameraActive && (
              <div
                className="absolute inset-0 opacity-30"
                style={{
                  backgroundImage:
                    'linear-gradient(rgba(125,232,255,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(125,232,255,0.08) 1px, transparent 1px)',
                  backgroundSize: '28px 28px',
                }}
              />
            )}

            {/* Scan frame corners */}
            <div className="relative z-10 h-48 w-48">
              <span className="absolute top-0 left-0 h-6 w-6 border-t-2 border-l-2 border-ice rounded-tl-md" />
              <span className="absolute top-0 right-0 h-6 w-6 border-t-2 border-r-2 border-ice rounded-tr-md" />
              <span className="absolute bottom-0 left-0 h-6 w-6 border-b-2 border-l-2 border-ice rounded-bl-md" />
              <span className="absolute bottom-0 right-0 h-6 w-6 border-b-2 border-r-2 border-ice rounded-br-md" />
              {!scanSuccess && (
                <div className="scan-laser absolute top-2 left-2 right-2 h-0.5 bg-gradient-to-r from-transparent via-ice to-transparent" />
              )}
              {!cameraActive && !scanSuccess && (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-3">
                  <QrCode className="h-9 w-9 text-ice/75" strokeWidth={1.5} />
                  <span className="mt-2.5 text-xs text-ink-secondary">点击取景框体验模拟扫码</span>
                </div>
              )}
            </div>

            {scanSuccess && (
              <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#040A14]/88 backdrop-blur-sm">
                <CheckCircle2 className="h-10 w-10 text-ok" />
                <p className="mt-2 text-base font-semibold text-ink">识别成功 · {scanSuccess}</p>
                <p className="mt-1 text-xs text-ink-muted">正在进入探索点…</p>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {!cameraActive ? (
              <button
                type="button"
                onClick={handleStartCamera}
                className="inline-flex items-center gap-2 rounded-lg bg-ice px-4 py-2.5 text-sm font-semibold text-[#040A14] hover:bg-[#9BEFFF] transition-colors cursor-pointer"
              >
                <Camera className="h-4 w-4" />
                <span>开启摄像头扫码</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={stopCamera}
                className="inline-flex items-center gap-2 rounded-lg border border-bad/40 bg-bad/10 px-4 py-2.5 text-sm font-medium text-bad hover:bg-bad/20 transition-colors cursor-pointer"
              >
                <StopCircle className="h-4 w-4" />
                <span>停止扫码</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleSimulatedScan}
              className="inline-flex items-center gap-2 rounded-lg border border-ice/25 bg-[#0B1B31] px-4 py-2.5 text-sm font-medium text-ink hover:border-ice/50 transition-colors cursor-pointer"
            >
              <span>模拟识别一点位</span>
            </button>
          </div>
          <p className="text-xs text-ink-muted leading-relaxed">{cameraHint}</p>
        </section>

        {/* Manual Code + NFC + Direct Links */}
        <section className="lg:col-span-6 space-y-5">
          <div className="cave-surface rounded-2xl p-5 sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-ink">手动输入编号</h2>
              <span className="text-xs font-mono text-ink-muted">示例 MG-A01</span>
            </div>
            <form onSubmit={handleCodeSubmit} className="mt-4 flex items-center gap-2.5">
              <input
                type="text"
                value={codeInput}
                onChange={(e) => {
                  setCodeInput(e.target.value.toUpperCase());
                  if (codeErr) setCodeErr('');
                }}
                placeholder="输入探索牌编号，如 MG-D02"
                maxLength={8}
                className="min-w-0 flex-1 rounded-lg border border-ice/20 bg-[#040A14]/80 px-3.5 py-2.5 text-sm font-mono text-ink placeholder:font-sans placeholder:text-ink-muted/80 focus:border-ice focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-lg bg-ice px-5 py-2.5 text-sm font-semibold text-[#040A14] hover:bg-[#9BEFFF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                进入
              </button>
            </form>
            {codeErr && <p className="mt-2 text-xs text-bad">{codeErr}</p>}
          </div>

          <div className="cave-surface-gold rounded-2xl p-5 sm:p-6 flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-gold/40 bg-gold/10 text-gold">
              <Radio className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="text-base font-semibold text-ink">NFC 触碰直达</h2>
              <p className="mt-1 text-xs text-ink-secondary leading-relaxed">
                支持 NFC 的手机贴近探索牌“触碰区”即可通过 URL 参数直接打开本页。桌面或未接入标签时可点击体验。
              </p>
            </div>
            <button
              type="button"
              onClick={handleNfcDemo}
              className="rounded-lg border border-gold/40 bg-gold/12 px-4 py-2 text-xs font-semibold text-gold hover:bg-gold/22 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              演示触碰
            </button>
          </div>

          <div className="cave-surface rounded-2xl p-5 sm:p-6">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-semibold text-ink">全部编号快捷直达</h2>
              <span className="text-xs text-ink-muted">点击直达或复制链接</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-64 overflow-y-auto pr-1">
              {EXPLORATION_SPOTS.map((spot) => (
                <div
                  key={spot.id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-ice/10 bg-[#040A14]/60 px-3 py-2 hover:border-ice/30 transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => onOpenSpot(spot.id, '编号快捷表')}
                    className="min-w-0 flex-1 text-left cursor-pointer"
                  >
                    <div className="text-xs font-mono text-ice">{spot.id}</div>
                    <div className="text-xs text-ink truncate">{spot.name}</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => onCopySpotLink(spot.id)}
                    aria-label={`复制 ${spot.id} 直达链接`}
                    className="p-1.5 text-ink-muted hover:text-ink cursor-pointer shrink-0"
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* Recent history */}
      {state.history.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-serif text-xl font-semibold text-ink border-b border-ice/10 pb-2">最近探索</h2>
          <div className="divide-y divide-ice/10">
            {state.history.slice(0, 5).map((entry, idx) => {
              const spot = EXPLORATION_SPOTS.find((s) => s.id === entry.spotId);
              if (!spot) return null;
              return (
                <button
                  key={`${entry.spotId}-${idx}`}
                  type="button"
                  onClick={() => onOpenSpot(spot.id, '历史回访')}
                  className="w-full py-3 flex items-center justify-between gap-4 text-left hover:bg-ice/[0.03] px-2 -mx-2 rounded-lg cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="text-xs text-ink-muted">
                      <span className="font-mono text-ice">{spot.id}</span> · 入口：{entry.via}
                    </div>
                    <div className="mt-0.5 text-sm font-medium text-ink truncate">{spot.name}</div>
                  </div>
                  <ArrowRight className="h-4 w-4 text-ink-muted shrink-0" />
                </button>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
};
