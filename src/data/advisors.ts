const supply = '战地热汤和补给送达！辛苦啦指挥官～';
const fever = '连杀狂热！五雄火力全开，金币收益暴涨！';

export const broadcasts = {
  incoming: { portrait: 'dragon_alert', message: '警告！高危首领接近防线，注意留好集火技能！' },
  enrage: { portrait: 'dragon_alert', message: '首领进入狂暴状态！全体火力压制！' },
  critical: { portrait: 'dragon_worried', message: '城墙告急！快加固集装箱或释放范围技能清场！' },
  aegis: { portrait: 'dragon_excited', message: '护盾撑住了！趁这 4 秒全力反击，守住高楼！' },
  combo50: { portrait: 'dragon_excited', message: fever },
  combo100: { portrait: 'dragon_excited', message: fever },
  clear: { portrait: 'whale_excited', message: supply },
  crate: { portrait: 'whale_excited', message: supply },
  daily: { portrait: 'whale_happy', message: supply },
  offline: { portrait: 'whale_happy', message: supply },
};

export type Broadcast = keyof typeof broadcasts;
export type Notice = { event: Broadcast; expiresAt: number };

export function scheduleNotice(queue: Notice[], event: Broadcast, now: number) {
  const active = queue.filter(notice => notice.expiresAt > now);
  const urgent = event === 'aegis' || event === 'enrage' || event === 'critical' || event === 'incoming';
  const previous = urgent ? undefined : active[0];
  const next = { event, expiresAt: (previous?.expiresAt ?? now) + 3600 };
  return previous ? [previous, next] : [next];
}
