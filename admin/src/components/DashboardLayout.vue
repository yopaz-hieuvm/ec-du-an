<script setup lang="ts">
import HeaderBar from './HeaderBar.vue';
import SidebarNav from './SidebarNav.vue';

type LogoutEmit = (e: 'logout') => void;

const emit = defineEmits<LogoutEmit>();
</script>

<template>
  <div class="flex h-screen bg-slate-50 text-slate-900">
    <SidebarNav />
    <div class="flex flex-1 flex-col">
      <HeaderBar @logout="emit('logout')" />
      <section class="flex-1 overflow-y-auto bg-slate-50 p-6">
        <slot />
      </section>
    </div>
  </div>
</template>
