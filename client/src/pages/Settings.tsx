import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react';

import {
  Navigate,
  useNavigate,
} from 'react-router-dom';

import { getApiErrorMessage } from '../api/client';
import { PageHeader } from '../components/PageHeader';
import { ThemeToggle } from '../components/ThemeToggle';
import { UserAvatar } from '../components/UserAvatar';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';

import {
  Input,
  Textarea,
} from '../components/ui/input';

import {
  Tabs,
  type TabOption,
} from '../components/ui/tabs';

import { useToast } from '../components/ui/toast';
import { useAuth } from '../context/AuthContext';

import {
  LIMITS,
  UI_STRINGS,
} from '../lib/constants';

import { prodiFromNpm } from '../lib/prodi';
import { formatTag } from '../lib/utils';
import { settingsProfileSchema } from '../lib/validators';

type SettingsTab = 'profile' | 'account';

// Konfigurasi tab pengaturan
const SETTINGS_TABS: readonly TabOption<SettingsTab>[] = [
  {
    value: 'profile',
    label: UI_STRINGS.settings.tabProfile,
  },
  {
    value: 'account',
    label: UI_STRINGS.settings.tabAccount,
  },
];

// Batas maksimal ukuran foto profil
const MAX_AVATAR_SIZE = 5 * 1024 * 1024;

// Format foto yang diperbolehkan
const ALLOWED_AVATAR_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
];

export function Settings() {
  const { user } = useAuth();

  // Pengguna yang belum login diarahkan ke halaman login
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <SettingsContent key={user._id} />;
}

function SettingsContent() {
  const {
    user,
    updateProfile,
    logout,
  } = useAuth();

  const { showToast } = useToast();
  const navigate = useNavigate();

  const fileRef = useRef<HTMLInputElement>(null);

  // State menu pengaturan
  const [tab, setTab] =
    useState<SettingsTab>('profile');

  // State informasi profil
  const [name, setName] =
    useState(user?.name ?? '');

  const [bio, setBio] =
    useState(user?.bio ?? '');

  const [avatarFile, setAvatarFile] =
    useState<File | undefined>(undefined);

  const [avatarPreview, setAvatarPreview] =
    useState<string | undefined>(undefined);

  // State validasi dan proses penyimpanan
  const [error, setError] = useState('');

  const [submitting, setSubmitting] =
    useState(false);

  // Membersihkan memori preview foto
  useEffect(() => {
    return () => {
      if (avatarPreview) {
        URL.revokeObjectURL(avatarPreview);
      }
    };
  }, [avatarPreview]);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Mendapatkan program studi berdasarkan NPM
  const derivedProdi = prodiFromNpm(user.npm);

  // Menentukan foto profil yang ditampilkan
  const avatarUrl = avatarPreview || user.avatarUrl;

  // Memeriksa perubahan data profil
  const hasChanges =
    name !== user.name ||
    bio !== (user.bio ?? '') ||
    Boolean(avatarFile);

  // Menangani pemilihan foto profil
  const handleAvatarFile = (
    e: ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];

    e.target.value = '';

    if (!file) return;

    setError('');

    // Validasi format foto
    if (!ALLOWED_AVATAR_TYPES.includes(file.type)) {
      setError(
        'Format foto harus berupa JPG, PNG, atau WebP.'
      );

      return;
    }

    // Validasi ukuran foto
    if (file.size > MAX_AVATAR_SIZE) {
      setError(
        'Ukuran foto profil maksimal 5 MB.'
      );

      return;
    }

    if (file.size === 0) {
      setError('File foto tidak boleh kosong.');

      return;
    }

    // Membuat preview foto
    const previewUrl = URL.createObjectURL(file);

    setAvatarFile(file);
    setAvatarPreview(previewUrl);
  };

  // Membatalkan perubahan foto profil
  const handleCancelAvatar = () => {
    setAvatarFile(undefined);
    setAvatarPreview(undefined);
    setError('');
  };

  // Menyimpan perubahan profil
  const handleSave = async (e: FormEvent) => {
    e.preventDefault();

    if (submitting || !hasChanges) return;

    setError('');

    // Validasi nama pengguna
    if (!name.trim()) {
      setError('Nama tidak boleh kosong.');

      return;
    }

    // Validasi panjang bio
    if (bio.length > LIMITS.bioMax) {
      setError(
        `Bio maksimal ${LIMITS.bioMax} karakter.`
      );

      return;
    }

    // Validasi berdasarkan schema aplikasi
    const parsed = settingsProfileSchema.safeParse({
      name: name.trim(),
      bio,
      avatarUrl: undefined,
    });

    if (!parsed.success) {
      setError(
        parsed.error.issues[0]?.message ??
          'Periksa kembali data profil Anda.'
      );

      return;
    }

    setSubmitting(true);

    try {
      await updateProfile({
        name: parsed.data.name,
        bio: parsed.data.bio,
        avatarFile,
      });

      setName(parsed.data.name);
      setBio(parsed.data.bio ?? '');
      setAvatarFile(undefined);
      setAvatarPreview(undefined);

      showToast(UI_STRINGS.settings.savedToast);
    } catch (err) {
      setError(
        getApiErrorMessage(
          err,
          'Gagal menyimpan perubahan profil.'
        )
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Mengembalikan data sebelum perubahan
  const handleReset = () => {
    setName(user.name);
    setBio(user.bio ?? '');
    setAvatarFile(undefined);
    setAvatarPreview(undefined);
    setError('');
  };

  // Keluar dari akun
  const handleLogout = async () => {
    try {
      await logout();

      navigate('/', {
        replace: true,
      });
    } catch {
      showToast('Gagal keluar dari akun.');
    }
  };

  return (
    <section className="min-h-[calc(100dvh-56px)] max-w-[600px] -mx-5 min-[720px]:mx-auto min-[720px]:min-h-dvh min-[720px]:border-x min-[720px]:border-[var(--line)]">

      {/* Header pengaturan */}
      <PageHeader
        title={UI_STRINGS.settings.title}
        action={
          <div className="min-[720px]:hidden">
            <ThemeToggle />
          </div>
        }
      >
        <Tabs
          options={SETTINGS_TABS}
          value={tab}
          onChange={setTab}
          ariaLabel={UI_STRINGS.settings.title}
        />
      </PageHeader>

      <div className="p-5">

        {/* Tab pengaturan profil */}
        {tab === 'profile' ? (
          <form
            onSubmit={handleSave}
            className="flex flex-col gap-5"
          >

            {/* Foto profil */}
            <div className="flex flex-col gap-3">

              <span className="text-[14px] font-medium text-[var(--text)]">
                {UI_STRINGS.settings.avatarLabel}
              </span>

              <div className="flex flex-wrap items-center gap-4">

                <UserAvatar
                  name={name || user.name}
                  avatarUrl={avatarUrl || undefined}
                  size="lg"
                />

                <input
                  ref={fileRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleAvatarFile}
                  disabled={submitting}
                  className="hidden"
                />

                <div className="flex flex-wrap gap-2">

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={submitting}
                    onClick={() =>
                      fileRef.current?.click()
                    }
                  >
                    {UI_STRINGS.settings.avatarUploadBtn}
                  </Button>

                  {avatarFile && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={submitting}
                      onClick={handleCancelAvatar}
                    >
                      Batal
                    </Button>
                  )}

                </div>
              </div>

              <p className="text-[13px] text-[var(--muted)]">
                Format JPG, PNG, atau WebP.
                Ukuran maksimal 5 MB.
              </p>

              {avatarFile && (
                <p className="break-all text-[13px] text-[var(--hi)]">
                  {avatarFile.name}
                  {' — '}
                  {(avatarFile.size / 1024 / 1024).toFixed(2)}
                  {' MB'}
                </p>
              )}
            </div>

            {/* Nama pengguna */}
            <div className="flex flex-col gap-1">

              <Input
                id="settings-name"
                label={UI_STRINGS.settings.nameLabel}
                maxLength={LIMITS.nameMax}
                value={name}
                disabled={submitting}
                onChange={(e) => {
                  setName(e.target.value);
                  setError('');
                }}
                required
              />

              <p className="text-right text-[12px] text-[var(--muted)]">
                {name.length}/{LIMITS.nameMax}
              </p>

            </div>

            {/* Biodata pengguna */}
            <div className="flex flex-col gap-1">

              <Textarea
                id="settings-bio"
                label={UI_STRINGS.settings.bioLabel}
                placeholder={
                  UI_STRINGS.settings.bioPlaceholder
                }
                maxLength={LIMITS.bioMax}
                value={bio}
                disabled={submitting}
                onChange={(e) => {
                  setBio(e.target.value);
                  setError('');
                }}
                className="min-h-[120px]"
              />

              <p className="text-right text-[12px] text-[var(--muted)]">
                {bio.length}/{LIMITS.bioMax}
              </p>

            </div>

            {/* Program studi pengguna internal */}
            {user.role === 'internal' && (
              <div className="flex flex-col gap-2 rounded-[12px] border border-[var(--line)] bg-[var(--surface)] p-4">

                <span className="text-[14px] font-medium text-[var(--text)]">
                  {UI_STRINGS.settings.prodiLabel}
                </span>

                <div className="flex items-center gap-2">
                  <Badge variant="soft">
                    {derivedProdi
                      ? formatTag(derivedProdi)
                      : UI_STRINGS.settings.prodiEmpty}
                  </Badge>
                </div>

                <p className="text-[13px] text-[var(--muted)]">
                  {UI_STRINGS.settings.prodiHint}
                </p>

              </div>
            )}

            {/* Pesan kesalahan */}
            {error && (
              <div
                role="alert"
                className="rounded-[12px] border border-red-200 bg-red-50 p-3 text-[14px] font-medium text-red-700"
              >
                {error}
              </div>
            )}

            {/* Tombol aksi profil */}
            <div className="flex flex-wrap justify-end gap-3 pt-2">

              <Button
                type="button"
                variant="outline"
                disabled={submitting || !hasChanges}
                onClick={handleReset}
              >
                Batal
              </Button>

              <Button
                type="submit"
                variant="primary"
                disabled={submitting || !hasChanges}
              >
                {submitting
                  ? 'Menyimpan...'
                  : UI_STRINGS.settings.saveBtn}
              </Button>

            </div>
          </form>
        ) : (

          /* Tab pengaturan akun */
          <div className="flex flex-col gap-5">

            <div className="rounded-[16px] border border-[var(--line)] bg-[var(--surface)] p-4">

              {/* Email pengguna */}
              <p className="text-[13px] font-medium text-[var(--muted)]">
                {UI_STRINGS.settings.emailLabel}
              </p>

              <p className="mt-0.5 break-all text-[16px] font-semibold text-[var(--text)]">
                {user.email}
              </p>

              {/* Jenis akun */}
              <p className="mt-4 text-[13px] font-medium text-[var(--muted)]">
                {UI_STRINGS.settings.roleLabel}
              </p>

              <div className="mt-1">
                <Badge variant="soft">
                  {user.role === 'internal'
                    ? UI_STRINGS.settings.roleInternal
                    : UI_STRINGS.settings.roleExternal}
                </Badge>
              </div>

              {/* NPM mahasiswa */}
              {user.role === 'internal' && user.npm && (
                <>
                  <p className="mt-4 text-[13px] font-medium text-[var(--muted)]">
                    {UI_STRINGS.settings.npmLabel}
                  </p>

                  <p className="mt-0.5 text-[16px] font-semibold text-[var(--text)]">
                    {user.npm}
                  </p>
                </>
              )}

            </div>

            {/* Tombol keluar akun */}
            <div>
              <Button
                type="button"
                variant="outline"
                disabled={submitting}
                onClick={handleLogout}
              >
                {UI_STRINGS.settings.logoutBtn}
              </Button>
            </div>

          </div>
        )}
      </div>
    </section>
  );
}