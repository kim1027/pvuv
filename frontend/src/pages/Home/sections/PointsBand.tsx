import type React from 'react';
import { Kicker } from '@/components/Card';

/**
 * 首页的「横带 + 清单」一节（设计稿 01 Home 的 #reports 与 #privacy，2026-12-07）：surface 底的整条横带，
 * 左边 kicker · H2 · 导语，右边一格格要点。两节只差文字、因同一个原因（版式）变化，所以排版只写这一份，各节只给内容。
 *
 * @param id 锚点
 * @param kicker 等宽小标题
 * @param title H2（写成人会问的问题）
 * @param intro 导语（一段或几段，可带链接）
 * @param points 右边的要点：`key` 给 React，`content` 是画出来的内容（可带加粗）
 */
const PointsBand: React.FC<{
  id: string;
  kicker: string;
  title: string;
  intro: React.ReactNode;
  points: ReadonlyArray<{ key: string; content: React.ReactNode }>;
}> = ({
  id,
  kicker,
  title,
  intro,
  points,
}) => (
  <section id={id} className="border-y border-line bg-surface">
    <div className="mx-auto flex max-w-[1200px] flex-wrap items-start gap-10 px-6 py-16">
      <div className="flex min-w-0 flex-[1_1_380px] flex-col gap-3">
        <Kicker>{kicker}</Kicker>
        <h2 className="m-0 font-display text-[34px] font-bold tracking-[-0.02em] text-ink">{title}</h2>
        {intro}
      </div>
      <ul className="m-0 grid min-w-0 flex-[1_1_420px] list-none grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-3.5 p-0 text-sm leading-normal">
        {points.map((point) => (
          <li key={point.key} className="rounded-btn border border-raised p-4">
            {point.content}
          </li>
        ))}
      </ul>
    </div>
  </section>
);

export default PointsBand;
