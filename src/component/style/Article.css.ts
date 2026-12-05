import { globalStyle, style } from '@vanilla-extract/css'

const footerGap = '1.25rem'
const contentMaxWidth = '48rem'

export const articleClass = style({
  maxInlineSize: contentMaxWidth,
  paddingInline: '1.5rem',
  margin: 'auto',
  fontFamily: `'Proxima Nova', 'Myriad Set Pro', 'Lucida Grande', 'Helvetica Neue', Helvetica, Arial, Verdana, sans-serif`,
  fontSize: '0.875rem',
  lineHeight: '1.25rem',
})

globalStyle(`${articleClass} h1, ${articleClass} section`, {
  color: 'light-dark(#131313, #fff)',
  background: 'light-dark(#fff, #131313)',
})

globalStyle(
  ['h1', 'h2', 'h3', 'p', 'ul', 'ol', 'pre', 'hr', 'section']
    .map((selector) => `${articleClass} ${selector}`)
    .join(', '),
  {
    maxInlineSize: contentMaxWidth,
    margin: 'auto',
  }
)

globalStyle(`${articleClass} h1`, {
  padding: '2.5rem 2rem',
  fontFamily: `'Proxima Nova', 'Segoe UI Light', Quicksand, 'Myriad Set Pro', 'Lucida Grande', sans-serif`,
  fontSize: '2rem',
  lineHeight: '3rem',
  textAlign: 'center',
})

globalStyle(`${articleClass} h2`, {
  padding: '1rem 1.5rem 0.75rem 1.25rem',
  fontSize: '1.125rem',
  lineHeight: '1.75rem',
  borderInlineStart: '0.25rem solid #aaf',
})

globalStyle(`${articleClass} h3`, {
  position: 'relative',
  marginBlock: '1.25rem',
})

globalStyle(`${articleClass} h3::before`, {
  position: 'absolute',
  insetBlock: '0.1875rem 0.375rem',
  insetInlineStart: '-1.5rem',
  content: '',
  borderInlineStart: '0.25rem solid #999',
})

globalStyle(`${articleClass} p, ${articleClass} li`, {
  marginBlock: '1.25rem',
})

globalStyle(`${articleClass} ul`, {
  paddingInlineStart: '1em',
  listStyle: 'circle',
})

globalStyle(`${articleClass} ol`, {
  paddingInlineStart: '1em',
  listStyle: 'auto',
})

globalStyle(`${articleClass} a`, {
  color: '#08c',
})

globalStyle(`${articleClass} a:hover`, {
  color: '#15c',
  textDecoration: 'underline',
  textDecorationColor: '#58e',
})

globalStyle(`${articleClass} a:focus-visible`, {
  outline: '0.0625rem dotted rgb(0 0 0 / 75%)',
  outlineOffset: '0.125rem',
})

globalStyle(`${articleClass} a[download]`, {
  display: 'inline-block',
  blockSize: '1.75rem',
  padding: '0 0.5rem',
  fontSize: '0.875rem',
  lineHeight: '1.75rem',
  color: 'light-dark(#fff, #fff)',
  background: 'light-dark(#acc, #222)',
  borderRadius: '0.125rem',
})

globalStyle(`${articleClass} :has(> a[download]:only-child)`, {
  paddingInline: '1.5rem',
})

globalStyle(`${articleClass} a[download]:hover`, {
  color: '#fff',
  textDecoration: 'none',
  background: '#8aa',
})

globalStyle(`${articleClass} a[download]:focus-visible`, {
  outline: '0.125rem solid rgb(102 136 136 / 40%)',
  outlineOffset: '0.0625rem',
  background: '#688',
})

globalStyle(`${articleClass} code`, {
  display: 'inline-block',
  padding: '0.125rem',
  fontFamily: `Monaco, 'Andale Mono', 'Bitstream Vera Sans Mono', Consolas, 'Courier New', monospace`,
  fontSize: '0.875rem',
  lineHeight: '1rem',
  verticalAlign: 'top',
  color: '#333',
  whiteSpace: 'pre',
  background: '#e5e5e5',
  borderRadius: '0.125rem',
})

globalStyle(`${articleClass} code::selection`, {
  background: '#bbb',
})

globalStyle(`${articleClass} section`, {
  padding: '0.25rem 1.5rem',
})

globalStyle(`${articleClass} footer`, {
  display: 'flex',
  gap: footerGap,
  placeContent: 'center',
  placeItems: 'center',
  marginBlock: '2.5rem',
  overflow: 'clip',
  color: '#aaf',
})

globalStyle(`${articleClass} footer::selection`, {
  color: '#88d',
  background: '#ccc',
})

globalStyle(`${articleClass} footer strong, ${articleClass} footer time`, {
  position: 'relative',
})

globalStyle(`${articleClass} footer strong::before, ${articleClass} footer time::after`, {
  position: 'absolute',
  insetBlockStart: '0.5625rem',
  inlineSize: contentMaxWidth,
  blockSize: '0.125rem',
  content: '',
  background: 'currentcolor',
})

globalStyle(`${articleClass} footer strong::before`, {
  insetInlineEnd: '100%',
  marginInlineEnd: footerGap,
})

globalStyle(`${articleClass} footer time::after`, {
  insetInlineStart: '100%',
  marginInlineStart: footerGap,
})
