import { Modal } from '../../components/Modal';

export function HowToPlayModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Modal open={open} title="How to Play Tokka" onClose={onClose}>
      <ol className="space-y-2.5 text-sm font-semibold list-decimal pl-5">
        <li>
          <strong>1 Victim</strong> sits blindfolded on the wooden stool in the courtyard while <strong>2–7 Attackers</strong> line up behind them.
        </li>
        <li>
          Attackers wait for <span className="font-display font-bold text-slap-red">3... 2... 1... SLAP!</span> Pressing early locks you out for that round!
        </li>
        <li>
          The fastest Attacker dashes in for an exaggerated <strong>open-hand slap</strong> and scrambles back into line.
        </li>
        <li>
          The Victim turns around and has <strong>15 seconds</strong> to guess who slapped them while Attackers bluff with emotes.
        </li>
        <li>
          <strong>Right guess:</strong> +1 to Victim and they swap roles! <strong>Wrong guess:</strong> +1 to the Slapper and Victim stays on the stool.
        </li>
      </ol>
    </Modal>
  );
}
