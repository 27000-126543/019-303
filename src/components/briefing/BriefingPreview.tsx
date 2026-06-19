import { Printer, Download, FileText, TrendingUp, AlertOctagon, ClipboardCheck, StickyNote, BarChart3 } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { URGENCY_CONFIG } from '@/data/dictionaries';
import Badge from '@/components/common/Badge';

export default function BriefingPreview() {
  const briefing = useStore((s) => s.briefing);
  const generateBriefing = useStore((s) => s.generateBriefing);
  const clusters = useStore((s) => s.clusters);
  const judgments = useStore((s) => s.judgments);

  const effectiveBriefing = briefing || {
    date: new Date(),
    dutyOfficer: useStore.getState().dutyOfficer,
    totalComplaints: 0,
    excludedCount: 0,
    activeTopics: clusters.length,
    risingTopics: [...clusters].sort((a, b) => b.spreadSpeed - a.spreadSpeed).slice(0, 3),
    scatteredComplaints: [
      { category: '民生服务', count: 28 },
      { category: '交通出行', count: 22 },
      { category: '教育医疗', count: 15 },
      { category: '城市管理', count: 19 },
      { category: '环境卫生', count: 17 },
      { category: '其他诉求', count: 9 },
    ],
    followUps: clusters.slice(0, 3).map(c => ({
      topicId: c.id,
      topicName: c.name,
      note: '已批转相关部门，持续跟进中',
    })),
    remarks: '本日整体舆情平稳，热点议题有序处置。',
    generatedAt: new Date(),
  };

  const handlePrint = () => {
    window.print();
  };

  const handleExport = () => {
    generateBriefing();
    alert('值班摘要已重新生成并准备导出');
  };

  const maxScattered = Math.max(...effectiveBriefing.scatteredComplaints.map((s) => s.count), 1);

  return (
    <div className="p-6 bg-slate-100 min-h-full">
      <div className="flex justify-end gap-2 mb-4 no-print">
        <button
          onClick={handleExport}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium bg-white border border-slate-200 text-slate-700 rounded-md hover:bg-slate-50 transition-colors shadow-sm"
        >
          <Download className="w-4 h-4" />
          重新生成
        </button>
        <button
          onClick={handlePrint}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium bg-government-600 text-white rounded-md hover:bg-government-700 transition-colors shadow-sm"
        >
          <Printer className="w-4 h-4" />
          打印摘要
        </button>
      </div>

      <div
        className="print-area max-w-[210mm] mx-auto bg-white shadow-xl p-[30px] text-slate-800"
        style={{ fontFamily: '"SimSun", "宋体", serif' }}
      >
        <div className="text-center mb-8 border-b-2 border-government-700 pb-6">
          <h1 className="text-2xl font-bold text-government-800 tracking-widest mb-3">
            XX市网信办值班摘要
          </h1>
          <div className="text-sm text-slate-600 flex items-center justify-center gap-6 flex-wrap">
            <span>值班日期：{new Date(effectiveBriefing.date).toLocaleDateString('zh-CN')}</span>
            <span>值班员：{effectiveBriefing.dutyOfficer}</span>
            <span>生成时间：{new Date(effectiveBriefing.generatedAt).toLocaleString('zh-CN')}</span>
          </div>
        </div>

        <section className="mb-7">
          <h2 className="text-base font-bold text-government-700 mb-3 flex items-center gap-2 border-l-4 border-government-600 pl-2">
            <FileText className="w-4 h-4" />
            总体情况
          </h2>
          <div className="grid grid-cols-3 gap-4">
            {[
              { label: '总诉求量', value: effectiveBriefing.totalComplaints, color: 'bg-government-50 text-government-700 border-government-200' },
              { label: '排除垃圾数', value: effectiveBriefing.excludedCount, color: 'bg-slate-50 text-slate-700 border-slate-200' },
              { label: '活跃主题数', value: effectiveBriefing.activeTopics, color: 'bg-green-50 text-green-700 border-green-200' },
            ].map((stat) => (
              <div key={stat.label} className={`p-4 rounded-md text-center border ${stat.color}`}>
                <div className="text-xs mb-1 opacity-80">{stat.label}</div>
                <div className="text-2xl font-bold">{stat.value}</div>
              </div>
            ))}
          </div>
        </section>

        <section className="mb-7">
          <h2 className="text-base font-bold text-government-700 mb-3 flex items-center gap-2 border-l-4 border-government-600 pl-2">
            <TrendingUp className="w-4 h-4" />
            升温议题 TOP3
          </h2>
          <div className="space-y-3">
            {effectiveBriefing.risingTopics.map((topic, idx) => {
              const judgment = judgments[topic.id];
              return (
                <div key={topic.id} className="border border-slate-200 rounded-md p-4 bg-slate-50/30">
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div className="flex items-center gap-2">
                      <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white ${
                        idx === 0 ? 'bg-red-600' : idx === 1 ? 'bg-orange-500' : 'bg-amber-500'
                      }`}>
                        {idx + 1}
                      </span>
                      <h3 className="text-sm font-semibold text-slate-800">{topic.name}</h3>
                      <Badge variant="urgency" urgency={topic.urgencyLevel} />
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-3 text-xs text-slate-600 mb-2 pl-8">
                    <div>
                      <span className="text-slate-500">讨论量：</span>
                      <span className="font-medium text-slate-800">{topic.totalCount}</span>
                    </div>
                    <div>
                      <span className="text-slate-500">扩散速度：</span>
                      <span className={`font-medium ${
                        topic.spreadSpeed >= 7 ? 'text-red-600' : topic.spreadSpeed >= 4 ? 'text-orange-600' : 'text-slate-800'
                      }`}>
                        {topic.spreadSpeed}/10
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500">紧急程度：</span>
                      <span className="font-medium" style={{ color: topic.urgencyLevel === 'critical' ? '#dc2626' : topic.urgencyLevel === 'urgent' ? '#ea580c' : topic.urgencyLevel === 'attention' ? '#d97706' : '#475569' }}>
                        {URGENCY_CONFIG[topic.urgencyLevel].label}
                      </span>
                    </div>
                  </div>
                  {judgment?.suggestedResponse && (
                    <div className="pl-8">
                      <div className="text-xs text-slate-500 mb-1">建议口径摘要：</div>
                      <p className="text-xs text-slate-700 leading-relaxed bg-white p-2.5 rounded border border-slate-100 line-clamp-3">
                        {judgment.suggestedResponse}
                      </p>
                    </div>
                  )}
                  {!judgment?.suggestedResponse && (
                    <div className="pl-8">
                      <div className="text-xs text-slate-500 mb-1">建议口径摘要：</div>
                      <p className="text-xs text-slate-400 bg-white p-2.5 rounded border border-slate-100 italic">
                        （暂未研判，建议尽快完成研判标注）
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        <section className="mb-7">
          <h2 className="text-base font-bold text-government-700 mb-3 flex items-center gap-2 border-l-4 border-government-600 pl-2">
            <BarChart3 className="w-4 h-4" />
            零散抱怨统计
          </h2>
          <div className="space-y-2 bg-slate-50/40 p-4 rounded-md border border-slate-100">
            {effectiveBriefing.scatteredComplaints.map((s) => (
              <div key={s.category} className="flex items-center gap-3">
                <span className="text-xs text-slate-600 w-20 shrink-0 text-right">{s.category}</span>
                <div className="flex-1 h-6 bg-slate-200/60 rounded overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-government-400 to-government-600 flex items-center justify-end pr-2 transition-all"
                    style={{ width: `${(s.count / maxScattered) * 100}%` }}
                  >
                    <span className="text-[10px] text-white font-medium whitespace-nowrap">
                      {s.count}
                    </span>
                  </div>
                </div>
                <span className="text-xs text-slate-500 w-8 shrink-0 text-right">{s.count}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="mb-7">
          <h2 className="text-base font-bold text-government-700 mb-3 flex items-center gap-2 border-l-4 border-government-600 pl-2">
            <ClipboardCheck className="w-4 h-4" />
            待跟进事项
          </h2>
          <div className="border border-slate-200 rounded-md overflow-hidden">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <th className="text-left px-3 py-2 font-medium w-10">序号</th>
                  <th className="text-left px-3 py-2 font-medium">主题名称</th>
                  <th className="text-left px-3 py-2 font-medium">跟进备注</th>
                </tr>
              </thead>
              <tbody>
                {effectiveBriefing.followUps.map((item, idx) => (
                  <tr key={item.topicId} className="border-b border-slate-100 last:border-b-0 hover:bg-slate-50/50">
                    <td className="px-3 py-2 text-slate-500">{idx + 1}</td>
                    <td className="px-3 py-2 text-slate-800 font-medium">{item.topicName}</td>
                    <td className="px-3 py-2 text-slate-600">{item.note}</td>
                  </tr>
                ))}
                {effectiveBriefing.followUps.length === 0 && (
                  <tr>
                    <td colSpan={3} className="px-3 py-4 text-center text-slate-400 italic">
                      暂无待跟进事项
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section className="mb-8">
          <h2 className="text-base font-bold text-government-700 mb-3 flex items-center gap-2 border-l-4 border-government-600 pl-2">
            <StickyNote className="w-4 h-4" />
            值班备注
          </h2>
          <div className="p-4 bg-amber-50/50 border border-amber-200 rounded-md text-sm text-slate-700 leading-relaxed indent-2">
            {effectiveBriefing.remarks}
          </div>
        </section>

        <div className="pt-6 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
          <div>
            <span>值班员签字：____________</span>
          </div>
          <div>
            <AlertOctagon className="w-3 h-3 inline mr-1" />
            本摘要仅供内部值班工作参考
          </div>
        </div>
      </div>
    </div>
  );
}
