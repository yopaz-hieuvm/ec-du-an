<script setup lang="ts">
import { computed, ref } from 'vue';
import { login, logout, type LoginResponse } from './api/auth';
import DashboardLayout from './components/DashboardLayout.vue';
import LoginScreen from './components/LoginScreen.vue';

const email = ref('');
const password = ref('');
const isSubmitting = ref(false);
const errorMessage = ref('');
const successMessage = ref('');
const tokenInfo = ref<LoginResponse | null>(null);
const accessToken = ref<string | null>(localStorage.getItem('admin_access_token'));

const apiBaseUrl = import.meta.env.VITE_ADMIN_API_BASE_URL ?? 'https://ec.test/admin';
//const apiBaseUrl = 'http://127.0.0.1:8000' ?? 'https://ec.test/admin';

const isAuthenticated = computed(() => Boolean(accessToken.value));

const handleSubmit = async () => {
  if (isSubmitting.value) return;

  isSubmitting.value = true;
  errorMessage.value = '';
  successMessage.value = '';
  tokenInfo.value = null;

  try {
    const result = await login({
      email: email.value.trim(),
      password: password.value,
    });

    const bearer = `${result.token_type} ${result.access_token}`;
    tokenInfo.value = result;
    localStorage.setItem('admin_access_token', bearer);
    accessToken.value = bearer;
    successMessage.value = 'Signed in successfully.';
    password.value = '';
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : 'Something went wrong.';
  } finally {
    isSubmitting.value = false;
  }
};

const handleLogout = async () => {
  if (!accessToken.value) {
    return;
  }

  try {
    await logout(accessToken.value);
  } catch (error) {
    console.error('Logout failed, clearing session locally', error);
  } finally {
    localStorage.removeItem('admin_access_token');
    accessToken.value = null;
    tokenInfo.value = null;
  }
};
</script>

<template>
  <LoginScreen
    v-if="!isAuthenticated"
    :api-base-url="apiBaseUrl"
    :email="email"
    :error-message="errorMessage"
    :is-submitting="isSubmitting"
    :password="password"
    :success-message="successMessage"
    :token-info="tokenInfo"
    @submit="handleSubmit"
    @update:email="email = $event"
    @update:password="password = $event"
  />

  <DashboardLayout v-else @logout="handleLogout">
    <div class="rounded-2xl border border-dashed border-slate-200 bg-white/70 p-8 text-slate-600 shadow-sm">
      <h2 class="text-xl font-semibold text-slate-800">Dashboard</h2>
      <p class="mt-2 text-sm">Use the sidebar to navigate admin modules.</p>
    </div>
  </DashboardLayout>
</template>
