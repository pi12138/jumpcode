// GitHub Pages projects share storage with other sites on the same origin.
export const preferenceKey = 'jumpcode.language';

export function rememberLanguage(language: string) {
  if (language !== 'zh' && language !== 'en') return;
  try {
    localStorage.setItem(preferenceKey, language);
  } catch {
    // Navigation still works in browsers that block storage.
  }
}
