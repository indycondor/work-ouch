// Name, cue and the picture and video links for one exercise (BRD §6). GIFs aren't built into
// the app until there's a license for them, so they open in a new tab (open question 2).
import { cueFor, lookup, videoFor } from '../domain/library';

export function ExerciseLinks({ name }: { name: string }) {
  const entry = lookup(name);
  const video = videoFor(name);
  return (
    <p className="uap-links">
      {entry?.media && (
        <a href={entry.media.url} target="_blank" rel="noreferrer">
          {entry.media.kind === 'gif' ? 'GIF' : 'Picture'}{entry.media.match === 'close' ? ` (close: ${entry.media.shows})` : ''}
        </a>
      )}
      <a href={video.url} target="_blank" rel="noreferrer">{video.confirmed ? 'Video' : 'Find a video'}</a>
    </p>
  );
}

export function Cue({ name }: { name: string }) {
  const cue = cueFor(name);
  return cue ? <p className="uap-cue">{cue}</p> : null;
}
