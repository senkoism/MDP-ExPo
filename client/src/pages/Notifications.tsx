import {
  AlertCircle,
  Bell,
  CheckCheck,
} from 'lucide-react';

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { EmptyState } from '../components/EmptyState';
import { PageHeader } from '../components/PageHeader';
import { UserAvatar } from '../components/UserAvatar';
import { Button } from '../components/ui/button';

import { useAuth } from '../context/AuthContext';
import { UI_STRINGS } from '../lib/constants';
import { formatRelativeTime } from '../lib/time';
import { cn } from '../lib/utils';

export function Notifications() {
  const {
    user,
    getUserById,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
  } = useAuth();

  const navigate = useNavigate();

  const [isProcessing, setIsProcessing] = useState(false);
  const [hasError, setHasError] = useState(false);

  // Menampilkan halaman login untuk pengguna tamu
  if (!user) {
    return (
      <div className="mx-auto max-w-[600px] py-8">
        <EmptyState
          icon={<Bell />}
          title={UI_STRINGS.guestPrompt.title}
          description={UI_STRINGS.guestPrompt.description}
          actionLabel={UI_STRINGS.guestPrompt.login}
          onAction={() => navigate('/login')}
        />
      </div>
    );
  }

  // Mengambil daftar notifikasi pengguna
  const userNotifications = notifications;

  // Memeriksa notifikasi yang belum dibaca
  const hasUnread = userNotifications.some(
    (item) => !item.isRead
  );

  // Menentukan keterangan berdasarkan jenis notifikasi
  const getLabel = (
    type: 'like' | 'comment' | 'collab_invite'
  ) => {
    switch (type) {
      case 'like':
        return UI_STRINGS.notifications.liked;

      case 'comment':
        return UI_STRINGS.notifications.commented;

      case 'collab_invite':
        return UI_STRINGS.notifications.collabInvite;
    }
  };

  // Menandai seluruh notifikasi sebagai sudah dibaca
  const handleMarkAllRead = async () => {
    if (isProcessing || !hasUnread) return;

    try {
      setIsProcessing(true);
      setHasError(false);

      await markAllNotificationsRead();
    } catch {
      setHasError(true);
    } finally {
      setIsProcessing(false);
    }
  };

  // Membuka detail karya dari notifikasi
  const handleOpenNotification = async (
    notificationId: string,
    postId: string,
    isRead: boolean
  ) => {
    if (isProcessing) return;

    try {
      setIsProcessing(true);
      setHasError(false);

      if (!isRead) {
        await markNotificationRead(notificationId);
      }

      navigate(`/post/${postId}`);
    } catch {
      setHasError(true);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <section className="min-h-[calc(100dvh-56px)] max-w-[600px] -mx-5 min-[720px]:mx-auto min-[720px]:min-h-dvh min-[720px]:border-x min-[720px]:border-[var(--line)]">

      {/* Header halaman notifikasi */}
      <PageHeader
        title={UI_STRINGS.notifications.title}
        action={
          hasUnread ? (
            <Button
              variant="ghost"
              size="sm"
              aria-label={UI_STRINGS.notifications.markAllRead}
              title={UI_STRINGS.notifications.markAllRead}
              disabled={isProcessing}
              onClick={handleMarkAllRead}
            >
              <CheckCheck className="h-4 w-4 shrink-0" />

              <span className="hidden min-[400px]:inline">
                {UI_STRINGS.notifications.markAllRead}
              </span>
            </Button>
          ) : undefined
        }
      />

      {/* Pesan ketika perubahan status gagal */}
      {hasError && (
        <div
          role="alert"
          className="mx-5 mt-4 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700"
        >
          <AlertCircle className="h-5 w-5 shrink-0" />

          <div className="flex-1">
            <p className="text-sm font-semibold">
              Gagal memperbarui notifikasi
            </p>

            <p className="mt-1 text-sm">
              Periksa koneksi dan ulangi tindakan sebelumnya.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setHasError(false)}
            className="text-sm font-semibold hover:underline"
          >
            Tutup
          </button>
        </div>
      )}

      {/* Tampilan ketika belum ada notifikasi */}
      {userNotifications.length === 0 ? (
        <div className="p-5">
          <EmptyState
            icon={<Bell />}
            title={UI_STRINGS.notifications.emptyTitle}
            description={
              UI_STRINGS.notifications.emptyDescription
            }
          />
        </div>
      ) : (
        <div aria-busy={isProcessing}>

          {/* Menampilkan seluruh daftar notifikasi */}
          {userNotifications.map((item) => {
            const actor = getUserById(item.actorId);

            const actorName =
              actor?.name ?? UI_STRINGS.common.guestName;

            return (
              <button
                key={item._id}
                type="button"
                disabled={isProcessing}
                onClick={() =>
                  handleOpenNotification(
                    item._id,
                    item.post._id,
                    item.isRead
                  )
                }
                className={cn(
                  'flex w-full items-center justify-between gap-3',
                  'border-b border-[var(--line)]',
                  'px-5 py-4 text-left',
                  'transition-colors duration-150',
                  'hover:bg-[var(--soft)]',
                  'cursor-pointer disabled:cursor-wait',
                  !item.isRead && 'bg-[var(--soft)]'
                )}
              >
                <div className="flex min-w-0 flex-1 items-center gap-3">

                  {/* Foto profil pengguna */}
                  <UserAvatar
                    name={actorName}
                    avatarUrl={actor?.avatarUrl}
                    showStatus={!item.isRead}
                  />

                  {/* Informasi notifikasi */}
                  <div className="min-w-0 flex-1">

                    <p className="break-words text-[15px] text-[var(--text)]">

                      {/* Nama pengguna */}
                      <span className="font-semibold">
                        {actorName}
                      </span>{' '}

                      {/* Jenis aktivitas */}
                      {getLabel(item.type)}{' '}

                      {/* Judul karya */}
                      <span className="font-semibold text-[var(--hi)]">
                        {item.post.title}
                      </span>

                    </p>

                    {/* Waktu notifikasi */}
                    <p className="mt-0.5 text-[13px] text-[var(--muted)]">
                      {formatRelativeTime(item.createdAt)}
                    </p>

                    {!item.isRead && (
                      <span className="sr-only">
                        Belum dibaca
                      </span>
                    )}

                  </div>
                </div>

                {/* Indikator notifikasi belum dibaca */}
                {!item.isRead && (
                  <span
                    aria-hidden="true"
                    className="h-2.5 w-2.5 shrink-0 rounded-full bg-[var(--hi)]"
                  />
                )}

              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}