import { createRouter, createWebHistory } from 'vue-router'
import AppShell from '@/layouts/AppShell.vue'
import { useAuth } from '@/stores/auth'

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/login', component: () => import('@/views/Login.vue') },
    { path: '/register', component: () => import('@/views/Register.vue') },
    { path: '/forgot-password', component: () => import('@/views/ForgotPassword.vue') },
    { path: '/reset-password', component: () => import('@/views/ResetPassword.vue') },
    {
      path: '/',
      component: AppShell,
      meta: { auth: true },
      children: [
        { path: '', component: () => import('@/views/Dashboard.vue'), meta: { auth: true } },
        { path: 'colaboradores', component: () => import('@/views/ColabList.vue'), meta: { auth: true } },
        { path: 'atestados', component: () => import('@/views/AtestadosList.vue'), meta: { auth: true } },
        { path: 'atestados/novo', component: () => import('@/views/AtestadoCreate.vue'), meta: { auth: true } },
        { path: 'usuarios', component: () => import('@/views/UsersList.vue'), meta: { auth: true, roles: ['admin'] } }, //Exibir rota de usuários apenas para role admin
      ],
    },
    { path: '/:pathMatch(.*)*', redirect: '/login' },
  ],
})

let booted = false
router.beforeEach(async (to) => {
  const auth = useAuth()

  // restaura token/Authorization só na 1ª navegação
  if (!booted) {
    auth.initFromStorage()
    booted = true
  }

  const needAuth = to.matched.some(r => r.meta.auth)
  if (!needAuth) {
    // já logado? evita voltar para login/register/forgot/reset
    if (auth.isAuthed && ['/login','/register','/forgot-password','/reset-password'].includes(to.path)) {
      return (to.query.redirect as string) || '/'
    }
    return true
  }

  // rota privada sem sessão válida → redireciona
  if (!auth.isAuthed) {
    auth.lastMessage = 'Sessão expirada. Faça login novamente.'
    // limpa localmente sem navegar aqui
    auth.token = ''; auth.expiresAt = 0; auth.me = null
    try { localStorage.removeItem('ga_token'); localStorage.removeItem('ga_expiresAt') } catch {}
    return { path: '/login', query: { expired: '1', redirect: to.fullPath } }
  }

  // role-check (se a rota exigir papéis)
  const roles = to.matched.flatMap(r => (r.meta as any).roles ?? [])
  if (roles.length) {
    if (!auth.me) { try { await auth.fetchMe() } catch {} }
    const role = auth.me?.role || ''
    if (!roles.includes(role)) return { path: '/' } // ou /forbidden
  }

  return true
})
