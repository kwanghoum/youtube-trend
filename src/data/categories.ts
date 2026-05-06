export interface CategorySeed {
  name: string;
  seeds: string[];
}

export const CATEGORIES: CategorySeed[] = [
  { name: 'AI', seeds: ['AI tools', 'ChatGPT', 'Claude', 'AI agent', 'Cursor AI'] },
  { name: '개발', seeds: ['programming', 'web development', 'React', 'Python', 'coding'] },
  { name: '생산성', seeds: ['productivity', 'notion', 'workflow', 'automation'] },
  { name: '주식', seeds: ['stock market', 'investing', 'nasdaq', 'earnings'] },
  { name: '자기계발', seeds: ['self improvement', 'habits', 'motivation'] },
  { name: '운동', seeds: ['fitness', 'workout', 'diet'] },
  { name: '여행', seeds: ['travel', 'Japan travel', 'Korea travel'] },
  { name: '쇼츠/밈', seeds: ['shorts', 'meme', 'viral'] },
];
