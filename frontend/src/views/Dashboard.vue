<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { api } from '@/services/api'
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Users,
  UserRoundX,
  FileText,
  CalendarDays,
  ArrowRight,
  Loader2
} from 'lucide-vue-next'

// --- Início: Importações e configurações dos gráficos ---
import { Doughnut } from 'vue-chartjs'
import { Chart as ChartJS, Title, Tooltip, Legend, ArcElement } from 'chart.js'

ChartJS.register(Title, Tooltip, Legend, ArcElement)

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
}
// --- Fim: Importações e configurações dos gráficos ---

type Colab = { _id: string; nome: string; cpf: string; cargo: string; ativo: boolean; createdAt: string }
type Atestado = {
  _id: string
  colaborador: { nome: string }
  dataHora: string
  diasAfastamento: number
  cid: { code: string; title: string }
  observacoes?: string
}

const router = useRouter()

// KPIs
const totalAtivos = ref<number | null>(null)
const totalInativos = ref<number | null>(null)
const atestadosMes = ref<number | null>(null)

// Lista (Tabela) de colaboradores foi mantida
const ultimosColab = ref<Colab[]>([])

// --- Início: Variáveis de estado de carregamento individuais ---
const kpisLoading = ref(true)
const ultimosColabLoading = ref(true)
const colabsPorCargoLoading = ref(true)
const atestadosPorCidLoading = ref(true)
// --- Fim: Variáveis de estado de carregamento individuais ---

// --- Início: Dados e lógica dos gráficos ---
const colabsPorCargo = ref<{ [key: string]: number }>({})
const atestadosPorCid = ref<{ [key: string]: number }>({})

const loadColabPorCargo = async () => {
  colabsPorCargoLoading.value = true;
  try {
    const { data: allColabs } = await api.get('/colaboradores', { params: { ativo: 'true' } });
    const items = allColabs.items ?? allColabs;
    const cargos = items.reduce((acc, colab) => {
      acc[colab.cargo] = (acc[colab.cargo] || 0) + 1;
      return acc;
    }, {});
    colabsPorCargo.value = cargos;
  } catch (error) {
    console.error('Falha ao carregar colaboradores por cargo:', error);
  } finally {
    colabsPorCargoLoading.value = false;
  }
};

const loadAtestadosPorCid = async () => {
  atestadosPorCidLoading.value = true;
  try {
    const { data } = await api.get('/atestados', { params: { limit: 100 } });
    const items = data.items ?? data;
    const cids = items.reduce((acc, atestado) => {
      if (atestado.cid?.code) {
        acc[atestado.cid.code] = (acc[atestado.cid.code] || 0) + 1;
      }
      return acc;
    }, {});
    atestadosPorCid.value = cids;
  } catch (error) {
    console.error('Falha ao carregar atestados por CID:', error);
  } finally {
    atestadosPorCidLoading.value = false;
  }
};

const colabsPorCargoData = computed(() => {
  const labels = Object.keys(colabsPorCargo.value);
  const data = Object.values(colabsPorCargo.value);
  const backgroundColors = [
    '#0ea5e9',
    '#a855f7',
    '#f97316',
    '#22c55e',
    '#ef4444',
    '#eab308',
  ];

  return {
    labels,
    datasets: [{
      backgroundColor: labels.map((_, i) => backgroundColors[i % backgroundColors.length]),
      data
    }]
  };
});

const atestadosPorCidData = computed(() => {
  const labels = Object.keys(atestadosPorCid.value);
  const data = Object.values(atestadosPorCid.value);
  const backgroundColors = [
    '#f87171',
    '#fbbf24',
    '#4ade80',
    '#60a5fa',
    '#a78bfa',
    '#e879f9',
  ];
  return {
    labels,
    datasets: [{
      backgroundColor: labels.map((_, i) => backgroundColors[i % backgroundColors.length]),
      data
    }]
  };
});
// --- Fim: Dados e lógica dos gráficos ---

// helpers datas
const now = new Date()
const firstDay = new Date(now.getFullYear(), now.getMonth(), 1)
const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0)

const periodoMes = computed(() => {
  const m = now.toLocaleString('pt-BR', { month: 'long' })
  return `${m.charAt(0).toUpperCase() + m.slice(1)} / ${now.getFullYear()}`
})

// --- Início: Funções de carregamento individuais ---
const loadKPIs = async () => {
  kpisLoading.value = true;
  try {
    const { data: atv } = await api.get('/colaboradores', { params: { ativo: 'true', limit: 1, page: 1 } });
    totalAtivos.value = atv.total ?? 0;
    const { data: inatv } = await api.get('/colaboradores', { params: { ativo: 'false', limit: 1, page: 1 } });
    totalInativos.value = inatv.total ?? 0;
    const { data: mes } = await api.get('/atestados', {
      params: { de: firstDay.toISOString().slice(0, 10), ate: lastDay.toISOString().slice(0, 10) },
    });
    atestadosMes.value = (mes.items ?? []).length;
  } catch (error) {
    console.error('Falha ao carregar KPIs:', error);
  } finally {
    kpisLoading.value = false;
  }
};

const loadUltimosColab = async () => {
  ultimosColabLoading.value = true;
  try {
    const { data: atv } = await api.get('/colaboradores', { params: { ativo: 'true', limit: 5, page: 1 } });
    ultimosColab.value = atv.items ?? [];
  } catch (error) {
    console.error('Falha ao carregar últimos colaboradores:', error);
  } finally {
    ultimosColabLoading.value = false;
  }
};
// --- Fim: Funções de carregamento individuais ---

onMounted(() => {
  loadKPIs();
  loadUltimosColab();
  loadColabPorCargo();
  loadAtestadosPorCid();
})
</script>

<template>
  <div class="space-y-6">
    <h1 class="text-3xl font-bold">Dashboard</h1>
    <Separator />

    <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <template v-if="kpisLoading">
        <div class="h-[150px] bg-gray-200 rounded-lg animate-pulse"></div>
        <div class="h-[150px] bg-gray-200 rounded-lg animate-pulse"></div>
        <div class="h-[150px] bg-gray-200 rounded-lg animate-pulse"></div>
      </template>
      <template v-else>
        <Card class="relative">
          <CardHeader class="pb-2">
            <div class="flex items-center justify-between">
              <CardDescription>Colaboradores Ativos</CardDescription>
              <Users class="h-5 w-5 text-muted-foreground" />
            </div>
            <CardTitle class="text-3xl">{{ totalAtivos ?? '—' }}</CardTitle>
          </CardHeader>
          <CardContent>
            <p class="text-sm text-muted-foreground">Colaboradores com status Ativo</p>
          </CardContent>
          <CardFooter>
            <Button variant="secondary" @click="router.push('/colaboradores')" class="w-full bg-gray-100 text-black hover:bg-gray-300">
              <ArrowRight class="h-4 w-4 mr-2" />
              Ver lista
            </Button>
          </CardFooter>
        </Card>

        <Card>
          <CardHeader class="pb-2">
            <div class="flex items-center justify-between">
              <CardDescription>Colaboradores Inativos</CardDescription>
              <UserRoundX class="h-5 w-5 text-muted-foreground" />
            </div>
            <CardTitle class="text-3xl">{{ totalInativos ?? '—' }}</CardTitle>
          </CardHeader>
          <CardContent>
            <p class="text-sm text-muted-foreground">Colaboradores inativados</p>
          </CardContent>
          <CardFooter>
            <Button variant="secondary" @click="router.push('/colaboradores')" class="w-full  bg-gray-100 text-black hover:bg-gray-300">
              <ArrowRight class="h-4 w-4 mr-2 " />
              Gerenciar
            </Button>
          </CardFooter>
        </Card>

        <Card>
          <CardHeader class="pb-2">
            <div class="flex items-center justify-between">
              <CardDescription>Atestados no mês</CardDescription>
              <CalendarDays class="h-5 w-5 text-muted-foreground" />
            </div>
            <CardTitle class="text-3xl">{{ atestadosMes ?? '—' }}</CardTitle>
          </CardHeader>
          <CardContent>
            <p class="text-sm text-muted-foreground">{{ periodoMes }}</p>
          </CardContent>
          <CardFooter class="flex gap-2 w-full">
            <Button @click="router.push('/atestados')" class="w-full bg-gray-100 text-black hover:bg-gray-300">
              <ArrowRight class="h-4 w-4 mr-2" />
              Ver atestados
            </Button>
          </CardFooter>
        </Card>
      </template>
    </div>

    <Card>
      <CardHeader class="pb-3">
        <CardTitle>Últimos colaboradores ativos</CardTitle>
        <CardDescription>Entradas recentes na plataforma</CardDescription>
      </CardHeader>
      <CardContent>
        <div v-if="ultimosColabLoading" class="h-[200px] flex items-center justify-center bg-gray-100 rounded-md animate-pulse">
          <Loader2 class="h-8 w-8 animate-spin text-gray-500" />
        </div>
        <div v-else-if="!ultimosColab.length" class="text-center text-sm text-muted-foreground py-6">
          Nenhum registro encontrado.
        </div>
        <div v-else class="rounded-md border overflow-hidden">
          <div class="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nome</TableHead>
                  <TableHead>CPF</TableHead>
                  <TableHead>Cargo</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow v-for="c in ultimosColab" :key="c._id">
                  <TableCell class="font-medium">{{ c.nome }}</TableCell>
                  <TableCell>{{ c.cpf }}</TableCell>
                  <TableCell>{{ c.cargo }}</TableCell>
                  <TableCell>
                    <Badge :variant="c.ativo ? 'default' : 'destructive'">
                      {{ c.ativo ? 'Ativo' : 'Inativo' }}
                    </Badge>
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>
        </div>
      </CardContent>
      <CardFooter>
        <Button variant="secondary" @click="router.push('/colaboradores')" class="w-full  bg-gray-100 text-black hover:bg-gray-300">
          <ArrowRight class="h-4 w-4 mr-2" />
          Ver todos
        </Button>
      </CardFooter>
    </Card>

    <div class="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Colaboradores por Cargo</CardTitle>
          <CardDescription>Distribuição atual de colaboradores</CardDescription>
        </CardHeader>
        <CardContent class="h-[250px]">
          <div v-if="colabsPorCargoLoading" class="h-full flex items-center justify-center bg-gray-100 rounded-md animate-pulse">
            <Loader2 class="h-8 w-8 animate-spin text-gray-500" />
          </div>
          <div v-else-if="Object.keys(colabsPorCargo).length" class="h-full">
            <Doughnut :data="colabsPorCargoData" :options="chartOptions" />
          </div>
          <div v-else class="flex items-center justify-center h-full text-muted-foreground">
            Nenhum colaborador encontrado.
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle>Atestados por CID</CardTitle>
          <CardDescription>Distribuição dos atestados recentes</CardDescription>
        </CardHeader>
        <CardContent class="h-[250px]">
          <div v-if="atestadosPorCidLoading" class="h-full flex items-center justify-center bg-gray-100 rounded-md animate-pulse">
            <Loader2 class="h-8 w-8 animate-spin text-gray-500" />
          </div>
          <div v-else-if="Object.keys(atestadosPorCid).length" class="h-full">
            <Doughnut :data="atestadosPorCidData" :options="chartOptions" />
          </div>
          <div v-else class="flex items-center justify-center h-full text-muted-foreground">
            Nenhum atestado encontrado.
          </div>
        </CardContent>
      </Card>
    </div>
  </div>
</template>