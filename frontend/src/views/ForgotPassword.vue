<!-- src/views/ForgotPassword.vue -->
<script setup lang="ts">
import { ref } from 'vue'
import { api } from '@/services/api'
import { useRouter } from 'vue-router'
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { AlertCircle, Mail, KeyRound, ArrowRight, RefreshCcw, CheckCircle2 } from 'lucide-vue-next'

const email = ref('')
const token = ref('')              // mostrado só se API retornar (modo dev)
const err = ref('')
const success = ref('')            // alerta de e-mail enviado
const isLoading = ref(false)
const sentOnce = ref(false)        // para trocar ícone/label do botão após envio
const router = useRouter()

const submit = async () => {
  isLoading.value = true
  try {
    err.value = ''
    success.value = ''
    token.value = ''

    const { data } = await api.post('/auth/forgot-password', { email: email.value })
    // backend sempre retorna 200 (ok=true). Em dev pode retornar token/resetUrl:
    token.value = data?.token || data?.resetToken || ''

    sentOnce.value = true
    success.value = 'Se existir uma conta com este e-mail, enviamos um link de redefinição. O link vale por 5 minutos.'
  } catch (e: any) {
    err.value = e?.response?.data?.message || 'Erro ao solicitar redefinição de senha.'
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <div class="min-h-screen grid place-items-center bg-muted p-4 bg-gradient-to-br from-blue-950 to-gray-600">
    <Card class="w-full max-w-sm">
      <CardHeader>
        <CardTitle class="text-3xl font-bold text-center">Esqueceu a senha</CardTitle>
      </CardHeader>

      <CardContent class="space-y-4">
        <p class="text-sm text-center text-muted-foreground">
          Informe seu e-mail para receber um link de redefinição.
        </p>

        <div v-if="success" class="flex items-center p-3 gap-2 rounded-md bg-green-100 text-green-800 border border-green-300">
          <CheckCircle2 class="h-5 w-5" />
          <p class="text-sm font-medium">{{ success }}</p>
        </div>

        <div v-if="err" class="flex items-center p-3 gap-2 rounded-md bg-red-100 text-red-800 border border-red-300">
          <AlertCircle class="h-5 w-5" />
          <p class="text-sm font-medium">{{ err }}</p>
        </div>

        <div class="space-y-1">
          <Label for="email-input">Email</Label>
          <div class="relative">
            <Mail class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              id="email-input"
              v-model="email"
              type="email"
              placeholder="seu-email@dominio.com"
              class="pl-9"
              :disabled="isLoading"
              @keyup.enter="submit"
            />
          </div>
          <p class="text-xs text-muted-foreground">Confira também a pasta de spam/lixo eletrônico.</p>
        </div>

        <!-- DEV ONLY: se o backend retornar um token, mostramos aqui para facilitar -->
        <div v-if="token" class="space-y-2">
          <div class="flex items-center p-3 gap-2 rounded-md bg-emerald-50 text-emerald-900 border border-emerald-200">
            <KeyRound class="h-4 w-4" />
            <p class="text-xs">Token (ambiente de dev)</p>
          </div>
          <div class="bg-secondary p-3 rounded-md text-sm break-all font-mono">
            {{ token }}
          </div>
        </div>
      </CardContent>

      <CardFooter class="flex flex-col gap-3">
        <Button class="w-full" @click="submit" :disabled="isLoading || !email">
          <span v-if="isLoading" class="h-4 w-4 animate-spin rounded-full border-2 border-white/50 border-t-white" />
          <template v-else>
            <RefreshCcw v-if="sentOnce" class="h-4 w-4 mr-2" />
            <Mail v-else class="h-4 w-4 mr-2" />
          </template>
          <span :class="{ 'ml-2': isLoading }">
            {{ isLoading ? 'Enviando...' : (sentOnce ? 'Reenviar e-mail' : 'Enviar e-mail') }}
          </span>
        </Button>

        <Button variant="link" class="p-0 h-auto w-full text-sm text-muted-foreground hover:no-underline" @click="$router.push('/login')">
          <ArrowRight class="h-4 w-4 mr-2" />
          Voltar para o login
        </Button>
      </CardFooter>
    </Card>
  </div>
</template>
