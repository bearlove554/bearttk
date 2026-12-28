export type HotkeyCategory = 'combat' | 'tactics' | 'system';

export interface HotkeyEntry {
  key: string;
  label: string;
  category: HotkeyCategory;
}

export const HOTKEY_CATEGORY_LABELS: Record<HotkeyCategory, string> = {
  combat: '⚔️ 战斗爆发',
  tactics: '🧠 战术指挥',
  system: '⚙️ 快捷托管与系统',
};

export const KEYBOARD_SHORTCUTS: readonly HotkeyEntry[] = [
  { key: '1/2/3', label: '主动技能', category: 'combat' },
  { key: 'Q/W/E', label: '英雄大招', category: 'combat' },
  { key: 'R', label: '五雄合击 · 能量满时释放', category: 'combat' },
  { key: 'A', label: '一键全爆发 · 依次施放全部就绪增益、技能与合击', category: 'combat' },
  { key: 'T', label: '小队索敌 · 前排 → 首领 → 防空', category: 'tactics' },
  { key: 'F', label: '战术阵型 · 均衡 → 狂攻 → 铁壁', category: 'tactics' },
  { key: 'X', label: '智能战术 · 一键切至当前波次推荐阵型与索敌', category: 'tactics' },
  { key: 'Space', label: '倍速切换 · 1× → 2× → 3×', category: 'tactics' },
  { key: 'P', label: '暂停切换 · 暂停或继续当前战斗', category: 'tactics' },
  { key: 'G', label: '一键均升 · 强化当前最划算干员', category: 'system' },
  { key: 'H', label: '战力拉满 · 收菜/集结/宝石/换装/强化', category: 'system' },
  { key: 'D', label: '一键日课 · 补给/免费转盘/黑市金币', category: 'system' },
  { key: 'C/V', label: '外观切换 · 轮换战地主题与高楼涂装', category: 'system' },
  { key: 'M', label: '静音切换 · 快速开关音效', category: 'system' },
  { key: 'S', label: '立即存档 · 手动写入本地缓存', category: 'system' },
  { key: 'Esc', label: '关闭弹窗 · 退出试炼或关闭浮层', category: 'system' },
];

export function getHotkeysByCategory(category: HotkeyCategory): HotkeyEntry[] {
  return KEYBOARD_SHORTCUTS.filter(entry => entry.category === category);
}
