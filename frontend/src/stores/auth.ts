// src/stores/auth.ts
import { defineStore } from 'pinia'
import { api, clearAuthStorage } from '@/services/api'
import { router } from '@/router'

type Me = { userId: string; email: string; role: string } | null

export const useAuth = defineStore('auth', {
  state: () => ({
    token: localStorage.getItem('ga_token') || '',
    expiresAt: Number(localStorage.getItem('ga_expiresAt') || 0),
    me: null as Me,
    lastMessage: '' as string, // mensagem opcional mostrada na tela de login
  }),

  getters: {
    isAuthed: (s) => !!s.token && Date.now() < s.expiresAt,
  },

  actions: {
    async login(email: string, password: string) {
      const { data } = await api.post('/auth/login', { email, password })

      this.token = data.access_token
      this.expiresAt = Date.now() + 4 * 60 * 60 * 1000 // 4h

      localStorage.setItem('ga_token', this.token)
      localStorage.setItem('ga_expiresAt', String(this.expiresAt))

      // injeta Authorization nas próximas requisições
      api.defaults.headers.common.Authorization = `Bearer ${this.token}`

      this.lastMessage = ''
      await this.fetchMe()
    },

    async fetchMe() {
      const { data } = await api.get('/users/me')
      this.me = data // { userId, email, role }
    },

    // logout com opção de NÃO navegar (útil para initFromStorage em rotas públicas)
    async logout(msg?: string, navigate: boolean = true) {
      this.token = ''
      this.expiresAt = 0
      this.me = null
      this.lastMessage = msg || ''

      // limpa storage + header Authorization
      clearAuthStorage()

      if (navigate && router.currentRoute.value.path !== '/login') {
        await router.replace({ path: '/login' })
      }
    },

    // chamado uma única vez no boot (router.beforeEach)
    // se o token expirou/inválido, apenas limpa estado (sem redirecionar)
    async initFromStorage() {
      if (!this.isAuthed) {
        await this.logout(undefined, false) // “logout silencioso”: sem navegação
        return
      }

      // restaura header e tenta popular /me
      api.defaults.headers.common.Authorization = `Bearer ${this.token}`
      try {
        await this.fetchMe()
      } catch {
        // se der ruim no /me, limpa tudo mas sem navegar
        await this.logout(undefined, false)
      }
    },
  },
})
