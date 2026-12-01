import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { TOKKA_VERSION } from '@tokka/shared';

function SmokeApp() {
  return <main>Tokka v{TOKKA_VERSION}</main>;
}

const root = document.getElementById('root');
if (root) {
  createRoot(root).render(
    <StrictMode>
      <SmokeApp />
    </StrictMode>,
  );
}
