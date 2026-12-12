import type { FitViewOptions } from '@xyflow/react';

/**
 * 左上に重ねるパネル（幅 panelWidth px）に隠れないよう、左側の余白を広げた「全体を表示」の設定。
 * ノードが少ないときに拡大しすぎないよう、倍率は等倍までにする。
 */
export function fitBesidePanel(panelWidth: number): FitViewOptions {
  return {
    padding: { top: '32px', right: '32px', bottom: '32px', left: `${panelWidth + 36}px` },
    maxZoom: 1,
  };
}
