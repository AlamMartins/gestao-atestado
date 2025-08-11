<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { api } from '@/services/api'
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { Search, CheckCircle2, AlertCircle, Plus, Loader2 } from 'lucide-vue-next'

type Colab = { _id: string; nome: string; cpf: string; cargo: string }
type CidItem = { code?: string; title?: string; id?: string }

const router = useRouter()

/* ---------- form ---------- */
const colaborador = ref<Colab | null>(null)
const colaboradorQuery = ref('')
const dataHora = ref('')
const dias = ref<number | null>(null)
const cid = ref<CidItem | null>(null)
const cidQuery = ref('')
const observacoes = ref('')

/* ---------- feedback ---------- */
const isSaving = ref(false)
const msg = ref('')
const err = ref('')

/* ---------- dropdowns / estados ---------- */
const showColabList = ref(false)
const showCidList = ref(false)
const colabOpts = ref<Colab[]>([])
const cidOpts = ref<CidItem[]>([])
const colabLoading = ref(false)
const cidLoading = ref(false)

/* OMS status: idle | loading | ok | error */
const omsStatus = ref<'idle'|'loading'|'ok'|'error'>('idle')
const omsHint = computed(() => {
  switch (omsStatus.value) {
    case 'ok': return 'OMS online'
    case 'error': return 'OMS indisponível'
    case 'loading': return 'Consultando OMS...'
    default: return '—'
  }
})

/* ---------- helpers ---------- */
let colabTimer: any = null
let cidTimer: any = null

const maskCPF = (v: string) =>
  v.replace(/\D/g, '').slice(0, 11)
   .replace(/(\d{3})(\d)/, '$1.$2')
   .replace(/(\d{3})(\d)/, '$1.$2')
   .replace(/(\d{3})(\d{1,2})$/, '$1-$2')

const dtMin = computed(() => {
  const d = new Date()
  d.setHours(0,0,0,0)
  const iso = new Date(d.getTime() - d.getTimezoneOffset()*60000).toISOString()
  return iso.slice(0,16)
})

/* ---------- searches ---------- */
const searchColab = async () => {
  clearTimeout(colabTimer)
  const term = colaboradorQuery.value.trim()
  if (term.length < 2) { colabOpts.value = []; showColabList.value = false; return }
  colabTimer = setTimeout(async () => {
    colabLoading.value = true
    try {
      const { data } = await api.get('/colaboradores', {
        params: { q: term, ativo: 'true', page: 1, limit: 8 },
      })
      colabOpts.value = data.items ?? []
      showColabList.value = colabOpts.value.length > 0
    } catch { colabOpts.value = []; showColabList.value = false }
    finally { colabLoading.value = false }
  }, 250)
}

const pickColab = (c: Colab) => {
  colaborador.value = c
  colaboradorQuery.value = `${c.nome} (${maskCPF(c.cpf)})`
  showColabList.value = false
}

const clearColab = () => {
  colaborador.value = null
  colaboradorQuery.value = ''
  colabOpts.value = []
}

/* OMS CID (via backend /cids/search) */
const doCidQuery = async () => {
  const term = cidQuery.value.trim()
  if (term.length < 2) { cidOpts.value = []; showCidList.value = false; return }
  cidLoading.value = true
  omsStatus.value = 'loading'
  try {
    const { data } = await api.get('/cids/search', { params: { q: term } })
    cidOpts.value = (data ?? []).slice(0, 10)
    showCidList.value = cidOpts.value.length > 0
    omsStatus.value = 'ok'
  } catch {
    cidOpts.value = []; showCidList.value = false
    omsStatus.value = 'error'
  } finally { cidLoading.value = false }
}

const searchCid = async () => {
  clearTimeout(cidTimer)
  cidTimer = setTimeout(doCidQuery, 300)
}

const testOmsNow = async () => {
  if (!cidQuery.value.trim()) cidQuery.value = 'asma'
  await doCidQuery()
}

const pickCid = (item: CidItem) => {
  cid.value = item
  cidQuery.value = `${item.code} - ${stripHtml(item.title || '')}`
  showCidList.value = false
}

const clearCid = () => {
  cid.value = null
  cidQuery.value = ''
  cidOpts.value = []
  omsStatus.value = 'idle'
}

function stripHtml(s: string) {
  const el = document.createElement('div')
  el.innerHTML = s
  return el.textContent || el.innerText || ''
}

/* ---------- submit ---------- */
const submit = async () => {
  err.value = ''; msg.value = ''

  if (!colaborador.value?._id) { err.value = 'Selecione um colaborador.'; return }
  if (!dataHora.value) { err.value = 'Informe a data e hora do atestado.'; return }
  if (!dias.value || dias.value < 1 || dias.value > 365) { err.value = 'Dias de afastamento deve estar entre 1 e 365.'; return }
  if (!cid.value?.code || !cid.value?.title) { err.value = 'Selecione um CID válido.'; return }

  isSaving.value = true
  try {
    const iso = new Date(dataHora.value)
    const payload = {
      colaboradorId: colaborador.value._id,
      dataHora: iso,
      diasAfastamento: Number(dias.value),
      cid: { code: cid.value.code, title: stripHtml(cid.value.title || ''), id: cid.value.id },
      observacoes: observacoes.value || undefined,
    }
    await api.post('/atestados', payload)
    msg.value = 'Atestado criado com sucesso!'
    setTimeout(() => router.push('/atestados'), 900)
  } catch (e: any) {
    err.value = e?.response?.data?.message || 'Falha ao criar atestado'
  } finally {
    isSaving.value = false
  }
}
</script>

<template>
  <Card class="mx-auto max-w-3xl">
    <CardHeader class="pb-3 flex items-center justify-between">
      <CardTitle class="text-2xl font-bold">Novo Atestado</CardTitle>
    </CardHeader>

    <CardContent class="space-y-6">
      <div v-if="msg" class="flex items-center p-3 gap-2 rounded-md bg-green-100 text-green-800 border border-green-300">
        <CheckCircle2 class="h-5 w-5" />
        <p class="text-sm font-medium">{{ msg }}</p>
      </div>
      <div v-if="err" class="flex items-center p-3 gap-2 rounded-md bg-red-100 text-red-800 border border-red-300">
        <AlertCircle class="h-5 w-5" />
        <p class="text-sm font-medium">{{ err }}</p>
      </div>

      <div class="space-y-1 relative">
        <Label for="colab">Colaborador</Label>
        <div class="relative">
          <Search class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input id="colab" v-model="colaboradorQuery" placeholder="Digite nome ou CPF" class="pl-9"
                  @input="searchColab" @focus="searchColab" @keydown.esc="showColabList=false" />
        </div>
        <div v-if="showColabList" class="absolute z-10 mt-1 w-full rounded-md border bg-background shadow max-h-64 overflow-auto">
          <div v-if="colabLoading" class="p-3 text-sm text-muted-foreground flex items-center gap-2">
            <Loader2 class="h-4 w-4 animate-spin" /> Buscando colaboradores...
          </div>
          <ul v-else>
            <li
              v-for="c in colabOpts"
              :key="c._id"
              class="px-3 py-2 hover:bg-muted cursor-pointer"
              @click="pickColab(c)"
            >
              <div class="text-sm font-medium">{{ c.nome }}</div>
              <div class="text-xs text-muted-foreground">{{ maskCPF(c.cpf) }} • {{ c.cargo }}</div>
            </li>
            <li v-if="!colabOpts.length" class="px-3 py-2 text-sm text-muted-foreground">Nenhum resultado</li>
          </ul>
        </div>
        <div v-if="colaborador" class="text-xs text-muted-foreground">
          Selecionado: <b>{{ colaborador.nome }}</b> — {{ maskCPF(colaborador.cpf) }} ({{ colaborador.cargo }})
          <button class="ml-2 underline" @click="clearColab">trocar</button>
        </div>
      </div>

      <Separator />

      <div class="grid gap-4 md:grid-cols-2">
        <div class="space-y-1">
          <Label for="dt">Data e hora</Label>
          <Input id="dt" v-model="dataHora" type="datetime-local" :min="dtMin" />
        </div>
        <div class="space-y-1">
          <Label for="dias">Dias de afastamento (1–365)</Label>
          <Input id="dias" v-model.number="dias" type="number" min="1" max="365" placeholder="Ex.: 7" />
        </div>
      </div>

      <div class="space-y-1 relative">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <Label for="cid">CID (busca OMS)</Label>
          <div class="text-xs flex items-center gap-2">
            <span
              :class="[
                'inline-flex items-center gap-1 px-2 py-0.5 rounded-full',
                omsStatus==='ok' && 'bg-green-100 text-green-800',
                omsStatus==='error' && 'bg-red-100 text-red-800',
                omsStatus==='loading' && 'bg-amber-100 text-amber-800',
                omsStatus==='idle' && 'bg-muted text-muted-foreground'
              ]"
            >
              <span
                :class="[
                  'h-2 w-2 rounded-full',
                  omsStatus==='ok' && 'bg-green-600',
                  omsStatus==='error' && 'bg-red-600',
                  omsStatus==='loading' && 'bg-amber-600',
                  omsStatus==='idle' && 'bg-muted-foreground'
                ]"
              />
              {{ omsHint }}
            </span>
            <Button size="sm" variant="outline" class="h-7 px-2" @click="testOmsNow">
              <Search class="h-3.5 w-3.5 mr-1" /> Pesquisar
            </Button>
          </div>
        </div>

        <div class="relative">
          <Search class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input id="cid" v-model="cidQuery" placeholder="Ex.: asma, dengue, J45..." class="pl-9"
                  @input="searchCid" @focus="searchCid" @keydown.esc="showCidList=false" />
        </div>

        <div v-if="showCidList" class="absolute z-10 mt-1 w-full rounded-md border bg-background shadow max-h-64 overflow-auto">
          <div v-if="cidLoading" class="p-3 text-sm text-muted-foreground flex items-center gap-2">
            <Loader2 class="h-4 w-4 animate-spin" /> Consultando OMS...
          </div>
          <ul v-else>
            <li
              v-for="c in cidOpts"
              :key="c.id || c.code"
              class="px-3 py-2 hover:bg-muted cursor-pointer"
              @click="pickCid(c)"
            >
              <div class="text-sm font-medium">{{ c.code }}</div>
              <div class="text-xs text-muted-foreground" v-html="c.title" />
            </li>
            <li v-if="!cidOpts.length" class="px-3 py-2 text-sm text-muted-foreground">Nenhum resultado</li>
          </ul>
        </div>

        <div v-if="cid" class="text-xs text-muted-foreground">
          Selecionado: <b>{{ cid.code }}</b> — <span v-html="cid.title"></span>
          <button class="ml-2 underline" @click="clearCid">trocar</button>
        </div>
      </div>

      <div class="space-y-1">
        <Label for="obs">Observações (opcional)</Label>
        <textarea
          id="obs"
          v-model="observacoes"
          rows="3"
          class="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </div>
    </CardContent>

    <CardFooter class="flex flex-col sm:flex-row justify-end gap-2">
      <Button variant="outline" @click="$router.push('/atestados')" class="w-full sm:w-auto">Cancelar</Button>
      <Button @click="submit" :disabled="isSaving" class="w-full sm:w-auto">
        <span v-if="isSaving" class="h-4 w-4 animate-spin rounded-full border-2 border-white/50 border-t-white mr-2" />
        <Plus v-else class="h-4 w-4 mr-2" />
        Salvar
      </Button>
    </CardFooter>
  </Card>
</template>