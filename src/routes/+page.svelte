<script lang="ts">
  import { catalogNavigation } from '$lib/navigation';

  export let data;
  export let form;

  let activeAuth: 'login' | 'register' | null = data.initialAuth;

  const quickActions = [
    { label: 'Create account', tone: 'bg-emerald-500 text-stone-950 hover:bg-emerald-400', action: 'register' as const },
    { label: 'Sign in', tone: 'border border-white/10 bg-white/5 text-white hover:bg-white/10', action: 'login' as const }
  ];

  const authFields = {
    login: {
      title: 'Log in to BarBrain',
      eyebrow: 'Welcome back',
      button: 'Sign in'
    },
    register: {
      title: 'Create a BarBrain account',
      eyebrow: 'Join the team',
      button: 'Create account'
    }
  } as const;

  const notices = {
    admin_access_required: 'That area is reserved for team members with an admin role.'
  } as const;

  function getNoticeMessage(value: string) {
    return value === 'admin_access_required' ? notices.admin_access_required : '';
  }
</script>

<section class="mx-auto flex min-h-[calc(100vh-6rem)] max-w-6xl flex-col justify-center py-8 sm:py-12">
  <div class="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
    <div class="rounded-[2.5rem] border border-white/10 bg-black/30 p-6 shadow-2xl shadow-black/40 backdrop-blur sm:p-10">
      <div class="inline-flex rounded-full border border-amber-400/20 bg-amber-300/10 px-4 py-2 text-xs uppercase tracking-[0.35em] text-amber-100">
        Behind the bar, built for speed
      </div>

      <h1 class="mt-6 max-w-2xl text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl">
        Visual bartender reference with account access for the team.
      </h1>

      <p class="mt-5 max-w-2xl text-base leading-7 text-stone-300 sm:text-lg">
        BarBrain keeps the menu, cellar, and back bar organized in one place. Create an account to get started or log in to continue managing the collection.
      </p>

      {#if getNoticeMessage(data.notice)}
        <div class="mt-6 inline-flex rounded-full border border-amber-400/20 bg-amber-300/10 px-4 py-2 text-sm text-amber-100">
          {getNoticeMessage(data.notice)}
        </div>
      {/if}

      <div class="mt-8 flex flex-wrap gap-3">
        {#each quickActions as action}
          <button
            type="button"
            on:click={() => (activeAuth = action.action)}
            class={`inline-flex rounded-2xl px-5 py-3 text-sm font-medium transition ${action.tone}`}
          >
            {action.label}
          </button>
        {/each}
      </div>

      <div class="mt-10 grid gap-3 sm:grid-cols-3">
        {#each ['Spirits', 'Cocktails', 'Food & Wine'] as item}
          <div class="rounded-[1.5rem] border border-white/10 bg-white/5 p-4 text-sm text-stone-200">{item}</div>
        {/each}
      </div>
    </div>

    <div class="rounded-[2.5rem] border border-white/10 bg-white/5 p-6 shadow-2xl shadow-black/30 backdrop-blur sm:p-8">
      <div class="text-center">
        <p class="text-sm uppercase tracking-[0.45em] text-amber-200/70">BarBrain</p>
        <h2 class="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">Visual Bartender Reference</h2>
      </div>

      <div class="mt-8 rounded-[1.5rem] border border-white/10 bg-black/30 px-4 py-4 shadow-inner shadow-black/20">
        <label class="sr-only" for="search-everything">Search Everything</label>
        <input
          id="search-everything"
          type="search"
          inputmode="search"
          placeholder="Search Everything..."
          class="w-full bg-transparent text-base text-white outline-none placeholder:text-stone-400"
        />
      </div>

      <div class="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {#each catalogNavigation as category}
          <a
            href={category.href}
            class="group rounded-[1.5rem] border border-white/10 bg-white/5 p-4 text-left transition hover:-translate-y-0.5 hover:border-amber-400/30 hover:bg-amber-300/10"
          >
            <div class="text-2xl">{category.icon}</div>
            <div class="mt-3 text-sm font-medium text-white">{category.label}</div>
          </a>
        {/each}
      </div>

      {#if activeAuth}
        <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 py-6 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="auth-modal-title">
          <div class="w-full max-w-xl rounded-[2rem] border border-white/10 bg-[#111114] p-6 shadow-2xl shadow-black/60 sm:p-8">
            <div class="flex items-start justify-between gap-4">
              <div>
                <p class="text-sm uppercase tracking-[0.35em] text-amber-200/70">{authFields[activeAuth].eyebrow}</p>
                <h2 id="auth-modal-title" class="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                  {authFields[activeAuth].title}
                </h2>
              </div>
              <button
                type="button"
                class="rounded-full border border-white/10 bg-white/5 px-3 py-2 text-sm text-stone-300 transition hover:bg-white/10 hover:text-white"
                on:click={() => (activeAuth = null)}
                aria-label="Close auth modal"
              >
                Close
              </button>
            </div>

            {#if activeAuth === 'register'}
              <form class="mt-6 space-y-4" method="POST" action="?/register">
                {#if form?.message}
                  <p class="rounded-2xl border border-amber-400/20 bg-amber-300/10 px-4 py-3 text-sm text-amber-100">{form.message}</p>
                {/if}

                <label class="block space-y-2 text-sm text-stone-300">
                  <span>Full name</span>
                  <input name="name" class="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none placeholder:text-stone-500" type="text" placeholder="Your name" />
                </label>

                <label class="block space-y-2 text-sm text-stone-300">
                  <span>Email</span>
                  <input name="email" class="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none placeholder:text-stone-500" type="email" placeholder="name@theguildbar.com" />
                </label>

                <label class="block space-y-2 text-sm text-stone-300">
                  <span>Password</span>
                  <input name="password" class="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none placeholder:text-stone-500" type="password" placeholder="Create a password" />
                </label>

                <input type="hidden" name="redirectTo" value={data.redirectTo} />

                <button class="w-full rounded-2xl bg-emerald-500 px-5 py-3 font-medium text-stone-950 transition hover:bg-emerald-400" type="submit">
                  {authFields.register.button}
                </button>
              </form>
            {:else}
              <form class="mt-6 space-y-4" method="POST" action="?/login">
                {#if form?.message}
                  <p class="rounded-2xl border border-amber-400/20 bg-amber-300/10 px-4 py-3 text-sm text-amber-100">{form.message}</p>
                {/if}

                <label class="block space-y-2 text-sm text-stone-300">
                  <span>Email</span>
                  <input name="email" class="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none placeholder:text-stone-500" type="email" placeholder="name@theguildbar.com" />
                </label>

                <label class="block space-y-2 text-sm text-stone-300">
                  <span>Password</span>
                  <input name="password" class="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none placeholder:text-stone-500" type="password" placeholder="••••••••" />
                </label>

                <input type="hidden" name="redirectTo" value={data.redirectTo} />

                <button class="w-full rounded-2xl bg-amber-400 px-5 py-3 font-medium text-stone-950 transition hover:bg-amber-300" type="submit">
                  {authFields.login.button}
                </button>
              </form>
            {/if}

            <div class="mt-5 flex flex-wrap items-center justify-between gap-3 text-sm text-stone-400">
              <p>
                {#if activeAuth === 'register'}
                  Already have an account?
                {:else}
                  Need an account?
                {/if}
              </p>
              <button
                type="button"
                class="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-stone-200 transition hover:bg-white/10"
                on:click={() => (activeAuth = activeAuth === 'register' ? 'login' : 'register')}
              >
                {#if activeAuth === 'register'}
                  Sign in instead
                {:else}
                  Create account instead
                {/if}
              </button>
            </div>
          </div>
        </div>
      {/if}
    </div>
  </div>
</section>
