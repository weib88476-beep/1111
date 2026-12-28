import React, { useEffect, useRef, useState } from 'react';
import {
  Send,
  X,
  Loader2,
  Camera,
  Users,
  GraduationCap,
  Wifi,
  WifiOff,
  RotateCcw,
} from 'lucide-react';
import {
  AREA_MAP,
  CHAT_MODES,
  CHAT_SUGGESTIONS,
  matchLocalQa,
  type ChatModeId,
  type ExplorationSpot,
  type ViewId,
  type VisitorRole,
} from '../data/dragonPalaceData';
import type { VisitorState } from '../lib/storage';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  source?: 'gemini-live' | 'local-kb' | 'error';
  contentType?: string;
  sourceNote?: string;
  followUps?: string[];
}

interface ChatViewProps {
  state: VisitorState;
  mode: ChatModeId;
  spotContext: ExplorationSpot | null;
  onChangeMode: (mode: ChatModeId) => void;
  onSetRole: (role: VisitorRole) => void;
  onClearContext: () => void;
  onToggleNetworkMode: () => void;
  onNavigate: (view: ViewId) => void;
}

export const ChatView: React.FC<ChatViewProps> = ({
  state,
  mode,
  spotContext,
  onChangeMode,
  onSetRole,
  onClearContext,
  onToggleNetworkMode,
  onNavigate,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: 'welcome',
      role: 'assistant',
      text: spotContext
        ? `欢迎来到「${spotContext.name}」。你可以直接问我这里的地质成因、最佳观赏角度、拍照技巧，或者梅山文化背后的故事。`
        : '你好，我是洞见龙宫 AI 探索助手。支持地质探索、景观探索、梅山文化、亲子研学四种模式，在线调用实时 AI，洞内无信号时自动提供本地知识库检索。',
      source: 'local-kb',
      contentType: '引导',
      sourceNote: '每条回答都会明确标注来源（实时 AI / 本地知识库）与内容类型。',
      followUps: CHAT_SUGGESTIONS[mode],
    },
  ]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const listEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    listEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, sending]);

  useEffect(() => {
    if (spotContext) {
      setMessages((prev) => [
        ...prev,
        {
          id: `ctx-${spotContext.id}-${Date.now()}`,
          role: 'assistant',
          text: `已关联探索点 ${spotContext.id} · ${spotContext.name}。请告诉我你最想了解哪方面？`,
          source: 'local-kb',
          contentType: '上下文',
          sourceNote: `${AREA_MAP[spotContext.area].name} · 点击上方关闭图标可取消关联`,
          followUps: [
            `${spotContext.name.split('·')[1]?.trim() || '这里'}是怎么形成的？`,
            '带孩子怎么讲这个点位？',
            '这里怎么拍照好看？',
          ],
        },
      ]);
    }
  }, [spotContext?.id]);

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || sending) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');

    // Offline Mode -> explicit Local Knowledge Base
    if (state.networkMode === 'offline') {
      const local = matchLocalQa(trimmed, mode, state.role);
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: local.answer,
          source: 'local-kb',
          contentType: local.contentType,
          sourceNote: `${local.sourceNote}（当前为离线模式）`,
          followUps: local.followUps,
        },
      ]);
      return;
    }

    // Online Mode -> try real backend first, gracefully fall back on static hosting without backend
    setSending(true);
    try {
      const res = await fetch('./api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          mode,
          style: state.role,
          spotContext: spotContext
            ? {
                id: spotContext.id,
                name: spotContext.name,
                areaName: AREA_MAP[spotContext.area].name,
                intro: spotContext.intro,
                geo: spotContext.geo,
                culture: spotContext.culture,
              }
            : null,
          history: nextHistory
            .filter((m) => m.id !== 'welcome' && m.source !== 'error')
            .slice(-6)
            .map((m) => ({ role: m.role, text: m.text })),
        }),
      });

      const contentType = res.headers.get('content-type') || '';
      // Static hosts without backend return 404/405 or HTML fallback
      if (res.status === 404 || res.status === 405 || !contentType.includes('application/json')) {
        const local = matchLocalQa(trimmed, mode, state.role);
        setMessages((prev) => [
          ...prev,
          {
            id: `l-${Date.now()}`,
            role: 'assistant',
            text: local.answer,
            source: 'local-kb',
            contentType: local.contentType,
            sourceNote: `${local.sourceNote}（静态托管环境自动切换）`,
            followUps: local.followUps,
          },
        ]);
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || '实时 AI 暂时无法连接。');
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: data.answer,
          source: 'gemini-live',
          contentType: data.contentType || '综合',
          sourceNote: data.sourceNote || '实时 AI · gemini-helium',
          followUps: Array.isArray(data.followUps) ? data.followUps : [],
        },
      ]);
    } catch (err) {
      if (err instanceof TypeError) {
        const local = matchLocalQa(trimmed, mode, state.role);
        setMessages((prev) => [
          ...prev,
          {
            id: `l-${Date.now()}`,
            role: 'assistant',
            text: local.answer,
            source: 'local-kb',
            contentType: local.contentType,
            sourceNote: `${local.sourceNote}（当前无后端接口，已自动使用本地库）`,
            followUps: local.followUps,
          },
        ]);
      } else {
        const errText = err instanceof Error ? err.message : '网络请求失败。';
        const localFallback = matchLocalQa(trimmed, mode, state.role);
        setMessages((prev) => [
          ...prev,
          {
            id: `e-${Date.now()}`,
            role: 'assistant',
            text: `实时 AI 请求未成功（${errText}）。以下为你检索本地知识库参考：\n\n${localFallback.answer}`,
            source: 'error',
            contentType: localFallback.contentType,
            sourceNote: `已降级为本地知识库 · ${localFallback.sourceNote}`,
            followUps: localFallback.followUps,
          },
        ]);
      }
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleResetChat = () => {
    setMessages([
      {
        id: `reset-${Date.now()}`,
        role: 'assistant',
        text: '对话已重置。请选择讲解模式或直接输入你的问题。',
        source: 'local-kb',
        contentType: '引导',
        sourceNote: '实时 AI 与本地知识库双模式就绪',
        followUps: CHAT_SUGGESTIONS[mode],
      },
    ]);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-ice/10 pb-4">
        <div>
          <div className="text-xs text-ink-muted">双模式探索助手 · 实时 AI + 本地知识库</div>
          <h1 className="mt-1 font-serif text-3xl font-semibold text-ink">边看边问</h1>
          <p className="mt-1.5 text-sm text-ink-secondary leading-relaxed">
            四种讲解模式自由切换，每条回答均标注知识来源与内容类型；涉及景区具体测年与传说版本时以官方讲解为准。
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0 self-start sm:self-auto">
          <button
            type="button"
            onClick={onToggleNetworkMode}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
              state.networkMode === 'online'
                ? 'border-ok/35 bg-ok/10 text-ok'
                : 'border-gold/40 bg-gold/10 text-gold'
            }`}
          >
            {state.networkMode === 'online' ? <Wifi className="h-3.5 w-3.5" /> : <WifiOff className="h-3.5 w-3.5" />}
            <span>{state.networkMode === 'online' ? '在线真 AI' : '离线知识库'}</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('vision')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-ice/25 bg-[#071223] px-3 py-2 text-xs font-medium text-ink hover:border-ice/50 hover:text-ice transition-colors whitespace-nowrap cursor-pointer"
          >
            <Camera className="h-3.5 w-3.5" />
            <span>拍照识景</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Controls Sidebar (desktop left rail, mobile stacked top) */}
        <aside className="lg:col-span-4 space-y-4">
          <div className="cave-surface rounded-2xl p-5 space-y-4">
            <div>
              <div className="text-xs text-ink-muted mb-2">讲解风格</div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => onSetRole('parent')}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-lg border py-2.5 px-3 text-xs font-medium transition-colors cursor-pointer ${
                    state.role === 'parent'
                      ? 'border-ice bg-ice/15 text-ice'
                      : 'border-ice/12 bg-[#040A14]/60 text-ink-secondary hover:text-ink'
                  }`}
                >
                  <Users className="h-3.5 w-3.5" />
                  <span>亲子讲法</span>
                </button>
                <button
                  type="button"
                  onClick={() => onSetRole('youth')}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-lg border py-2.5 px-3 text-xs font-medium transition-colors cursor-pointer ${
                    state.role === 'youth'
                      ? 'border-gold bg-gold/15 text-gold'
                      : 'border-ice/12 bg-[#040A14]/60 text-ink-secondary hover:text-ink'
                  }`}
                >
                  <GraduationCap className="h-3.5 w-3.5" />
                  <span>青年讲法</span>
                </button>
              </div>
            </div>

            <div>
              <div className="text-xs text-ink-muted mb-2">讲解模式</div>
              <div className="grid grid-cols-2 lg:grid-cols-1 gap-2">
                {CHAT_MODES.map((m) => {
                  const active = mode === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => onChangeMode(m.id)}
                      className={`rounded-xl border px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                        active
                          ? 'border-ice bg-ice/12 text-ink'
                          : 'border-ice/10 bg-[#040A14]/55 text-ink-secondary hover:border-ice/30 hover:text-ink'
                      }`}
                    >
                      <div className={`text-sm font-medium ${active ? 'text-ice' : ''}`}>{m.name}</div>
                      <div className="text-xs text-ink-muted mt-0.5">{m.tip}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {spotContext && (
              <div className="rounded-xl border border-gold/30 bg-gold/8 px-3.5 py-3 flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[11px] text-gold">已关联当前点位</div>
                  <div className="text-xs font-medium text-ink truncate mt-0.5">
                    {spotContext.id} · {spotContext.name}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onClearContext}
                  aria-label="取消关联点位"
                  className="text-ink-muted hover:text-ink p-1 cursor-pointer shrink-0"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={handleResetChat}
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg border border-ice/15 py-2 text-xs text-ink-muted hover:text-ink transition-colors cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>清空对话</span>
            </button>
          </div>
        </aside>

        {/* Chat Stream */}
        <section className="lg:col-span-8 cave-surface rounded-2xl flex flex-col overflow-hidden min-h-[520px] max-h-[72dvh]">
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[88%] sm:max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line ${
                    msg.role === 'user'
                      ? 'bg-ice text-[#040A14] font-medium rounded-br-sm'
                      : 'bg-[#040A14]/78 border border-ice/14 text-ink rounded-bl-sm'
                  }`}
                >
                  {msg.text}
                </div>

                {msg.role === 'assistant' && (msg.sourceNote || msg.contentType) && (
                  <div className="mt-1.5 px-1 text-[11px] text-ink-muted flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <span
                      className={
                        msg.source === 'gemini-live'
                          ? 'text-ok'
                          : msg.source === 'error'
                            ? 'text-bad'
                            : 'text-gold'
                      }
                    >
                      {msg.source === 'gemini-live'
                        ? '实时 AI 生成'
                        : msg.source === 'error'
                          ? '已降级至本地库'
                          : '本地知识库'}
                    </span>
                    {msg.contentType && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{msg.contentType}</span>
                      </>
                    )}
                    {msg.sourceNote && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{msg.sourceNote}</span>
                      </>
                    )}
                  </div>
                )}

                {msg.role === 'assistant' && msg.followUps && msg.followUps.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {msg.followUps.map((fq) => (
                      <button
                        key={fq}
                        type="button"
                        disabled={sending}
                        onClick={() => sendMessage(fq)}
                        className="rounded-lg border border-ice/20 bg-[#0B1B31]/70 px-3 py-1.5 text-xs text-ink-secondary hover:border-ice/50 hover:text-ice transition-colors cursor-pointer disabled:opacity-50"
                      >
                        {fq}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {sending && (
              <div className="flex items-center gap-2 text-xs text-ink-muted pl-1">
                <Loader2 className="h-4 w-4 animate-spin text-ice" />
                <span>正在思考回答…</span>
              </div>
            )}
            <div ref={listEndRef} />
          </div>

          <form
            onSubmit={handleSubmit}
            className="border-t border-ice/12 bg-[#040A14]/70 p-3 sm:p-4 flex items-center gap-2.5"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="问点什么，例如：钟乳石怎么长出来的"
              maxLength={400}
              className="min-w-0 flex-1 rounded-lg border border-ice/20 bg-[#071223] px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/75 focus:border-ice focus:outline-none"
            />
            <button
              type="submit"
              disabled={!input.trim() || sending}
              className="inline-flex items-center gap-1.5 rounded-lg bg-ice px-4 py-2.5 text-sm font-semibold text-[#040A14] hover:bg-[#9BEFFF] disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Send className="h-4 w-4" />
              <span className="hidden sm:inline">发送</span>
            </button>
          </form>
        </section>
      </div>
    </div>
  );
};
