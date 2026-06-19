import { useEffect } from 'react';
import { useStore } from '@/store/useStore';
import { cn } from '@/lib/utils';

import HeaderNav from '@/components/layout/HeaderNav';
import FilterPanel from '@/components/ingestion/FilterPanel';
import ComplaintList from '@/components/ingestion/ComplaintList';
import ComplaintDrawer from '@/components/ingestion/ComplaintDrawer';
import ClusterBoard from '@/components/cluster/ClusterBoard';
import JudgmentPanel from '@/components/judgment/JudgmentPanel';
import BriefingPreview from '@/components/briefing/BriefingPreview';
import Modal from '@/components/common/Modal';
import Button from '@/components/common/Button';
import { FileDown, ClipboardList, LayoutList } from 'lucide-react';
import { URGENCY_CONFIG } from '@/data/dictionaries';
import Badge from '@/components/common/Badge';

export default function App() {
  const initialize = useStore((s) => s.initialize);
  const activeTab = useStore((s) => s.activeTab);
  const setActiveTab = useStore((s) => s.setActiveTab);
  const setShowBriefingModal = useStore((s) => s.setShowBriefingModal);
  const showBriefingModal = useStore((s) => s.showBriefingModal);
  const generateBriefing = useStore((s) => s.generateBriefing);
  const clusters = useStore((s) => s.clusters);
  const judgments = useStore((s) => s.judgments);
  const selectedClusterId = useStore((s) => s.selectedClusterId);
  const setSelectedClusterId = useStore((s) => s.setSelectedClusterId);

  useEffect(() => {
    initialize();
  }, [initialize]);

  const renderJudgmentTab = () => (
    <div className="flex-1 flex overflow-hidden">
      <div className="w-72 shrink-0 bg-white border-r border-slate-200 overflow-y-auto flex flex-col">
        <div className="px-4 py-3 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <LayoutList className="w-4 h-4 text-slate-600" />
            <span className="text-sm font-semibold text-slate-700">主题列表</span>
          </div>
          <span className="px-1.5 py-0.5 bg-government-50 text-government-700 text-xs font-medium rounded">
            {clusters.length}
          </span>
        </div>
        <div className="divide-y divide-slate-100 flex-1">
          {clusters.map((cluster) => {
            const judgment = judgments[cluster.id];
            const isSelected = cluster.id === selectedClusterId;
            return (
              <button
                key={cluster.id}
                onClick={() => setSelectedClusterId(cluster.id)}
                className={cn(
                  'w-full text-left p-3.5 transition-colors',
                  isSelected ? 'bg-government-50 border-l-4 border-government-600' : 'hover:bg-slate-50',
                )}
              >
                <div className="flex items-start justify-between gap-2 mb-1.5">
                  <p className="text-sm font-medium text-slate-800 line-clamp-2 leading-snug">
                    {cluster.name}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 flex-wrap mb-1.5">
                  <Badge variant="urgency" urgency={cluster.urgencyLevel} />
                  {judgment && <Badge variant="success">已研判</Badge>}
                  {!judgment && <Badge variant="warning">待研判</Badge>}
                </div>
                <div className="flex items-center gap-3 text-xs text-slate-500">
                  <span>讨论 {cluster.totalCount}</span>
                  <span>新增 {cluster.newCount}</span>
                </div>
                {judgment && (
                  <div className="mt-2 pt-2 border-t border-slate-100">
                    <p className="text-[11px] text-slate-500">
                      研判：{judgment.judgeName} · {new Date(judgment.judgeTime).toLocaleDateString('zh-CN')}
                    </p>
                    <p className="text-[11px] text-slate-400 mt-0.5 line-clamp-1">
                      {judgment.responsibleDepts.join('、') || '暂无责任部门'}
                    </p>
                  </div>
                )}
              </button>
            );
          })}
        </div>
        <div className="p-4 border-t border-slate-200 bg-slate-50">
          <Button
            variant="primary"
            className="w-full"
            onClick={() => {
              generateBriefing();
              setShowBriefingModal(true);
            }}
          >
            <FileDown className="w-4 h-4" />
            生成值班摘要
          </Button>
        </div>
      </div>

      <JudgmentPanel />
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-100">
      <HeaderNav />

      <main className="pt-[60px] min-h-screen flex flex-col">
        {activeTab === 'ingestion' && (
          <div className="flex flex-1 overflow-hidden">
            <FilterPanel />
            <ComplaintList />
            <JudgmentPanel />
          </div>
        )}

        {activeTab === 'cluster' && (
          <div className="flex flex-1 overflow-hidden">
            <ClusterBoard />
            <JudgmentPanel />
          </div>
        )}

        {activeTab === 'judgment' && renderJudgmentTab()}
      </main>

      <ComplaintDrawer />

      <Modal
        open={showBriefingModal}
        onClose={() => setShowBriefingModal(false)}
        title="值班摘要预览"
        width="max-w-5xl"
      >
        <BriefingPreview />
      </Modal>
    </div>
  );
}
