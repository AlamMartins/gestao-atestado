// src/services/api.ts
import axios from 'axios'
import { router } from '@/router'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
})

// ---- helpers para limpar sessão ----
export function clearAuthStorage() {
  try {
    localStorage.removeItem('ga_token')
    localStorage.removeItem('ga_expiresAt')
  } catch {}
  // remove o header Authorization que possa ter ficado
  delete api.defaults.headers.common.Authorization
}

// injeta o token em toda request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('ga_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

let handling401 = false

api.interceptors.response.use(
  (resp) => resp,
  async (error) => {
    const status = error?.response?.status

    if (status === 401 && !handling401) {
      handling401 = true

      // limpa sessão
      clearAuthStorage()

      // tenta usar a store (se existir) pra feedback e estado
      try {
        const { useAuth } = await import('@/stores/auth')
        const auth = useAuth()
        auth.logout?.('Sessão expirada. Faça login novamente.')
      } catch {
        // ignore se não houver store carregada
      }

      // redireciona pro login com redirect back
      if (router.currentRoute.value.path !== '/login') {
        const redirect = router.currentRoute.value.fullPath
        await router.replace({ path: '/login', query: { expired: '1', redirect } })
      }

      handling401 = false
    }

    return Promise.reject(error)
  }
)

// ---- Endpoints específicos de Auth (esqueci a senha / redefinição) ----
export const AuthApi = {
  forgotPassword(email: string) {
    return api.post('/auth/forgot-password', { email })
  },
  resetPassword(token: string, password: string) {
    return api.post('/auth/reset-password', { token, password })
  },
}
