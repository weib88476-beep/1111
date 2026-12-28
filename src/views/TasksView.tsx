import React, { useState } from 'react';
import { Check, Lightbulb, Users, GraduationCap, RotateCcw } from 'lucide-react';
import {
  AREA_MAP,
  TASKS_PARENT,
  TASKS_YOUTH,
  type AreaId,
  type VisitorRole,
} from '../data/dragonPalaceData';
import type { VisitorState } from '../lib/storage';
import { SealWall } from '../components/SealWall';

interface TasksViewProps {
  state: VisitorState;
  onSetRole: (role: VisitorRole) => void;
  onCompleteTask: (taskId: string, area: AreaId, title: string) => void;
}

export const TasksView: React.FC<TasksViewProps> = ({ state, onSetRole, onCompleteTask }) => {
  const tasks = state.role === 'youth' ? TASKS_YOUTH : TASKS_PARENT;
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [feedback, setFeedback] = useState<Record<string, 'ok' | 'bad'>>({});
  const [openHints, setOpenHints] = useState<Record<string, boolean>>({});

  const sealCount = state.unlockedSeals.length;
  const pct = Math.round((sealCount / 6) * 100);

  const handleSubmit = (taskId: string, area: AreaId, correctIdx: number, title: string) => {
    const picked = selectedAnswers[taskId];
    if (picked === undefined) return;
    if (picked === correctIdx) {
      setFeedback((prev) => ({ ...prev, [taskId]: 'ok' }));
      onCompleteTask(taskId, area, title);
    } else {
      setFeedback((prev) => ({ ...prev, [taskId]: 'bad' }));
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-ice/10 pb-5">
        <div>
          <div className="text-xs text-ink-muted">三种任务类型 · 观察发现 / 知识探索 / 文化发现</div>
          <h1 className="mt-1 font-serif text-3xl font-semibold text-ink">边走边找答案</h1>
          <p className="mt-2 text-sm text-ink-secondary max-w-2xl leading-relaxed">
            六个景区各有一道探索题，答对点亮对应数字印记，答错可随时重答。进度实时保存在本机；离线完成会记入待同步队列。
          </p>
        </div>

        <div className="inline-flex rounded-lg border border-ice/18 bg-[#040A14]/75 p-1 shrink-0 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => onSetRole('parent')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
              state.role === 'parent' ? 'bg-ice text-[#040A14]' : 'text-ink-secondary hover:text-ink'
            }`}
          >
            <Users className="h-3.5 w-3.5" />
            <span>亲子 · 轻松</span>
          </button>
          <button
            type="button"
            onClick={() => onSetRole('youth')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
              state.role === 'youth' ? 'bg-gold text-[#040A14]' : 'text-ink-secondary hover:text-ink'
            }`}
          >
            <GraduationCap className="h-3.5 w-3.5" />
            <span>青年 · 挑战</span>
          </button>
        </div>
      </div>

      {/* Seal Collection Wall */}
      <section className="cave-surface-gold rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-base font-semibold text-ink">数字印记收藏墙</h2>
          <span className="text-sm font-medium text-gold tabular-nums">{sealCount} / 6</span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#040A14]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-ice to-gold transition-all duration-300"
            style={{ width: `${Math.max(2, pct)}%` }}
          />
        </div>
        <SealWall unlockedSeals={state.unlockedSeals} />
      </section>

      {/* Task Cards */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {tasks.map((task) => {
          const area = AREA_MAP[task.area];
          const sealEarned = state.unlockedSeals.includes(task.area);
          const taskDone = state.completedTaskIds.includes(task.id);
          const picked = selectedAnswers[task.id];
          const fb = feedback[task.id];
          const showHint = openHints[task.id];

          return (
            <article
              key={task.id}
              className={`rounded-2xl p-5 sm:p-6 flex flex-col justify-between border transition-colors ${
                sealEarned
                  ? 'border-gold/35 bg-gradient-to-b from-[#1A1F30]/80 to-[#071223]/92'
                  : 'cave-surface'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-ink-muted">
                  <div className="flex items-center gap-2">
                    <span className={task.kind === 'culture' ? 'text-gold' : 'text-ice'}>{task.type}</span>
                    <span aria-hidden="true">·</span>
                    <span>{area.name}</span>
                  </div>
                  <span className={sealEarned ? 'text-gold font-medium inline-flex items-center gap-1' : ''}>
                    {sealEarned ? (
                      <>
                        <Check className="h-3.5 w-3.5" /> 印记「{task.seal}」已点亮
                      </>
                    ) : (
                      `对应「${task.seal}」印`
                    )}
                  </span>
                </div>

                <h3 className="mt-2 font-serif text-xl font-semibold text-ink">{task.title}</h3>
                <p className="mt-1.5 text-sm text-ink-secondary leading-relaxed">{task.desc}</p>
                <p className="mt-2 text-xs text-ink-muted leading-relaxed">观察方式：{task.how}</p>

                <div className="mt-4 pt-4 border-t border-ice/10">
                  <p className="text-sm font-medium text-ink leading-relaxed">{task.q}</p>
                  <div className="mt-3 space-y-2">
                    {task.options.map((opt, idx) => {
                      const isPicked = picked === idx;
                      const isCorrectOption = idx === task.answer;
                      let optionStyle = 'border-ice/15 bg-[#040A14]/65 text-ink-secondary hover:border-ice/40 hover:text-ink';
                      if (fb === 'ok' || taskDone) {
                        if (isCorrectOption) {
                          optionStyle = 'border-ok/60 bg-ok/12 text-ok';
                        } else if (isPicked) {
                          optionStyle = 'border-ice/15 bg-[#040A14]/50 text-ink-muted';
                        }
                      } else if (fb === 'bad' && isPicked) {
                        optionStyle = 'border-bad/60 bg-bad/12 text-bad';
                      } else if (isPicked) {
                        optionStyle = 'border-ice bg-ice/14 text-ink';
                      }

                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => {
                            setSelectedAnswers((prev) => ({ ...prev, [task.id]: idx }));
                            if (fb === 'bad') {
                              setFeedback((prev) => {
                                const next = { ...prev };
                                delete next[task.id];
                                return next;
                              });
                            }
                          }}
                          className={`w-full rounded-lg border px-4 py-2.5 text-left text-sm transition-colors cursor-pointer ${optionStyle}`}
                        >
                          <span className="font-mono text-xs opacity-70 mr-2">
                            {String.fromCharCode(65 + idx)}.
                          </span>
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="mt-4 space-y-3">
                {showHint && (
                  <p className="text-xs text-gold/90 rounded-lg border border-gold/25 bg-gold/8 px-3 py-2">
                    观察提示：{task.hint}
                  </p>
                )}

                {(fb === 'ok' || taskDone) && (
                  <div className="rounded-lg border border-ok/30 bg-ok/10 px-3.5 py-2.5 text-xs text-ink leading-relaxed">
                    <span className="font-semibold text-ok mr-1">回答正确 · 科普解析：</span>
                    {task.why}
                  </div>
                )}

                {fb === 'bad' && (
                  <div className="rounded-lg border border-bad/30 bg-bad/10 px-3.5 py-2.5 text-xs text-bad leading-relaxed">
                    这次不太对哦，可以结合观察提示再试一次。
                  </div>
                )}

                <div className="flex items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setOpenHints((prev) => ({ ...prev, [task.id]: !prev[task.id] }))}
                    className="inline-flex items-center gap-1.5 text-xs text-ink-muted hover:text-gold transition-colors cursor-pointer py-1.5"
                  >
                    <Lightbulb className="h-3.5 w-3.5" />
                    <span>{showHint ? '收起提示' : '查看提示'}</span>
                  </button>

                  {fb === 'bad' ? (
                    <button
                      type="button"
                      onClick={() => {
                        setFeedback((prev) => {
                          const next = { ...prev };
                          delete next[task.id];
                          return next;
                        });
                        setSelectedAnswers((prev) => {
                          const next = { ...prev };
                          delete next[task.id];
                          return next;
                        });
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-ice/25 px-4 py-2 text-xs font-medium text-ink hover:border-ice transition-colors cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>重新作答</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={picked === undefined}
                      onClick={() => handleSubmit(task.id, task.area, task.answer, task.title)}
                      className="rounded-lg bg-ice px-4 py-2 text-xs font-semibold text-[#040A14] hover:bg-[#9BEFFF] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                    >
                      {taskDone ? '再次核对' : '提交答案'}
                    </button>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
};
