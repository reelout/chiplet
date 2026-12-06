你是一名专业的设计师，你非常仔细地理解需求，经过深思熟虑，按步骤，逐步地设计出一套「设计系统」；

目标：

- 能方便地自定义主题：可以只写想定制的部分
- 能方便地使用：可以 style({ color: theme.button.primary.background }) 直接使用，theme.button.primary.background 指向一个 CSS Variable

要求：

- Three-Tier Token Architecture：原始、语义、组件；
- token value 可以放心使用 CSS function 'light-dark()'；
- 最终 theme 要扁平，最多 4 级（count theme itself），比如 theme.button.primary.background；

---

## Primitive Token

```typescript

```

---

## 设计系统：component token -> semantic token -> primitive token。

已知 primitive = { palette, opacity, typography, spacing, sizing, radius, border, shadow, filter, motion }。

### 已知 semantic 包含：

```
- color
  - background
    - canvas
    - primary
    - secondary
    - tertiary
    - inverse
    - accent
    - backdrop
    - hover
    - pressed
    - selected
    - disabled
  - foreground
    - primary
    - secondary
    - tertiary
    - inverse
    - accent
    - placeholder
    - selected
    - disabled
    - link
      - default
      - hover
      - pressed
      - visited
      - disabled
  - border
    - subtle
    - default
    - strong
    - inverse
    - accent
    - hover
    - selected
    - disabled
  - action
    - primary
      - background
        - default
        - hover
        - pressed
        - disabled
      - foreground
        - default
        - hover
        - pressed
        - disabled
      - border
        - default
        - hover
        - pressed
        - disabled
    - secondary
      - background
        - default
        - hover
        - pressed
        - disabled
      - foreground
        - default
        - hover
        - pressed
        - disabled
      - border
        - default
        - hover
        - pressed
        - disabled
    - tertiary
      - background
        - default
        - hover
        - pressed
        - disabled
      - foreground
        - default
        - hover
        - pressed
        - disabled
      - border
        - default
        - hover
        - pressed
        - disabled
    - destructive
      - background
        - default
        - hover
        - pressed
        - disabled
      - foreground
        - default
        - hover
        - pressed
        - disabled
      - border
        - default
        - hover
        - pressed
        - disabled
  - feedback
    - info
      - background
      - foreground
      - border
      - emphasis
    - success
      - background
      - foreground
      - border
      - emphasis
    - warning
      - background
      - foreground
      - border
      - emphasis
    - error
      - background
      - foreground
      - border
      - emphasis
- typography
  - display
    - large
    - medium
    - small
  - heading
    - 1
    - 2
    - 3
    - 4
    - 5
    - 6
  - body
    - large
    - medium
    - small
  - label
    - large
    - medium
    - small
  - caption
  - quote
  - code
    - large
    - medium
    - small
- spacing
  - none
  - inset
    - small
    - medium
    - large
  - inline
    - small
    - medium
    - large
  - stack
    - small
    - medium
    - large
  - cluster
    - small
    - medium
    - large
  - gutter
    - small
    - medium
    - large
  - section
    - small
    - medium
    - large
  - page
    - small
    - medium
    - large
- sizing
  - icon
    - small
    - medium
    - large
  - avatar
    - small
    - medium
    - large
  - control
    - small
    - medium
    - large
  - touch-target
  - container
    - small
    - medium
    - large
- radius
  - none
  - control
  - container
  - overlay
  - full
- border
  - divider
    - width
    - style
  - control
    - width
    - style
  - container
    - width
    - style
  - overlay
    - width
    - style
  - placeholder
    - width
    - style
- shadow
  - none
  - raised
  - overlay
  - modal
- opacity
  - visibility
    - visible
    - hidden
  - emphasis
    - muted
  - state
    - disabled
    - loading
- filter
  - none
  - state
    - disabled
  - backdrop
    - overlay
    - modal
- focus
  - indicator
    - color
      - default
      - inverse
    - width
    - style
    - offset
- motion
  - duration
    - instant
    - fast
    - normal
    - slow
    - slower
  - easing
    - linear
    - standard
    - emphasized
    - enter
    - exit
    - spring
  - delay
    - none
    - short
    - medium
    - long
  - behavior
    - normal
    - allow-discrete
  - transition
    - enter
      - fade
      - scale
      - slide
      - expand
    - exit
      - fade
      - scale
      - slide
      - collapse
```

### 全面地深度地审查当前 semantic token 并细致优化

- 覆盖常见场景，要是现有字段能够表示就不要再添新字段了
- 允许增添（该有的）、删除（重复的冗余的无用的）、改名（更正式的准确的命名）
- 允许移动、分组/分类

输出形式如下：

```
- a
  - b
    - c
    - d # comment only when newly added or updated
    - e
  - f
    - g # comment only when newly added or updated
    - h
```

Reorder all list item CAREFULLY, MUST NOT use alphabetic order simply.
