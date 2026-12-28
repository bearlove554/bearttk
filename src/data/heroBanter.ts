import type { FormationId } from './formations';
import type { HeroId } from './towerData';

export const HERO_BANTER: Record<HeroId, readonly string[]> = {
  laosi: ['压制火力，别让他们靠近！', '弹夹管够，全速倾泻！', '这波节奏稳了！'],
  yanxiong: ['想爬墙？吃我一发重霰！', '都给我退后三米！', '前排交给我扛着！'],
  laopeng: ['降温时间到，全体冷静~', '这冰碴子够劲吧？', '冻住，不许动！'],
  wangmengxin: ['瞄准要害，一枪入魂！', '精英头目交给我点名！', '别看我萌新，枪法可不软！'],
  xiaoshuo: ['烈焰烤尸，香不香？', '火墙拉满，寸步难行！', '温度再升高一点！'],
};

export type BanterSituation = 'boss' | 'combo' | 'lastStand';
const SITUATIONAL: Record<HeroId, Record<BanterSituation, string>> = {
  laosi: { boss: '集火大个儿，听我口令！', combo: '别换手，连杀正热！', lastStand: '防线告急！子弹打空也不退半步！' },
  yanxiong: { boss: '大块头，冲我来！', combo: '再来一排，打个全倒！', lastStand: '有我在，高楼绝不会倒！' },
  laopeng: { boss: '这么大，够雕座冰山了！', combo: '连杀滚雪球，越滚越大！', lastStand: '冰墙全开，撑住这最后一波！' },
  wangmengxin: { boss: '头目已锁定，点名啦！', combo: '萌新今天要破纪录！', lastStand: '绝不认输！全员瞄准破局！' },
  xiaoshuo: { boss: '大份的？那就开大火！', combo: '一串接一串，火别停！', lastStand: '破釜沉舟！把它们全烧成灰！' },
};

export const FORMATION_BANTER: Record<FormationId, { heroId: HeroId; line: string }> = {
  balanced: { heroId: 'laosi', line: '老司：恢复标准阵型，稳步推进！' },
  assault: { heroId: 'xiaoshuo', line: '小硕：全员狂攻！把火力拉到爆表！' },
  bastion: { heroId: 'yanxiong', line: '言熊：铁壁阵型展开，一只也别想靠近！' },
};

export function pickHeroBanter(heroId: HeroId, rng = Math.random, situation?: BanterSituation) {
  if (situation) return SITUATIONAL[heroId][situation];
  const lines = HERO_BANTER[heroId];
  return lines[Math.min(lines.length - 1, Math.floor(rng() * lines.length))];
}

export function pickFormationBanter(formationId: FormationId) {
  return FORMATION_BANTER[formationId];
}
