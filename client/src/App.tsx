import { Heart } from 'lucide-react';
import { useState } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { ActionButton } from './components/ActionButton';
import { ConfirmDialog } from './components/ConfirmDialog';
import { LoginPrompt } from './components/LoginPrompt';
import { TagChip } from './components/TagChip';
import { ThemeToggle } from './components/ThemeToggle';
import { UserAvatar } from './components/UserAvatar';
import { Button } from './components/ui/button';
import { ToastProvider } from './components/ui/toast';

export function App() {
  const [prompt, setPrompt] = useState(false);
  const [confirm, setConfirm] = useState(false);
  return (
    <BrowserRouter>
      <ToastProvider>
        <div className="flex flex-col items-start gap-3 p-6">
          <UserAvatar name="Ari El" />
          <ActionButton icon={<Heart />} label="Suka" count={3} variant="solid" onClick={() => { }} />
          <TagChip tag="IF" selected />
          <ThemeToggle showLabel />
          <Button onClick={() => setPrompt(true)}>LoginPrompt</Button>
          <Button variant="outline" onClick={() => setConfirm(true)}>ConfirmDialog</Button>
        </div>
        <LoginPrompt open={prompt} action="like" onClose={() => setPrompt(false)} />
        <ConfirmDialog
          open={confirm}
          title="Hapus postingan?"
          description="Contoh dialog."
          onYes={() => setConfirm(false)}
          onNo={() => setConfirm(false)}
        />
      </ToastProvider>
    </BrowserRouter>
  );
}

export default App;