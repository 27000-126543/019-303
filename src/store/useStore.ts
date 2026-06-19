import { create } from 'zustand';
import type { AppState, TopicCluster, Complaint, TopicJudgment, DailyBriefing } from '@/types';
import { DISTRICTS, STREETS_BY_DISTRICT, DEPARTMENTS, PLATFORM_MAP } from '@/data/dictionaries';
import type { Platform, Sentiment, UrgencyLevel } from '@/types';

const platforms: Platform[] = ['hotline', 'message_board', 'douyin', 'kuaishou', 'forum'];
const sentiments: Sentiment[] = ['positive', 'neutral', 'negative'];
const urgencyLevels: UrgencyLevel[] = ['normal', 'attention', 'urgent', 'critical'];
const categories: TopicCluster['category'][] = ['livelihood', 'traffic', 'education', 'environment', 'housing', 'other'];

const complaintContents = [
  'XX小区门口道路破损严重，多次反映未果',
  '附近建筑工地夜间施工噪音扰民，无法正常休息',
  '地铁站出口黑车揽客现象严重，影响城市形象',
  '学区划分不合理，孩子离家近却无法就近入学',
  '菜市场环境卫生脏乱差，希望加强监管',
  '公交路线调整后出行不便，建议恢复原线路',
  '老旧小区改造进展缓慢，居民反映强烈',
  '公园健身器材损坏严重，存在安全隐患',
  '餐饮油烟直排小区，空气污染严重',
  '共享单车乱停乱放，占用盲道人行道',
  '自来水出现异味，居民担心水质问题',
  '红绿灯设置不合理，经常造成交通拥堵',
  '垃圾清运不及时，小区垃圾桶周边臭气熏天',
  '道路积水严重，雨天出行困难',
  '网吧接纳未成年人上网，家长忧心忡忡',
];

function randomPick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function generateComplaint(id: number): Complaint {
  const platform = randomPick(platforms);
  const sentiment = randomPick(sentiments);
  const district = randomPick(DISTRICTS);
  const street = randomPick(STREETS_BY_DISTRICT[district]);
  const now = new Date();
  const publishTime = new Date(now.getTime() - randomInt(0, 24 * 60 * 60 * 1000));

  return {
    id: `c${id}`,
    platform,
    platformName: PLATFORM_MAP[platform].name,
    content: randomPick(complaintContents),
    publishTime,
    district,
    street,
    sentiment,
    sentimentScore: sentiment === 'positive' ? Math.random() : sentiment === 'negative' ? -Math.random() : (Math.random() - 0.5) * 0.3,
    interactions: {
      likes: randomInt(0, 500),
      comments: randomInt(0, 200),
      shares: randomInt(0, 100),
      views: randomInt(100, 10000),
    },
    author: `市民${randomInt(1000, 9999)}`,
    isExcluded: Math.random() < 0.1,
    excludeReason: Math.random() < 0.1 ? randomPick(['ad', 'spam', 'irrelevant'] as const) : undefined,
    clusterId: Math.random() < 0.7 ? `cl${randomInt(1, 8)}` : undefined,
    keywords: ['道路', '噪音', '交通', '环境', '教育', '卫生'].slice(0, randomInt(1, 3)),
  };
}

const clusterNames = [
  '城区道路破损集中反映',
  '建筑工地夜间施工扰民',
  '地铁站周边秩序问题',
  '学区划分群众诉求',
  '菜市场环境卫生专项',
  '公交路线调整民意',
  '老旧小区改造进度',
  '共享单车停放管理',
];

function generateCluster(id: number): TopicCluster {
  const urgencyLevel = randomPick(urgencyLevels);
  const spreadTrend = randomPick(['rising', 'stable', 'falling'] as const);
  return {
    id: `cl${id}`,
    name: clusterNames[id - 1] || `主题${id}`,
    category: randomPick(categories),
    newCount: randomInt(5, 80),
    totalCount: randomInt(50, 500),
    spreadSpeed: randomInt(1, 10),
    spreadTrend,
    streetsInvolved: Object.values(STREETS_BY_DISTRICT).flat().slice(0, randomInt(2, 5)),
    districtInvolved: DISTRICTS.slice(0, randomInt(1, 4)),
    urgencyLevel,
    representativePosts: [`c${id * 2}`, `c${id * 2 + 1}`],
    hotWords: ['热点词1', '热点词2', '热点词3', '热点词4'].slice(0, randomInt(2, 4)),
    hourlyTrend: Array.from({ length: 24 }, () => randomInt(0, 30)),
  };
}

function generateMockData() {
  const complaints: Complaint[] = Array.from({ length: 60 }, (_, i) => generateComplaint(i + 1));
  const clusters: TopicCluster[] = Array.from({ length: 8 }, (_, i) => generateCluster(i + 1));
  return { complaints, clusters };
}

export const useStore = create<AppState>((set, get) => ({
  activeTab: 'ingestion',
  dutyDate: new Date(),
  dutyOfficer: '张建国',
  selectedClusterId: null,
  selectedComplaintId: null,
  showComplaintDrawer: false,
  showBriefingModal: false,
  complaints: [],
  clusters: [],
  judgments: {},
  briefing: null,
  filterCriteria: {
    timeRange: '24h',
    districts: [],
    platforms: [],
    sentiment: [],
    keyword: '',
    minInteractions: 0,
    showExcluded: false,
  },

  setActiveTab: (tab) => set({ activeTab: tab }),
  setDutyDate: (date) => set({ dutyDate: date }),
  setSelectedClusterId: (id) => set({ selectedClusterId: id }),
  setSelectedComplaintId: (id) => set({ selectedComplaintId: id, showComplaintDrawer: id !== null }),
  setShowComplaintDrawer: (show) => set({ showComplaintDrawer: show, selectedComplaintId: show ? get().selectedComplaintId : null }),
  setShowBriefingModal: (show) => {
    if (show && !get().briefing) {
      get().generateBriefing();
    }
    set({ showBriefingModal: show });
  },

  saveJudgment: (clusterId, judgment) => {
    const fullJudgment: TopicJudgment = {
      clusterId,
      ...judgment,
      judgeName: get().dutyOfficer,
      judgeTime: new Date(),
    };
    set((state) => ({
      judgments: { ...state.judgments, [clusterId]: fullJudgment },
      clusters: state.clusters.map((c) => (c.id === clusterId ? { ...c, judgment: fullJudgment } : c)),
    }));
  },

  setFilterCriteria: (criteria) => set((state) => ({
    filterCriteria: { ...state.filterCriteria, ...criteria },
  })),

  generateBriefing: () => {
    const { complaints, clusters, dutyDate, dutyOfficer, judgments } = get();
    const excludedCount = complaints.filter((c) => c.isExcluded).length;
    const activeTopics = clusters.length;

    const risingTopics = [...clusters]
      .sort((a, b) => b.spreadSpeed - a.spreadSpeed)
      .slice(0, 3);

    const scatteredComplaints = [
      { category: '民生服务', count: randomInt(15, 40) },
      { category: '交通出行', count: randomInt(10, 35) },
      { category: '教育医疗', count: randomInt(8, 25) },
      { category: '城市管理', count: randomInt(12, 30) },
      { category: '环境卫生', count: randomInt(10, 28) },
      { category: '其他诉求', count: randomInt(5, 15) },
    ];

    const followUps = Object.values(judgments)
      .slice(0, 3)
      .map((j) => {
        const cluster = clusters.find((c) => c.id === j.clusterId);
        return {
          topicId: j.clusterId,
          topicName: cluster?.name || `主题${j.clusterId}`,
          note: '已批转相关部门处理，待回复结果后跟进',
        };
      });

    if (followUps.length < 2) {
      followUps.push(
        { topicId: 'cl1', topicName: clusters[0]?.name || '主题1', note: '持续关注，每日跟踪进展' },
        { topicId: 'cl2', topicName: clusters[1]?.name || '主题2', note: '本周内重点督办' },
      );
    }

    const briefing: DailyBriefing = {
      date: dutyDate,
      dutyOfficer,
      totalComplaints: complaints.length,
      excludedCount,
      activeTopics,
      risingTopics,
      scatteredComplaints,
      followUps: followUps.slice(0, 4),
      remarks: '本日整体舆情平稳，升温议题主要集中在城市管理和民生领域。请相关部门关注TOP3议题进展，及时回应群众关切。明日重点跟进老旧小区改造和公交路线调整事项。',
      generatedAt: new Date(),
    };

    set({ briefing });
  },

  initialize: () => {
    const mockData = generateMockData();
    set({
      complaints: mockData.complaints,
      clusters: mockData.clusters,
    });
  },
}));
