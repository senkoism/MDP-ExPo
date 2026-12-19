import { Badge } from './components/ui/badge';
import { Button } from './components/ui/button';
import { ToastProvider, useToast } from './components/ui/toast';

function Demo() {
  const { showToast } = useToast();
  return (
    <div className="flex flex-col items-start gap-3 p-6">
      <Button onClick={() => showToast('Halo MDP ExPo')}>Tombol primer</Button>
      <Button variant="accent">Aksen</Button>
      <Button variant="outline">Outline</Button>
      <Badge variant="hi">#IF</Badge>
    </div>
  );
}

export function App() {
  return (
    <ToastProvider>
      <Demo />
    </ToastProvider>
  );
}

export default App;