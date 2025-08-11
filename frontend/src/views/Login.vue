<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useAuth } from '@/stores/auth'
import { useRouter, useRoute } from 'vue-router'
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { AlertCircle, LogIn, Mail, Lock, UserRoundPlus, KeyRound } from 'lucide-vue-next'
import { extractErrorMessage } from '@/utils/http'

// Login Master Default
const email = ref('admin@admin.com')
const password = ref('admin123')
const err = ref('')
const notice = ref('')
const isLoggingIn = ref(false)

const auth = useAuth()
const router = useRouter()
const route = useRoute()

onMounted(() => {
  if (route.query.expired === '1') notice.value = 'Sua sessão expirou. Faça login novamente.'
})

const submit = async () => {
  isLoggingIn.value = true
  err.value = ''
  try {
    await auth.login(email.value, password.value)
    router.push((route.query.redirect as string) || '/')
  } catch (e: any) {
    err.value = extractErrorMessage(e)
  } finally {
    isLoggingIn.value = false
  }
}
</script>

<template>
  <div class="min-h-screen grid place-items-center bg-gradient-to-br from-blue-950 to-gray-600 p-4 ">
    <Card class="w-full max-w-sm">
      <CardHeader>
        <CardTitle class="text-3xl font-bold text-center text-gray-600">Entrar</CardTitle>
      </CardHeader>
      
      <CardContent class="space-y-4">
        <div v-if="notice" class="flex items-center p-3 gap-2 rounded-md bg-amber-100 text-amber-800 dark:bg-amber-800 dark:text-amber-100 border border-amber-300">
          <AlertCircle class="h-5 w-5" />
          <p class="text-sm font-medium">{{ notice }}</p>
        </div>
        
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
            <Input id="password-input" v-model="password" type="password" placeholder="••••••••" class="pl-9" @keyup.enter="submit" />
          </div>
        </div>
        
        <div v-if="err" class="flex items-center p-3 gap-2 rounded-md bg-red-100 text-red-800 dark:bg-red-800 dark:text-red-100 border border-red-300">
          <AlertCircle class="h-5 w-5" />
          <p class="text-sm font-medium">{{ err }}</p>
        </div>
      </CardContent>
      
      <CardFooter class="flex flex-col gap-4">
        <Button class="w-full" @click="submit" :disabled="isLoggingIn">
          <LogIn v-if="!isLoggingIn" class="h-4 w-4 mr-2" />
          <span v-else class="h-4 w-4 animate-spin rounded-full border-2 border-white/50 border-t-white"/>
          <span class="ml-2">{{ isLoggingIn ? 'Entrando...' : 'Entrar' }}</span>
        </Button>
        
        <div class="flex items-center justify-between w-full text-sm">
          <Button variant="link" class="p-0 h-auto text-sm text-muted-foreground hover:no-underline cursor-pointer hover:text-black" @click="$router.push('/register')">
            <UserRoundPlus class="h-4 w-4 mr-2" />
            Criar conta
          </Button>
          <Button variant="link" class="p-0 h-auto text-sm text-muted-foreground hover:no-underline cursor-pointer hover:text-black" @click="$router.push('/forgot-password')">
            <KeyRound class="h-4 w-4 mr-2" />
            Esqueceu a senha?
          </Button>
        </div>
      </CardFooter>
    </Card>
  </div>
</template>