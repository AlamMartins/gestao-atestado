<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { api } from '@/services/api'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table'
import {
  Search, RefreshCcw, XCircle, Plus, CheckCircle2, AlertCircle, Printer, FileDown,
} from 'lucide-vue-next'

const openCreate = ref(false)

type Colab = {
  _id: string
  nome: string
  cpf: string
  cargo: string
  ativo: boolean
  createdAt: string
}

const q = ref('')
const ativo = ref('') // '', 'true', 'false'
const items = ref<Colab[]>([])
const page = ref(1)
const limit = ref(10)
const total = ref(0)
const isLoading = ref(false)

const pageMsg = ref('')
const pageErr = ref('')

const formattedDate = computed(() => (dateStr: string) => {
  const date = new Date(dateStr)
  return date.toLocaleDateString('pt-BR')
})
const maskCPF = (v: string) =>
  v.replace(/\D/g, '')
    .slice(0, 11)
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d{1,2})$/, '$1-$2')

// ---------- Listagem ----------
const load = async () => {
  isLoading.value = true
  pageErr.value = ''
  try {
    const params: any = { page: page.value, limit: limit.value }
    if (q.value.trim()) params.q = q.value.trim()
    if (ativo.value) params.ativo = ativo.value

    const { data } = await api.get('/colaboradores', { params })
    items.value = data.items
    total.value = data.total
  } catch (error: any) {
    pageErr.value = error?.response?.data?.message || 'Erro ao carregar colaboradores'
    items.value = []
    total.value = 0
  } finally {
    isLoading.value = false
  }
}

const reset = () => {
  q.value = ''
  ativo.value = ''
  page.value = 1
  load()
}

// ---------- Criação ----------
const creating = ref(false)
const form = reactive({
  nome: '',
  cpf: '',
  dataNascimento: '',
  cargo: '',
  ativo: true,
})
const formErr = ref('')
const formMsg = ref('')

const openNew = () => {
  form.nome = ''
  form.cpf = ''
  form.dataNascimento = ''
  form.cargo = ''
  form.ativo = true
  formErr.value = ''
  formMsg.value = ''
  openCreate.value = true
}

const save = async () => {
  creating.value = true
  formErr.value = ''
  formMsg.value = ''
  try {
    const cpfDigits = form.cpf.replace(/\D/g, '')
    if (cpfDigits.length !== 11) {
      formErr.value = 'CPF deve ter 11 dígitos.'
      return
    }
    if (!form.nome.trim() || !form.cargo.trim() || !form.dataNascimento) {
      formErr.value = 'Preencha nome, data de nascimento e cargo.'
      return
    }

    await api.post('/colaboradores', {
      nome: form.nome.trim(),
      cpf: cpfDigits,
      dataNascimento: new Date(form.dataNascimento),
      cargo: form.cargo.trim(),
      ativo: !!form.ativo,
    })

    formMsg.value = 'Colaborador criado com sucesso!'
    pageMsg.value = 'Colaborador criado com sucesso!'
    openCreate.value = false
    await load()
  } catch (e: any) {
    formErr.value = e?.response?.data?.message || 'Erro ao criar colaborador'
  } finally {
    creating.value = false
  }
}

// ---------- Exportar / Imprimir ----------
const nowSlug = () => {
  const d = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}_${pad(d.getHours())}${pad(d.getMinutes())}`
}
const statusTxt = (b: boolean) => (b ? 'Ativo' : 'Inativo')

const exportCsv = () => {
  const header = ['Nome', 'CPF', 'Cargo', 'Status', 'Criado em']
  const rows = items.value.map(c => [
    c.nome,
    maskCPF(c.cpf),
    c.cargo,
    statusTxt(c.ativo),
    new Date(c.createdAt).toLocaleDateString('pt-BR'),
  ])
  const escape = (s: any) => `"${String(s).replace(/"/g, '""')}"`
  const csv = [header, ...rows].map(r => r.map(escape).join(';')).join('\r\n')
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = `colaboradores_${nowSlug()}.csv`
  a.click()
  URL.revokeObjectURL(a.href)
}

const printReport = () => {
  const applied = [
    q.value.trim() ? `Busca: ${q.value.trim()}` : '',
    ativo.value === 'true' ? 'Status: Ativos' : '',
    ativo.value === 'false' ? 'Status: Inativos' : '',
  ].filter(Boolean).join(' • ')

  const rows = items.value.map(c => `
    <tr>
      <td>${c.nome}</td>
      <td>${maskCPF(c.cpf)}</td>
      <td>${c.cargo}</td>
      <td>${statusTxt(c.ativo)}</td>
      <td>${new Date(c.createdAt).toLocaleDateString('pt-BR')}</td>
    </tr>
  `).join('')

  const html = `
  <!doctype html>
  <html>
    <head>
      <meta charset="utf-8" />
      <title>Relatório de Colaboradores</title>
      <style>
        *{font-family: Inter, system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif}
        h1{font-size:20px;margin:0 0 6px}
        .muted{color:#555;margin:0 0 14px}
        table{width:100%;border-collapse:collapse;font-size:12px}
        th,td{border:1px solid #ddd;padding:8px;text-align:left}
        th{background:#f3f4f6}
        @media print {.actions{display:none}}
      </style>
    </head>
    <body>
      <div class="actions" style="text-align:right;margin:8px 0 12px;">
        <button onclick="window.print()">Imprimir</button>
      </div>
      <h1>Relatório de Colaboradores</h1>
      ${applied ? `<p class="muted">${applied}</p>` : ''}
      <table>
        <thead>
          <tr>
            <th>Nome</th>
            <th>CPF</th>
            <th>Cargo</th>
            <th>Status</th>
            <th>Criado em</th>
          </tr>
        </thead>
        <tbody>${rows || `<tr><td colspan="5">Sem dados</td></tr>`}</tbody>
      </table>
    </body>
  </html>`

  const w = window.open('', '_blank')
  if (!w) return
  w.document.open()
  w.document.write(html)
  w.document.close()
  w.focus()
  setTimeout(() => w.print(), 200)
}

onMounted(load)
</script>

<template>
  <Card>
    <CardHeader class="pb-3 flex flex-col sm:flex-row items-center justify-between gap-4">
      <CardTitle class="text-2xl font-bold">Colaboradores</CardTitle>
      <div class="flex flex-col sm:flex-row gap-2">
        <Button variant="outline" @click="exportCsv" :disabled="!items.length" class="w-full sm:w-auto">
          <FileDown class="h-4 w-4 mr-2" />
          Exportar CSV
        </Button>
        <Button variant="outline" @click="printReport" :disabled="!items.length" class="w-full sm:w-auto">
          <Printer class="h-4 w-4 mr-2" />
          Imprimir
        </Button>
        <Button @click="openNew" class="w-full sm:w-auto">
          <Plus class="h-4 w-4 mr-2" />
          Novo colaborador
        </Button>
      </div>
    </CardHeader>

    <CardContent class="space-y-6">
      <div v-if="pageMsg" class="flex items-center p-3 gap-2 rounded-md bg-green-100 text-green-800 border border-green-300">
        <CheckCircle2 class="h-5 w-5" />
        <p class="text-sm font-medium">{{ pageMsg }}</p>
      </div>
      <div v-if="pageErr" class="flex items-center p-3 gap-2 rounded-md bg-red-100 text-red-800 border border-red-300">
        <AlertCircle class="h-5 w-5" />
        <p class="text-sm font-medium">{{ pageErr }}</p>
      </div>

      <div class="grid gap-4 md:grid-cols-[1fr_180px_120px] items-end">
        <div class="space-y-1">
          <Label for="search-input">Busca (nome/CPF)</Label>
          <div class="relative">
            <Search class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input id="search-input" v-model="q" @keyup.enter="load" placeholder="Ex.: João ou 111.444.777-35" class="pl-9" />
          </div>
        </div>

        <div class="space-y-1">
          <Label for="status-select">Status</Label>
          <div class="relative">
            <select
              id="status-select"
              v-model="ativo"
              class="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
            >
              <option value="">Todos</option>
              <option value="true">Ativos</option>
              <option value="false">Inativos</option>
            </select>
          </div>
        </div>

        <div class="flex flex-col gap-2">
          <Button @click="load" :disabled="isLoading" class="w-full">
            <RefreshCcw v-if="isLoading" class="h-4 w-4 animate-spin mr-2" />
            <span v-else>Filtrar</span>
          </Button>
          <Button variant="outline" @click="reset" :disabled="isLoading" class="w-full">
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
              <TableHead class="min-w-[150px]">Nome</TableHead>
              <TableHead>CPF</TableHead>
              <TableHead>Cargo</TableHead>
              <TableHead>Status</TableHead>
              <TableHead class="min-w-[120px]">Criado em</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <template v-if="isLoading">
              <TableRow v-for="i in 5" :key="i">
                <TableCell v-for="j in 5" :key="j">
                  <div class="h-6 w-full animate-pulse rounded-md bg-muted" />
                </TableCell>
              </TableRow>
            </template>
            <template v-else-if="items.length > 0">
              <TableRow v-for="c in items" :key="c._id">
                <TableCell class="font-medium">{{ c.nome }}</TableCell>
                <TableCell class="whitespace-nowrap">{{ maskCPF(c.cpf) }}</TableCell>
                <TableCell class="whitespace-nowrap">{{ c.cargo }}</TableCell>
                <TableCell>
                  <Badge :variant="c.ativo ? 'default' : 'destructive'">
                    {{ c.ativo ? 'Ativo' : 'Inativo' }}
                  </Badge>
                </TableCell>
                <TableCell class="whitespace-nowrap">{{ formattedDate(c.createdAt) }}</TableCell>
              </TableRow>
            </template>
            <template v-else>
              <TableRow>
                <TableCell colspan="5" class="h-24 text-center text-muted-foreground">
                  Nenhum colaborador encontrado.
                </TableCell>
              </TableRow>
            </template>
          </TableBody>
        </Table>
      </div>

      <div class="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4">
        <p class="text-sm text-muted-foreground">
          Total: {{ total }} colaborador{{ total !== 1 ? 'es' : '' }}
        </p>
        <div class="flex items-center space-x-2">
          <Button size="sm" variant="outline" @click="page = Math.max(1, page - 1); load()" :disabled="page <= 1 || isLoading">Anterior</Button>
          <span class="text-sm font-medium">Página {{ page }}</span>
          <Button size="sm" variant="outline" @click="page++; load()" :disabled="items.length < limit || isLoading">Próxima</Button>
        </div>
      </div>
    </CardContent>
  </Card>

  <div v-if="openCreate" class="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
    <div class="w-full max-w-lg rounded-xl bg-background border shadow-lg">
      <div class="px-6 py-4 border-b">
        <h3 class="text-lg font-semibold">Novo colaborador</h3>
      </div>

      <div class="p-6 space-y-4">
        <div v-if="formErr" class="flex items-center p-3 gap-2 rounded-md bg-red-100 text-red-800 border border-red-300">
          <AlertCircle class="h-5 w-5" />
          <p class="text-sm font-medium">{{ formErr }}</p>
        </div>

        <div class="grid gap-4 md:grid-cols-2">
          <div class="space-y-1 md:col-span-2">
            <Label for="nome">Nome completo</Label>
            <Input id="nome" v-model="form.nome" placeholder="Ex.: João da Silva" />
          </div>

          <div class="space-y-1">
            <Label for="cpf">CPF</Label>
            <Input id="cpf" v-model="form.cpf" placeholder="000.000.000-00" @input="form.cpf = maskCPF(form.cpf)" />
          </div>

          <div class="space-y-1">
            <Label for="nasc">Data de nascimento</Label>
            <Input id="nasc" v-model="form.dataNascimento" type="date" />
          </div>

          <div class="space-y-1 md:col-span-2">
            <Label for="cargo">Cargo</Label>
            <Input id="cargo" v-model="form.cargo" placeholder="Ex.: Analista" />
          </div>

          <div class="space-y-1">
            <Label>Status</Label>
            <select
              v-model="form.ativo"
              class="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option :value="true">Ativo</option>
              <option :value="false">Inativo</option>
            </select>
          </div>
        </div>
      </div>

      <div class="px-6 py-4 border-t flex flex-col sm:flex-row justify-end gap-2">
        <Button variant="outline" @click="openCreate = false" :disabled="creating" class="w-full sm:w-auto">Cancelar</Button>
        <Button @click="save" :disabled="creating" class="w-full sm:w-auto">
          <span v-if="creating" class="h-4 w-4 animate-spin rounded-full border-2 border-white/50 border-t-white mr-2" />
          Salvar
        </Button>
      </div>
    </div>
  </div>
</template>