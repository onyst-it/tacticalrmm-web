import { Dark, LocalStorage } from "quasar";
import { boot } from "quasar/wrappers";

const themeKey = "trmm.darkMode";

export function applyThemePreference(dark: boolean): void {
  Dark.set(dark);
  LocalStorage.set(themeKey, dark);
}

export default boot(() => {
  Dark.set(LocalStorage.getItem(themeKey) !== false);
});
