<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { api } from '@/services/api'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table'
import { Search, RefreshCcw, XCircle, Plus } from 'lucide-vue-next'

type Cid = { code?: string; title?: string }
type ColabField = { _id: string; nome: string } | string | undefined
type Atestado = {
  _id: string
  colaborador?: ColabField
  colaboradorId?: string
  dataHora: string
  diasAfastamento: number
  cid?: Cid
  observacoes?: string
}

const router = useRouter()

// filtros
const q = ref('')
const de = ref('')
const ate = ref('')
const order = ref<'asc' | 'desc'>('desc')

// paginação
const page = ref(1)
const limit = ref(10)
const total = ref(0)

// dados
const items = ref<Atestado[]>([])
const isLoading = ref(false)

const formatDate = computed(() => (dateStr?: string) => {
  if (!dateStr) return '-'
  const d = new Date(dateStr)
  return d.toLocaleDateString('pt-BR')
})

const colabName = (a: Atestado) => {
  if (!a) return '-'
  if (typeof a.colaborador === 'string') return a.colaborador || '-'
  return a.colaborador?.nome ?? (a as any).colaboradorNome ?? '-'
}

const load = async () => {
  isLoading.value = true
  try {
    const params: any = {
      page: page.value,
      limit: limit.value,
      order: order.value,
    }
    if (q.value.trim()) params.cidCode = q.value.trim()
    if (de.value) params.inicio = de.value
    if (ate.value) params.fim = ate.value

    const { data } = await api.get('/atestados', { params })
    items.value = Array.isArray(data) ? data : (data.items ?? [])
    total.value = Array.isArray(data) ? data.length : (data.total ?? items.value.length)
  } catch (e) {
    items.value = []
    total.value = 0
  } finally {
    isLoading.value = false
  }
}

const reset = () => {
  q.value = ''
  de.value = ''
  ate.value = ''
  order.value = 'desc'
  page.value = 1
  load()
}

onMounted(load)
</script>

<template>
  <Card>
    <CardHeader class="pb-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <CardTitle class="text-2xl font-bold">Atestados</CardTitle>
      <Button @click="router.push('/atestados/novo')">
        <Plus class="h-4 w-4 mr-2" /> Novo atestado
      </Button>
    </CardHeader>

    <CardContent class="space-y-6">
      <div class="grid gap-4 md:grid-cols-[1fr_180px_180px_160px_140px] items-end">
        <div class="space-y-1">
          <Label for="cid-input">Busca por CID (código/termo)</Label>
          <div class="relative">
            <Search class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input id="cid-input" v-model="q" placeholder="Ex.: J45, asma" class="pl-9" @keyup.enter="load" />
          </div>
        </div>

        <div class="space-y-1">
          <Label for="de-input">De</Label>
          <Input id="de-input" v-model="de" type="date" />
        </div>

        <div class="space-y-1">
          <Label for="ate-input">Até</Label>
          <Input id="ate-input" v-model="ate" type="date" />
        </div>

        <div class="space-y-1">
          <Label for="order-select">Ordenação</Label>
          <select
            id="order-select"
            v-model="order"
            class="flex h-10 w-full items-center rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
          >
            <option value="desc">Mais recentes</option>
            <option value="asc">Mais antigos</option>
          </select>
        </div>

        <div class="flex flex-col gap-2">
          <Button class="w-full" @click="page = 1; load()" :disabled="isLoading">
            <RefreshCcw v-if="isLoading" class="h-4 w-4 animate-spin mr-2" />
            <span v-else>Filtrar</span>
          </Button>
          <Button variant="outline" class="w-full" @click="reset" :disabled="isLoading">
            <XCircle class="h-4 w-4 mr-2 text-red-500" />
            Limpar
          </Button>
        </div>
      </div>

      <Separator />

      <div class="overflow-x-auto rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead class="min-w-[120px]">Data</TableHead>
              <TableHead class="min-w-[160px]">Colaborador</TableHead>
              <TableHead class="min-w-[200px]">CID</TableHead>
              <TableHead class="text-right min-w-[80px]">Dias</TableHead>
              <TableHead>Observações</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            <template v-if="isLoading">
              <TableRow v-for="i in 5" :key="'sk'+i">
                <TableCell v-for="j in 5" :key="j">
                  <div class="h-6 w-full animate-pulse rounded-md bg-muted" />
                </TableCell>
              </TableRow>
            </template>

            <template v-else-if="items.length">
              <TableRow v-for="a in items" :key="a._id">
                <TableCell class="whitespace-nowrap font-medium">{{ formatDate(a.dataHora) }}</TableCell>
                <TableCell class="whitespace-nowrap">{{ colabName(a) }}</TableCell>
                <TableCell>
                  <span v-if="a.cid?.code">{{ a.cid?.code }} - </span>
                  <span v-html="a.cid?.title"></span>
                </TableCell>
                <TableCell class="text-right">{{ a.diasAfastamento }}</TableCell>
                <TableCell class="whitespace-pre-wrap">{{ a.observacoes || '-' }}</TableCell>
              </TableRow>
            </template>

            <template v-else>
              <TableRow>
                <TableCell colspan="5" class="h-24 text-center text-muted-foreground">
                  Nenhum atestado encontrado.
                </TableCell>
              </TableRow>
            </template>
          </TableBody>
        </Table>
      </div>

      <div class="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4">
        <p class="text-sm text-muted-foreground">
          Total: {{ total }} registro{{ total !== 1 ? 's' : '' }}
        </p>
        <div class="flex items-center space-x-2">
          <Button size="sm" variant="outline" :disabled="page <= 1 || isLoading"
                  @click="page = Math.max(1, page - 1); load()">
            Anterior
          </Button>
          <span class="text-sm font-medium">Página {{ page }}</span>
          <Button size="sm" variant="outline"
                  :disabled="isLoading || items.length < limit"
                  @click="page = page + 1; load()">
            Próxima
          </Button>
        </div>
      </div>
    </CardContent>
  </Card>
</template>