// Cue and the picture and video links for one exercise (BRD §6). GIFs aren't built into the app
// until there's a license for them, so Show GIF opens it in a new tab (open question 2).
import { cueFor, lookup, videoFor } from '../domain/library';

export function ExerciseLinks({ name }: { name: string }) {
  const entry = lookup(name);
  const video = videoFor(name);
  return (
    <>
      {entry?.media && (
        <a className="wo-outline" href={entry.media.url} target="_blank" rel="noreferrer">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
          {entry.media.kind === 'gif' ? 'Show GIF' : 'Show picture'}
        </a>
      )}
      {entry?.media?.match === 'close' && <p className="uap-close">Close match: shows {entry.media.shows}.</p>}
      <a className="wo-link uap-video" href={video.url} target="_blank" rel="noreferrer">{video.confirmed ? 'Watch the video' : 'Find a video'}</a>
    </>
  );
}

export function Cue({ name }: { name: string }) {
  const cue = cueFor(name);
  return cue ? <p className="uap-cue">{cue}</p> : null;
}
