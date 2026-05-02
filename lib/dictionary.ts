// Daily target word dictionary — 100 common Chinese 1-3 char words
// Covers: nature, food, emotion, action, abstract, modern life
// Curated for guessability — common enough that players have a chance

export const DICTIONARY: string[] = [
  // 1-char (basic concepts)
  "水", "火", "山", "海", "风", "雨", "云", "雪", "月", "星",
  "心", "梦", "爱", "光", "影", "门", "桥", "路", "家", "书",
  // 2-char (everyday)
  "苹果", "香蕉", "葡萄", "西瓜", "橘子",
  "咖啡", "牛奶", "面包", "米饭", "饺子",
  "电脑", "手机", "网络", "屏幕", "键盘",
  "汽车", "火车", "飞机", "自行车", "地铁",
  "学校", "教室", "图书馆", "操场", "宿舍",
  "工作", "项目", "会议", "假期", "周末",
  "音乐", "电影", "游戏", "运动", "旅行",
  "朋友", "家人", "同事", "邻居", "陌生人",
  "春天", "夏天", "秋天", "冬天", "黄昏",
  "快乐", "悲伤", "愤怒", "惊讶", "平静",
  "自由", "希望", "勇气", "信心", "好奇",
  // 3-char (slightly harder, idioms or compounds)
  "互联网", "人工智能", "程序员", "工程师", "创业者",
  "咖啡馆", "图书馆", "博物馆", "电影院", "游乐场",
  "马拉松", "羽毛球", "篮球场", "健身房", "瑜伽课",
  "巧克力", "冰淇淋", "草莓酱", "牛肉面", "宫保鸡丁",
];

// Hash-based daily target selector (deterministic, changes by date)
export function getTargetForDate(date: Date = new Date()): string {
  const dayKey = date.toISOString().slice(0, 10); // YYYY-MM-DD
  let hash = 0;
  for (let i = 0; i < dayKey.length; i++) {
    hash = ((hash << 5) - hash + dayKey.charCodeAt(i)) | 0;
  }
  const idx = Math.abs(hash) % DICTIONARY.length;
  return DICTIONARY[idx];
}
