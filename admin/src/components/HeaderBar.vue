<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue';

type LogoutEmit = (e: 'logout') => void;

const emit = defineEmits<LogoutEmit>();

const isMenuOpen = ref(false);

const handleToggle = () => {
  isMenuOpen.value = !isMenuOpen.value;
};

const handleClickOutside = (event: MouseEvent) => {
  const target = event.target as HTMLElement | null;
  if (!target?.closest('[data-user-menu]')) {
    isMenuOpen.value = false;
  }
};

onMounted(() => {
  document.addEventListener('click', handleClickOutside);
});

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside);
});
</script>

<template>
  <header class="flex h-16 items-center gap-4 border-b border-slate-200 bg-white px-6">
    <form class="relative w-full max-w-md">
      <span class="pointer-events-none absolute inset-y-0 left-3 flex items-center text-slate-400">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor">
          <circle cx="11" cy="11" r="6" stroke-width="1.6" />
          <path d="m15.5 15.5 3 3" stroke-width="1.6" stroke-linecap="round" />
        </svg>
      </span>
      <input
        type="search"
        placeholder="Type to search"
        class="w-full rounded-full border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-700 outline-none transition focus:border-brand-400 focus:bg-white focus:ring-2 focus:ring-brand-100"
      />
    </form>

    <button
      class="hidden items-center gap-2 rounded-full border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 lg:flex"
      type="button"
    >
      <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-slate-500" viewBox="0 0 24 24" fill="none" stroke="currentColor">
        <circle cx="12" cy="12" r="9" stroke-width="1.6" />
        <path d="M12 3v6M12 15v6M3 12h6M15 12h6" stroke-width="1.6" stroke-linecap="round" />
      </svg>
      View website
    </button>

    <div class="ml-auto flex items-center gap-3">
      <button class="rounded-full p-2 text-slate-500 transition hover:bg-slate-100" type="button">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor">
          <path d="M12 22c4.418 0 8-3.582 8-8a7.963 7.963 0 0 0-3-6.243V6a5 5 0 0 0-10 0v1.757A7.963 7.963 0 0 0 4 14c0 4.418 3.582 8 8 8Z" stroke-width="1.6" />
          <path d="M9 10h6" stroke-width="1.6" stroke-linecap="round" />
        </svg>
      </button>
      <div class="relative" data-user-menu>
        <button
          class="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-2 py-1 text-sm font-semibold text-slate-800 transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-brand-200"
          type="button"
          @click.stop="handleToggle"
        >
          <span class="flex h-8 w-8 items-center justify-center rounded-full bg-brand-500 text-white">
            AF
          </span>
          <span class="hidden text-left leading-tight sm:block">
            <span class="block">Apple Futurestore</span>
            <span class="text-xs font-normal text-slate-500">+855987654321</span>
          </span>
          <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-slate-500" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path d="m6 9 6 6 6-6" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </button>
        <div
          v-if="isMenuOpen"
          class="absolute right-0 mt-2 w-44 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg"
        >
          <button
            class="flex w-full items-center gap-2 px-4 py-3 text-left text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            type="button"
            @click="emit('logout')"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-slate-500" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M9 6V5a2 2 0 0 1 2-2h5a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-5a2 2 0 0 1-2-2v-1" stroke-width="1.6" />
              <path d="M13 12H4m0 0 3-3m-3 3 3 3" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
            Logout
          </button>
        </div>
      </div>
    </div>
  </header>
</template>
