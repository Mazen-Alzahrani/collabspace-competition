import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Avatar, Button } from '@/shared/ui';
import { PROFILE_NS } from '../i18n';
import { avatarProblem } from '../model/avatar';

interface AvatarFieldProps {
  name: string;
  /** The picture the server has now. */
  currentUrl: string | null;
  /** Error text, already translated (a rejected file, or the server's own message). */
  error: string | undefined;
  removing: boolean;
  onPick: (file: File | null) => void;
  onProblem: (message: string | undefined) => void;
  onRemove: () => void;
}

/** Shows the picture, previews a newly chosen one before saving, and offers to remove the saved one. */
export function AvatarField({
  name,
  currentUrl,
  error,
  removing,
  onPick,
  onProblem,
  onRemove,
}: AvatarFieldProps) {
  const { t } = useTranslation(PROFILE_NS);
  const [preview, setPreview] = useState<string | null>(null);
  const previewRef = useRef<string | null>(null);

  // Object URLs hold the file in memory until they are revoked.
  useEffect(
    () => () => {
      if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    },
    [],
  );

  const onChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = ''; // picking the same file again must still fire a change
    if (!file) return;
    const problem = avatarProblem(file);
    if (problem) {
      onProblem(t(problem));
      return;
    }
    onProblem(undefined);
    if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    previewRef.current = URL.createObjectURL(file);
    setPreview(previewRef.current);
    onPick(file);
  };

  return (
    <div className="flex flex-wrap items-center gap-4">
      <Avatar name={name} src={preview ?? currentUrl} size="lg" />
      <div className="flex flex-col items-start gap-2">
        <div className="flex flex-wrap gap-2">
          <label className="inline-flex h-9 cursor-pointer items-center rounded-full border border-border-strong bg-surface px-4 text-sm font-medium focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-primary hover:bg-field">
            {t('edit.avatar.change')}
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="sr-only"
              onChange={onChange}
            />
          </label>
          {currentUrl && !preview && (
            <Button variant="outline" size="sm" loading={removing} onClick={onRemove}>
              {t('edit.avatar.remove')}
            </Button>
          )}
        </div>
        <p className="text-xs text-muted">{t('edit.avatar.hint')}</p>
        {error && (
          <p role="alert" className="text-xs text-danger">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}
