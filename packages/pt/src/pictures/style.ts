// ▼ THE PICTURE SWITCH. Change './real/' to './cartoon/' (or back), push, done.
//   real/     the photos (heavier: about 10 MB in all)
//   cartoon/  our own lightweight drawings (about 2 MB), made by drawings/make.mjs
// Both folders hold the same file names. Only the folder named below is built into the app:
// Vite needs it written out literally, which is also what keeps the other set out.
export const files = import.meta.glob('./real/*.png', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
