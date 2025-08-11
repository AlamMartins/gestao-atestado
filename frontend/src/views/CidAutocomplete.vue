<!-- src/views/CidAutocomplete.vue -->
<template>
  <div class="relative">
    <input v-model="term" @input="debounced()" class="input w-full" placeholder="Buscar CID (ex: asma, CA23)"/>
    <ul v-if="open" class="absolute z-10 mt-1 bg-white border w-full max-h-60 overflow-auto">
      <li v-for="r in results" :key="r.id" class="px-3 py-2 hover:bg-zinc-100 cursor-pointer"
          @click="select(r)">
        <div class="font-medium">{{ r.code }}</div>
        <div class="text-xs" v-html="r.title"></div>
      </li>
      <li v-if="!results.length" class="px-3 py-2 text-sm text-zinc-500">Nenhum resultado</li>
    </ul>
  </div>
</template>


<script setup lang="ts">
import { ref } from 'vue'; import { api } from '@/services/api';
const term = ref(''); const results = ref<any[]>([]); const open = ref(false);
const emit = defineEmits<{ (e:'select', v:{code:string; title:string; id?:string}):void }>();
let t: any;
const debounced = () => { open.value = true; clearTimeout(t); t = setTimeout(load, 300); };
async function load(){
  const q = term.value.trim(); if (q.length < 3) { results.value = []; return; }
  const { data } = await api.get('/cids/search', { params:{ q }});
  results.value = data;
}
function select(r:any){ emit('select', r); open.value=false; term.value = `${r.code} - ${r.title.replace(/<[^>]+>/g,'')}`; }
</script>


