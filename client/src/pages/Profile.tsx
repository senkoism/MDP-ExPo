import {
  Bookmark,
  Compass,
  User as UserIcon,
} from 'lucide-react';

import { useEffect, useState } from 'react';

import {
  useNavigate,
  useParams,
} from 'react-router-dom';

import { mapApiPost } from '../api/mappers';

import {
  getPostByIdApi,
  listSavedPostsApi,
} from '../api/posts';

import {
  getUserCollaborationsApi,
  getUserPostsApi,
  getUserProfileApi,
} from '../api/users';

import { EmptyState } from '../components/EmptyState';

import {
  LoginPrompt,
  type LoginPromptAction,
} from '../components/LoginPrompt';

import {
  PostItem,
  PostItemSkeleton,
} from '../components/PostItem';

import {
  ProfileTabs,
  type ProfileTabKey,
} from '../components/ProfileTabs';

import { RightRail } from '../components/RightRail';
import { Button } from '../components/ui/button';
import { useToast } from '../components/ui/toast';
import { useAuth } from '../context/AuthContext';

import {
  LIMITS,
  UI_STRINGS,
} from '../lib/constants';

import type { Post } from '../types/post';
import type { User } from '../types/user';

function ProfileHeader({
  profileUser,
  isOwner,
  postCount,
  collabCount,
}: {
  profileUser: User;
  isOwner: boolean;
  postCount: number;
  collabCount: number;
}) {
  return (
    <header className="border-b border-[var(--line)] p-5">
      <div className="flex items-center gap-4">
        {profileUser.avatarUrl ? (
          <img
            src={profileUser.avatarUrl}
            alt=""
            className="h-16 w-16 rounded-full object-cover"
          />
        ) : (
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[var(--line)]">
            <UserIcon aria-hidden="true" />
          </div>
        )}
        <div>
          <h1 className="text-xl font-semibold">
            {profileUser.name}
          </h1>
          <p className="text-sm text-[var(--muted)]">
            {profileUser.prodi}
            {isOwner ? ' · Profil Anda' : ''}
          </p>
        </div>
      </div>
      {profileUser.bio && (
        <p className="mt-4 whitespace-pre-wrap">
          {profileUser.bio}
        </p>
      )}
      <div className="mt-4 flex gap-5 text-sm">
        <span>{postCount} karya</span>
        <span>{collabCount} kolaborasi</span>
      </div>
    </header>
  );
}

export function Profile() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();

  return (
    <ProfileContent
      key={`${id}-${user?._id ?? 'guest'}`}
      id={id}
    />
  );
}

function ProfileContent({
  id,
}: {
  id: string | undefined;
}) {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const {
    user,
    viewRole,
    posts: contextPosts,
    upsertPeople,
    openEditComposer,
    toggleLike,
    toggleSave,
    incrementShare,
    deletePost,
    pinPost,
    unpinPost,
  } = useAuth();

  // Data profil pengguna
  const [profileUser, setProfileUser] =
    useState<User | null>(null);

  const [postCount, setPostCount] = useState(0);

  const [collabCount, setCollabCount] = useState(0);

  // Data karya
  const [pinnedPostItem, setPinnedPostItem] =
    useState<Post | null>(null);

  const [ownPosts, setOwnPosts] =
    useState<Post[]>([]);

  const [savedPosts, setSavedPosts] =
    useState<Post[]>([]);

  const [collabPosts, setCollabPosts] =
    useState<Post[]>([]);

  const [loading, setLoading] =
    useState(Boolean(id));

  const [hasError, setHasError] = useState(false);

  const [refreshKey, setRefreshKey] = useState(0);

  const [visibleCount, setVisibleCount] =
    useState<number>(LIMITS.pageSize);

  const [selectedTab, setSelectedTab] =
    useState<ProfileTabKey>('posts');

  const [loginPrompt, setLoginPrompt] = useState<{
    action: LoginPromptAction;
    authorName?: string;
  } | null>(null);

  // Memeriksa kepemilikan profil
  const isOwner = Boolean(
    user && id && user._id === id
  );

  // Mengambil data profil dari API
  useEffect(() => {
    if (!id) return;

    let active = true;

    const loadProfile = async () => {
      try {
        const prof = await getUserProfileApi(id);

        if (!active) return;

        const mappedUser: User = {
          _id: prof._id,
          name: prof.name,
          email: '',
          role: prof.role,
          prodi: prof.prodi,
          avatarUrl: prof.avatarUrl || undefined,
          bio: prof.bio || '',
          isVerified: true,
          savedPosts: [],
          pinnedPost: prof.pinnedPost ?? null,
          createdAt: prof.createdAt,
          updatedAt: prof.updatedAt,
        };

        setProfileUser(mappedUser);
        setPostCount(prof.postCount);
        setCollabCount(prof.collabCount);

        const people: User[] = [mappedUser];

        const mappedOwn: Post[] = [];
        const mappedCollab: Post[] = [];
        const mappedSaved: Post[] = [];

        let mappedPinned: Post | null = null;

        // Karya dan kolaborasi pengguna internal
        if (prof.role === 'internal') {
          const [postsRes, collabsRes] =
            await Promise.all([
              getUserPostsApi(id, {
                page: 1,
                limit: 50,
              }),

              getUserCollaborationsApi(id, {
                page: 1,
                limit: 50,
              }),
            ]);

          if (!active) return;

          for (const raw of postsRes.items) {
            const { post, people: authors } =
              mapApiPost(raw);

            mappedOwn.push(post);
            people.push(...authors);
          }

          for (const raw of collabsRes.items) {
            const { post, people: authors } =
              mapApiPost(raw);

            mappedCollab.push(post);
            people.push(...authors);
          }

          // Mengambil karya yang disematkan
          if (prof.pinnedPost) {
            try {
              const rawPinned =
                await getPostByIdApi(prof.pinnedPost);

              const { post, people: authors } =
                mapApiPost(rawPinned);

              mappedPinned = post;

              people.push(...authors);
            } catch {
              mappedPinned = null;
            }
          }
        }

        // Karya tersimpan hanya untuk pemilik profil
        if (isOwner) {
          const savedRes = await listSavedPostsApi({
            page: 1,
            limit: 50,
          });

          if (!active) return;

          for (const raw of savedRes.items) {
            const { post, people: authors } =
              mapApiPost(raw);

            mappedSaved.push(post);
            people.push(...authors);
          }
        }

        if (!active) return;

        upsertPeople(people);

        setOwnPosts(mappedOwn);
        setCollabPosts(mappedCollab);
        setSavedPosts(mappedSaved);
        setPinnedPostItem(mappedPinned);
        setHasError(false);
      } catch {
        if (active) {
          setHasError(true);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    void loadProfile();

    return () => {
      active = false;
    };
  }, [id, isOwner, upsertPeople, refreshKey]);

  // Memuat ulang profil
  const refreshProfile = () => {
    setLoading(true);
    setHasError(false);
    setRefreshKey((prev) => prev + 1);
  };

  // Sinkronisasi data karya dengan AuthContext
  const syncWithContext = (list: Post[]) =>
    list.map(
      (item) =>
        contextPosts.find(
          (current) => current._id === item._id
        ) ?? item
    );

  const effectiveProfileUser =
    isOwner && user ? user : profileUser;

  // Tampilan loading
  if (loading) {
    return (
      <div className="mx-auto max-w-[1200px]">
        <div className="shell-cols shell-cols--with-right">
          <section className="min-h-dvh border-x border-[var(--line)]">
            <PostItemSkeleton />
            <PostItemSkeleton />
          </section>

          <div className="shell-right-rail">
            <RightRail />
          </div>
        </div>
      </div>
    );
  }

  // Penanganan kegagalan pengambilan data
  if (hasError) {
    return (
      <div className="mx-auto max-w-[600px] py-8">
        <EmptyState
          icon={<UserIcon />}
          title="Gagal memuat profil"
          description="Profil tidak ditemukan atau terjadi kesalahan saat mengambil data."
          actionLabel={UI_STRINGS.common.retry}
          onAction={refreshProfile}
        />
      </div>
    );
  }

  // Profil tidak ditemukan
  if (!effectiveProfileUser) {
    return (
      <div className="mx-auto max-w-[600px] py-8">
        <EmptyState
          icon={<UserIcon />}
          title={UI_STRINGS.profile.notFoundTitle}
          description={UI_STRINGS.profile.notFoundDesc}
          actionLabel={UI_STRINGS.common.back}
          onAction={() => navigate('/')}
        />
      </div>
    );
  }

  // Menentukan tab berdasarkan jenis pengguna
  let availableTabs: ProfileTabKey[] = [];

  if (isOwner) {
    availableTabs =
      effectiveProfileUser.role === 'internal'
        ? ['posts', 'saved', 'collab']
        : ['saved'];
  } else {
    availableTabs =
      effectiveProfileUser.role === 'internal'
        ? ['posts', 'collab']
        : [];
  }

  const activeTab: ProfileTabKey =
    availableTabs.includes(selectedTab)
      ? selectedTab
      : availableTabs[0] ?? 'posts';

  // Mengurutkan karya yang disematkan
  const syncedOwn = syncWithContext(ownPosts);

  const syncedPinned = pinnedPostItem
    ? contextPosts.find(
        (item) => item._id === pinnedPostItem._id
      ) ?? pinnedPostItem
    : null;

  const orderedOwnPosts = syncedPinned
    ? [
        syncedPinned,
        ...syncedOwn.filter(
          (item) => item._id !== syncedPinned._id
        ),
      ]
    : syncedOwn;

  // Menampilkan karya sesuai tab aktif
  const displayedPosts =
    activeTab === 'posts'
      ? orderedOwnPosts
      : activeTab === 'saved'
        ? syncWithContext(savedPosts)
        : syncWithContext(collabPosts);

  const visiblePosts = displayedPosts.slice(
    0,
    visibleCount
  );

  const hasMore =
    visibleCount < displayedPosts.length;

  // Validasi akses pengguna tamu
  const requireAuthOr = (
    actionType: LoginPromptAction,
    authorName: string | undefined,
    action: () => void
  ) => {
    if (viewRole === 'guest') {
      setLoginPrompt({
        action: actionType,
        authorName,
      });

      return;
    }

    action();
  };

  // Membagikan karya
  const handleShare = (postId: string) => {
    requireAuthOr(
      'share',
      effectiveProfileUser.name,
      async () => {
        try {
          await navigator.clipboard.writeText(
            `${window.location.origin}/post/${postId}`
          );

          showToast(UI_STRINGS.post.linkCopied);
        } catch {
          showToast(UI_STRINGS.post.copyFailed);
          return;
        }

        try {
          await incrementShare(postId);
        } catch {
          showToast('Jumlah share gagal diperbarui.');
        }
      }
    );
  };

  // Menyimpan atau membatalkan simpan karya
  const handleSave = (postId: string) => {
    requireAuthOr(
      'save',
      effectiveProfileUser.name,
      async () => {
        const target = displayedPosts.find(
          (item) => item._id === postId
        );

        if (!target) return;

        const nextSaved = !target.savedByMe;

        try {
          await toggleSave(postId);

          if (!nextSaved) {
            setSavedPosts((prev) =>
              prev.filter(
                (item) => item._id !== postId
              )
            );
          } else if (isOwner) {
            setSavedPosts((prev) => [
              {
                ...target,
                savedByMe: true,
              },
              ...prev.filter(
                (item) => item._id !== postId
              ),
            ]);
          }

          showToast(
            nextSaved
              ? UI_STRINGS.post.savedToast
              : UI_STRINGS.post.unsavedToast
          );
        } catch {
          showToast('Gagal memperbarui karya tersimpan.');
        }
      }
    );
  };

  // Menghapus karya
  const handleDelete = async (postId: string) => {
    try {
      await deletePost(postId);

      setOwnPosts((prev) =>
        prev.filter((item) => item._id !== postId)
      );

      setSavedPosts((prev) =>
        prev.filter((item) => item._id !== postId)
      );

      setCollabPosts((prev) =>
        prev.filter((item) => item._id !== postId)
      );

      if (pinnedPostItem?._id === postId) {
        setPinnedPostItem(null);
      }

      showToast(UI_STRINGS.post.deletedToast);

      refreshProfile();
    } catch {
      showToast('Gagal menghapus karya.');
    }
  };

  // Menyematkan karya
  const handlePin = async (postId: string) => {
    try {
      await pinPost(postId);

      showToast(UI_STRINGS.post.pinnedToast);

      refreshProfile();
    } catch {
      showToast('Gagal menyematkan karya.');
    }
  };

  // Melepaskan sematan karya
  const handleUnpin = async (postId: string) => {
    try {
      await unpinPost(postId);

      setPinnedPostItem(null);

      showToast(UI_STRINGS.post.unpinnedToast);

      refreshProfile();
    } catch {
      showToast('Gagal melepas sematan karya.');
    }
  };

  return (
    <div className="mx-auto max-w-[1200px]">
      <div className="shell-cols shell-cols--with-right">

        <section className="min-h-[calc(100dvh-56px)] min-[720px]:min-h-dvh min-[720px]:border-x min-[720px]:border-[var(--line)] -mx-5 min-[720px]:mx-0">

          {/* Informasi profil */}
          <ProfileHeader
            profileUser={effectiveProfileUser}
            isOwner={isOwner}
            postCount={postCount}
            collabCount={collabCount}
          />

          {/* Profil pengguna eksternal */}
          {availableTabs.length === 0 ? (
            <div className="p-5">
              <EmptyState
                icon={<UserIcon />}
                title={UI_STRINGS.profile.externalEmpty}
                description={
                  UI_STRINGS.rails.externalHeadline
                }
              />
            </div>
          ) : (
            <>
              {/* Navigasi tab profil */}
              <ProfileTabs
                tabs={availableTabs}
                activeTab={activeTab}
                onChange={(tab) => {
                  setSelectedTab(tab);
                  setVisibleCount(LIMITS.pageSize);
                }}
              />

              {/* Tampilan data kosong */}
              {visiblePosts.length === 0 ? (
                <div className="p-5">
                  <EmptyState
                    icon={
                      activeTab === 'saved'
                        ? <Bookmark />
                        : <Compass />
                    }
                    title={
                      activeTab === 'posts'
                        ? UI_STRINGS.profile.emptyPosts
                        : activeTab === 'saved'
                          ? UI_STRINGS.profile.emptySaved
                          : UI_STRINGS.profile.emptyCollab
                    }
                    description={
                      UI_STRINGS.home.emptyDescription
                    }
                  />
                </div>
              ) : (
                <>
                  {/* Daftar karya */}
                  <div>
                    {visiblePosts.map((post) => (
                      <PostItem
                        key={post._id}
                        post={post}
                        isOwner={
                          user?._id === post.authorId
                        }
                        isInternalViewer={
                          viewRole === 'internal'
                        }
                        isPinned={
                          activeTab === 'posts' &&
                          pinnedPostItem?._id === post._id
                        }
                        hasExistingPin={
                          Boolean(user?.pinnedPost)
                        }
                        onToggleLike={(pid) =>
                          requireAuthOr(
                            'like',
                            effectiveProfileUser.name,
                            () => void toggleLike(pid)
                          )
                        }
                        onToggleSave={handleSave}
                        onShare={handleShare}
                        onComment={(pid) =>
                          requireAuthOr(
                            'comment',
                            effectiveProfileUser.name,
                            () => navigate(`/post/${pid}`)
                          )
                        }
                        onGuestDetail={
                          viewRole === 'guest'
                            ? (authorName) =>
                                setLoginPrompt({
                                  action: 'detail',
                                  authorName,
                                })
                            : undefined
                        }
                        onEdit={openEditComposer}
                        onDelete={handleDelete}
                        onPin={handlePin}
                        onUnpin={() =>
                          handleUnpin(post._id)
                        }
                      />
                    ))}
                  </div>

                  {/* Tombol tampilkan lebih banyak */}
                  {hasMore && (
                    <div className="flex justify-center p-6">
                      <Button
                        variant="outline"
                        onClick={() =>
                          setVisibleCount(
                            (prev) =>
                              prev + LIMITS.pageSize
                          )
                        }
                      >
                        {UI_STRINGS.home.loadMore}
                      </Button>
                    </div>
                  )}
                </>
              )}
            </>
          )}
        </section>

        {/* Sidebar kanan */}
        <div className="shell-right-rail">
          <RightRail />
        </div>
      </div>

      {/* Dialog login pengguna tamu */}
      <LoginPrompt
        open={Boolean(loginPrompt)}
        action={loginPrompt?.action}
        authorName={loginPrompt?.authorName}
        onClose={() => setLoginPrompt(null)}
      />
    </div>
  );
}
