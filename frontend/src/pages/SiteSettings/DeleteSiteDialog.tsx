import type React from 'react';
import { FormattedMessage, type MessageDescriptor } from 'react-intl';
import { Button } from '@/components/Button';
import { Dialog } from '@/components/Dialog';

/**
 * 删除确认里「之后会怎样」的三行（语言包 `sites.delete.*`）与弹窗的设计稿屏号。
 * 屏号是设计稿编号、不是文案，不进语言包（`Dialog` 的 `label` 同时写进 `data-screen-label`）。
 */
class DeleteSiteContent {
  static readonly SCREEN = '05d Delete — confirm';

  static readonly ROWS: ReadonlyArray<{ key: string; title: MessageDescriptor; text: MessageDescriptor }> = [
    { key: 'collection', title: { id: 'sites.delete.collection' }, text: { id: 'sites.delete.collection.text' } },
    { key: 'dashboard', title: { id: 'sites.delete.dashboard' }, text: { id: 'sites.delete.dashboard.text' } },
    { key: 'stored', title: { id: 'sites.delete.stored' }, text: { id: 'sites.delete.stored.text' } },
  ];
}

/**
 * 删除站点的确认（设计稿 05d / 05e）：列清之后会怎样，确认按钮用 ink（不可逆操作不用主色）。
 *
 * 「Stored visits」那一行是 2026-12-02 的决定：事件留在按月分区的表里随保留期过期，不当场删（大表删除很慢）。
 */
const DeleteSiteDialog: React.FC<{ siteName: string; deleting: boolean; onCancel: () => void; onConfirm: () => void }> = ({
  siteName,
  deleting,
  onCancel,
  onConfirm,
}) => {
  const rows = DeleteSiteContent.ROWS;
  return (
    <Dialog label={DeleteSiteContent.SCREEN} onClose={onCancel} width={480} locked={deleting}>
      <h2 className="m-0 font-display text-[22px] font-bold">
        <FormattedMessage id="sites.delete.title" values={{ name: siteName }} />
      </h2>
      <div className="flex flex-col rounded-btn border border-line2 text-body">
        {rows.map((row, i) => (
          <div key={row.key} className={`flex gap-3 px-3.5 py-3 text-[13px] ${i < rows.length - 1 ? 'border-b border-line2' : ''}`}>
            <span className="min-w-24 font-semibold text-ink">
              <FormattedMessage {...row.title} />
            </span>
            <span>
              <FormattedMessage {...row.text} />
            </span>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap justify-end gap-2.5">
        <Button kind="ghost" onClick={onCancel} disabled={deleting}>
          <FormattedMessage id="sites.delete.keep" />
        </Button>
        <Button kind="ink" onClick={onConfirm} busy={deleting}>
          <FormattedMessage id={deleting ? 'sites.delete.deleting' : 'sites.delete.confirm'} />
        </Button>
      </div>
    </Dialog>
  );
};

export default DeleteSiteDialog;
