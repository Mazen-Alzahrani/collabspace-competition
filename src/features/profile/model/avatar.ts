export const AVATAR_TYPES = ['image/png', 'image/jpeg', 'image/webp'] as const;
/** The OpenAPI gives no limit, so this is ours: big enough for a photo, small enough to upload quickly. */
export const MAX_AVATAR_BYTES = 2 * 1024 * 1024;

/** i18n key (`profile` namespace) describing what is wrong with the picked file, or null when it is fine. */
export function avatarProblem(
  file: File,
): 'validation.avatarType' | 'validation.avatarSize' | null {
  if (!AVATAR_TYPES.some((type) => type === file.type)) return 'validation.avatarType';
  if (file.size > MAX_AVATAR_BYTES) return 'validation.avatarSize';
  return null;
}
