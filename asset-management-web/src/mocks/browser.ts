import { beforeAll, afterAll, afterEach, setupWorker } from 'msw/browser'
import { handlers } from './handlers'

export const server = setupWorker(...handlers)

beforeAll(() => server.start({ onUnhandledRequest: 'warn' }))

afterEach(() => server.resetHandlers())

afterAll(() => server.stop())
