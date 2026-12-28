export const WEATHER_DEFS = [
  {
    id: 'clear',
    name: '晴朗夜空',
    icon: '🌙',
    description: '视野清晰，全队标准作战',
    damageMult: 1,
    knockbackMult: 1,
    cooldownScale: 1,
  },
  {
    id: 'acid-rain',
    name: '酸雨侵袭',
    icon: '🌧️',
    description: '酸雨腐蚀尸群 · 全队伤害 +8%',
    damageMult: 1.08,
    knockbackMult: 1,
    cooldownScale: 1,
  },
  {
    id: 'thunderstorm',
    name: '雷暴电磁',
    icon: '⛈️',
    description: '电磁过载充能 · 技能冷却 -10%',
    damageMult: 1,
    knockbackMult: 1,
    cooldownScale: 0.9,
  },
  {
    id: 'frost-mist',
    name: '寒霜浓雾',
    icon: '❄️',
    description: '寒雾冻滑尸群 · 全队击退 +15%',
    damageMult: 1,
    knockbackMult: 1.15,
    cooldownScale: 1,
  },
] as const;

export type WeatherDef = typeof WEATHER_DEFS[number];
export type WeatherId = WeatherDef['id'];

export function getStageWeather(stageIndex: number, endlessWave = 0, trialActive = false): WeatherDef {
  if (trialActive) return WEATHER_DEFS[0];
  if (endlessWave > 0) {
    return WEATHER_DEFS[(Math.floor((endlessWave - 1) / 2)) % WEATHER_DEFS.length];
  }
  const safeStage = Math.max(0, Math.floor(stageIndex));
  return WEATHER_DEFS[safeStage % WEATHER_DEFS.length];
}

export function getNextStageWeather(stageIndex: number, endlessWave = 0, trialActive = false): WeatherDef {
  if (trialActive) return WEATHER_DEFS[0];
  if (endlessWave > 0) {
    const curBlock = Math.floor((Math.max(1, Math.floor(endlessWave)) - 1) / 2);
    return WEATHER_DEFS[(curBlock + 1) % WEATHER_DEFS.length];
  }
  const safeStage = Math.max(0, Math.floor(stageIndex));
  return WEATHER_DEFS[(safeStage + 1) % WEATHER_DEFS.length];
}

const WEATHER_TIPS: Record<WeatherId, string> = {
  clear: '标准作战环境，按波次自由切换狂攻或铁壁阵型',
  'acid-rain': '趁 +8% 易伤红利切狂攻阵型，配合齐射快速清波',
  thunderstorm: '技能冷却 -10%，频繁释放连锁闪电与一键齐射收益最高',
  'frost-mist': '击退 +15%，配合言熊重霰与老彭减速可轻松风筝尸潮',
};

export function getWeatherTacticalTip(id: WeatherId): string {
  return WEATHER_TIPS[id];
}
