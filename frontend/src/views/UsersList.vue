<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { api } from '@/services/api'
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Skeleton } from '@/components/ui/skeleton'
import { UserPlus, UserRoundCheck, UserRoundX, Search, RefreshCcw, XCircle, Trash2 } from 'lucide-vue-next'

type User = { _id: string; email: string; role: 'admin'|'user'; createdAt?: string }

const q = ref('')
const page = ref(1)
const limit = ref(10)
const total = ref(0)
const users = ref<User[]>([])

const email = ref(''); const password = ref(''); const role = ref<'admin'|'user'>('user')
const loading = ref(false); const creating = ref(false)

const load = async () => {
  loading.value = true
  try {
    const { data } = await api.get('/users', { params: { q: q.value, page: page.value, limit: limit.value } })
    users.value = data.items
    total.value = data.total
  } finally {
    loading.value = false
  }
}

const reset = () => { q.value=''; page.value=1; load() }

const createUser = async () => {
  creating.value = true
  try {
    await api.post('/users', { email: email.value, password: password.value, role: role.value })
    email.value=''; password.value=''; role.value='user'
    await load()
  } finally {
    creating.value = false
  }
}

const toggleRole = async (u: User) => {
  const newRole = u.role === 'admin' ? 'user' : 'admin'
  await api.patch(`/users/${u._id}`, { role: newRole })
  await load()
}

const removeUser = async (u: User) => {
  if (!confirm(`Remover usuário ${u.email}?`)) return
  await api.delete(`/users/${u._id}`)
  await load()
}

onMounted(load)
</script>

<template>
  <div class="grid gap-6 lg:grid-cols-2">
    <Card class="h-fit">
      <CardHeader>
        <CardTitle class="flex items-center gap-2">
          <UserPlus class="h-6 w-6 text-primary" />
          <span>Criar Usuário</span>
        </CardTitle>
      </CardHeader>
      <CardContent class="space-y-4">
        <div class="space-y-1">
          <Label for="email-input">Email</Label>
          <Input id="email-input" v-model="email" type="email" placeholder="email@dominio.com" />
        </div>
        <div class="space-y-1">
          <Label for="password-input">Senha</Label>
          <Input id="password-input" v-model="password" type="password" placeholder="mín. 6 caracteres" />
        </div>
        <Separator />
        <div class="flex items-center gap-2">
          <span class="text-sm text-muted-foreground">Papel:</span>
          <Button :variant="role === 'user' ? 'default' : 'secondary'" @click="role = 'user'" class="flex-1">
            <UserRoundCheck class="h-4 w-4 mr-2" />
            User
          </Button>
          <Button :variant="role === 'admin' ? 'default' : 'secondary'" @click="role = 'admin'" class="flex-1">
            <UserRoundCheck class="h-4 w-4 mr-2" />
            Admin
          </Button>
        </div>
      </CardContent>
      <CardFooter>
        <Button :disabled="creating" @click="createUser" class="w-full bg-green-800 hover:bg-green-700">
          <RefreshCcw v-if="creating" class="h-4 w-4 animate-spin mr-2" />
          <span v-else>Criar</span>
        </Button>
      </CardFooter>
    </Card>

    <Card class="overflow-hidden">
      <CardHeader class="pb-3">
        <CardTitle>Usuários</CardTitle>
      </CardHeader>
      <CardContent class="space-y-4">
        <div class="flex gap-2">
          <div class="relative flex-1">
            <Search class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input v-model="q" @keyup.enter="load" placeholder="Buscar por email" class="pl-9" />
          </div>
          <Button @click="load" :disabled="loading">Filtrar</Button>
          <Button variant="secondary" @click="reset" :disabled="loading">Limpar</Button>
        </div>
        
        <Separator />

        <div class="overflow-x-auto rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead class="min-w-[200px]">Email</TableHead>
                <TableHead class="min-w-[100px]">Papel</TableHead>
                <TableHead class="w-40 text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <template v-if="loading">
                <TableRow v-for="i in 5" :key="i">
                  <TableCell v-for="j in 3" :key="j">
                    <Skeleton class="h-6 w-full" />
                  </TableCell>
                </TableRow>
              </template>
              <template v-else-if="users.length > 0">
                <TableRow v-for="u in users" :key="u._id">
                  <TableCell class="font-medium">{{ u.email }}</TableCell>
                  <TableCell>
                    <Badge :variant="u.role === 'admin' ? 'default' : 'secondary'">
                      {{ u.role }}
                    </Badge>
                  </TableCell>
                  <TableCell class="text-right">
                    <div class="flex items-center justify-end gap-2">
                      <Button size="sm" variant="outline" @click="toggleRole(u)" class="whitespace-nowrap">
                        Tornar {{ u.role === 'admin' ? 'user' : 'admin' }}
                      </Button>
                      <Button size="icon" variant="destructive" @click="removeUser(u)">
                        <Trash2 class="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              </template>
              <template v-else>
                <TableRow>
                  <TableCell colspan="3" class="h-24 text-center text-muted-foreground">
                    Nenhum usuário encontrado.
                  </TableCell>
                </TableRow>
              </template>
            </TableBody>
          </Table>
        </div>

        <div class="flex items-center justify-between pt-2 text-sm text-muted-foreground">
          <p>Total: {{ total }} usuário{{ total !== 1 ? 's' : '' }}</p>
          <div class="flex items-center space-x-2">
            <Button size="sm" variant="outline" :disabled="page <= 1 || loading" @click="page--; load()">
              Anterior
            </Button>
            <span class="text-sm font-medium">Página {{ page }}</span>
            <Button size="sm" variant="outline" :disabled="users.length < limit || loading" @click="page++; load()">
              Próxima
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  </div>
</template>