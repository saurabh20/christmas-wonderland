import type { Hook, Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'
import { STAGES, buildScene, stageOf } from './scene.js'

// Midnight blue, icy blue, snow white, Christmas red, pine green, golden light, frosted silver.
const { theme, problems } = makeColors({
  label: 'Christmas wonderland',
  only: 'dark',
  roles: { accent: '#A8DFFF', danger: '#D62839', success: '#3f9d6e', warning: '#FFD166', pro: '#b79ced' },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#101B35',
        'surface-1': '#131f3c',
        'surface-2': '#162342',
        'surface-3': '#172444',
        'text-primary': '#F5FAFF',
        'text-secondary': '#C9D6E8',
        'text-muted': '#a3b4d0',
      },
    },
  },
})

const LOOK: ThemeSetArgs = {
  colors: theme,
  overrideColorScheme: 'dark',
  backdrop: { scene: 'wonderland', glass: { blur: 12, tint: '#101B35', opacity: 0.5 } },
}
const PLAIN: ThemeSetArgs = { colors: theme, overrideColorScheme: 'dark' }

type Intensity = 'low' | 'normal' | 'high'
type Settings = { enabled: boolean; intensity: Intensity; preview: number | null }
const DEFAULTS: Settings = { enabled: true, intensity: 'normal', preview: null }
const SCALE: Record<Intensity, number> = { low: 0.55, normal: 1, high: 1.5 }

// Tokens this session has used (input, output and cache writes; cache reads
// are the same context counted again, so they stay out). Starts at 0 on load.
const TOKEN_SCALE = 600_000

let settings: Settings = { ...DEFAULTS }
let tokens = 0
let realCtx = 0 // 0..1, from the engine's own context reading
let shownCtx = 0 // eased toward the target
let shownLevel = 0
let drawnKey = ''
let svg = buildScene({ ctx: 0, level: 0, scale: 1 })

function targets() {
  const ctx = settings.preview === null ? realCtx : settings.preview / 100
  const tok = settings.preview === null ? Math.min(1, Math.sqrt(tokens / TOKEN_SCALE)) : ctx
  const level = Math.min(1, ctx * 0.8 + tok * 0.35 + (ctx >= 0.96 ? 0.2 : 0))
  return { ctx, level }
}

const q = (n: number) => Math.round(n * 20) / 20

/** Ease toward the targets, rebuild the scene only when a quantized step changes. */
function step(): boolean {
  const t = targets()
  const ease = (from: number, to: number) => (Math.abs(to - from) < 0.012 ? to : from + (to - from) * 0.25)
  shownCtx = ease(shownCtx, t.ctx)
  shownLevel = ease(shownLevel, t.level)
  const key = `${q(shownCtx)}|${q(shownLevel)}|${settings.intensity}`

  if (key === drawnKey) {
    return false
  }
  drawnKey = key
  svg = buildScene({ ctx: q(shownCtx), level: q(shownLevel), scale: SCALE[settings.intensity] })

  return true
}

function jump() {
  const t = targets()
  shownCtx = t.ctx
  shownLevel = t.level
  drawnKey = ''
  step()
}

type Api = Parameters<Hook<'session.start'>>[0]

async function save($: Api) {
  await $.store.set('settings', settings)
}

async function applyTheme($: Api) {
  try {
    const set = await $.theme.set(settings.enabled ? LOOK : PLAIN)

    if (!set.isDrawn) {
      $.ui.status(set.reason)
    }
  } catch (error) {
    $.ui.log(String(error))
    await $.theme.set(PLAIN)
  }
}

const HELP =
  'Usage: /xmas [on | off | toggle | intensity low|normal|high | preview 0-100 | preview off | reset | status]'

export const register: Register = on => {
  const describe = () => {
    const t = targets()
    const mode = settings.preview === null ? 'live context data' : `preview at ${settings.preview}%`
    return `Wonderland ${settings.enabled ? 'on' : 'off'} · intensity ${settings.intensity} · ${mode} · ${STAGES[stageOf(t.ctx)]} (context ${Math.round(t.ctx * 100)}%, ${tokens.toLocaleString('en-US')} tokens this session)`
  }

  on('session.start', async ($, e, next) => {
    const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))

    if (unpainted !== undefined) {
      $.ui.toast(unpainted)
    }
    const saved = (await $.store.get('settings')) as Partial<Settings> | undefined
    settings = { ...DEFAULTS, ...saved }

    await $.command.register({
      name: 'xmas',
      description: 'Christmas wonderland: on/off, intensity, preview, reset',
    })

    const { context } = await $.session.usage()
    realCtx = (context.percent ?? 0) / 100
    jump()
    await applyTheme($)

    $.clock.every(1200, () => {
      if (settings.enabled && step()) {
        $.ui.invalidate('ui.render')
      }
    })

    return next(e)
  })

  on('session.measure', async ($, e, next) => {
    if (e.changed.includes('context')) {
      realCtx = (e.context.percent ?? 0) / 100
    }

    return next(e)
  })

  on('turn.complete', async ($, e, next) => {
    const u = e.usage

    if (u) {
      tokens += u.input_tokens + u.output_tokens + u.cache_creation_input_tokens
    }

    return next(e)
  })

  on('command.run', { command: 'xmas' }, async ($, e) => {
    const [word = 'status', arg = ''] = e.args.trim().toLowerCase().split(/\s+/)

    if (word === 'on' || word === 'off' || word === 'toggle') {
      settings.enabled = word === 'toggle' ? !settings.enabled : word === 'on'
      await applyTheme($)
    } else if (word === 'intensity' && ['low', 'normal', 'high'].includes(arg)) {
      settings.intensity = arg as Intensity
    } else if (word === 'preview') {
      if (arg === 'off' || arg === '') {
        settings.preview = null
      } else if (Number.isFinite(Number(arg))) {
        settings.preview = Math.min(100, Math.max(0, Math.round(Number(arg))))
      } else {
        return { text: HELP }
      }
    } else if (word === 'reset') {
      settings = { ...DEFAULTS }
      await applyTheme($)
    } else if (word !== 'status') {
      return { text: HELP }
    }

    await save($)
    jump()
    $.ui.invalidate('ui.render')
    $.ui.status(`${STAGES[stageOf(targets().ctx)]}`)

    return { text: describe() }
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if (e.surface !== 'desktop' && e.surface !== 'mobile') {
      return next(e)
    }

    if (!settings.enabled || e.props.scene !== 'wonderland') {
      return next(e)
    }

    const { Svg } = $.ui.resolve(e)

    return <Svg source={svg} alt="A snowy Christmas cabin among pines under northern lights, snow falling" isInteractive />
  })
}
