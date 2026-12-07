export const SERVER_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8787"
export const HOOKS_URL = process.env.NEXT_PUBLIC_HOOKS_URL || "http://localhost:8002"

export const APP_NAME = "Trigr"

export const GITHUB_URL = "https://github.com/pulkitgxrg/trigr"
export const LICENSE_URL = `${GITHUB_URL}/blob/main/LICENSE`

export const API = {
  login: "/api/user/login",
  signup: "/api/user/signup",
  zaps: "/api/zap",
  availableTriggers: "/api/trigger/available",
  availableActions: "/api/action/available",
} as const

export const TOKEN_COOKIE = "token"
export const TOKEN_TTL_DAYS = 7

export const ROUTES = {
  home: "/",
  login: "/login",
  signup: "/signup",
  dashboard: "/dashboard",
  createWorkflow: "/create-workflow",
  editWorkflow: (id: string) => `/workflows/${id}/edit`,
  workflowRuns: (id: string) => `/workflows/${id}/runs`,
} as const

export const ZAP_GRID = "grid gap-4 md:grid-cols-2 xl:grid-cols-3"

export const COLORS = {
  lime: "#c6f36b",
  ink: "#0b0c0b",
  inkRaised: "#141514",
  inkHover: "#111211",
  page: "#f4f4f2",
  mint: "#e7efe9",
  dot: "#d4d4d0",
} as const

export const TINTS = [
  { bg: "#fde8ec", stroke: "#e2557a" },
  { bg: "#e2f0fa", stroke: "#2e9fd3" },
  { bg: "#e3f2e7", stroke: "#2f9a55" },
  { bg: "#eee8fb", stroke: "#8466dc" },
  { bg: "#fff0e2", stroke: "#e9842f" },
] as const

export const TINT = {
  rose: TINTS[0],
  sky: TINTS[1],
  mint: TINTS[2],
  lavender: TINTS[3],
  peach: TINTS[4],
} as const
