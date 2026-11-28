import { driver } from 'driver.js'
import type { DriveStep } from 'driver.js'
import 'driver.js/dist/driver.css'
import { useI18n } from 'vue-i18n'
import { useModifierKey } from '@/composables/useModifierKey'
import { useAuth } from '@/features/auth/composables/useAuth'
import { api } from '@/lib/api'
import { useLocaleStore } from '@/stores/locale'

const TOUR_STEPS = [
  { target: 'sidebar-libraries', message: 'libraries' },
  { target: 'sidebar-smartScopes', message: 'smartScopes' },
  { target: 'sidebar-collections', message: 'collections' },
  { target: 'global-search', message: 'search' },
  { target: 'book-dock-btn', message: 'bookDock' },
  { target: 'statistics-btn', message: 'statistics' },
  { target: 'appearance-picker', message: 'appearance' },
] as const

export function useOnboardingTour() {
  const { user, me } = useAuth()
  const { t } = useI18n()
  const { modifierKey } = useModifierKey()
  const localeStore = useLocaleStore()

  function isMobileViewport(): boolean {
    return typeof window !== 'undefined' && window.innerWidth < 768
  }

  function isTourCompleted(): boolean {
    return user.value?.settings?.onboarding?.tourCompleted === true
  }

  function buildSteps(): DriveStep[] {
    const side = localeStore.direction === 'rtl' ? 'left' : 'right'
    const steps: DriveStep[] = []
    for (const { target, message } of TOUR_STEPS) {
      const element = `[data-tour="${target}"]`
      if (!document.querySelector(element)) continue
      steps.push({
        element,
        popover: {
          title: t(`onboarding.tour.steps.${message}.title`),
          description:
            message === 'search'
              ? t('onboarding.tour.steps.search.description', { shortcut: `\u2066${modifierKey.value}+K\u2069` })
              : t(`onboarding.tour.steps.${message}.description`),
          side,
          align: message === 'appearance' ? 'end' : 'start',
          ...(steps.length === 0 && { showButtons: ['next', 'close'] }),
        },
      })
    }
    return steps
  }

  function markCompletedLocally(): void {
    if (!user.value) return
    user.value = {
      ...user.value,
      settings: {
        ...user.value.settings,
        onboarding: { tourCompleted: true },
      },
    }
  }

  function persistCompletion(): void {
    api('/api/v1/users/me/settings', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ settings: { onboarding: { tourCompleted: true } } }),
    }).catch(() => {})
  }

  function startTour(): void {
    const steps = buildSteps()
    if (steps.length === 0) return

    const driverObj = driver({
      showProgress: true,
      progressText: t('onboarding.tour.progress', { current: '{{current}}', total: '{{total}}' }),
      nextBtnText: t('common.next'),
      prevBtnText: t('common.previous'),
      doneBtnText: t('onboarding.tour.done'),
      closeBtnLabel: t('onboarding.tour.close'),
      disableActiveInteraction: true,
      onDestroyed: () => {
        markCompletedLocally()
        persistCompletion()
      },
      steps,
    })

    driverObj.drive()
  }

  function maybeStartTour(): void {
    if (isMobileViewport()) return
    if (isTourCompleted()) return
    startTour()
  }

  async function resetTour(): Promise<boolean> {
    const response = await api('/api/v1/users/me/settings', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ settings: { onboarding: { tourCompleted: false } } }),
    })
    if (!response.ok) return false
    await me()
    return true
  }

  return { maybeStartTour, resetTour }
}
