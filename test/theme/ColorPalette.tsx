import { Switch } from '#component/checkbox/Switch'
import { Roving } from '#hook/accessibility/keyboard/Roving'
import { darkColorSchemeClass, lightColorSchemeClass, themeClass } from '#theme'
import { rgbaToRgb } from '#theme/color'
import { primitive } from '#theme/primitive'
import { semantic } from '#theme/semantic.css'
import clsx from 'clsx'
import Color from 'colorjs.io'
import { createContext, use, useCallback, useEffect, useRef, useState } from 'react'

type ResolvedColorScheme = 'light' | 'dark'
type ColorName = keyof typeof primitive.palette
type ColorToken = { name: string; value: string }
type ColorEntry = ColorName | ColorToken

const palette = primitive.palette

const mixAlpha = (
  base: ColorName,
  opacity: keyof typeof primitive.opacity,
  name: string
): ColorToken => ({
  name,
  value: `color-mix(in oklch, ${palette[base]} calc(${primitive.opacity[opacity]} * 100%), transparent)`,
})

const LightBack = 'neutral1' satisfies ColorName
const LightFore = 'neutral16' satisfies ColorName

const DarkBack = 'neutral16' satisfies ColorName
const DarkFore = 'neutral2' satisfies ColorName

const ActionNeutral: readonly ColorToken[] = [
  {
    name: 'action.neutral.background.default',
    value: semantic.color.action.neutral.background.default,
  },
  {
    name: 'action.neutral.background.hover',
    value: semantic.color.action.neutral.background.hover,
  },
  {
    name: 'action.neutral.background.pressed',
    value: semantic.color.action.neutral.background.pressed,
  },
]

const Disabled = {
  color: {
    name: 'foreground.disabled',
    value: semantic.color.foreground.disabled,
  } satisfies ColorToken,
  background: {
    name: 'background.disabled',
    value: semantic.color.background.disabled,
  } satisfies ColorToken,
  border: {
    name: 'border.disabled',
    value: semantic.color.border.disabled,
  } satisfies ColorToken,
} as const

const Accent = {
  red: {
    light: {
      normal: 'red4' satisfies ColorName,
      hover: 'red3' satisfies ColorName,
      pressed: 'red5' satisfies ColorName,
      foreground: 'red4' satisfies ColorName,
    },
    dark: {
      normal: 'red5' satisfies ColorName,
      hover: 'red4' satisfies ColorName,
      pressed: 'red6' satisfies ColorName,
      foreground: 'red3' satisfies ColorName,
    },
  },
  amber: {
    light: {
      normal: 'amber3' satisfies ColorName,
      hover: 'amber2' satisfies ColorName,
      pressed: 'amber4' satisfies ColorName,
      foreground: 'amber7' satisfies ColorName,
    },
    dark: {
      normal: 'amber4' satisfies ColorName,
      hover: 'amber3' satisfies ColorName,
      pressed: 'amber5' satisfies ColorName,
      foreground: 'amber4' satisfies ColorName,
    },
  },
  green: {
    light: {
      normal: 'green3' satisfies ColorName,
      hover: 'green2' satisfies ColorName,
      pressed: 'green4' satisfies ColorName,
      foreground: 'green7' satisfies ColorName,
    },
    dark: {
      normal: 'green4' satisfies ColorName,
      hover: 'green3' satisfies ColorName,
      pressed: 'green5' satisfies ColorName,
      foreground: 'green4' satisfies ColorName,
    },
  },
  blue: {
    light: {
      normal: 'blue4' satisfies ColorName,
      hover: 'blue3' satisfies ColorName,
      pressed: 'blue5' satisfies ColorName,
      foreground: 'blue4' satisfies ColorName,
    },
    dark: {
      normal: 'blue5' satisfies ColorName,
      hover: 'blue4' satisfies ColorName,
      pressed: 'blue6' satisfies ColorName,
      foreground: 'blue3' satisfies ColorName,
    },
  },
} as const

const Feedback = {
  error: {
    background: {
      name: 'feedback.error.background',
      value: semantic.color.feedback.error.background,
    } satisfies ColorToken,
    foreground: {
      name: 'feedback.error.foreground',
      value: semantic.color.feedback.error.foreground,
    } satisfies ColorToken,
  },
  warning: {
    background: {
      name: 'feedback.warning.background',
      value: semantic.color.feedback.warning.background,
    } satisfies ColorToken,
    foreground: {
      name: 'feedback.warning.foreground',
      value: semantic.color.feedback.warning.foreground,
    } satisfies ColorToken,
  },
  success: {
    background: {
      name: 'feedback.success.background',
      value: semantic.color.feedback.success.background,
    } satisfies ColorToken,
    foreground: {
      name: 'feedback.success.foreground',
      value: semantic.color.feedback.success.foreground,
    } satisfies ColorToken,
  },
  info: {
    background: {
      name: 'feedback.info.background',
      value: semantic.color.feedback.info.background,
    } satisfies ColorToken,
    foreground: {
      name: 'feedback.info.foreground',
      value: semantic.color.feedback.info.foreground,
    } satisfies ColorToken,
  },
} as const

const BackgroundScale = {
  light: [
    mixAlpha('neutral11', 12, 'neutral11/12%'),
    mixAlpha('neutral11', 32, 'neutral11/32%'),
    mixAlpha('neutral11', 72, 'neutral11/72%'),
  ],
  dark: [
    mixAlpha('neutral10', 12, 'neutral10/12%'),
    mixAlpha('neutral10', 32, 'neutral10/32%'),
    mixAlpha('neutral10', 72, 'neutral10/72%'),
  ],
} as const

const BorderScale = {
  light: [
    mixAlpha('neutral11', 15, 'neutral11/15%'),
    mixAlpha('neutral11', 35, 'neutral11/35%'),
    mixAlpha('neutral11', 55, 'neutral11/55%'),
  ],
  dark: [
    mixAlpha('neutral10', 15, 'neutral10/15%'),
    mixAlpha('neutral10', 35, 'neutral10/35%'),
    mixAlpha('neutral10', 55, 'neutral10/55%'),
  ],
} as const

const ShadowScale = {
  light: [
    mixAlpha('neutral11', 9, 'neutral11/9%'),
    mixAlpha('neutral11', 29, 'neutral11/29%'),
    mixAlpha('neutral11', 49, 'neutral11/49%'),
  ],
  dark: [
    mixAlpha('neutral10', 9, 'neutral10/9%'),
    mixAlpha('neutral10', 29, 'neutral10/29%'),
    mixAlpha('neutral10', 49, 'neutral10/49%'),
  ],
} as const

const OverlayToken: ColorToken = {
  name: 'background.backdrop',
  value: semantic.color.background.backdrop,
}

const CategoryStyle: React.CSSProperties = {
  fontWeight: 'bold',
  textAlign: 'center',
  writingMode: 'vertical-rl',
}

const CellStyle: React.CSSProperties = {
  backgroundPosition: '0 0',
  backgroundSize: '1.5rem 1.5rem',
}

const LightCellStyle: React.CSSProperties = {
  ...CellStyle,
  colorScheme: 'light',
  color: palette[LightFore],
  backgroundColor: palette[LightBack],
}

const DarkCellStyle: React.CSSProperties = {
  ...CellStyle,
  colorScheme: 'dark',
  color: palette[DarkFore],
  backgroundColor: palette[DarkBack],
}

const Context = createContext({
  showContrastRatio: true,
})

export function ColorPalette() {
  const [showContrastRatio, setShowContrastRatio] = useState(true)

  return (
    <Context value={{ showContrastRatio }}>
      <div>
        <label
          style={{
            display: 'flex',
            gap: '0.5rem',
            placeItems: 'center',
            cursor: 'pointer',
          }}
        >
          <Switch
            checked={showContrastRatio}
            onChange={() => setShowContrastRatio((checked) => !checked)}
          />
          <span>Contrast ratio</span>
        </label>

        <table>
          <thead>
            <tr>
              <th></th>
              <th>Color</th>
              <th style={LightCellStyle}>
                Light
                <br />
                <i>default/hover/pressed</i>
              </th>
              <th style={DarkCellStyle}>
                Dark
                <br />
                <i>default/hover/pressed</i>
              </th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td></td>
              <td>neutral</td>
              <LightCell>
                <ColorGradient colors={ActionNeutral} style={{ color: palette[DarkFore] }} />
              </LightCell>
              <DarkCell>
                <ColorGradient colors={ActionNeutral} style={{ color: palette[LightFore] }} />
              </DarkCell>
            </tr>
            <tr>
              <td rowSpan={4} style={CategoryStyle}>
                Accent
              </td>
              <td>red</td>
              <LightCell>
                <ColorGradient
                  colors={[
                    Accent.red.light.normal,
                    Accent.red.light.hover,
                    Accent.red.light.pressed,
                  ]}
                  contrast={LightBack}
                  style={{ color: palette[LightBack] }}
                >
                  <ColorItem color={LightBack} contrast={Accent.red.light.foreground} />
                </ColorGradient>
              </LightCell>
              <DarkCell>
                <ColorGradient
                  colors={[Accent.red.dark.normal, Accent.red.dark.hover, Accent.red.dark.pressed]}
                  contrast={LightBack}
                  style={{ color: palette[LightBack] }}
                >
                  <ColorItem color={DarkBack} contrast={Accent.red.dark.foreground} />
                </ColorGradient>
              </DarkCell>
            </tr>
            <tr>
              <td>amber</td>
              <LightCell>
                <ColorGradient
                  colors={[
                    Accent.amber.light.normal,
                    Accent.amber.light.hover,
                    Accent.amber.light.pressed,
                  ]}
                  contrast={DarkBack}
                  style={{ color: palette[DarkBack] }}
                >
                  <ColorItem color={LightBack} contrast={Accent.amber.light.foreground} />
                </ColorGradient>
              </LightCell>
              <DarkCell>
                <ColorGradient
                  colors={[
                    Accent.amber.dark.normal,
                    Accent.amber.dark.hover,
                    Accent.amber.dark.pressed,
                  ]}
                  contrast={DarkBack}
                  style={{ color: palette[DarkBack] }}
                >
                  <ColorItem color={DarkBack} contrast={Accent.amber.dark.foreground} />
                </ColorGradient>
              </DarkCell>
            </tr>
            <tr>
              <td>green</td>
              <LightCell>
                <ColorGradient
                  colors={[
                    Accent.green.light.normal,
                    Accent.green.light.hover,
                    Accent.green.light.pressed,
                  ]}
                  contrast={DarkBack}
                  style={{ color: palette[DarkBack] }}
                >
                  <ColorItem color={LightBack} contrast={Accent.green.light.foreground} />
                </ColorGradient>
              </LightCell>
              <DarkCell>
                <ColorGradient
                  colors={[
                    Accent.green.dark.normal,
                    Accent.green.dark.hover,
                    Accent.green.dark.pressed,
                  ]}
                  contrast={DarkBack}
                  style={{ color: palette[DarkBack] }}
                >
                  <ColorItem color={DarkBack} contrast={Accent.green.dark.foreground} />
                </ColorGradient>
              </DarkCell>
            </tr>
            <tr>
              <td>blue</td>
              <LightCell>
                <ColorGradient
                  colors={[
                    Accent.blue.light.normal,
                    Accent.blue.light.hover,
                    Accent.blue.light.pressed,
                  ]}
                  contrast={LightBack}
                  style={{ color: palette[LightBack] }}
                >
                  <ColorItem color={LightBack} contrast={Accent.blue.light.foreground} />
                </ColorGradient>
              </LightCell>
              <DarkCell>
                <ColorGradient
                  colors={[
                    Accent.blue.dark.normal,
                    Accent.blue.dark.hover,
                    Accent.blue.dark.pressed,
                  ]}
                  contrast={LightBack}
                  style={{ color: palette[LightBack] }}
                >
                  <ColorItem color={DarkBack} contrast={Accent.blue.dark.foreground} />
                </ColorGradient>
              </DarkCell>
            </tr>
            <tr>
              <td rowSpan={4} style={CategoryStyle}>
                Feedback
              </td>
              <td>error</td>
              <LightCell>
                <ColorGradient
                  colors={[Feedback.error.background]}
                  contrast={Feedback.error.foreground}
                />
              </LightCell>
              <DarkCell>
                <ColorGradient
                  colors={[Feedback.error.background]}
                  contrast={Feedback.error.foreground}
                />
              </DarkCell>
            </tr>
            <tr>
              <td>warning</td>
              <LightCell>
                <ColorGradient
                  colors={[Feedback.warning.background]}
                  contrast={Feedback.warning.foreground}
                />
              </LightCell>
              <DarkCell>
                <ColorGradient
                  colors={[Feedback.warning.background]}
                  contrast={Feedback.warning.foreground}
                />
              </DarkCell>
            </tr>
            <tr>
              <td>success</td>
              <LightCell>
                <ColorGradient
                  colors={[Feedback.success.background]}
                  contrast={Feedback.success.foreground}
                />
              </LightCell>
              <DarkCell>
                <ColorGradient
                  colors={[Feedback.success.background]}
                  contrast={Feedback.success.foreground}
                />
              </DarkCell>
            </tr>
            <tr>
              <td>info</td>
              <LightCell>
                <ColorGradient
                  colors={[Feedback.info.background]}
                  contrast={Feedback.info.foreground}
                />
              </LightCell>
              <DarkCell>
                <ColorGradient
                  colors={[Feedback.info.background]}
                  contrast={Feedback.info.foreground}
                />
              </DarkCell>
            </tr>
            <tr>
              <td rowSpan={7} style={CategoryStyle}>
                Neutral
              </td>
              <td>neutral</td>
              <LightCell
                colSpan={2}
                style={{
                  background: `linear-gradient(90deg, ${palette[LightBack]} 0%, ${palette[LightBack]} 50%, ${palette[DarkBack]} 50%, ${palette[DarkBack]} 100%)`,
                  backgroundRepeat: 'repeat-y',
                }}
              >
                <ColorGradient
                  colors={[
                    'neutral1',
                    'neutral2',
                    'neutral3',
                    'neutral4',
                    'neutral5',
                    'neutral6',
                    'neutral7',
                    'neutral8',
                    'neutral9',
                    'neutral10',
                    'neutral11',
                    'neutral12',
                    'neutral13',
                    'neutral14',
                    'neutral15',
                    'neutral16',
                    'neutral17',
                  ]}
                  contrast={null}
                />
              </LightCell>
            </tr>
            <tr>
              <td>foreground</td>
              <LightCell>
                <ColorGradient
                  colors={[LightFore, 'neutral13', 'neutral11', 'neutral7']}
                  style={{ color: palette[DarkFore] }}
                />
              </LightCell>
              <DarkCell>
                <ColorGradient
                  colors={[DarkFore, 'neutral7', 'neutral10', 'neutral13']}
                  style={{ color: palette[LightFore] }}
                />
              </DarkCell>
            </tr>
            <tr>
              <td>background</td>
              <LightCell>
                <ColorGradient colors={BackgroundScale.light} />
              </LightCell>
              <DarkCell>
                <ColorGradient colors={BackgroundScale.dark} />
              </DarkCell>
            </tr>
            <tr>
              <td>border</td>
              <LightCell>
                <ColorGradient colors={BorderScale.light} />
              </LightCell>
              <DarkCell>
                <ColorGradient colors={BorderScale.dark} />
              </DarkCell>
            </tr>
            <tr>
              <td>shadow</td>
              <LightCell>
                <ColorGradient colors={ShadowScale.light} />
              </LightCell>
              <DarkCell>
                <ColorGradient colors={ShadowScale.dark} />
              </DarkCell>
            </tr>
            <tr>
              <td>overlay</td>
              <LightCell>
                <ColorGradient colors={[OverlayToken]} />
              </LightCell>
              <DarkCell>
                <ColorGradient colors={[OverlayToken]} />
              </DarkCell>
            </tr>
            <tr>
              <td>
                <a
                  href='https://www.w3.org/WAI/WCAG21/Understanding/non-text-contrast'
                  target='_blank'
                  rel='noreferrer'
                >
                  disabled
                </a>
              </td>
              <LightCell>
                <ColorGradient colors={[Disabled.background, Disabled.color]}>
                  <ColorItem
                    color={Disabled.background}
                    contrast={Disabled.color}
                    border={Disabled.border}
                  />
                </ColorGradient>
              </LightCell>
              <DarkCell>
                <ColorGradient colors={[Disabled.background, Disabled.color]}>
                  <ColorItem
                    color={Disabled.background}
                    contrast={Disabled.color}
                    border={Disabled.border}
                  />
                </ColorGradient>
              </DarkCell>
            </tr>
          </tbody>
        </table>
      </div>
    </Context>
  )
}

const CellContext = createContext<{
  background: ColorEntry
  scheme: ResolvedColorScheme
}>({
  background: LightBack,
  scheme: 'light',
})

function LightCell(props: React.ComponentProps<'td'>) {
  return (
    <CellContext value={{ background: LightBack, scheme: 'light' }}>
      <td
        {...props}
        className={clsx(themeClass, lightColorSchemeClass, props.className)}
        style={{
          ...LightCellStyle,
          ...props.style,
        }}
      />
    </CellContext>
  )
}

function DarkCell(props: React.ComponentProps<'td'>) {
  return (
    <CellContext value={{ background: DarkBack, scheme: 'dark' }}>
      <td
        {...props}
        className={clsx(themeClass, darkColorSchemeClass, props.className)}
        style={{
          ...DarkCellStyle,
          ...props.style,
        }}
      />
    </CellContext>
  )
}

function ColorGradient(props: {
  colors: readonly ColorEntry[]
  contrast?: ColorEntry | null
  style?: React.CSSProperties
  children?: React.ReactNode
}) {
  return (
    <div
      role='list'
      style={{
        display: 'flex',
        gap: '1rem',
        placeContent: 'space-between',
        placeItems: 'center',
      }}
    >
      <div
        style={{
          display: 'flex',
          placeContent: 'start',
          placeItems: 'center',
        }}
      >
        {props.colors.map((color, index, array) => (
          <ColorItem
            key={index}
            color={color}
            contrast={props.contrast}
            style={{
              ...props.style,
              borderRadius:
                array.length === 1
                  ? '0.25rem'
                  : index === 0
                    ? '0.25rem 0 0 0.25rem'
                    : index === array.length - 1
                      ? '0 0.25rem 0.25rem 0'
                      : '0',
            }}
          />
        ))}
      </div>

      {props.children && (
        <div
          style={{
            display: 'flex',
            placeContent: 'start',
            placeItems: 'center',
          }}
        >
          {props.children}
        </div>
      )}
    </div>
  )
}

function ColorItem(props: {
  color: ColorEntry
  contrast: ColorEntry | null | undefined
  border?: ColorEntry | undefined
  style?: React.CSSProperties
}) {
  const { showContrastRatio } = use(Context)

  const { background: canvas, scheme } = use(CellContext)

  const { contrast = canvas } = props

  const itemRef = useRef<HTMLDivElement>(null)
  const timerRef = useRef(0)

  const [copied, setCopied] = useState(false)
  const [title, setTitle] = useState(() => getColorName(props.color))
  const [ratio, setRatio] = useState<string | null>(null)

  const name = getColorName(props.color)

  const onClick = useCallback(() => {
    navigator.clipboard.writeText(name)

    setCopied(true)

    window.clearTimeout(timerRef.current)

    timerRef.current = window.setTimeout(() => setCopied(false), 1000)
  }, [name])

  useEffect(() => () => window.clearTimeout(timerRef.current), [])

  useEffect(() => {
    const scope = itemRef.current ?? document.body

    setTitle(
      contrast
        ? `${getColorDescription(contrast, scheme, scope)} on ${getColorDescription(props.color, scheme, scope)}`
        : getColorDescription(props.color, scheme, scope)
    )

    if (showContrastRatio && contrast) {
      setRatio(contrastRatio(contrast, props.color, canvas, scheme, scope).toFixed(2))
    } else {
      setRatio(null)
    }
  }, [canvas, contrast, props.color, scheme, showContrastRatio])

  return (
    <Roving
      ref={itemRef}
      title={title}
      aria-label={name}
      role='listitem'
      onClick={onClick}
      style={{
        position: 'relative',
        boxSizing: 'border-box',
        inlineSize: 'fit-content',
        minInlineSize: '3rem',
        blockSize: '3rem',
        margin: 'auto',
        fontSize: '0.875rem',
        lineHeight: '3rem',
        color: contrast ? getColorValue(contrast) : 'inherit',
        textAlign: 'center',
        cursor: 'pointer',
        userSelect: 'none',
        background: getColorValue(props.color),
        border: props.border ? `1px solid ${getColorValue(props.border)}` : 'none',
        borderRadius: '0.25rem',
        ...props.style,
      }}
    >
      {showContrastRatio && contrast && ratio}
      {copied && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            placeContent: 'center',
            placeItems: 'center',
            fontSize: '1.25rem',
            color: 'white',
            backgroundColor: '#0002',
            borderRadius: 'inherit',
          }}
        >
          ✓
        </div>
      )}
    </Roving>
  )
}

function getColorName(entry: ColorEntry) {
  return typeof entry === 'string' ? entry : entry.name
}

function getColorValue(entry: ColorEntry) {
  return typeof entry === 'string' ? palette[entry] : entry.value
}

function contrastRatio(
  foreground: ColorEntry,
  background: ColorEntry,
  canvas: ColorEntry,
  scheme: ResolvedColorScheme,
  scope: HTMLElement
) {
  let color1 = new Color(resolveColorValue(foreground, scheme, scope))
  let color2 = new Color(resolveColorValue(background, scheme, scope))
  const color3 = new Color(resolveColorValue(canvas, scheme, scope))

  if (color2.alpha < 1) {
    color2 = new Color(rgbaToRgb(toHex(color2), toHex(color3)))
  }

  if (color1.alpha < 1) {
    color1 = new Color(rgbaToRgb(toHex(color1), toHex(color2)))
  }

  return color1.contrastWCAG21(color2)
}

function resolveColorValue(entry: ColorEntry, scheme: ResolvedColorScheme, scope: HTMLElement) {
  const probe = document.createElement('span')
  probe.className = clsx(
    themeClass,
    scheme === 'light' ? lightColorSchemeClass : darkColorSchemeClass
  )
  probe.style.colorScheme = scheme
  probe.style.color = getColorValue(entry)
  probe.style.display = 'none'
  scope.appendChild(probe)
  const resolved = getComputedStyle(probe).color
  probe.remove()
  return resolved
}

function getColorDescription(entry: ColorEntry, scheme: ResolvedColorScheme, scope: HTMLElement) {
  const color = new Color(resolveColorValue(entry, scheme, scope))

  return `${getColorName(entry)} ${((color.oklch.l ?? 0) * 100).toFixed(2)}% (${toHex(color)})`
}

function toHex(color: Color) {
  return color.toString({ format: 'hex', collapse: false }).toUpperCase()
}
