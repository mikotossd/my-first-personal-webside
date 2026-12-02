<script lang="ts" setup>
/**
 * 已经回答过的提问列表。
 * 数据来自构建时的文章索引：分类为「提问箱」的页面。
 */
import { useSiteStore } from 'valaxy'
import { computed } from 'vue'

const site = useSiteStore()

function stripHtml(html?: string) {
  return String(html || '')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .trim()
}

function formatDate(value?: string | Date) {
  if (!value)
    return ''
  const date = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(date.getTime()))
    return ''
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

const answers = computed(() => (site.postList || [])
  .filter(post => !post.hide && (post.categories || []).includes('提问箱'))
  .map(post => ({
    path: post.path || '',
    title: post.title || '',
    date: post.date,
    excerpt: stripHtml(post.excerpt).slice(0, 80),
  }))
  .sort((a, b) => new Date(String(b.date)).getTime() - new Date(String(a.date)).getTime()))
</script>

<template>
  <section class="qa-list">
    <header class="qa-list__head">
      <h2>已经回答的提问</h2>
      <span class="qa-list__count">{{ answers.length }} 个</span>
    </header>

    <p v-if="!answers.length" class="qa-list__empty">
      还没有回答过提问，等你来开张。
    </p>

    <div v-else class="qa-list__grid">
      <AppLink
        v-for="item in answers"
        :key="item.path"
        :to="item.path"
        class="qa-list__card"
      >
        <span class="qa-list__date">{{ formatDate(item.date) }}</span>
        <span class="qa-list__title">{{ item.title }}</span>
        <span v-if="item.excerpt" class="qa-list__excerpt">{{ item.excerpt }}…</span>
      </AppLink>
    </div>
  </section>
</template>

<style lang="scss" scoped>
.qa-list {
  margin: 2.5rem 0 0;

  &__head {
    display: flex;
    gap: 0.6rem;
    align-items: baseline;
    margin-bottom: 1rem;
    padding-bottom: 0.6rem;
    border-bottom: 1px solid var(--va-c-divider);

    h2 {
      margin: 0;
      font-size: 1.15rem;
      color: var(--va-c-text-1);
    }
  }

  &__count {
    font-size: 0.75rem;
    color: var(--va-c-text-2);
  }

  &__empty {
    margin: 0;
    font-size: 0.85rem;
    color: var(--va-c-text-2);
  }

  &__grid {
    display: grid;
    gap: 0.75rem;
    grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  }

  &__card {
    display: flex;
    flex-direction: column;
    gap: 0.3rem;
    padding: 0.9rem 1rem;
    border: 1px solid var(--va-c-divider);
    border-radius: 12px;
    background: var(--va-c-bg-light);
    text-decoration: none;
    transition: border-color var(--va-transition-duration), transform var(--va-transition-duration);

    &:hover {
      border-color: rgb(var(--va-c-primary-rgb) / 45%);
      transform: translateY(-2px);
    }
  }

  &__date {
    font-size: 0.7rem;
    color: var(--va-c-text-2);
  }

  &__title {
    font-size: 0.92rem;
    line-height: 1.5;
    color: var(--va-c-text-1);
  }

  &__excerpt {
    font-size: 0.78rem;
    line-height: 1.6;
    color: var(--va-c-text-2);
  }
}
</style>
