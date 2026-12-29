// Cue, animation and video for one exercise (BRD §6). A GIF opens in the shared in-app viewer, as in
// Strength (Paul, 2026-12-29). A few entries point to a web page instead of an image; those can't show
// inside the app, so they stay a link that says it opens the page.
import { useState } from 'react';
import { GifViewer } from '@work-ouch/shell';
import { cueFor, lookup, videoFor } from '../domain/library';

const play = <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>;

export function ExerciseLinks({ name }: { name: string }) {
  const entry = lookup(name);
  const video = videoFor(name);
  const [gif, setGif] = useState(false);
  const media = entry?.media;
  return (
    <>
      {media?.kind === 'gif' && <button className="wo-outline" onClick={() => setGif(true)}>{play}Show GIF</button>}
      {media?.kind === 'page' && (
        <>
          <a className="wo-outline" href={media.url} target="_blank" rel="noreferrer">{play}See it on the web</a>
          {media.match === 'close' && <p className="uap-close">Close match: shows {media.shows}.</p>}
        </>
      )}
      <a className="wo-link uap-video" href={video.url} target="_blank" rel="noreferrer">{video.confirmed ? 'Watch the video' : 'Find a video'}</a>
      {gif && media && <GifViewer title={name} url={media.url} match={media.match} shows={media.shows} onClose={() => setGif(false)} />}
    </>
  );
}

export function Cue({ name }: { name: string }) {
  const cue = cueFor(name);
  return cue ? <p className="uap-cue">{cue}</p> : null;
}
