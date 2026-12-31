import {
  Bookmark,
  LayoutList,
  Users,
} from 'lucide-react';

import { UI_STRINGS } from '../lib/constants';
import { cn } from '../lib/utils';

export type ProfileTabKey =
  | 'posts'
  | 'saved'
  | 'collab';

export interface ProfileTabsProps {
  tabs: ProfileTabKey[];
  activeTab: ProfileTabKey;
  onChange: (tab: ProfileTabKey) => void;
}

// Konfigurasi menu profil
const TAB_CONFIG: Record<
  ProfileTabKey,
  {
    label: string;
    icon: typeof LayoutList;
  }
> = {
  posts: {
    label: UI_STRINGS.profile.tabPosts,
    icon: LayoutList,
  },

  saved: {
    label: UI_STRINGS.profile.tabSaved,
    icon: Bookmark,
  },

  collab: {
    label: UI_STRINGS.profile.tabCollab,
    icon: Users,
  },
};

export function ProfileTabs({
  tabs,
  activeTab,
  onChange,
}: ProfileTabsProps) {
  if (tabs.length === 0) return null;

  return (
    <nav
      aria-label={UI_STRINGS.profile.tabsAria}
      className="flex border-b border-[var(--line)]"
    >
      {tabs.map((key) => {
        const { label, icon: Icon } = TAB_CONFIG[key];

        const selected = activeTab === key;

        return (
          <button
            key={key}
            type="button"
            aria-pressed={selected}
            aria-label={label}
            title={label}
            onClick={() => onChange(key)}
            className={cn(
              'flex h-[48px] flex-1 items-center justify-center gap-2',
              'border-b-2 transition-colors duration-150',
              'cursor-pointer',
              selected
                ? 'border-[var(--hi)] text-[var(--hi)]'
                : 'border-transparent text-[var(--muted)] hover:bg-[var(--soft)]'
            )}
          >
            <Icon
              className="h-5 w-5"
              aria-hidden="true"
            />

            {/* Nama menu ditampilkan pada layar lebar */}
            <span className="hidden text-[14px] font-semibold min-[520px]:inline">
              {label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}