import { useState, useMemo } from 'react';
import {
  ClipboardList,
  Search,
  AlertCircle,
  Pencil,
  Save,
  Send,
  FileText,
  MessageCircle,
  Users,
  AlertTriangle,
  Flame,
  Flag,
  Info,
  CheckCircle2,
} from 'lucide-react';
import { useStore } from '@/store/useStore';
import { DEPARTMENTS, URGENCY_CONFIG, RESPONSE_TEMPLATES } from '@/data/dictionaries';
import { cn } from '@/lib/utils';
import Badge from '@/components/common/Badge';
import Tag from '@/components/common/Tag';
import Button from '@/components/common/Button';
import type { UrgencyLevel } from '@/types';

const URGENCY_ORDER: UrgencyLevel[] = ['normal', 'attention', 'urgent', 'critical'];

const URGENCY_ICONS: Record<UrgencyLevel, React.ElementType> = {
  normal: Info,
  attention: AlertCircle,
  urgent: AlertTriangle,
  critical: Flame,
};

function UrgencySelector({
  value,
  onChange,
  disabled,
}: {
  value: UrgencyLevel;
  onChange: (v: UrgencyLevel) => void;
  disabled?: boolean;
}) {
  return (
    <div className="grid grid-cols-4 gap-2">
      {URGENCY_ORDER.map((level) => {
        const config = URGENCY_CONFIG[level];
        const Icon = URGENCY_ICONS[level];
        const isSelected = value === level;

        return (
          <button
            key={level}
            type="button"
            disabled={disabled}
            onClick={() => !disabled && onChange(level)}
            className={cn(
              'flex flex-col items-center justify-center gap-1 py-2 px-1.5 rounded-md border-2 text-xs font-medium transition-all',
              isSelected
                ? `${config.bg} ${config.text} ${config.border} border-2 shadow-sm`
                : `${config.bg}/40 text-slate-500 border-transparent hover:opacity-80 hover:border-slate-200`,
              disabled && 'opacity-60 cursor-not-allowed',
            )}
          >
            <Icon className="w-4 h-4" />
            <span>{config.label}</span>
          </button>
        );
      })}
    </div>
  );
}

function DepartmentSelector({
  value,
  onChange,
  disabled,
}: {
  value: string[];
  onChange: (v: string[]) => void;
  disabled?: boolean;
}) {
  const [keyword, setKeyword] = useState('');
  const [showList, setShowList] = useState(false);

  const filtered = useMemo(
    () => DEPARTMENTS.filter((d) => !keyword || d.includes(keyword)),
    [keyword],
  );

  const toggle = (d: string) => {
    if (disabled) return;
    if (value.includes(d)) {
      onChange(value.filter((x) => x !== d));
    } else {
      onChange([...value, d]);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
          <input
            type="text"
            value={keyword}
            onChange={(e) => {
              setKeyword(e.target.value);
              setShowList(true);
            }}
            onFocus={() => setShowList(true)}
            onBlur={() => setTimeout(() => setShowList(false), 150)}
            placeholder="搜索责任部门..."
            disabled={disabled}
            className={cn(
              'w-full pl-8 pr-3 py-1.5 text-sm border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-government-500 focus:border-transparent',
              disabled && 'bg-slate-50',
            )}
          />
        </div>
      </div>

      {showList && !disabled && (
        <div className="max-h-32 overflow-y-auto border border-slate-200 rounded-md bg-white shadow-inner">
          {filtered.length === 0 ? (
            <div className="px-3 py-2 text-xs text-slate-400 text-center">无匹配部门</div>
          ) : (
            filtered.map((d) => (
            <button
              key={d}
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                toggle(d);
              }}
              className={cn(
                'w-full text-left px-3 py-1.5 text-xs flex items-center justify-between hover:bg-government-50 transition-colors',
                value.includes(d) ? 'bg-government-50 text-government-700' : 'text-slate-600',
              )}
            >
              <span>{d}</span>
              {value.includes(d) && <CheckCircle2 className="w-3.5 h-3.5 text-government-600" />}
            </button>
          ))
          )}
        </div>
      )}

      {value.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {value.map((d) => (
            <Tag key={d}
              variant="info"
              onClose={disabled ? undefined : () => toggle(d)}
            >
              {d}
            </Tag>
          ))}
        </div>
      )}
    </div>
  );
}

export default function JudgmentPanel() {
  const selectedId = useStore((s) => s.selectedClusterId);
  const clusters = useStore((s) => s.clusters);
  const judgments = useStore((s) => s.judgments);
  const saveJudgment = useStore((s) => s.saveJudgment);
  const dutyOfficer = useStore((s) => s.dutyOfficer);

  const cluster = clusters.find((c) => c.id === selectedId);
  const existingJudgment = selectedId ? judgments[selectedId] : undefined;

  const [isEditing, setIsEditing] = useState(!existingJudgment);
  const [urgency, setUrgency] = useState<UrgencyLevel>(existingJudgment?.urgencyLevel ?? cluster?.urgencyLevel ?? 'attention');
  const [depts, setDepts] = useState<string[]>(existingJudgment?.responsibleDepts ?? []);
  const [suggested, setSuggested] = useState(existingJudgment?.suggestedResponse ?? '');
  const [handling, setHandling] = useState(existingJudgment?.handlingAdvice ?? '');
  const [savedFlash, setSavedFlash] = useState(false);

  const handleSubmit = () => {
    if (!selectedId) return;
    saveJudgment(selectedId, {
      urgencyLevel: urgency,
      responsibleDepts: depts,
      suggestedResponse: suggested,
      handlingAdvice: handling,
    });
    setIsEditing(false);
  };

  const handleTempSave = () => {
    if (!selectedId) return;
    saveJudgment(selectedId, {
      urgencyLevel: urgency,
      responsibleDepts: depts,
      suggestedResponse: suggested,
      handlingAdvice: handling,
    });
    setSavedFlash(true);
    setTimeout(() => setSavedFlash(false), 2000);
  };

  const startEdit = () => {
    setIsEditing(true);
    if (existingJudgment) {
      setUrgency(existingJudgment.urgencyLevel);
      setDepts(existingJudgment.responsibleDepts);
      setSuggested(existingJudgment.suggestedResponse);
      setHandling(existingJudgment.handlingAdvice);
    }
  };

  return (
    <aside className="w-96 shrink-0 bg-white border-l border-slate-200 flex flex-col overflow-hidden">
      <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between bg-slate-50 shrink-0">
        <div className="flex items-center gap-2 text-slate-700">
          <ClipboardList className="w-4 h-4" />
          <span className="text-sm font-semibold">研判记录</span>
        </div>
        {existingJudgment && isEditing && (
          <Badge variant="success">已研判</Badge>
        )}
      </div>

      <div className="flex-1 overflow-y-auto">
        {!cluster ? (
          <div className="flex flex-col items-center justify-center h-full py-16 px-6 text-center">
            <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mb-4">
              <FileText className="w-8 h-8 text-slate-400" />
            </div>
            <p className="text-sm text-slate-500 leading-relaxed">
              请从聚类看板选择一个主题进行研判
            </p>
            <p className="text-xs text-slate-400 mt-2">
              选定主题后可填写紧急程度、责任部门、建议口径等研判信息
            </p>
          </div>
        ) : (
          <div className="p-5 space-y-5">
            <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
              <div className="flex items-start justify-between gap-2 mb-2">
                <h3 className="text-sm font-semibold text-slate-800 leading-snug">
                  {cluster.name}
                </h3>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <Badge variant="urgency" urgency={cluster.urgencyLevel} />
                <span className="text-xs text-slate-500 flex items-center gap-1">
                  <MessageCircle className="w-3 h-3" />
                  讨论量 {cluster.totalCount}
                </span>
                <span className="text-xs text-slate-500 flex items-center gap-1">
                  <Flag className="w-3 h-3" />
                  新增 {cluster.newCount}
                </span>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-600 flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5" />
                紧急程度
              </label>
              <UrgencySelector
                value={urgency}
                onChange={setUrgency}
                disabled={!isEditing}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-600 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5" />
                责任部门
              </label>
              <DepartmentSelector
                value={depts}
                onChange={setDepts}
                disabled={!isEditing}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-600 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5" />
                建议口径
              </label>
              <textarea
                rows={5}
                value={suggested}
                onChange={(e) => isEditing && setSuggested(e.target.value)}
                readOnly={!isEditing}
                placeholder="请输入统一口径建议..."
                className={cn(
                  'w-full px-3 py-2 text-sm border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-government-500 focus:border-transparent resize-none leading-relaxed',
                  !isEditing && 'bg-slate-50 text-slate-600',
                )}
              />
              {isEditing && (
                <div className="flex flex-wrap gap-1.5">
                  {Object.keys(RESPONSE_TEMPLATES).map((name) => (
                  <button
                    key={name}
                    type="button"
                    onClick={() => setSuggested(RESPONSE_TEMPLATES[name])}
                    className="px-2.5 py-1 text-[11px] bg-government-50 text-government-700 rounded border border-government-200 hover:bg-government-100 transition-colors"
                  >
                    {name}
                  </button>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-600 flex items-center gap-1.5">
                <Pencil className="w-3.5 h-3.5" />
                处置建议
              </label>
              <textarea
                rows={3}
                value={handling}
                onChange={(e) => isEditing && setHandling(e.target.value)}
                readOnly={!isEditing}
                placeholder="请输入处置建议..."
                className={cn(
                  'w-full px-3 py-2 text-sm border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-government-500 focus:border-transparent resize-none leading-relaxed',
                  !isEditing && 'bg-slate-50 text-slate-600',
                )}
              />
            </div>

            {existingJudgment && !isEditing && (
              <div className="p-3 bg-green-50 border border-green-100 rounded-md text-xs space-y-1">
                <p className="text-green-700">
                  <span className="text-green-600">研判人：</span>
                  {existingJudgment.judgeName}
                </p>
                <p className="text-green-700">
                  <span className="text-green-600">研判时间：</span>
                  {new Date(existingJudgment.judgeTime).toLocaleString('zh-CN')}
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {cluster && (
        <div className="px-5 py-3.5 border-t border-slate-200 bg-slate-50 shrink-0 space-y-2">
          {!isEditing ? (
            <Button
              className="w-full"
              onClick={startEdit}
              variant="secondary"
            >
              <Pencil className="w-4 h-4" />
              编辑研判
            </Button>
          ) : (
            <>
              {savedFlash && (
                <div className="text-xs text-green-600 text-center py-1">✓ 已暂存</div>
              )}
              <div className="flex gap-2">
                <Button
                  variant="secondary"
                  onClick={handleTempSave}
                  className="flex-1"
                >
                  <Save className="w-4 h-4" />
                  暂存
                </Button>
                <Button
                  onClick={handleSubmit}
                  className="flex-1"
                >
                  <Send className="w-4 h-4" />
                  提交研判
                </Button>
              </div>
            </>
          )}
        </div>
      )}
    </aside>
  );
}
