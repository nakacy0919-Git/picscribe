# Writing Navigator sound feedback
Four original short UI sound effects generated for this project, trimmed from an isolated cue recording and rendered as 24 kHz mono PCM WAV. The individual assets are in data/sounds. No background music or speech; no external sound API is used during app operation.

- `type.wav`: subtle typing cue, ~0.20 s, throttled and never overlapping itself.
- `correction.wav`: gentle check cue, ~0.31 s.
- `advice.wav`: a distinct suggestion/tip cue, ~0.31 s.
- `accept.wav`: short positive confirmation, ~0.32 s.

The shared sound controller starts an AudioContext only after a user gesture. The browser decodes the local static assets; 35% is the default volume. Separate per-cue toggles, all/notifications-only/mute presets, and previews are available in the header of both the notebook and photo mode. Preferences are browser-local and shared across modes. No repeated alerts for existing findings, same-rule re-renders or loaded drafts; notifications are rate limited, and typing is interrupted during notifications. Hidden editors do not play cues. The voice search mic suppresses automatic sounds. Browser autoplay/mute settings may prevent audible playback.

The notebook also keeps the twelve most recently accepted corrections/rewrites in the current editing session. The immediately preceding adoption can be undone only if that exact draft has not changed. This record is not uploaded or synchronized.

Automated tests check sound preference validation, duplicate notification and cooldown policy, WAV formats/levels, and browser playback starts. Listening quality and device-specific audio output require real-device confirmation.
