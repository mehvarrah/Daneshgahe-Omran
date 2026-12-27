import type { LabProps } from './lessons';
import { Suspense, useState } from 'react';
import { Box } from 'lucide-react';
import { ErrorBoundary } from '../ui/ErrorBoundary';
import { UniversityGlassButton } from '../university-glass';
import { lazyWithRetry } from '../../platform/loading/lazy_import';

const SoilLab = lazyWithRetry(() => import('./SoilLab'));

export function SoilLabLauncher({ secondary, ...props }: LabProps & { secondary?: boolean }) {
  const [open, setOpen] = useState(false);
  const fa = props.uiLang === 'fa';
  return <>
    <UniversityGlassButton size="md" material="tinted" onClick={() => setOpen(true)}
      className="bg-[#007AFF] hover:bg-[#0066D6] text-white dark:bg-[#0A84FF] dark:hover:bg-[#3291FF] font-bold">
      <Box size={17} />
      <span>{secondary
        ? (fa ? 'ورود به آزمایشگاه سه‌بعدی خاک' : 'Enter the 3D soil lab')
        : (fa ? 'آزمایشگاه سه‌بعدی مکانیک خاک' : '3D Soil Mechanics Lab')}</span>
    </UniversityGlassButton>
    {open && (
      <ErrorBoundary
        langMode={props.uiLang}
        fallbackTitleFa="در اجرای آزمایشگاه سه‌بعدی خاک خطا رخ داد"
        fallbackTitleEn="3D Soil Mechanics Lab encountered an error"
        onReset={() => setOpen(false)}
      >
        <Suspense fallback={<span role="status">{fa ? 'در حال آماده‌سازی…' : 'Preparing lab…'}</span>}>
          <SoilLab {...props} onClose={() => setOpen(false)} />
        </Suspense>
      </ErrorBoundary>
    )}
  </>;
}
