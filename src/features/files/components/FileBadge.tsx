import { useTranslation } from 'react-i18next';
import { FILES_NS } from '../i18n';
import { extensionOf } from '../model/format';

/** A square with the file's extension ("PDF"), standing in for a type icon. Decorative: the name is next to it. */
export function FileBadge({ name }: { name: string }) {
  const { t } = useTranslation(FILES_NS);
  return (
    <span
      aria-hidden="true"
      className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-priority-high-soft text-xs font-semibold text-priority-high"
    >
      {extensionOf(name) ?? t('type.file')}
    </span>
  );
}
