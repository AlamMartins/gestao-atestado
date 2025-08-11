<script setup lang="ts">
import { RouterLink, RouterView, useRoute } from 'vue-router'
import { computed, onMounted, ref } from 'vue' // 'ref' foi importado aqui
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { LayoutDashboard, Users, FileText, UserRoundCog, LogOut, Menu } from 'lucide-vue-next'
import { useAuth } from '@/stores/auth'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'

const route = useRoute()
const auth = useAuth()

const isSheetOpen = ref(false) // Variável de estado para controlar o Sheet

onMounted(async () => {
  try {
    if (auth.isAuthed && !auth.me) {
      await auth.fetchMe()
    }
  } catch { /* silencioso */ }
})

const isLinkActive = computed(() => (path: string) => {
  return route.path === path || route.path.startsWith(path + '/')
})

const isAdmin = computed(() => auth.me?.role === 'admin')

const sair = () => {
  auth.logout('Sessão encerrada.')
}
</script>

<template>
  <div class="min-h-screen flex flex-col sm:flex-row">
    
    <aside class="hidden sm:flex w-60 border-r bg-background flex-col p-4 space-y-4">
      <div class="text-xl font-bold tracking-tight">
        Gestão Atestados
      </div>

      <Separator />

      <nav class="flex flex-col flex-1 gap-1">
        <RouterLink
          to="/"
          :class="[
            'px-3 py-2 rounded-md transition-colors flex items-center gap-2',
            isLinkActive('/') ? 'bg-muted text-primary font-semibold' : 'hover:bg-muted text-foreground'
          ]"
        >
          <LayoutDashboard class="h-4 w-4" />
          <span>Dashboard</span>
        </RouterLink>

        <RouterLink
          to="/colaboradores"
          :class="[
            'px-3 py-2 rounded-md transition-colors flex items-center gap-2',
            isLinkActive('/colaboradores') ? 'bg-muted text-primary font-semibold' : 'hover:bg-muted text-foreground'
          ]"
        >
          <Users class="h-4 w-4" />
          <span>Colaboradores</span>
        </RouterLink>

        <RouterLink
          to="/atestados"
          :class="[
            'px-3 py-2 rounded-md transition-colors flex items-center gap-2',
            isLinkActive('/atestados') ? 'bg-muted text-primary font-semibold' : 'hover:bg-muted text-foreground'
          ]"
        >
          <FileText class="h-4 w-4" />
          <span>Atestados</span>
        </RouterLink>

        <RouterLink
          v-if="isAdmin"
          to="/usuarios"
          :class="[
            'px-3 py-2 rounded-md transition-colors flex items-center gap-2',
            isLinkActive('/usuarios') ? 'bg-muted text-primary font-semibold' : 'hover:bg-muted text-foreground'
          ]"
        >
          <UserRoundCog class="h-4 w-4" />
          <span>Usuários</span>
        </RouterLink>
      </nav>

      <Separator />

      <Button
        variant="secondary"
        class="w-full justify-start cursor-pointer hover:bg-red-500 hover:text-white"
        @click="sair"
      >
        <LogOut class="h-4 w-4 mr-2" />
        Sair
      </Button>
    </aside>

    <header class="sm:hidden flex items-center justify-between p-4 border-b bg-background">
      <div class="text-xl font-bold tracking-tight">
        Gestão Atestados
      </div>
      <Sheet v-model:open="isSheetOpen">
        <SheetTrigger as-child>
          <Button variant="ghost" size="icon">
            <Menu class="h-6 w-6" />
            <span class="sr-only">Abrir Menu</span>
          </Button>
        </SheetTrigger>
        <SheetContent side="left" class="w-60 p-4 flex flex-col space-y-4">
          <SheetHeader>
            <SheetTitle class="text-xl font-bold tracking-tight">
              Menu
            </SheetTitle>
          </SheetHeader>
          <Separator />
          
          <nav class="flex flex-col flex-1 gap-1">
            <RouterLink
              to="/"
              :class="[
                'px-3 py-2 rounded-md transition-colors flex items-center gap-2',
                isLinkActive('/') ? 'bg-muted text-primary font-semibold' : 'hover:bg-muted text-foreground'
              ]"
              @click="isSheetOpen = false"
            >
              <LayoutDashboard class="h-4 w-4" />
              <span>Dashboard</span>
            </RouterLink>

            <RouterLink
              to="/colaboradores"
              :class="[
                'px-3 py-2 rounded-md transition-colors flex items-center gap-2',
                isLinkActive('/colaboradores') ? 'bg-muted text-primary font-semibold' : 'hover:bg-muted text-foreground'
              ]"
              @click="isSheetOpen = false"
            >
              <Users class="h-4 w-4" />
              <span>Colaboradores</span>
            </RouterLink>

            <RouterLink
              to="/atestados"
              :class="[
                'px-3 py-2 rounded-md transition-colors flex items-center gap-2',
                isLinkActive('/atestados') ? 'bg-muted text-primary font-semibold' : 'hover:bg-muted text-foreground'
              ]"
              @click="isSheetOpen = false"
            >
              <FileText class="h-4 w-4" />
              <span>Atestados</span>
            </RouterLink>

            <RouterLink
              v-if="isAdmin"
              to="/usuarios"
              :class="[
                'px-3 py-2 rounded-md transition-colors flex items-center gap-2',
                isLinkActive('/usuarios') ? 'bg-muted text-primary font-semibold' : 'hover:bg-muted text-foreground'
              ]"
              @click="isSheetOpen = false"
            >
              <UserRoundCog class="h-4 w-4" />
              <span>Usuários</span>
            </RouterLink>
          </nav>

          <Separator />

          <Button
            variant="secondary"
            class="w-full justify-start cursor-pointer hover:bg-red-500 hover:text-white"
            @click="sair; isSheetOpen = false;"
          >
            <LogOut class="h-4 w-4 mr-2" />
            Sair
          </Button>
        </SheetContent>
      </Sheet>
    </header>

    <main class="flex-1 p-4 sm:p-6 overflow-auto">
      <RouterView />
    </main>
  </div>
</template>