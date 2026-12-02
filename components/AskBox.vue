<script lang="ts" setup>
/**
 * AskBox —— 提问箱表单。
 *
 * 静态站没有后端，这里只做「投递」：POST 到 Cloudflare Worker，
 * 由它把问题发到站长邮箱（带一张可截图发推的卡片）。
 * 提问不会立刻公开；站长回复邮件后，问答才会自动整理成页面发布。
 *
 * 样式全部走 Yun 主题的 CSS 变量（--va-c-*），自动跟随亮/暗模式。
 */
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { askboxConfig } from '../askbox.config'

interface AskboxRuntimeConfig {
  turnstileSiteKey?: string | null
  contentMax?: number
  nameMax?: number
  contactMax?: number
}

declare global {
  interface Window {
    turnstile?: {
      render: (el: HTMLElement, options: Record<string, unknown>) => string
      reset: (id?: string) => void
      remove: (id?: string) => void
    }
  }
}

const API_BASE = askboxConfig.apiBase.replace(/\/+$/, '')

const contentMax = ref(1000)
const nameMax = ref(24)
const contactMax = ref(80)
const turnstileSiteKey = ref('')
const turnstileToken = ref('')
const turnstileEl = ref<HTMLDivElement | null>(null)

const state = ref<'idle' | 'submitting' | 'done'>('idle')
const error = ref('')

const form = reactive({
  name: '',
  contact: '',
  content: '',
})

// 蜜罐：真人不填，机器人通常会把所有 input 填满
const website = ref('')

let turnstileWidgetId: string | null = null
let turnstileScriptPromise: Promise<void> | null = null

const remaining = computed(() => contentMax.value - form.content.length)
const canSubmit = computed(() => state.value !== 'submitting' && form.content.trim().length >= 2)

function loadTurnstileScript() {
  if (window.turnstile)
    return Promise.resolve()
  if (turnstileScriptPromise)
    return turnstileScriptPromise

  turnstileScriptPromise = new Promise<void>((resolve, reject) => {
    const script = document.createElement('script')
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
    script.async = true
    script.defer = true
    script.onload = () => resolve()
    script.onerror = () => reject(new Error('turnstile_load_failed'))
    document.head.appendChild(script)
  })

  return turnstileScriptPromise
}

async function mountTurnstile() {
  if (!turnstileSiteKey.value || !turnstileEl.value)
    return

  try {
    await loadTurnstileScript()
    if (!window.turnstile || !turnstileEl.value)
      return

    turnstileWidgetId = window.turnstile.render(turnstileEl.value, {
      sitekey: turnstileSiteKey.value,
      theme: document.documentElement.classList.contains('dark') ? 'dark' : 'light',
      callback: (token: string) => {
        turnstileToken.value = token
      },
      'expired-callback': () => {
        turnstileToken.value = ''
      },
      'error-callback': () => {
        turnstileToken.value = ''
      },
    })
  }
  catch {
    // 验证脚本被墙/加载失败时不让表单彻底不可用：后端对 Turnstile 故障是放行的
    turnstileSiteKey.value = ''
  }
}

async function loadRuntimeConfig() {
  try {
    const res = await fetch(`${API_BASE}/api/config`, {
      signal: AbortSignal.timeout(6000),
      headers: { Accept: 'application/json' },
    })
    if (!res.ok)
      return

    const data = await res.json() as AskboxRuntimeConfig
    if (typeof data.contentMax === 'number' && data.contentMax > 0)
      contentMax.value = data.contentMax
    if (typeof data.nameMax === 'number' && data.nameMax > 0)
      nameMax.value = data.nameMax
    if (typeof data.contactMax === 'number' && data.contactMax > 0)
      contactMax.value = data.contactMax
    turnstileSiteKey.value = data.turnstileSiteKey || ''
  }
  catch {
    // 配置拉不到不影响提交，用默认值兜底
  }
}

function resetTurnstile() {
  turnstileToken.value = ''
  if (turnstileWidgetId && window.turnstile) {
    try {
      window.turnstile.reset(turnstileWidgetId)
    }
    catch {}
  }
}

async function submit() {
  if (state.value === 'submitting')
    return

  error.value = ''
  const content = form.content.trim()

  if (content.length < 2) {
    error.value = '至少写 2 个字再发送哦。'
    return
  }
  if (turnstileSiteKey.value && !turnstileToken.value) {
    error.value = '请先完成下面的人机验证。'
    return
  }

  state.value = 'submitting'

  try {
    const res = await fetch(`${API_BASE}/api/ask`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(15000),
      body: JSON.stringify({
        content,
        name: form.name.trim(),
        contact: form.contact.trim(),
        website: website.value,
        turnstileToken: turnstileToken.value,
      }),
    })

    const data = await res.json().catch(() => ({})) as { ok?: boolean, message?: string }

    if (res.ok) {
      state.value = 'done'
      resetTurnstile()
      form.content = ''
      return
    }

    error.value = data.message || (res.status === 429
      ? '发送太频繁了，过一会儿再试。'
      : '发送失败')
    resetTurnstile()
  }
  catch {
    error.value = '网络问题，稍后再试'
    resetTurnstile()
  }
  finally {
    if (state.value !== 'done')
      state.value = 'idle'
  }
}

function writeAnother() {
  state.value = 'idle'
  error.value = ''
  form.content = ''
  form.name = ''
  form.contact = ''
}

onMounted(async () => {
  await loadRuntimeConfig()
  await mountTurnstile()
})

onBeforeUnmount(() => {
  if (turnstileWidgetId && window.turnstile) {
    try {
      window.turnstile.remove(turnstileWidgetId)
    }
    catch {}
  }
})
</script>

<template>
  <div class="askbox">
    <p class="askbox__lead">
      这是一个提问箱
    </p>
    <p class="askbox__note">
      可以给我提各种奇怪问题
    </p>

    <form v-if="state !== 'done'" class="askbox__card" novalidate @submit.prevent="submit">
      <div class="askbox__field">
        <label class="askbox__label" for="askbox-name">
          称呼 <span class="askbox__hint">可选</span>
        </label>
        <input
          id="askbox-name"
          v-model="form.name"
          type="text"
          :maxlength="nameMax"
          autocomplete="off"
          placeholder="留空就是匿名"
        >
      </div>

      <div class="askbox__field">
        <label class="askbox__label" for="askbox-content">
          想问什么 <span class="askbox__required">*</span>
        </label>
        <textarea
          id="askbox-content"
          v-model="form.content"
          rows="5"
          :maxlength="contentMax"
          placeholder="说点什么吧……"
        />
        <div class="askbox__counter" :class="{ 'is-warn': remaining < 60 }">
          {{ form.content.length }} / {{ contentMax }}
        </div>
      </div>

      <!-- 蜜罐字段：对真人隐藏，机器人会填 -->
      <input
        v-model="website"
        class="askbox__hp"
        type="text"
        name="website"
        tabindex="-1"
        autocomplete="off"
        aria-hidden="true"
      >

      <div v-if="turnstileSiteKey" ref="turnstileEl" class="askbox__turnstile" />

      <p v-if="error" class="askbox__error" role="alert">
        {{ error }}
      </p>

      <div class="askbox__actions">
        <button class="askbox__submit" type="submit" :disabled="!canSubmit">
          {{ state === 'submitting' ? '发送中…' : '匿名投递' }}
        </button>
      </div>
    </form>

    <div v-else class="askbox__card askbox__done">
      <div class="askbox__done-mark">✓</div>
      <h3>收到啦</h3>
      <p>推特上见</p>
      <button class="askbox__submit" type="button" @click="writeAnother">
        再写一条
      </button>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.askbox {
  --askbox-radius: 12px;
  margin: 0 auto;
  max-width: 720px;

  &__lead {
    margin: 0 0 0.35rem;
    font-size: 1rem;
    color: var(--va-c-text-1);
  }

  &__note {
    margin: 0 0 1.25rem;
    font-size: 0.85rem;
    line-height: 1.7;
    color: var(--va-c-text-2);
  }

  &__card {
    position: relative;
    padding: 1.5rem;
    border: 1px solid var(--va-c-divider);
    border-radius: var(--askbox-radius);
    background: var(--va-c-bg-light);
    box-shadow: 0 8px 24px rgb(0 0 0 / 6%);
    transition: border-color var(--va-transition-duration), box-shadow var(--va-transition-duration);

    &:hover {
      border-color: rgb(var(--va-c-primary-rgb) / 45%);
    }
  }

  &__field {
    margin-bottom: 1.1rem;

    input,
    textarea {
      width: 100%;
      box-sizing: border-box;
      padding: 0.65rem 0.85rem;
      border: 1px solid var(--va-c-divider);
      border-radius: 8px;
      background: var(--va-c-bg-soft);
      color: var(--va-c-text-1);
      font: inherit;
      font-size: 0.92rem;
      line-height: 1.6;
      outline: none;
      transition: border-color var(--va-transition-duration), background var(--va-transition-duration);

      &::placeholder {
        color: var(--va-c-text-2);
        opacity: 0.75;
      }

      &:focus {
        border-color: var(--va-c-primary);
        background: var(--va-c-bg-light);
      }
    }

    textarea {
      display: block;
      resize: vertical;
      min-height: 7.5rem;
    }
  }

  &__label {
    display: block;
    margin-bottom: 0.4rem;
    font-size: 0.88rem;
    color: var(--va-c-text-1);
  }

  &__hint {
    margin-left: 0.25rem;
    font-size: 0.75rem;
    color: var(--va-c-text-2);
  }

  &__required {
    color: #e74c3c;
  }

  &__counter {
    margin-top: 0.35rem;
    text-align: right;
    font-size: 0.75rem;
    color: var(--va-c-text-2);

    &.is-warn {
      color: #e67e22;
    }
  }

  &__hp {
    position: absolute;
    left: -9999px;
    width: 1px;
    height: 1px;
    opacity: 0;
    pointer-events: none;
  }

  &__turnstile {
    margin-bottom: 1rem;
  }

  &__error {
    margin: 0 0 1rem;
    padding: 0.6rem 0.85rem;
    border-left: 3px solid #e74c3c;
    border-radius: 0 8px 8px 0;
    background: rgb(231 76 60 / 10%);
    font-size: 0.85rem;
    line-height: 1.6;
    color: #e74c3c;
  }

  &__actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem;
    align-items: center;
  }

  &__submit {
    padding: 0.6rem 1.6rem;
    border: none;
    border-radius: 8px;
    background: var(--va-c-primary);
    color: #fff;
    font: inherit;
    font-size: 0.9rem;
    cursor: pointer;
    transition: background var(--va-transition-duration), transform var(--va-transition-duration);

    &:hover:not(:disabled) {
      background: var(--va-c-primary-dark);
      transform: translateY(-1px);
    }

    &:disabled {
      opacity: 0.55;
      cursor: not-allowed;
    }
  }

  &__privacy {
    font-size: 0.75rem;
    color: var(--va-c-text-2);
  }

  &__done {
    padding: 2.5rem 1.5rem;
    text-align: center;

    h3 {
      margin: 0.75rem 0 0.4rem;
      font-size: 1.1rem;
      color: var(--va-c-text-1);
    }

    p {
      margin: 0 0 1.5rem;
      font-size: 0.9rem;
      color: var(--va-c-text-2);
    }
  }

  &__done-mark {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 3rem;
    height: 3rem;
    border-radius: 50%;
    background: rgb(var(--va-c-primary-rgb) / 15%);
    color: var(--va-c-primary);
    font-size: 1.5rem;
  }
}

@media (max-width: 768px) {
  .askbox__card {
    padding: 1.1rem;
  }
}
</style>
