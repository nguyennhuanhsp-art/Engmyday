export * from './types';
import type { LevelData, SkillKey } from './types';
import { LEVEL_1 } from './level1';
import { LEVEL_2 } from './level2';
import { LEVEL_3 } from './level3';
import { LEVEL_4 } from './level4';
import { LEVEL_5 } from './level5';
import { LEVEL_6 } from './level6';

export const SKILLS_META: {
  key: SkillKey;
  title: string;
  viTitle: string;
  desc: string;
  color: string;
  emoji: string;
}[] = [
  {
    key: 'listening',
    title: 'Listening',
    viTitle: 'Nghe hiểu',
    desc: 'Nghe giọng bản xứ & bắt ý chính',
    color: '#0ea5e9',
    emoji: '🎧',
  },
  {
    key: 'speaking',
    title: 'Speaking',
    viTitle: 'Luyện nói AI',
    desc: 'Phát âm & phản xạ có AI chấm lỗi',
    color: '#ec4899',
    emoji: '🎙️',
  },
  {
    key: 'reading',
    title: 'Reading',
    viTitle: 'Đọc hiểu',
    desc: 'Đọc đoạn văn & học từ vựng ngữ cảnh',
    color: '#f59e0b',
    emoji: '📖',
  },
  {
    key: 'writing',
    title: 'Writing',
    viTitle: 'Luyện viết AI',
    desc: 'Ghép câu & viết tự do có AI sửa lỗi',
    color: '#65a30d',
    emoji: '✍️',
  },
];

export const CURRICULUM: LevelData[] = [
  LEVEL_1,
  LEVEL_2,
  LEVEL_3,
  LEVEL_4,
  LEVEL_5,
  LEVEL_6,
];
