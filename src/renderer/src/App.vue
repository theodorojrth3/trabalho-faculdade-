<template>
  <div id="app">
    <Sidebar />
    <main class="main-content">
      <RouterView v-slot="{ Component }">
        <div class="page-shell page-view">
          <component :is="Component" />
        </div>
      </RouterView>
    </main>
  </div>
</template>

<script setup>
import Sidebar from './components/Sidebar.vue';
import { RouterView } from 'vue-router';
</script>
