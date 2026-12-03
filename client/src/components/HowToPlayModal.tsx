import { RotateCcw } from 'lucide-react';
import { Button } from './Button';
import { Modal } from './Modal';
import { useT } from '../i18n/translations';
import { useTutorialT } from '../i18n/tutorialTranslations';
import { useTutorialStore } from '../stores/tutorialStore';

export function HowToPlayModal({
  open,
  onClose,
  allowTutorialReplay = false,
}: {
  open: boolean;
  onClose: () => void;
  allowTutorialReplay?: boolean;
}) {
  const t = useT();
  const tt = useTutorialT();
  const completed = useTutorialStore((s) => s.completed);
  const resetTutorial = useTutorialStore((s) => s.resetTutorial);

  const handleReplay = () => {
    resetTutorial();
    onClose();
  };

  return (
    <Modal open={open} title={t.howToPlayTitle} onClose={onClose}>
      <ol className="space-y-2.5 text-sm font-semibold list-decimal pl-5">
        <li>{t.rules1}</li>
        <li>{t.rules2}</li>
        <li>{t.rules3}</li>
        <li>{t.rules4}</li>
        <li>{t.rules5}</li>
      </ol>
      {allowTutorialReplay && completed && (
        <div className="mt-4 pt-3 border-t-2 border-ink/15 flex justify-end">
          <Button variant="secondary" size="sm" onClick={handleReplay}>
            <RotateCcw className="w-4 h-4" />
            {tt.replayBtn}
          </Button>
        </div>
      )}
    </Modal>
  );
}
