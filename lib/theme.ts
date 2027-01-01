export type ThemePreference = "system" | "light" | "dark";

export const THEME_STORAGE_KEY = "sq-theme";

/**
 * Inline script for the document head: applies the saved or system theme before
 * first paint, so the wrong theme never flashes.
 */
export const themeNoFlashScript = `(function(){try{var p=localStorage.getItem('${THEME_STORAGE_KEY}')||'system';var d=p==='dark'||(p!=='light'&&window.matchMedia('(prefers-color-scheme: dark)').matches);var r=document.documentElement;r.classList.toggle('dark',d);r.style.colorScheme=d?'dark':'light';}catch(e){}})();`;
