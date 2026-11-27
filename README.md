# 🎄 Christmas Wonderland

❄️ A cozy Christmas cabin in a snowy pine meadow, right inside your Claude app. The snow follows your session: it falls harder as you use tokens, and as your context window fills, a peaceful evening builds into a full **Christmas superstorm**. ⛈️

Crafted with ❤️ by [Saurabh Mukhekar](https://www.blogsaays.com) · 🌐 [www.blogsaays.com](https://www.blogsaays.com)

## ✨ Features

### 🌲 The scene

- 🏔️ **Animated winter night**: a snow-covered meadow, pine trees, rolling drifts and a deep midnight-to-purple dusk sky.
- 🏠 **Cozy log cabin**: warm glowing windows that flicker, a wreath on the door, a snowy roof with lights, and smoke curling from the chimney.
- 🎄 **Christmas lights**: red, gold, icy-blue and green lights on the trees and the cabin roof, gently flickering, and flickering faster as the storm grows.
- 🌌 **Northern lights**: soft green and violet aurora ribbons that drift slowly and fade away as the weather turns.
- ⭐ **Stars and moon**: twinkling stars that disappear behind the storm clouds.
- 🌲 **Parallax depth**: the background layers drift at different speeds for a sense of depth.
- ❄️ **Three layers of snow**: tiny far flakes, mid flakes and big soft near flakes, so the snow looks like it has depth.

### 🌨️ Weather that follows your session

- 🔢 **Token-driven snowfall**: the more tokens your session uses, the denser, bigger and faster the snow.
- 🧠 **Context-window storm**: it reads your real context usage and moves through six weather stages:

  | Context used | What you see |
  | --- | --- |
  | 0–25% | 🌙 Peaceful Christmas evening, light snow |
  | 26–50% | ❄️ Moderate snowfall, glowing lights |
  | 51–70% | 🌬️ Heavy snow, stronger wind and swirling flakes |
  | 71–85% | 🌨️ Intense blizzard, darker dramatic sky |
  | 86–95% | 🥶 Extreme snowstorm, frost on the edges, faint lightning |
  | 96–100% | ⚡ Christmas superstorm: swirling snow vortex, lightning flashes |

- 🌬️ **Wind and gusts**: snow drifts sideways and the gusts change direction as the storm builds.
- 🧊 **Frost and haze**: frost creeps in from the screen edges and a haze hides the background as context fills.
- 🌩️ **Lightning**: faint flashes from 86%, bright and frequent at 96% and above, with a pulsing red-violet sky.
- 🌀 **Superstorm mode**: at the limit, a swirling snow vortex tells you the context window is nearly full.
- 🪄 **Smooth changes**: the weather eases from one level to the next instead of jumping.

### 🎨 Look and feel

- 🎨 **Matching dark theme**: midnight blue, icy blue, snow white, Christmas red, pine green and golden light, with readable text.
- 🪟 **Frosted-glass panels**: the chat panels sit on a soft midnight veil over the scene so text stays easy to read.
- 💖 **Signature footer**: "Crafted with ❤️ by Saurabh Mukhekar | www.blogsaays.com" in the corner of the scene, with a beating heart and a gentle glow.

### ⚙️ Controls

- 🔛 **On/off switch**: turn the theme off and Claude returns to its default look.
- 🎚️ **Snow intensity**: low, normal or high.
- 👀 **Preview mode**: try any storm level from 0 to 100 without waiting for your context to fill.
- ♻️ **Reset**: restore the default settings in one command.
- 💾 **Remembers your choices** between sessions.

### 🔧 Lightweight

- 🪶 **Pure vector scene** driven by CSS animation: no images, fonts or heavy scripts.
- 🔍 **Only redraws in small steps** when the weather changes, so it stays light on your computer.
- 🧩 **Doesn't touch Claude's own features**: it only changes how the app looks.

## 📦 Install

In a terminal Claude Code session:

```
/plugin install christmas-wonderland --marketplace saurabh20/christmas-wonderland
```

Answer `y` to add the marketplace, then pick the user scope. From a shell: `claude plugin install christmas-wonderland --marketplace saurabh20/christmas-wonderland`.

In the desktop app, where `/plugin` does not run: click + next to the prompt box, then Plugins, Add marketplace with `saurabh20/christmas-wonderland`, then Add plugin.

## 🎮 Use

| Command | What it does |
| --- | --- |
| `/xmas on`, `off`, `toggle` | Turn the theme on or off (off restores the default look) |
| `/xmas intensity low\|normal\|high` | Amount of snow |
| `/xmas preview 80` | Preview a context level from 0 to 100; `/xmas preview off` returns to live data |
| `/xmas reset` | Restore the default settings |
| `/xmas status` | Show the current state |

## 📝 Notes

- 🖥️ The theme and animated backdrop draw in the Claude desktop and mobile apps. The terminal and editor extensions draw no themes, so there you only get the `/xmas` command.
- 🔢 The token count starts from when the mod loads in a session.
- 🧪 It's a Claude Code mod, so it runs in the Claude desktop and mobile apps, not as a browser extension.
- 🖼️ Only one mod's backdrop shows at a time.

## 🔗 Links

- 🌐 Website: [www.blogsaays.com](https://www.blogsaays.com)

MIT licensed. Crafted with ❤️ by Saurabh Mukhekar.
