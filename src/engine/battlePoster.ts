import { careerSummary, getCareerHighlightBadge, getCommanderRank, getEquippedTitle } from '@/data/careerProfile';
import { computeAccountScore } from '@/data/accountScore';
import { getCollectionMastery } from '@/data/collectionMastery';
import { DPS_TRIAL_DURATION_SEC } from '@/data/dpsTrial';
import { localDateKey } from '@/data/eventsAndAchievements';
import { getGemResonance } from '@/data/gems';
import { CHALLENGE_MEDALS } from '@/data/medals';
import type { Progress } from './save';

export const POSTER_BRAND_HEADER = '五雄末日高楼 · 无限大考验 v8.0';

function count(value: number) {
  return Number.isFinite(value) && value > 0 ? Math.floor(value).toLocaleString('zh-CN') : '0';
}

export function buildPosterRows(stats: Progress) {
  const summary = careerSummary(stats);
  return [
    { label: '最高防区', value: summary.stage },
    { label: '无尽纪录', value: `${count(stats.bestEndlessWave)} 波` },
    { label: `${DPS_TRIAL_DURATION_SEC}秒靶场最高伤`, value: count(stats.bestTrialDamage) },
    { label: '最高连杀', value: count(stats.maxComboRecord) },
    { label: '累计击杀', value: count(stats.totalKills) },
    { label: '首领击杀', value: count(stats.bossKills) },
    { label: '图鉴收藏度', value: `${getCollectionMastery(stats).percent}%` },
    { label: '成就进度', value: summary.achievements },
    { label: '军功勋章', value: `${count(stats.prestigeMedals)} 枚` },
    { label: '荣誉挑战勋章', value: `${stats.claimedMedals?.length ?? 0}/${CHALLENGE_MEDALS.length}` },
  ];
}

function drawSkyline(ctx: CanvasRenderingContext2D) {
  const glow = ctx.createRadialGradient(569, 166, 50, 569, 166, 209);
  glow.addColorStop(0, '#ff805d55');
  glow.addColorStop(1, '#ff805d00');
  ctx.fillStyle = glow;
  ctx.fillRect(360, 0, 360, 300);
  ctx.save();
  ctx.beginPath();
  ctx.arc(569, 166, 78, 0, Math.PI * 2);
  ctx.clip();
  const sun = ctx.createLinearGradient(0, 88, 0, 244);
  sun.addColorStop(0, '#ffdf85');
  sun.addColorStop(1, '#ff446d');
  ctx.fillStyle = sun;
  ctx.fillRect(490, 88, 158, 61);
  for (let top = 151; top < 244; top += 12) ctx.fillRect(490, top, 158, 9);
  ctx.restore();

  const towers = [[385, 253, 45], [426, 213, 43], [466, 233, 51], [510, 165, 59],
    [566, 205, 38], [600, 184, 44], [640, 227, 38], [673, 153, 47]];
  for (const [left, top, width] of towers) {
    ctx.fillStyle = '#091526';
    ctx.fillRect(left, top, width, 290 - top);
    ctx.fillRect(left + 9, top - 9, width - 22, 10);
    ctx.fillRect(left + 16, top - 32, 3, 26);
    ctx.fillStyle = '#ff786d';
    ctx.fillRect(left + 15, top - 34, 5, 4);
    ctx.fillStyle = '#23516a';
    ctx.fillRect(left, top, 3, 290 - top);
    for (let column = left + 8; column < left + width - 5; column += 10) {
      for (let row = top + 10; row < 284; row += 14) {
        const light = (column * 3 + row) % 13;
        ctx.fillStyle = light === 0 ? '#ffc674' : light < 4 ? '#48c6d0' : '#18324a';
        ctx.fillRect(column, row, 5, 7);
      }
    }
  }
}

export function renderBattlePosterCanvas(stats: Progress): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 720;
  canvas.height = 1040;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('无法创建战报画布');
  const sky = ctx.createLinearGradient(0, 0, 0, canvas.height);
  sky.addColorStop(0, '#142745');
  sky.addColorStop(0.28, '#091526');
  sky.addColorStop(1, '#050c18');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#79e7ff0a';
  for (let left = 0; left < 720; left += 40) ctx.fillRect(left, 0, 1, 1040);
  for (let top = 0; top < 1040; top += 40) ctx.fillRect(0, top, 720, 1);
  drawSkyline(ctx);

  const cyan = '#6df6e3';
  const gold = '#ffda84';
  const text = (value: string, left: number, baseline: number, size: number, color: string, maxWidth: number) => {
    ctx.font = `bold ${size}px "Segoe UI", "Microsoft YaHei", "PingFang SC", sans-serif`;
    ctx.fillStyle = color;
    ctx.fillText(value, left, baseline, maxWidth);
  };
  ctx.fillStyle = cyan;
  ctx.fillRect(40, 42, 6, 26);
  text(POSTER_BRAND_HEADER, 60, 65, 25, cyan, 455);
  text(localDateKey(), 536, 64, 22, '#c6d8ec', 144);
  text('指挥官战报', 38, 152, 62, '#f5fbff', 370);
  const title = getEquippedTitle(stats);
  const rank = getCommanderRank(stats).rank;
  const highlight = getCareerHighlightBadge(stats);
  ctx.fillStyle = '#ffda841a';
  ctx.fillRect(40, 184, 136, 48);
  ctx.strokeStyle = '#ffda8499';
  ctx.strokeRect(40.5, 184.5, 135, 47);
  text(rank, 56, 217, 26, gold, 104);
  text(`${title.icon} ${title.name}`, 194, 217, 25, '#dffbff', 210);
  text(highlight, 40, 264, 21, '#9bf5e6', 380);
  ctx.fillStyle = cyan;
  ctx.fillRect(40, 290, 640, 3);

  buildPosterRows(stats).forEach(({ label, value }, index) => {
    const left = 40 + index % 2 * 327;
    const top = 314 + Math.floor(index / 2) * 126;
    const accent = index >= 8 ? gold : cyan;
    ctx.fillStyle = index >= 8 ? '#211f27' : '#102238';
    ctx.fillRect(left, top, 313, 112);
    ctx.strokeStyle = accent + '40';
    ctx.strokeRect(left + 0.5, top + 0.5, 312, 111);
    ctx.fillStyle = accent;
    ctx.fillRect(left, top + 18, 4, 23);
    text(label, left + 22, top + 38, 22, accent, 269);
    text(value, left + 22, top + 89, 39, '#f5fbff', 269);
  });
  const gemRes = getGemResonance(stats.equippedGems);
  ctx.textAlign = 'center';
  text(`综合评分 ${count(computeAccountScore(stats))} · 峰值秒伤 ${count(stats.peakDpsRecord)} · ${gemRes.tier > 0 ? `💎 ${gemRes.name}` : `宝石 ${gemRes.socketedCount}/5`}`,
    360, 962, 19, '#9bf5e6', 640);
  ctx.fillStyle = '#31536b';
  ctx.fillRect(40, 992, 173, 2);
  ctx.fillRect(507, 992, 173, 2);
  text('五雄集结 · 坚守到底', 360, 1001, 24, '#9cbace', 260);
  return canvas;
}

export function downloadBattlePoster(stats: Progress) {
  const link = document.createElement('a');
  link.download = '五雄末日高楼_战报.png';
  link.href = renderBattlePosterCanvas(stats).toDataURL('image/png');
  link.click();
}
