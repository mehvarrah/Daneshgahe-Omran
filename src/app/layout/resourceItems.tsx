import {
  Bookmark,
  BookOpenCheck,
  Box,
  GraduationCap,
  Headphones,
  LayoutDashboard,
  Map,
  Sparkles,
  TableProperties,
} from 'lucide-react';
import type { UniversityGlassDropdownItem } from '../../components/university-glass';
import type { AnimationSceneId, AssignmentTab } from '../../contracts/calculator_modes';
import type { ActiveView } from '../../lib/routing/hash_route';
import { prefetchOnce } from '../../lib/routing/route_prefetch';
import { PODCAST_TOTAL_COUNT } from '../../lib/podcasts/podcast_catalog';
import {
  importAdvancedTopicsView,
  importAppendicesReference,
  importCivilIntroView,
  importJourneyView,
  importNativeAssignmentsView,
  importPodcastsHubView,
  importStudyDeskDashboardView,
} from '../lazy_views';

export interface ResourceActions {
  activeView: ActiveView;
  uiLang: 'fa' | 'en';
  savedCount: number;
  onOpenJourney: () => void;
  onOpenDashboard: () => void;
  onOpenPodcasts: (episodeId?: string | null) => void;
  onOpenCivilIntro: () => void;
  onOpenAnimations: (scene?: AnimationSceneId) => void;
  onOpenAssignments: (tab?: AssignmentTab) => void;
  onOpenAppendices: () => void;
  onOpenAdvanced: () => void;
  onOpenSaved: () => void;
}

export function resourceItems(actions: ResourceActions, mobile = false): UniversityGlassDropdownItem[] {
  const fa = actions.uiLang === 'fa';
  const items: UniversityGlassDropdownItem[] = [
    {
      id: 'journey', icon: <Map/>, tone: 'mint',
      title: fa ? 'مسیر یادگیری من' : 'My learning journey',
      subtitle: fa ? 'تمرین روزانه و مرور' : 'Daily practice and review',
      onSelect: actions.onOpenJourney,
      onPrefetch: () => prefetchOnce('view:journey', importJourneyView),
    },
    {
      id: 'dashboard', icon: <LayoutDashboard/>, tone: 'sky',
      title: fa ? 'میز مطالعهٔ من' : 'My Study Desk',
      subtitle: fa ? 'ادامهٔ درس و پیشرفت' : 'Progress & account',
      onSelect: actions.onOpenDashboard,
      onPrefetch: () => prefetchOnce('view:dashboard', importStudyDeskDashboardView),
    },
    {
      id: 'saved', icon: <Bookmark/>, tone: 'rose',
      title: fa ? 'نشان‌شده‌ها' : 'Bookmarks',
      subtitle: fa
        ? `${actions.savedCount.toLocaleString('fa-IR')} مورد · پشتیبان‌گیری`
        : `${actions.savedCount} saved · Backup`,
      onSelect: actions.onOpenSaved,
    },
    {
      id: 'podcasts', icon: <Headphones/>, tone: 'sky',
      title: fa ? 'پادکست‌های دانشگاه' : 'Podcasts',
      subtitle: fa
        ? `${PODCAST_TOTAL_COUNT.toLocaleString('fa-IR')} اپیزود · ۱۴ دانشکده و چوپرا`
        : `${PODCAST_TOTAL_COUNT} episodes · 14 faculties & Chopra`,
      onSelect: () => actions.onOpenPodcasts(null),
      onPrefetch: () => prefetchOnce('view:podcasts', importPodcastsHubView),
    },
    {
      id: 'civil_intro', icon: <GraduationCap/>, tone: 'amber',
      title: fa ? 'شروع از صفر' : 'Start from zero',
      subtitle: fa ? 'اولین روز دانشگاه و تجربهٔ ساخت پل' : 'Your first day and a bridge experiment',
      onSelect: actions.onOpenCivilIntro,
      onPrefetch: () => prefetchOnce('view:civil_intro', importCivilIntroView),
    },
    {
      id: 'assignments', icon: <BookOpenCheck/>, tone: 'mint',
      title: fa ? 'تمرین و آزمون' : 'Practice & exams',
      subtitle: fa ? '۳۴ مسئلهٔ حل‌شده و ۵ آزمون' : '34 worked examples and 5 exams',
      onSelect: () => actions.onOpenAssignments('solved'),
      onPrefetch: () => prefetchOnce('view:assignments', importNativeAssignmentsView),
    },
    {
      id: 'appendices', icon: <TableProperties/>, tone: 'violet',
      title: fa ? 'جداول و ضمائم' : 'Tables & appendices',
      subtitle: fa ? 'مقاطع فولادی، خیز تیرها و خواص مصالح' : 'Steel profiles, deflections and materials',
      onSelect: actions.onOpenAppendices,
      onPrefetch: () => prefetchOnce('view:appendices', importAppendicesReference),
    },
    {
      id: 'advanced', icon: <Sparkles/>, tone: 'amber',
      title: fa ? 'مباحث پیشرفتهٔ سازه' : 'Advanced structures',
      subtitle: fa ? '۱۸ مبحث از کمانش تا تحلیل ماتریسی' : '18 topics from buckling to matrix analysis',
      onSelect: actions.onOpenAdvanced,
      onPrefetch: () => prefetchOnce('view:advanced', importAdvancedTopicsView),
    },
  ];
  // The desktop header already has a dedicated studio tab.
  if (mobile) items.splice(4, 0, {
    id: 'animations', icon: <Box/>, tone: 'violet',
    title: fa ? 'استودیو سه‌بعدی' : '3D Studio',
    subtitle: fa ? 'انیمیشن سازه‌ها و اتصالات فولادی' : 'Structural animations and steel connections',
    onSelect: () => actions.onOpenAnimations('tension_comp'),
  });
  return items.map(item => ({ ...item, current: actions.activeView === item.id }));
}
