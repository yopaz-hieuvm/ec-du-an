<script setup lang="ts">
import type { LoginResponse } from '../api/auth';

const props = defineProps<{
  apiBaseUrl: string;
  email: string;
  password: string;
  isSubmitting: boolean;
  errorMessage: string;
  successMessage: string;
  tokenInfo: LoginResponse | null;
}>();

type LoginScreenEmit = {
  (event: 'update:email', value: string): void;
  (event: 'update:password', value: string): void;
  (event: 'submit'): void;
};

const emit = defineEmits<LoginScreenEmit>();
</script>

<template>
  <main class="flex min-h-screen items-center justify-center px-4 py-10">
    <section
      class="relative w-full max-w-xl overflow-hidden rounded-2xl border border-white/30 bg-gradient-to-br from-slate-900 via-slate-900 to-slate-800 text-slate-50 shadow-soft"
    >
      <div class="pointer-events-none absolute inset-0 overflow-hidden">
        <span class="glow glow--purple"></span>
        <span class="glow glow--blue"></span>
      </div>

      <div class="relative space-y-6 p-8 sm:p-10">
        <header class="space-y-3">
          <div class="flex items-center gap-3">
            <div
              class="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 font-bold text-white shadow-lg shadow-brand-900/30"
            >
              A
            </div>
            <div>
              <p class="text-xs font-semibold uppercase tracking-[0.25em] text-brand-100">
                Admin Portal
              </p>
              <h1 class="text-2xl font-semibold text-white sm:text-3xl">Sign in to manage the store</h1>
            </div>
          </div>
          <p class="text-sm text-slate-300">
            API base URL:
            <code class="rounded bg-white/10 px-2 py-1 font-mono text-brand-100">{{ apiBaseUrl }}</code>
          </p>
        </header>

        <form class="space-y-4" @submit.prevent="emit('submit')">
          <label class="block space-y-2">
            <span class="text-sm font-semibold text-slate-200">Email</span>
            <input
              :value="props.email"
              type="email"
              name="email"
              autocomplete="email"
              required
              placeholder="admin@example.com"
              class="w-full rounded-xl border border-white/10 bg-white/10 px-3 py-3 text-slate-100 placeholder:text-slate-400 transition focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/50"
              @input="emit('update:email', ($event.target as HTMLInputElement).value)"
            />
          </label>

          <label class="block space-y-2">
            <span class="text-sm font-semibold text-slate-200">Password</span>
            <input
              :value="props.password"
              type="password"
              name="password"
              autocomplete="current-password"
              required
              placeholder="••••••••"
              class="w-full rounded-xl border border-white/10 bg-white/10 px-3 py-3 text-slate-100 placeholder:text-slate-400 transition focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/50"
              @input="emit('update:password', ($event.target as HTMLInputElement).value)"
            />
          </label>

          <button
            class="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-brand-500 to-brand-700 px-4 py-3 text-base font-semibold text-white shadow-lg shadow-brand-900/30 transition hover:shadow-brand-900/45 focus:outline-none focus:ring-2 focus:ring-brand-500/60 disabled:cursor-not-allowed disabled:opacity-70"
            type="submit"
            :disabled="props.isSubmitting"
          >
            {{ props.isSubmitting ? 'Signing in…' : 'Sign in' }}
          </button>
        </form>

        <p
          v-if="props.errorMessage"
          class="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm font-semibold text-rose-100"
          role="alert"
        >
          {{ props.errorMessage }}
        </p>
        <p
          v-if="props.successMessage"
          class="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm font-semibold text-emerald-100"
        >
          {{ props.successMessage }}
        </p>

        <div
          v-if="props.tokenInfo"
          class="rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-100"
        >
          <p class="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-slate-300">
            Token details
          </p>
          <dl class="space-y-2">
            <div class="flex items-start justify-between gap-4">
              <dt class="text-slate-400">Type</dt>
              <dd class="text-right font-semibold text-white">{{ props.tokenInfo.token_type }}</dd>
            </div>
            <div class="flex items-start justify-between gap-4">
              <dt class="text-slate-400">Access token</dt>
              <dd class="w-60 text-right font-mono text-xs text-slate-100 sm:w-72">
                {{ props.tokenInfo.access_token }}
              </dd>
            </div>
            <div class="flex items-start justify-between gap-4">
              <dt class="text-slate-400">Expires in</dt>
              <dd class="text-right font-semibold text-white">{{ props.tokenInfo.expires_in }} seconds</dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  </main>
</template>

<style scoped>
.glow {
  position: absolute;
  border-radius: 9999px;
  filter: blur(70px);
  opacity: 0.35;
}

.glow--purple {
  width: 220px;
  height: 220px;
  top: -60px;
  left: -40px;
  background: radial-gradient(circle, rgba(99, 102, 241, 0.8), transparent 60%);
}

.glow--blue {
  width: 200px;
  height: 200px;
  bottom: -50px;
  right: -30px;
  background: radial-gradient(circle, rgba(14, 165, 233, 0.7), transparent 60%);
}
</style>
