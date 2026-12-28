import React, { useRef, useState } from 'react';
import {
  Camera,
  Upload,
  Sparkles,
  AlertTriangle,
  WifiOff,
  Loader2,
  ArrowRight,
  RotateCcw,
} from 'lucide-react';
import {
  EXPLORATION_SPOTS,
  LOCAL_VISION_PRESETS,
  SCENIC_AREAS,
  matchLocalVision,
  type ViewId,
} from '../data/dragonPalaceData';
import type { VisitorState } from '../lib/storage';
import { CaveImage } from '../components/CaveImage';

interface VisionResult {
  formationName: string;
  category: string;
  isCaveFeature: boolean;
  confidenceNote: string;
  observation: string;
  geology: string;
  cultureLink: string;
  careTip: string;
  followUpQuestion: string;
  relatedSpotCodes: string[];
}

interface VisionViewProps {
  state: VisitorState;
  onOpenSpot: (spotId: string, via?: string) => void;
  onNavigate: (view: ViewId) => void;
  onSwitchOnline: () => void;
}

const SAMPLE_SCENES = [
  { id: 'A', label: '石幔示例', image: SCENIC_AREAS[0].image },
  { id: 'B', label: '边石坝示例', image: SCENIC_AREAS[1].image },
  { id: 'D', label: '卷曲石示例', image: SCENIC_AREAS[3].image },
];

export const VisionView: React.FC<VisionViewProps> = ({
  state,
  onOpenSpot,
  onNavigate,
  onSwitchOnline,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [selectedSampleId, setSelectedSampleId] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string>('image/jpeg');
  const [fileName, setFileName] = useState<string>('');
  const [note, setNote] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<VisionResult | null>(null);
  const [resultSource, setResultSource] = useState<'gemini-live' | 'local-kb' | null>(null);
  const [modelUsed, setModelUsed] = useState<string | null>(null);
  const [localPresetId, setLocalPresetId] = useState<string>('A');

  const handleFileChange = (file?: File) => {
    if (!file) return;
    setErrorMsg(null);
    setResult(null);
    setResultSource(null);
    setSelectedSampleId(null);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPreviewUrl(reader.result);
        setMimeType(file.type || 'image/jpeg');
        setFileName(file.name || '现场拍摄照片');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleUseSample = async (sample: (typeof SAMPLE_SCENES)[number]) => {
    setErrorMsg(null);
    setResult(null);
    setResultSource(null);
    setSelectedSampleId(sample.id);
    setLocalPresetId(sample.id);
    try {
      const resp = await fetch(sample.image);
      const blob = await resp.blob();
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setPreviewUrl(reader.result);
          setMimeType(blob.type || 'image/jpeg');
          setFileName(`${sample.label}（示意视觉）`);
        }
      };
      reader.readAsDataURL(blob);
    } catch {
      // Even if blob fetch fails in unusual host setups, still allow previewing via URL
      setPreviewUrl(sample.image);
      setMimeType('image/jpeg');
      setFileName(`${sample.label}（示意视觉）`);
    }
  };

  const applyLocalVisionFallback = (presetId?: string | null) => {
    const preset = matchLocalVision(presetId ?? selectedSampleId, note);
    setLocalPresetId(preset.id);
    setResult(preset);
    setResultSource('local-kb');
    setModelUsed(null);
    setErrorMsg(null);
  };

  const handleAnalyze = async () => {
    if (!previewUrl) return;
    setAnalyzing(true);
    setErrorMsg(null);
    setResult(null);
    setResultSource(null);

    try {
      const res = await fetch('./api/ai/vision', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: previewUrl,
          mimeType,
          note,
          role: state.role,
        }),
      });

      const contentType = res.headers.get('content-type') || '';
      // Static hosts without backend return 404/405 or HTML fallback instead of JSON
      if (res.status === 404 || res.status === 405 || !contentType.includes('application/json')) {
        applyLocalVisionFallback();
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'AI 识景服务暂时不可用，请稍后重试。');
      }

      setResult(data.result as VisionResult);
      setResultSource('gemini-live');
      setModelUsed(data.model || 'gemini-helium');
    } catch (err) {
      // Pure network failure (e.g. static host without /api routes) -> transparent local fallback
      if (err instanceof TypeError) {
        applyLocalVisionFallback();
      } else {
        setErrorMsg(err instanceof Error ? err.message : '分析失败，请检查网络连接后重试。');
      }
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSwitchLocalPreset = (id: string) => {
    setLocalPresetId(id);
    const preset = LOCAL_VISION_PRESETS.find((p) => p.id === id);
    if (preset) {
      setResult(preset);
      setResultSource('local-kb');
      setErrorMsg(null);
    }
  };

  const handleReset = () => {
    setPreviewUrl(null);
    setSelectedSampleId(null);
    setFileName('');
    setNote('');
    setResult(null);
    setResultSource(null);
    setErrorMsg(null);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-ice/10 pb-5">
        <div>
          <div className="text-xs text-ink-muted">
            多模态视觉识别 · {state.networkMode === 'online' ? '优先实时 AI / 无后端自动切本地知识库' : '当前处于离线模式'}
          </div>
          <h1 className="mt-1 font-serif text-3xl font-semibold text-ink">让 AI 读一读这块石头</h1>
          <p className="mt-2 text-sm text-ink-secondary max-w-2xl leading-relaxed">
            拍摄或上传洞内岩石与景观画面，系统会优先调用云端视觉模型；在纯静态托管或无后端环境下，自动切换至本地知识库对照解读。
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('chat')}
          className="text-sm text-ice hover:text-ink transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto"
        >
          前往 AI 探索助手 ›
        </button>
      </div>

      {state.networkMode === 'offline' ? (
        <section className="cave-surface rounded-2xl p-8 text-center max-w-2xl mx-auto space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-gold/40 bg-gold/10 text-gold">
            <WifiOff className="h-5 w-5" />
          </div>
          <h2 className="text-xl font-semibold text-ink">离线模式下实时 AI 识景暂停</h2>
          <p className="text-sm text-ink-secondary leading-relaxed">
            云端图片识别需要联网环境。切回在线模式即可识别；离线状态下也可浏览本地已缓存的探索点图文与地质形态对照卡。
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={onSwitchOnline}
              className="rounded-lg bg-ice px-5 py-2.5 text-sm font-semibold text-[#040A14] hover:bg-[#9BEFFF] transition-colors cursor-pointer"
            >
              切回在线模式
            </button>
            <button
              type="button"
              onClick={() => onNavigate('offline')}
              className="rounded-lg border border-ice/25 px-5 py-2.5 text-sm font-medium text-ink hover:border-ice/50 transition-colors cursor-pointer"
            >
              查看离线知识卡
            </button>
          </div>
        </section>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Upload & Preview */}
          <section className="lg:col-span-5 space-y-4">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/*"
              capture="environment"
              onChange={(e) => handleFileChange(e.target.files?.[0])}
              className="hidden"
            />

            {!previewUrl ? (
              <div
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  handleFileChange(e.dataTransfer.files?.[0]);
                }}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
                className="cave-surface rounded-2xl border-dashed border-ice/30 p-8 sm:p-10 text-center hover:border-ice/60 transition-colors cursor-pointer"
              >
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-ice/30 bg-ice/10 text-ice">
                  <Camera className="h-6 w-6" strokeWidth={1.8} />
                </div>
                <h2 className="mt-4 text-base font-semibold text-ink">拍照 / 上传图片</h2>
                <p className="mt-2 text-xs text-ink-muted leading-relaxed">
                  支持手机直接拍照或电脑拖拽上传 JPG / PNG / WebP 图片。<br />
                  建议拍到钟乳石、石笋、石幔、边石坝或地下河沉积形态。
                </p>
                <div className="mt-5 inline-flex items-center gap-1.5 rounded-lg bg-ice px-4 py-2 text-xs font-semibold text-[#040A14]">
                  <Upload className="h-3.5 w-3.5" />
                  <span>选择图片</span>
                </div>
              </div>
            ) : (
              <div className="cave-surface rounded-2xl overflow-hidden">
                <div className="relative aspect-[4/3] w-full bg-[#040A14]">
                  <img
                    src={previewUrl}
                    alt="待识别景观预览"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2 text-xs text-ink-muted">
                    <span className="truncate">{fileName}</span>
                    <button
                      type="button"
                      onClick={handleReset}
                      className="inline-flex items-center gap-1 text-ice hover:text-ink shrink-0 cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>重选</span>
                    </button>
                  </div>

                  <input
                    type="text"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="可选：补充想了解的特征，如“石幔 / 边石坝 / 卷曲石”"
                    maxLength={120}
                    className="w-full rounded-lg border border-ice/18 bg-[#040A14]/75 px-3.5 py-2 text-sm text-ink placeholder:text-ink-muted/75 focus:border-ice focus:outline-none"
                  />

                  <button
                    type="button"
                    disabled={analyzing}
                    onClick={handleAnalyze}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-ice px-4 py-3 text-sm font-semibold text-[#040A14] hover:bg-[#9BEFFF] disabled:opacity-60 transition-colors cursor-pointer"
                  >
                    {analyzing ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>正在识别画面中的地质形态…</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-4 w-4" />
                        <span>开始识景分析</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* Quick Sample Scenes */}
            <div className="cave-surface rounded-2xl p-4 space-y-3">
              <div className="text-xs text-ink-muted">没有现成洞穴照片？点击下方示例图直接体验：</div>
              <div className="grid grid-cols-3 gap-2.5">
                {SAMPLE_SCENES.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => handleUseSample(s)}
                    className="group overflow-hidden rounded-lg border border-ice/15 text-left hover:border-ice/50 transition-colors cursor-pointer"
                  >
                    <div className="aspect-[4/3] w-full overflow-hidden">
                      <CaveImage
                        src={s.image}
                        alt={s.label}
                        className="h-full w-full"
                        imgClassName="group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    <div className="px-2 py-1.5 text-[11px] text-ink-secondary text-center truncate">
                      {s.label}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* Analysis Result */}
          <section className="lg:col-span-7">
            {errorMsg && (
              <div className="rounded-2xl border border-bad/40 bg-bad/10 p-5 flex items-start gap-3">
                <AlertTriangle className="h-5 w-5 text-bad shrink-0 mt-0.5" />
                <div className="space-y-2.5">
                  <h3 className="text-sm font-semibold text-bad">实时 AI 识景未成功</h3>
                  <p className="text-sm text-ink-secondary leading-relaxed">{errorMsg}</p>
                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => applyLocalVisionFallback()}
                      className="rounded-lg border border-gold/40 bg-gold/12 px-3 py-1.5 text-xs font-medium text-gold hover:bg-gold/22 transition-colors cursor-pointer"
                    >
                      改用本地知识库对照卡
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate('offline')}
                      className="text-xs text-ice hover:text-ink underline underline-offset-4 cursor-pointer"
                    >
                      查看全部知识卡
                    </button>
                  </div>
                </div>
              </div>
            )}

            {!result && !analyzing && !errorMsg && (
              <div className="cave-surface rounded-2xl p-8 text-center space-y-4">
                <h2 className="text-base font-semibold text-ink">等待上传或选择画面</h2>
                <p className="text-sm text-ink-muted leading-relaxed max-w-md mx-auto">
                  分析结果会包含形态特征、通用喀斯特成因、文化联想与洞穴保护提示，并关联梅山龙宫探索牌编号。也可以直接切换下方本地形态对照卡：
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                  {LOCAL_VISION_PRESETS.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => handleSwitchLocalPreset(p.id)}
                      className="rounded-lg border border-ice/18 bg-[#040A14]/70 px-3 py-1.5 text-xs text-ink-secondary hover:border-gold/50 hover:text-gold transition-colors cursor-pointer"
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {analyzing && (
              <div className="cave-surface rounded-2xl p-10 text-center space-y-3">
                <Loader2 className="mx-auto h-7 w-7 animate-spin text-ice" />
                <p className="text-sm text-ink">正在分析画面中的地质形态…</p>
                <p className="text-xs text-ink-muted">优先调用云端模型；如无后端接口将自动切换本地知识库</p>
              </div>
            )}

            {result && (
              <article className="cave-surface rounded-2xl p-6 sm:p-7 space-y-6">
                {resultSource === 'local-kb' && (
                  <div className="rounded-xl border border-gold/30 bg-gold/8 px-4 py-3 space-y-2.5">
                    <div className="text-xs text-gold">
                      当前为本地知识库识景演示（静态托管无后端接口时自动切换）。可点击下方形态快速对照：
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {LOCAL_VISION_PRESETS.map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => handleSwitchLocalPreset(p.id)}
                          className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                            localPresetId === p.id
                              ? 'bg-gold text-[#040A14]'
                              : 'border border-gold/25 text-ink-secondary hover:text-gold'
                          }`}
                        >
                          {p.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="border-b border-ice/10 pb-4">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
                    <span className={resultSource === 'gemini-live' ? 'text-ok' : 'text-gold'}>
                      {resultSource === 'gemini-live'
                        ? `实时 AI 识别${modelUsed ? ` · ${modelUsed}` : ''}`
                        : '本地知识库对照卡'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{result.category}</span>
                    {!result.isCaveFeature && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-gold">文化展陈 / 非典型地貌</span>
                      </>
                    )}
                  </div>
                  <h2 className="mt-2 font-serif text-3xl font-semibold text-ink">
                    {result.formationName}
                  </h2>
                  <p className="mt-1.5 text-xs text-ink-muted">{result.confidenceNote}</p>
                </div>

                <div className="space-y-4">
                  <div>
                    <h3 className="text-sm font-semibold text-ice">画面观察线索</h3>
                    <p className="mt-1.5 text-sm text-ink leading-relaxed">{result.observation}</p>
                  </div>

                  <div>
                    <h3 className="text-sm font-semibold text-ice">地质成因科普</h3>
                    <p className="mt-1.5 text-sm text-ink-secondary leading-relaxed">{result.geology}</p>
                  </div>

                  {result.cultureLink && (
                    <div className="pt-3 border-t border-ice/10">
                      <h3 className="text-sm font-semibold text-gold">文化与观察联想</h3>
                      <p className="mt-1.5 text-sm text-ink-secondary leading-relaxed">{result.cultureLink}</p>
                    </div>
                  )}

                  <div className="pt-3 border-t border-ice/10 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <h3 className="text-xs font-semibold text-ok">洞穴保护提醒</h3>
                      <p className="mt-1 text-xs text-ink-secondary leading-relaxed">{result.careTip}</p>
                    </div>
                    <div>
                      <h3 className="text-xs font-semibold text-gold">现场思考小问题</h3>
                      <p className="mt-1 text-xs text-ink-secondary leading-relaxed">{result.followUpQuestion}</p>
                    </div>
                  </div>
                </div>

                {result.relatedSpotCodes && result.relatedSpotCodes.length > 0 && (
                  <div className="pt-4 border-t border-ice/10 space-y-2.5">
                    <div className="text-xs text-ink-muted">相关探索牌推荐</div>
                    <div className="flex flex-wrap gap-2.5">
                      {result.relatedSpotCodes.map((code) => {
                        const spot = EXPLORATION_SPOTS.find((s) => s.id === code);
                        if (!spot) return null;
                        return (
                          <button
                            key={code}
                            type="button"
                            onClick={() => onOpenSpot(spot.id, '识景推荐')}
                            className="inline-flex items-center gap-2 rounded-lg border border-ice/25 bg-[#040A14]/70 px-3.5 py-2 text-xs text-ink hover:border-ice/60 hover:text-ice transition-colors cursor-pointer"
                          >
                            <span className="font-mono text-ice">{spot.id}</span>
                            <span>{spot.name}</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <p className="text-xs text-ink-muted">
                  注：以上科普内容基于通用喀斯特地质特征，不代表景区精确测年或官方鉴定结论。
                </p>
              </article>
            )}
          </section>
        </div>
      )}
    </div>
  );
};
