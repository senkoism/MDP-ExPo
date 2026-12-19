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
import { AuthProvider, useAuth } from './context/AuthContext';

function DemoContent() {
  const { viewRole, authLoading, postsLoading, postsError, posts } = useAuth();
  const [prompt, setPrompt] = useState(false);
  const [confirm, setConfirm] = useState(false);

  return (
    <>
      <div className="flex flex-col items-start gap-6 p-6">
        {/* Bagian State Auth */}
        <div className="space-y-1">
          <p>viewRole: {viewRole}</p>
          <p>authLoading: {String(authLoading)}</p>
          <p>postsLoading: {String(postsLoading)}</p>
          <p>postsError: {String(postsError)}</p>
          <p>jumlah post: {posts.length}</p>
        </div>

        {/* Bagian Demo Komponen UI */}
        <div className="flex flex-col items-start gap-3">
          <UserAvatar name="Ari El" />
          <ActionButton icon={<Heart />} label="Suka" count={3} variant="solid" onClick={() => { }} />
          <TagChip tag="IF" selected />
          <ThemeToggle showLabel />
          <Button onClick={() => setPrompt(true)}>LoginPrompt</Button>
          <Button variant="outline" onClick={() => setConfirm(true)}>ConfirmDialog</Button>
        </div>
      </div>

      {/* Dialog & Modal */}
      <LoginPrompt open={prompt} action="like" onClose={() => setPrompt(false)} />
      <ConfirmDialog
        open={confirm}
        title="Hapus postingan?"
        description="Contoh dialog."
        onYes={() => setConfirm(false)}
        onNo={() => setConfirm(false)}
      />
    </>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <DemoContent />
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}

export default App;
