import { useEffect } from 'react';
import { useCanvasStore } from '../store/canvasStore';
import { toaster } from '../ui/toaster';

/**
 * キャンバスストアの notify() をトーストで出す。
 * 通知を出すのはキャンバスのある画面だけなので、ここで購読する（Toaster 側で購読すると、ホーム画面でもキャンバスストアと xyflow を読み込んでしまう）
 */
export function useNoticeToasts() {
  useEffect(
    () =>
      useCanvasStore.subscribe((s, prev) => {
        if (!s.notice || s.notice === prev.notice) return;
        // 以前の通知と同じく、常に最新の 1 件だけを出す
        toaster.dismiss();
        toaster.create({
          id: `notice-${s.notice.id}`,
          title: s.notice.text,
          type: s.notice.tone === 'error' ? 'error' : 'info',
          closable: true,
        });
      }),
    [],
  );
}
