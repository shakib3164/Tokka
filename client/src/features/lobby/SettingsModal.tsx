import { Button } from '../../components/Button';
import { Modal } from '../../components/Modal';
import { VolumeControl } from '../../components/VolumeControl';
import { audioEngine } from '../../services/audio';

export function SettingsModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Modal open={open} title="Audio Settings" onClose={onClose}>
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <span className="font-display font-bold">Master Volume</span>
          <VolumeControl service={audioEngine} />
        </div>
        <Button
          variant="primary"
          className="w-full"
          onClick={() => {
            audioEngine.unlock();
            audioEngine.play('slap_smack');
          }}
        >
          Test Slap SFX
        </Button>
      </div>
    </Modal>
  );
}
