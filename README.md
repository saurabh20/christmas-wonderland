# Christmas Wonderland

A Claude Code mod that turns the desktop and mobile app into a cozy Christmas cabin in a snowy pine meadow, with northern lights, twinkling tree lights and falling snow. The weather follows your session: snowfall grows with the tokens you use, and as the context window fills it builds from a peaceful evening into a full Christmas superstorm with wind, frost, lightning and a swirling vortex.

Built with ❤️ by Saurabh Mukhekar

## Install

In a terminal Claude Code session:

```
/plugin install christmas-wonderland --marketplace saurabh20/christmas-wonderland
```

Answer `y` to add the marketplace, then pick the user scope. From a shell: `claude plugin install christmas-wonderland --marketplace saurabh20/christmas-wonderland`.

In the desktop app, where `/plugin` does not run: click + next to the prompt box, then Plugins, Add marketplace with `saurabh20/christmas-wonderland`, then Add plugin.

## Use

| Command | What it does |
| --- | --- |
| `/xmas on`, `off`, `toggle` | Turn the theme on or off (off restores the default look) |
| `/xmas intensity low\|normal\|high` | Amount of snow |
| `/xmas preview 0-100` | Preview a context level, for example `/xmas preview 80`; `/xmas preview off` returns to live data |
| `/xmas reset` | Restore the default settings |
| `/xmas status` | Show the current state |

## Notes

- The theme and animated backdrop draw in the Claude desktop and mobile apps. The terminal and editor extensions draw no themes, so there you only get the `/xmas` command.
- Snowfall uses your real context-window reading and the tokens used this session (counted from when the mod loads).
- Only one mod's backdrop shows at a time.

MIT licensed.
