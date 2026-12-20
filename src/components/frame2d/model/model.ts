import type { FrameModel } from '../../../lib/structural/frame2d_engine';

export function cloneModel(m: FrameModel): FrameModel {
  return {
    ...m,
    nodes: m.nodes.map((n) => ({ ...n })),
    members: m.members.map((mem) => ({
      ...mem,
      pointLoads: mem.pointLoads ? mem.pointLoads.map((l) => ({ ...l })) : undefined,
      momentLoads: mem.momentLoads ? mem.momentLoads.map((l) => ({ ...l })) : undefined,
      distLoads: mem.distLoads ? mem.distLoads.map((l) => ({ ...l })) : undefined,
    })),
  };
}

export const BLANK_STARTER_MODEL: FrameModel = {
  id: 'custom_blank',
  titleFa: 'بوم خالی جدید (طراحی از صفر)',
  titleEn: 'Blank Canvas (Build from Zero)',
  descFa:
    'صفحه کاملاً خالی برای طراحی آزاد؛ از نوار ابزار بالا «عضو» یا «گره» را بزنید و مستقیم روی شبکه کلیک یا درگ کنید.',
  descEn:
    'Clean empty workspace: pick Member or Node above and click-drag directly on the grid to build your structure from scratch.',
  nodes: [],
  members: [],
};
