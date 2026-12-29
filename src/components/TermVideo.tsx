import { useEffect, useRef } from 'react';
import type { Term } from '@/schema/term';

function assetUrl(path: string) {
  return `${import.meta.env.BASE_URL}${path}`;
}

function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/**
 * 词条卡片短片预览：默认静止（封面图），鼠标悬浮时静音自动播放，
 * 移开暂停。点击卡片打开详情后由 DialogTermVideo 有声播放。
 */
export function CardTermVideo({ term, locale }: { term: Term; locale: 'zh' | 'en' }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  if (!term.video) return null;

  const playPreview = () => {
    const video = videoRef.current;
    if (!video || prefersReducedMotion()) return;
    video.muted = true;
    void Promise.resolve(video.play()).catch(() => {});
  };
  const stopPreview = () => {
    videoRef.current?.pause();
  };

  return (
    <video
      ref={videoRef}
      className="aspect-video w-full bg-black object-cover"
      muted
      loop
      playsInline
      preload="none"
      poster={term.videoPoster ? assetUrl(term.videoPoster) : undefined}
      src={assetUrl(term.video)}
      onMouseEnter={playPreview}
      onMouseLeave={stopPreview}
      onFocus={playPreview}
      onBlur={stopPreview}
      aria-label={
        locale === 'zh'
          ? `${term.zh}概念短片预览，悬浮静音播放，点击查看有声版`
          : `${term.en} concept film preview, hover to play muted, click for sound`
      }
    />
  );
}

/**
 * 详情弹窗短片：点开查看时自动有声播放（浏览器拦截有声自动播放时
 * 降级为静音播放，用户可通过原生控件取消静音）。
 */
export function DialogTermVideo({ term, locale }: { term: Term; locale: 'zh' | 'en' }) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || prefersReducedMotion()) return;
    video.muted = false;
    Promise.resolve(video.play()).catch(() => {
      video.muted = true;
      void Promise.resolve(video.play()).catch(() => {});
    });
  }, [term.slug]);

  if (!term.video) return null;

  return (
    <figure className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-black">
      <video
        ref={videoRef}
        className="aspect-video w-full"
        controls
        playsInline
        preload="auto"
        poster={term.videoPoster ? assetUrl(term.videoPoster) : undefined}
        src={assetUrl(term.video)}
        aria-label={
          locale === 'zh'
            ? `${term.zh}概念解释短片`
            : `${term.en} concept film (Chinese narration)`
        }
      />
      <figcaption className="flex items-center justify-between px-4 py-2.5 text-[11px] font-medium text-[var(--ink-secondary)]">
        <span>{locale === 'zh' ? '概念短片 · 像素风' : 'Concept film · pixel art'}</span>
        <span>{locale === 'zh' ? '中文旁白' : 'Chinese narration'}</span>
      </figcaption>
    </figure>
  );
}
