import { describe, expect, it } from 'vitest';
import '@/features/app-shell';
import '@/features/auth';
import '@/features/dashboard';
import '@/features/files';
import '@/features/meetings';
import '@/features/notifications';
import '@/features/profile';
import '@/features/projects';
import '@/features/tasks';
import { i18n } from '@/shared/i18n';

interface Tree {
  [key: string]: string | Tree;
}

const PLURAL_SUFFIX = /_(zero|one|two|few|many|other)$/;
const ARABIC_FORMS = ['zero', 'one', 'two', 'few', 'many', 'other'];

function isTree(value: unknown): value is Tree {
  return typeof value === 'object' && value !== null;
}

function flatten(tree: Tree, prefix = ''): Map<string, string> {
  const flat = new Map<string, string>();
  for (const [key, value] of Object.entries(tree)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (typeof value === 'string') flat.set(path, value);
    else for (const [inner, text] of flatten(value, path)) flat.set(inner, text);
  }
  return flat;
}

function messages(language: string, namespace: string): Map<string, string> {
  const bundle: unknown = i18n.getResourceBundle(language, namespace);
  if (!isTree(bundle)) throw new Error(`No ${language} bundle for "${namespace}"`);
  return flatten(bundle);
}

/** Groups "members_one", "members_other"… under "members" so languages with different plural forms compare. */
function byKey(flat: Map<string, string>): Map<string, Map<string, string>> {
  const grouped = new Map<string, Map<string, string>>();
  for (const [path, text] of flat) {
    const form = PLURAL_SUFFIX.exec(path)?.[1] ?? '';
    const key = path.replace(PLURAL_SUFFIX, '');
    const forms = grouped.get(key) ?? new Map<string, string>();
    forms.set(form, text);
    grouped.set(key, forms);
  }
  return grouped;
}

function placeholders(text: string): string[] {
  return [...text.matchAll(/{{\s*(\w+)\s*}}/g)].map((match) => match[1] ?? '').sort();
}

const namespaces = Object.keys(i18n.store.data['en'] ?? {});

describe('translations', () => {
  it('cover every namespace in both languages', () => {
    expect(namespaces.sort()).toEqual([
      'auth',
      'common',
      'dashboard',
      'files',
      'meetings',
      'notifications',
      'profile',
      'projects',
      'shell',
      'tasks',
    ]);
    for (const namespace of namespaces) {
      expect({ namespace, hasArabic: i18n.hasResourceBundle('ar', namespace) }).toEqual({
        namespace,
        hasArabic: true,
      });
    }
  });

  describe.each(namespaces)('%s', (namespace) => {
    const english = byKey(messages('en', namespace));
    const arabic = byKey(messages('ar', namespace));

    it('has the same keys in English and Arabic', () => {
      expect([...arabic.keys()].sort()).toEqual([...english.keys()].sort());
    });

    it('gives Arabic every plural form and English one and other', () => {
      for (const [key, forms] of english) {
        if (!forms.has('other')) continue;
        const arabicForms = [...(arabic.get(key)?.keys() ?? [])].sort();
        expect({ key, english: [...forms.keys()].sort(), arabic: arabicForms }).toEqual({
          key,
          english: ['one', 'other'],
          arabic: [...ARABIC_FORMS].sort(),
        });
      }
    });

    it('keeps the same placeholders in both languages', () => {
      for (const [key, forms] of english) {
        const reference = placeholders(forms.get('other') ?? forms.get('') ?? '').filter(
          (name) => name !== 'count',
        );
        for (const [form, text] of arabic.get(key) ?? []) {
          const found = placeholders(text).filter((name) => name !== 'count');
          expect({ key, form, found }).toEqual({ key, form, found: reference });
        }
      }
    });
  });

  it('picks the right Arabic plural form', () => {
    const members = (count: number) => i18n.t('dashboard:teams.members', { count, lng: 'ar' });
    expect([0, 1, 2, 5, 11, 100].map(members)).toEqual([
      'لا أعضاء',
      'عضو واحد',
      'عضوان',
      '5 أعضاء',
      '11 عضوًا',
      '100 عضو',
    ]);
  });
});
