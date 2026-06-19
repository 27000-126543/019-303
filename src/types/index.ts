export type Platform = 'hotline' | 'message_board' | 'douyin' | 'kuaishou' | 'forum';

export type Sentiment = 'positive' | 'neutral' | 'negative';

export type UrgencyLevel = 'normal' | 'attention' | 'urgent' | 'critical';

export type ActiveTab = 'ingestion' | 'cluster' | 'judgment';

export interface Complaint {
  id: string;
  platform: Platform;
  platformName: string;
  content: string;
  publishTime: Date;
  district: string;
  street: string;
  sentiment: Sentiment;
  sentimentScore: number;
  interactions: {
    likes: number;
    comments: number;
    shares: number;
    views?: number;
  };
  author: string;
  isExcluded: boolean;
  excludeReason?: 'ad' | 'spam' | 'irrelevant';
  clusterId?: string;
  keywords: string[];
}

export interface TopicCluster {
  id: string;
  name: string;
  category: 'livelihood' | 'traffic' | 'education' | 'environment' | 'housing' | 'other';
  newCount: number;
  totalCount: number;
  spreadSpeed: number;
  spreadTrend: 'rising' | 'stable' | 'falling';
  streetsInvolved: string[];
  districtInvolved: string[];
  urgencyLevel: UrgencyLevel;
  representativePosts: string[];
  hotWords: string[];
  hourlyTrend: number[];
  judgment?: TopicJudgment;
}

export interface TopicJudgment {
  clusterId: string;
  urgencyLevel: UrgencyLevel;
  responsibleDepts: string[];
  suggestedResponse: string;
  handlingAdvice: string;
  judgeName: string;
  judgeTime: Date;
}

export interface FilterCriteria {
  timeRange: '1h' | '6h' | '12h' | '24h' | 'custom';
  customStart?: Date;
  customEnd?: Date;
  districts: string[];
  platforms: Platform[];
  sentiment: Sentiment[];
  keyword: string;
  minInteractions: number;
  showExcluded: boolean;
}

export interface DailyBriefing {
  date: Date;
  dutyOfficer: string;
  totalComplaints: number;
  excludedCount: number;
  activeTopics: number;
  risingTopics: TopicCluster[];
  scatteredComplaints: { category: string; count: number }[];
  followUps: { topicId: string; topicName: string; note: string }[];
  remarks: string;
  generatedAt: Date;
}

export interface AppState {
  activeTab: ActiveTab;
  dutyDate: Date;
  dutyOfficer: string;
  selectedClusterId: string | null;
  selectedComplaintId: string | null;
  showComplaintDrawer: boolean;
  showBriefingModal: boolean;
  complaints: Complaint[];
  clusters: TopicCluster[];
  judgments: Record<string, TopicJudgment>;
  briefing: DailyBriefing | null;
  filterCriteria: FilterCriteria;

  setActiveTab: (tab: ActiveTab) => void;
  setDutyDate: (date: Date) => void;
  setSelectedClusterId: (id: string | null) => void;
  setSelectedComplaintId: (id: string | null) => void;
  setShowComplaintDrawer: (show: boolean) => void;
  setShowBriefingModal: (show: boolean) => void;
  saveJudgment: (clusterId: string, judgment: Omit<TopicJudgment, 'clusterId' | 'judgeName' | 'judgeTime'>) => void;
  setFilterCriteria: (criteria: Partial<FilterCriteria>) => void;
  generateBriefing: () => void;
  initialize: () => void;
}
