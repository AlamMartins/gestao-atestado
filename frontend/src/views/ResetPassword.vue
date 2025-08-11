<!-- src/views/ResetPassword.vue -->
<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { api } from '@/services/api'
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { AlertCircle, CheckCircle2, Lock } from 'lucide-vue-next'

const route = useRoute()
const router = useRouter()

const token = ref<string>('')
const password = ref<string>('')
const loading = ref(false)
const err = ref('')
const msg = ref('')

onMounted(() => {
  const t = route.query.token
  token.value = typeof t === 'string' ? t : ''
  if (!token.value) {
    err.value = 'Link inválido ou expirado. Solicite um novo e-mail de redefinição.'
  }
})

const canSubmit = computed(() =>
  !!token.value && password.value.trim().length >= 6 && !loading.value
)

const submit = async () => {
  if (!canSubmit.value) return
  loading.value = true
  err.value = ''
  msg.value = ''
  try {
    await api.post('/auth/reset-password', {
      token: token.value,
      password: password.value, // <- backend espera "password"
    })
    msg.value = 'Senha alterada com sucesso! Você será redirecionado para o login...'
    setTimeout(() => router.push('/login'), 1200)
  } catch (e: any) {
    err.value = e?.response?.data?.message || 'Não foi possível redefinir a senha.'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="min-h-screen grid place-items-center bg-gradient-to-br from-blue-950 to-gray-600 p-4">
    <Card class="w-full max-w-sm">
      <CardHeader>
        <CardTitle class="text-3xl font-bold text-center">Definir nova senha</CardTitle>
      </CardHeader>

      <CardContent class="space-y-4">
        <div v-if="msg" class="flex items-center p-3 gap-2 rounded-md bg-green-100 text-green-800 border border-green-300">
          <CheckCircle2 class="h-5 w-5" />
          <p class="text-sm font-medium">{{ msg }}</p>
        </div>

        <div v-if="err" class="flex items-center p-3 gap-2 rounded-md bg-red-100 text-red-800 border border-red-300">
          <AlertCircle class="h-5 w-5" />
          <p class="text-sm font-medium">{{ err }}</p>
        </div>

        <div class="space-y-1">
          <Label for="password-input">Nova senha</Label>
          <div class="relative">
            <Lock class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              id="password-input"
              v-model="password"
              type="password"
              placeholder="mín. 6 caracteres"
              class="pl-9"
              :disabled="!token || loading"
              @keyup.enter="submit"
            />
          </div>
          <p class="text-xs text-muted-foreground">O link expira em 5 minutos a partir do pedido por e-mail.</p>
        </div>
      </CardContent>

      <CardFooter class="flex flex-col gap-3">
        <Button class="w-full flex " :disabled="!canSubmit" @click="submit">
          <span v-if="loading" class="h-4 w-4 animate-spin rounded-full border-2 border-white/50 border-t-white" />
          <span v-else>Alterar senha</span>
        </Button>
        <Button variant="secondary" class="w-full" @click="$router.push('/login')">
          Voltar ao login
        </Button>
      </CardFooter>
    </Card>
  </div>
</template>
