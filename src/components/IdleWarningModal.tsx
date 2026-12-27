import { Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { useAuth } from '@/hooks/useAuth';

export function IdleWarningModal() {
  const { showIdleWarning, idleSecondsLeft, staySignedIn, logout } = useAuth();

  return (
    <Dialog
      open={showIdleWarning}
      onClose={staySignedIn}
      title="Session Timeout Warning"
      description="For your security, AcadVault automatically signs out inactive sessions after 15 minutes."
    >
      <div className="flex items-center gap-3 rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
        <Clock className="h-5 w-5 shrink-0 text-amber-700" />
        <p>
          You will be signed out in <span className="font-bold">{idleSecondsLeft}s</span> unless you
          continue your session.
        </p>
      </div>
      <div className="mt-5 flex justify-end gap-2">
        <Button variant="outline" onClick={() => logout()}>
          Sign Out Now
        </Button>
        <Button onClick={staySignedIn}>Stay Signed In</Button>
      </div>
    </Dialog>
  );
}
