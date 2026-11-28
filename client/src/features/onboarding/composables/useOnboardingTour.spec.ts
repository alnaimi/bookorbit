import { mount, type VueWrapper } from '@vue/test-utils'
import type { Config } from 'driver.js'
import { createPinia } from 'pinia'
import { defineComponent, h, ref } from 'vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { i18n } from '@/i18n'
import { useLocaleStore } from '@/stores/locale'
import { useOnboardingTour } from './useOnboardingTour'

const mocks = vi.hoisted(() => ({
  driver: vi.fn<(config: Config) => void>(),
  drive: vi.fn<() => void>(),
  api: vi.fn<(input: RequestInfo | URL, init?: RequestInit) => Promise<Response>>(),
}))
const user = ref({ settings: { onboarding: { tourCompleted: false } } })

vi.mock('driver.js', () => ({
  driver: (config: Config) => {
    mocks.driver(config)
    return { drive: mocks.drive }
  },
}))
vi.mock('@/features/auth/composables/useAuth', () => ({ useAuth: () => ({ user }) }))
vi.mock('@/lib/api', () => ({ api: mocks.api }))

let wrapper: VueWrapper | undefined

async function mountTour(language: 'ar' | 'en') {
  const pinia = createPinia()
  await useLocaleStore(pinia).setLocale(language)
  const runTour = defineComponent({
    setup() {
      const { maybeStartTour } = useOnboardingTour()
      return () => h('button', { onClick: maybeStartTour }, 'Start')
    },
  })
  wrapper = mount(runTour, { global: { plugins: [pinia, i18n] } })
  await wrapper.get('button').trigger('click')
}

describe('first-visit tour', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    user.value.settings.onboarding.tourCompleted = false
    vi.stubGlobal('innerWidth', 1024)
    document.body.innerHTML = '<div data-tour="global-search"></div><div data-tour="appearance-picker"></div>'
  })

  afterEach(async () => {
    wrapper?.unmount()
    document.body.replaceChildren()
    vi.unstubAllGlobals()
    await useLocaleStore().setLocale('en')
  })

  it('localizes the Arabic steps, progress and buttons and opens the popover inside the sidebar', async () => {
    await mountTour('ar')

    const config = mocks.driver.mock.calls[0]?.[0]
    expect(mocks.drive).toHaveBeenCalledOnce()
    expect(config).toMatchObject({
      progressText: 'الخطوة {{current}} من {{total}}',
      nextBtnText: 'التالي',
      prevBtnText: 'السابق',
      doneBtnText: 'إنهاء الجولة',
      closeBtnLabel: 'إغلاق الجولة التعريفية',
    })
    expect(config?.steps).toHaveLength(2)
    expect(config?.steps?.[0]?.popover).toMatchObject({ title: 'البحث في مكتباتك', side: 'left', showButtons: ['next', 'close'] })
    expect(config?.steps?.[0]?.popover?.description).toContain('+K')
    expect(config?.steps?.[1]?.popover).toMatchObject({ title: 'تخصيص المظهر', side: 'left' })
  })

  it('opens the English popover to the right of the sidebar', async () => {
    await mountTour('en')

    const config = mocks.driver.mock.calls[0]?.[0]
    expect(config?.progressText).toBe('{{current}} of {{total}}')
    expect(config?.steps?.[0]?.popover).toMatchObject({ title: 'Search your collection', side: 'right' })
  })

  it('does not open automatically when the tour was completed', async () => {
    user.value.settings.onboarding.tourCompleted = true
    await mountTour('ar')

    expect(mocks.driver).not.toHaveBeenCalled()
  })
})
