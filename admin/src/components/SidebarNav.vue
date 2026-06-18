<script setup lang="ts">
import NavIcon, { type IconName } from './icons/NavIcon';

const navItems = [
  { label: 'Products', active: false, icon: 'grid' as IconName },
  { label: 'Orders', active: true, icon: 'list' as IconName },
  { label: 'Order Returns', active: false, icon: 'shield' as IconName },
  { label: 'Coupons', active: false, icon: 'coupons' as IconName },
  { label: 'Finance', active: false, icon: 'finance' as IconName },
];

const specItems = [
  { label: 'Specification Groups', icon: 'doc' as IconName },
  { label: 'Specification Attributes', icon: 'folder' as IconName },
  { label: 'Specification Tables', icon: 'rows' as IconName },
];
</script>

<template>
  <aside class="flex w-64 flex-col border-r border-slate-200 bg-white">
    <div class="flex items-center gap-3 border-b border-slate-200 px-6 py-5">
      <div class="flex h-9 w-9 items-center justify-center rounded-md bg-brand-500 text-white">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 24 24" fill="none">
          <path
            d="M4 10.5V6.6c0-.14.11-.26.25-.27l7.5-.83c.14-.02.25.08.25.22V9.5c0 .17-.13.31-.3.31L4.3 10.8A.3.3 0 0 1 4 10.5Z"
            fill="currentColor"
          />
          <path
            d="M20 10.5V6.6c0-.14-.11-.26-.25-.27l-7.5-.83c-.14-.02-.25.08-.25.22V9.5c0 .17.13.31.3.31l7.7.49c.17 0 .3-.14.3-.31Z"
            fill="currentColor"
            opacity=".75"
          />
          <path
            d="M4 11.75c0-.17.13-.31.3-.31l7.4.47c.17 0 .3.14.3.31v5.53c0 .17-.13.31-.3.31L4.3 18.8a.3.3 0 0 1-.3-.31v-6.74Z"
            fill="currentColor"
            opacity=".9"
          />
          <path
            d="M20 11.75c0-.17-.13-.31-.3-.31l-7.4.47c-.17 0-.3.14-.3.31v5.53c0 .17.13.31.3.31l7.4.34c.17 0 .3-.14.3-.31v-6.74Z"
            fill="currentColor"
            opacity=".6"
          />
        </svg>
      </div>
      <div>
        <p class="text-lg font-semibold">Metshop</p>
        <p class="text-xs text-slate-500">Admin</p>
      </div>
    </div>

    <nav class="flex-1 overflow-y-auto px-4 py-4 text-sm font-medium">
      <ul class="space-y-1">
        <li v-for="item in navItems" :key="item.label">
          <a :class="['nav-item', item.active && 'nav-item--active']" href="#">
            <span class="icon">
              <NavIcon :name="item.icon" />
            </span>
            {{ item.label }}
          </a>
        </li>

        <li class="pt-2 text-[13px] uppercase tracking-wide text-slate-400">Product Specification</li>

        <li v-for="item in specItems" :key="item.label">
          <a class="nav-item" href="#">
            <span class="icon">
              <NavIcon :name="item.icon" />
            </span>
            {{ item.label }}
          </a>
        </li>

        <li class="pt-3">
          <a class="nav-item" href="#">
            <span class="icon">
              <NavIcon name="user" />
            </span>
            My account
          </a>
        </li>
      </ul>
    </nav>
  </aside>
</template>

<style scoped>
.nav-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  border-radius: 12px;
  color: #0f172a;
  text-decoration: none;
  transition: background-color 0.15s ease, color 0.15s ease, box-shadow 0.15s ease;
}

.nav-item:hover {
  background-color: #f1f5f9;
}

.nav-item--active {
  background: linear-gradient(90deg, rgba(239, 68, 68, 0.08), rgba(239, 68, 68, 0.02));
  color: #e11d48;
  border-left: 3px solid #e11d48;
  box-shadow: inset 0 0 0 1px rgba(225, 29, 72, 0.08);
}

.icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: #475569;
}
</style>
