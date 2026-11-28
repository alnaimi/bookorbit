import { mount } from '@vue/test-utils'
import { ConfigProvider, DialogDescription, DialogRoot, DialogTitle } from 'reka-ui'
import { describe, expect, it } from 'vitest'
import { h, nextTick } from 'vue'
import SheetContent from './SheetContent.vue'

describe('SheetContent direction', () => {
  it.each([
    { dir: 'ltr', side: undefined, edge: 'right-0' },
    { dir: 'rtl', side: undefined, edge: 'left-0' },
    { dir: 'rtl', side: 'right', edge: 'right-0' },
  ] as const)('opens on $edge with $dir and side $side', async ({ dir, side, edge }) => {
    const wrapper = mount(ConfigProvider, {
      props: { dir },
      attachTo: document.body,
      slots: {
        default: () =>
          h(DialogRoot, { defaultOpen: true }, () =>
            h(SheetContent, { side }, () => [h(DialogTitle, () => 'Test sheet'), h(DialogDescription, () => 'Preview')]),
          ),
      },
    })

    try {
      await nextTick()
      const sheet = document.querySelector('[data-slot="sheet-content"]')
      expect(sheet?.classList.contains(edge)).toBe(true)
      expect(sheet?.querySelector('button')?.classList.contains('end-4')).toBe(true)
    } finally {
      wrapper.unmount()
    }
  })
})
