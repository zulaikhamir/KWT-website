# Archive

Things the site no longer uses, kept in case we want them back. Nothing in here is part of the
live site, and the site doesn't need this folder to build.

| Where | What |
| --- | --- |
| `src/` | Old sections, components, 3D scenes and pictures |
| `public/` | Old pictures that used to have their own web address |
| `commented-code.md` | Code that was commented out in files we still use |
| `fonts/` | The logo font. Personal-use licence, so git ignores it and it stays on your computer only |

## Bringing something back

Files keep their original path, so move them back to the same place without the `archive/` part:

```
archive/src/components/sections/home/JoinCTA.tsx  ->  src/components/sections/home/JoinCTA.tsx
```

Then import it where you need it. If the build says something is missing, that file is probably
in here too. For public pictures, `archive/public/team/x.jpg` goes back to `public/team/x.jpg`.
