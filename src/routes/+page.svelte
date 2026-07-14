<script lang="ts">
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

<section class="mx-auto flex min-h-[calc(100vh-6rem)] max-w-6xl flex-col justify-start pt-3 pb-8 sm:pt-4 sm:pb-12">
  <div class="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
    <div class="p-2 sm:p-4">
      <h1 class="max-w-2xl text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl">
        The fastest way to find what you need behind the bar.
      </h1>

      <p class="mt-5 max-w-2xl text-base leading-7 text-stone-300 sm:text-lg">
        BarBrain is a visual bartender reference that helps you recognize bottles, discover cocktails, and quickly access beer, wine, food, and dessert information. Create an account to get started or sign in to continue.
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

    </div>

    <div class="rounded-[2.5rem] border border-white/10 bg-white/5 p-6 shadow-2xl shadow-black/30 backdrop-blur sm:p-8">
      <details class="group" aria-label="Visual Bartender Reference">
        <summary class="flex cursor-pointer list-none items-center justify-between gap-4 text-left marker:content-none">
          <div>
            <p class="text-sm uppercase tracking-[0.45em] text-amber-200/70">BarBrain</p>
            <h2 class="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">Visual Bartender Reference</h2>
          </div>
          <span class="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 text-xl text-stone-200 transition group-open:rotate-45">
            +
          </span>
        </summary>

        <div class="mt-8 rounded-[1.5rem] border border-white/10 bg-black/30 p-4 shadow-inner shadow-black/20">
          <div class="rounded-2xl border border-white/10 bg-[#121218] p-3">
            <div class="flex items-center justify-between gap-3 border-b border-white/10 pb-3">
              <p class="text-xs uppercase tracking-[0.2em] text-stone-400">Sample Interface</p>
              <span class="rounded-full border border-emerald-300/30 bg-emerald-300/10 px-2 py-1 text-[0.65rem] uppercase tracking-[0.18em] text-emerald-100">
                Demo
              </span>
            </div>

            <div class="mt-3 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-stone-300">
              Search: Espresso Martini
            </div>

            <div class="mt-3 flex flex-wrap gap-2 text-xs">
              <span class="rounded-full border border-white/10 bg-white/5 px-2 py-1 text-stone-300">Cocktails</span>
              <span class="rounded-full border border-white/10 bg-white/5 px-2 py-1 text-stone-300">Beer</span>
              <span class="rounded-full border border-white/10 bg-white/5 px-2 py-1 text-stone-300">Wine</span>
            </div>

            <ul class="mt-3 space-y-2">
              <li class="rounded-xl border border-white/10 bg-white/5 px-3 py-2">
                <p class="text-sm font-medium text-white">Espresso Martini</p>
                <p class="text-xs text-stone-400">Vodka, coffee liqueur, espresso</p>
              </li>
              <li class="rounded-xl border border-white/10 bg-white/5 px-3 py-2">
                <p class="text-sm font-medium text-white">Old Fashioned</p>
                <p class="text-xs text-stone-400">Bourbon, sugar, bitters, orange peel</p>
              </li>
              <li class="rounded-xl border border-white/10 bg-white/5 px-3 py-2">
                <p class="text-sm font-medium text-white">House Cabernet</p>
                <p class="text-xs text-stone-400">Red wine, dry, full-bodied</p>
              </li>
            </ul>
          </div>
        </div>
      </details>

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
