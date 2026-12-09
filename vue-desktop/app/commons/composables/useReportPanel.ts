import { reactive } from 'vue'

import { t } from '@/commons/i18n/i18n'

const REPORT_DURATION_MS = 5000
const ERROR_DURATION_MS = 10000

interface ReportPanelState {
  loadingMessage: string
  loadingHidden: boolean
  reportMessage: string
  reportHidden: boolean
  reportHtml: boolean
  closeReportButtonVisible: boolean
  errorMessage: string
  errorHidden: boolean
  errorHtml: boolean
}

export const reportPanelState = reactive<ReportPanelState>({
  loadingMessage: '',
  loadingHidden: true,
  reportMessage: '',
  reportHidden: true,
  reportHtml: false,
  closeReportButtonVisible: false,
  errorMessage: '',
  errorHidden: true,
  errorHtml: false,
})

let reportTimeout = -1
let errorTimeout = -1

export function hideReport(): void {
  reportPanelState.reportHidden = true
  reportPanelState.closeReportButtonVisible = false
  reportPanelState.reportHtml = false
}

export function hideError(): void {
  reportPanelState.errorHidden = true
  reportPanelState.errorHtml = false
}

export function showLoading(message = ''): void {
  reportPanelState.loadingMessage = message || t('COREWEBCLIENT/INFO_LOADING')
  reportPanelState.loadingHidden = false
}

export function hideLoading(): void {
  reportPanelState.loadingHidden = true
}

export function showReport(
  message: string,
  delay = REPORT_DURATION_MS,
  useHtml = false,
): void {
  if (!message) {
    hideReport()
    return
  }

  reportPanelState.reportMessage = message
  reportPanelState.reportHtml = useHtml
  reportPanelState.reportHidden = false
  clearTimeout(reportTimeout)

  if (delay === 0) {
    reportPanelState.closeReportButtonVisible = true
  } else {
    reportPanelState.closeReportButtonVisible = false
    reportTimeout = window.setTimeout(hideReport, delay)
  }
}

export function showError(message: string, disableAutohide = false, useHtml = false): void {
  if (!message) {
    hideError()
    return
  }

  reportPanelState.errorMessage = message
  reportPanelState.errorHtml = useHtml
  reportPanelState.errorHidden = false
  clearTimeout(errorTimeout)

  if (!disableAutohide) {
    errorTimeout = window.setTimeout(hideError, ERROR_DURATION_MS)
  }
}

export function closeError(): void {
  hideError()
}

export function useReportPanel() {
  return {
    state: reportPanelState,
    showLoading,
    hideLoading,
    showReport,
    showError,
    closeError,
    hideReport,
  }
}
