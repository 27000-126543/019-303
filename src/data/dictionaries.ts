import type { Platform } from '@/types';

export const DISTRICTS: string[] = [
  '城东区',
  '城西区',
  '南湖区',
  '北湖区',
  '高新区',
  '经开区',
];

export const STREETS_BY_DISTRICT: Record<string, string[]> = {
  城东区: ['东风路街道', '朝阳街道', '建设街道', '和平街道'],
  城西区: ['新华街道', '人民街道', '解放街道', '胜利街道'],
  南湖区: ['南湖街道', '滨江街道', '东湖街道', '西湖街道'],
  北湖区: ['北湖街道', '北城街道', '西城街道', '南城街道'],
  高新区: ['科技园街道', '创业路街道', '创新大道街道', '产业园街道'],
  经开区: ['开发区街道', '工业园街道', '保税区街道', '物流园街道'],
};

export const DEPARTMENTS: string[] = [
  '住建局',
  '交通局',
  '教育局',
  '环保局',
  '水务局',
  '公安局',
  '卫健委',
  '城管局',
  '市场监管局',
  '人社局',
  '信访局',
  '民政局',
  '财政局',
  '商务局',
  '文旅局',
];

export const PLATFORM_MAP: Record<Platform, { name: string; color: string }> = {
  hotline: { name: '12345政务热线', color: 'bg-blue-500' },
  message_board: { name: '政务留言板', color: 'bg-green-500' },
  douyin: { name: '抖音', color: 'bg-black' },
  kuaishou: { name: '快手', color: 'bg-orange-500' },
  forum: { name: '市民心声论坛', color: 'bg-purple-500' },
};

export const URGENCY_CONFIG: Record<string, { label: string; bg: string; text: string; border: string }> = {
  normal: { label: '一般', bg: 'bg-slate-100', text: 'text-slate-700', border: 'border-slate-400' },
  attention: { label: '关注', bg: 'bg-amber-100', text: 'text-amber-700', border: 'border-amber-500' },
  urgent: { label: '紧急', bg: 'bg-orange-100', text: 'text-orange-700', border: 'border-orange-500' },
  critical: { label: '特急', bg: 'bg-red-100', text: 'text-red-700', border: 'border-red-500' },
};

export const RESPONSE_TEMPLATES: Record<string, string> = {
  正面回应型: '尊敬的市民朋友，您好！感谢您对我市工作的关心与支持。您反映的情况已收悉，我们高度重视，目前相关工作正在有序推进。我市始终坚持以人民为中心的发展思想，持续改善民生福祉，各项工作取得了积极成效。欢迎您继续监督我们的工作，多提宝贵意见建议。',
  调查核实型: '尊敬的市民朋友，您好！您反映的问题我们已高度关注，第一时间责成相关部门开展调查核实工作。目前正在按程序进行中，待核实清楚后将及时向社会公布相关情况。请您耐心等待，感谢您的理解与支持。',
  承诺解决型: '尊敬的市民朋友，您好！针对您反映的问题，我们已联合相关部门召开专题会议研究部署，明确了责任单位、整改措施和完成时限。我们承诺将在X个工作日内完成整改并反馈结果，切实维护好市民群众的合法权益。感谢您的监督！',
};
