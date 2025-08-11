<script setup lang="ts">
import { ref } from 'vue'
import { api } from '@/services/api'
import { useRouter } from 'vue-router'
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { AlertCircle, CheckCircle2, UserRoundPlus, LogIn, Mail, Lock } from 'lucide-vue-next'
import { extractErrorMessage } from '@/utils/http'

const email = ref('')
const password = ref('')
const msg = ref('')
const err = ref('')
const creating = ref(false)
const router = useRouter()

const submit = async () => {
  creating.value = true
  msg.value = ''
  err.value = ''
  try {
    await api.post('/auth/register', { email: email.value, password: password.value })
    msg.value = 'Conta criada com sucesso! Você será redirecionado para o login...'
    setTimeout(() => router.push('/login'), 1500)
  } catch (e: any) {
    err.value = extractErrorMessage(e)
  } finally {
    creating.value = false
  }
}
</script>

<template>
  <div class="min-h-screen grid place-items-center bg-muted p-4 bg-gradient-to-br from-blue-950 to-gray-600">
    <Card class="w-full max-w-sm">
      <CardHeader>
        <CardTitle class="text-3xl font-bold text-center">Criar conta</CardTitle>
      </CardHeader>
      
      <CardContent class="space-y-4">
        <div class="space-y-1">
          <Label for="email-input">Email</Label>
          <div class="relative">
            <Mail class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input id="email-input" v-model="email" type="email" placeholder="seu-email@dominio.com" class="pl-9" @keyup.enter="submit" />
          </div>
        </div>

        <div class="space-y-1">
          <Label for="password-input">Senha</Label>
          <div class="relative">
            <Lock class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input id="password-input" v-model="password" type="password" placeholder="mín. 6 caracteres" class="pl-9" @keyup.enter="submit" />
          </div>
        </div>

        <div v-if="msg" class="flex items-center p-3 gap-2 rounded-md bg-green-100 text-green-800 border border-green-300">
          <CheckCircle2 class="h-5 w-5" />
          <p class="text-sm font-medium">{{ msg }}</p>
        </div>
        
        <div v-if="err" class="flex items-center p-3 gap-2 rounded-md bg-red-100 text-red-800 border border-red-300">
          <AlertCircle class="h-5 w-5" />
          <p class="text-sm font-medium">{{ err }}</p>
        </div>
      </CardContent>
      
      <CardFooter class="flex flex-col gap-3">
        <Button class="w-full" @click="submit" :disabled="creating">
          <span v-if="creating" class="h-4 w-4 animate-spin rounded-full border-2 border-white/50 border-t-white" />
          <UserRoundPlus v-else class="h-4 w-4 mr-2" />
          <span :class="{'ml-2': creating}">{{ creating ? 'Criando...' : 'Criar conta' }}</span>
        </Button>
        <Button variant="secondary" class="w-full" @click="router.push('/login')">
          <LogIn class="h-4 w-4 mr-2" />
          Voltar para o login
        </Button>
      </CardFooter>
    </Card>
  </div>
</template>
