import PopupContent from '@/components/PopupContent';
import { browserPermissions } from '@/lib/permissions/browserPermissions';
import type { PermissionsApi } from '@/lib/permissions/hostAccess';

export interface AppProps {
  /** Injectable for tests; the real browser permissions API by default. */
  permissions?: PermissionsApi;
}

export default function App({ permissions = browserPermissions }: AppProps) {
  return (
    <div className="flex h-[520px] w-[640px] bg-white text-sm text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <PopupContent permissions={permissions} />
    </div>
  );
}
