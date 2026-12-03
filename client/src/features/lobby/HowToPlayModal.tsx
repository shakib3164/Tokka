import { Modal } from '../../components/Modal';
import { useT } from '../../i18n/translations';

export function HowToPlayModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const t = useT();
  return (
    <Modal open={open} title={t.howToPlayTitle} onClose={onClose}>
      <ol className="space-y-2.5 text-sm font-semibold list-decimal pl-5">
        <li>{t.rules1}</li>
        <li>{t.rules2}</li>
        <li>{t.rules3}</li>
        <li>{t.rules4}</li>
        <li>{t.rules5}</li>
      </ol>
    </Modal>
  );
}
