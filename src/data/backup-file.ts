import type { Collection } from './local';

/** Downloads the collection as a JSON file (groups other people shared are theirs, so they stay out). */
export function downloadBackup({ games, groups, friends, places }: Collection, name = 'el-baul-de-los-jogos-backup.json'): void {
  const copy = { version: 2, exportedAt: new Date().toISOString(), games, groups: groups.filter(group => !group._shared), friends, places };
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([JSON.stringify(copy, null, 2)], { type: 'application/json' }));
  link.download = name;
  link.click();
  URL.revokeObjectURL(link.href);
}
