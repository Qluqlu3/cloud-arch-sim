import { Button, Dialog, Portal } from '@chakra-ui/react';
import type { ArchDocument } from '../engine/document';
import { ArchPreview } from './ArchPreview';
import styles from './PreviewDialog.module.css';

type Props = {
  open: boolean;
  onClose: () => void;
  title: string;
  /** 図の下に出す説明 */
  caption?: string;
  doc: ArchDocument;
  highlightIds?: ReadonlySet<string>;
};

/** 構成図を大きく見るダイアログ（ステップのゴールの図など） */
export function PreviewDialog({ open, onClose, title, caption, doc, highlightIds }: Props) {
  return (
    <Dialog.Root
      open={open}
      onOpenChange={(e) => {
        if (!e.open) onClose();
      }}
      placement='center'
      size='xl'
    >
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content>
            <Dialog.Header>
              <Dialog.Title>{title}</Dialog.Title>
            </Dialog.Header>
            <Dialog.Body>
              {open && (
                <ArchPreview doc={doc} highlightIds={highlightIds} height={440} label={title} />
              )}
              {caption && <p className={styles.caption}>{caption}</p>}
            </Dialog.Body>
            <Dialog.Footer>
              <Button variant='outline' colorPalette='gray' onClick={onClose}>
                閉じる
              </Button>
            </Dialog.Footer>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
}
