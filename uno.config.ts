import { defineConfig, presetUno, transformerVariantGroup } from 'unocss'

export default defineConfig({
  presets: [presetUno()],
  transformers: [transformerVariantGroup()],
  shortcuts: {
    'flex-center': 'flex justify-center items-center',
    'flex-between': 'flex justify-between items-center',
    'flex-end': 'flex justify-end items-center',
    'flex-col-center': 'flex flex-col justify-center items-center',
    'wh-full': 'w-full h-full'
  },
  rules: [
    [/^p-(\d+)px$/, ([, d]) => ({ padding: `${d}px` })],
    [/^m-(\d+)px$/, ([, d]) => ({ margin: `${d}px` })]
  ]
})
