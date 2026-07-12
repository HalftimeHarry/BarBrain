<svelte:head>
  <title>Register - BarBrain</title>
</svelte:head>

<section class="mx-auto flex min-h-[calc(100vh-6rem)] max-w-2xl flex-col justify-center py-8 sm:py-12">
  <div class="rounded-[2.5rem] border border-white/10 bg-black/30 p-6 shadow-2xl shadow-black/40 backdrop-blur sm:p-10">
    <div class="space-y-3 text-center">
      <p class="text-sm uppercase tracking-[0.45em] text-amber-200/70">Join the team</p>
      <h1 class="text-3xl font-semibold tracking-tight text-white sm:text-4xl">Create a BarBrain account</h1>
      <p class="text-sm leading-6 text-stone-300">Set up access for the bar team, then move into the menu and import workflows.</p>
    </div>

    <form class="mt-8 space-y-4">
      <label class="block space-y-2 text-sm text-stone-300">
        <span>Full name</span>
        <input class="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none placeholder:text-stone-500" type="text" placeholder="Your name" />
      </label>

      <label class="block space-y-2 text-sm text-stone-300">
        <span>Email</span>
        <input class="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none placeholder:text-stone-500" type="email" placeholder="name@theguildbar.com" />
      </label>

      <label class="block space-y-2 text-sm text-stone-300">
        <span>Password</span>
        <input class="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none placeholder:text-stone-500" type="password" placeholder="Create a password" />
      </label>

      <button class="w-full rounded-2xl bg-amber-400 px-5 py-3 font-medium text-stone-950 transition hover:bg-amber-300" type="submit">
        Create account
      </button>
    </form>

    <p class="mt-6 text-center text-sm text-stone-400">
      Already have an account? <a class="text-amber-200 underline decoration-amber-400/50 underline-offset-4" href="/login">Log in</a>
    </p>
  </div>
</section>