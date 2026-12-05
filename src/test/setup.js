import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, beforeEach, vi } from 'vitest'

window.scrollTo = vi.fn()

if (typeof HTMLDialogElement !== 'undefined') {
  HTMLDialogElement.prototype.showModal = function showModal() {
    this.setAttribute('open', '')
  }
  HTMLDialogElement.prototype.close = function close() {
    this.removeAttribute('open')
  }
}

beforeEach(() => {
  localStorage.clear()
  sessionStorage.clear()
  document.documentElement.dataset.theme = 'dark'
})

afterEach(() => {
  cleanup()
})
