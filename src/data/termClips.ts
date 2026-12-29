/// <reference types="vite/client" />

/** 词条配套概念示范短片元数据 */
export interface TermClip {
  readonly slug: string;
  readonly src: string;
  readonly poster: string;
  readonly durationSec: number;
  readonly durationLabel: string;
  readonly titleZh: string;
  readonly titleEn: string;
  readonly captionZh: string;
  readonly captionEn: string;
}

const RAW_BASE_URL = import.meta.env.BASE_URL ?? './';
const CLIPS_BASE_URL = `${RAW_BASE_URL.endsWith('/') ? RAW_BASE_URL : `${RAW_BASE_URL}/`}media/clips/`;

/** 3 部纯名词概念示范短片（从原微电影中提取故事段并压缩至 720p H.264） */
export const TERM_CLIPS: readonly TermClip[] = [
  {
    slug: 'coyote-time',
    src: `${CLIPS_BASE_URL}coyote-time.mp4`,
    poster: `${CLIPS_BASE_URL}coyote-time.jpg`,
    durationSec: 21,
    durationLabel: '0:21',
    titleZh: '等你 120 毫秒',
    titleEn: 'Waiting 120ms for You',
    captionZh:
      '断崖边缘晚按一步失足坠落，倒带同一次按键并开启 120ms 宽限期后，角色凌空跃过悬崖。',
    captionEn:
      'Miss a ledge jump by a split second, then rewind the exact same press with a 120ms grace window to clear the gap.',
  },
  {
    slug: 'match-cut',
    src: `${CLIPS_BASE_URL}match-cut.mp4`,
    poster: `${CLIPS_BASE_URL}match-cut.jpg`,
    durationSec: 11,
    durationLabel: '0:11',
    titleZh: '把月亮剪进咖啡',
    titleEn: 'Cutting the Moon into Coffee',
    captionZh:
      '满月、咖啡杯、黑胶唱片与夜空摩天轮借圆形轮廓与旋转轨迹无缝串联。',
    captionEn:
      'Full moon, coffee cup, vinyl record, and glowing Ferris wheel connect seamlessly through matching circular silhouettes and rotation.',
  },
  {
    slug: 'decoy-effect',
    src: `${CLIPS_BASE_URL}decoy-effect.mp4`,
    poster: `${CLIPS_BASE_URL}decoy-effect.jpg`,
    durationSec: 17,
    durationLabel: '0:17',
    titleZh: '第三球免费吗',
    titleEn: 'Is the Third Scoop Free?',
    captionZh:
      '加入同价 18 元的两球中杯作诱饵后三球显得更划算；撤掉诱饵，选择立刻回到一球。',
    captionEn:
      'Adding a same-price two-scoop decoy makes three scoops feel like a steal; remove the decoy and the choice snaps back to one.',
  },
];

export const TERM_CLIP_BY_SLUG: ReadonlyMap<string, TermClip> = new Map(
  TERM_CLIPS.map((clip) => [clip.slug, clip]),
);

/** 按词条 slug 获取概念示范短片元数据 */
export function getTermClip(slug: string): TermClip | undefined {
  return TERM_CLIP_BY_SLUG.get(slug);
}

/** 判断词条是否配有概念示范短片 */
export function hasTermClip(slug: string): boolean {
  return TERM_CLIP_BY_SLUG.has(slug);
}
