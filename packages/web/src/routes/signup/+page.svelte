<script lang="ts">
	import { goto } from '$app/navigation';
	import { authClient } from '$lib/auth-client';
	import MorphBlobs from '$lib/components/auth/MorphBlobs.svelte';
	import Button from '$lib/components/ui/Button.svelte';

	let name = $state('');
	let email = $state('');
	let password = $state('');
	let error = $state('');
	let loading = $state(false);
	let showPassword = $state(false);

	async function handleSubmit(e: SubmitEvent): Promise<void> {
		e.preventDefault();
		error = '';
		loading = true;

		const { error: authError } = await authClient.signUp.email({
			name, email, password
		});

		if (authError) {
			error = authError.message ?? 'Something went wrong. Try again.';
			loading = false;
			return;
		}

		await goto('/app');
	}
</script>

<svelte:head>
	<title>Sign up — Gladys Diary</title>
</svelte:head>

<div class="relative flex min-h-screen items-center justify-center overflow-hidden px-4" style="background: linear-gradient(180deg, #0d0b07 0%, #14100a 50%, #0d0b07 100%);">
	<MorphBlobs />

	<!-- Warm gaslight glow -->
	<div
		class="absolute top-1/2 left-1/2 z-0 h-[500px] w-[700px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[100px]"
		style="background: radial-gradient(ellipse, rgba(180, 130, 50, 0.15) 0%, rgba(140, 90, 30, 0.06) 40%, transparent 70%);"
		aria-hidden="true"
	></div>

	<!-- Parchment noise -->
	<div
		class="absolute inset-0 opacity-[0.02]"
		style="background-image: url('data:image/svg+xml,%3Csvg viewBox=%220 0 256 256%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22n%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.65%22 numOctaves=%224%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23n)%22/%3E%3C/svg%3E'); background-repeat: repeat; background-size: 256px 256px;"
		aria-hidden="true"
	></div>

	<!-- Vignette -->
	<div
		class="absolute inset-0 z-[1]"
		style="background: radial-gradient(ellipse at center, transparent 30%, rgba(10, 8, 5, 0.5) 100%);"
		aria-hidden="true"
	></div>

	<!-- Logo -->
	<a
		href="/"
		class="absolute top-6 left-6 z-20 flex items-center gap-2 text-lg font-semibold tracking-tight transition-colors"
		style="font-family: 'Playfair Display', serif; color: rgba(220, 190, 130, 0.7);"
	>
		<svg class="h-4 w-4" viewBox="0 0 16 16" fill="currentColor" style="color: rgba(200, 160, 80, 0.5);">
			<path d="M13.5 1C11 1 8.5 3 7 5.5L5.5 8.5C5 9.5 4 10.5 3 11L1.5 11.5C1.2 11.6 1 11.9 1 12.2V14.5C1 14.8 1.3 15 1.6 14.9L4 14C5 13.5 6 12.5 6.5 11.5L9.5 5.5C11 3 13 1.5 14.5 1.5C14.8 1.5 15 1.3 15 1C15 0.7 14.3 1 13.5 1Z" />
		</svg>
		Gladys Diary
	</a>

	<!-- Card -->
	<div
		class="relative z-10 w-full max-w-md overflow-hidden rounded-sm p-8 shadow-2xl backdrop-blur-2xl sm:p-10"
		style="border: 1px solid rgba(160, 130, 70, 0.12); background: rgba(20, 16, 10, 0.8); box-shadow: 0 25px 60px rgba(0, 0, 0, 0.5), 0 0 80px rgba(160, 120, 50, 0.04);"
	>
		<!-- Aged paper texture inside card -->
		<div
			class="absolute inset-0 opacity-[0.02]"
			style="background-image: url('data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22n%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.8%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23n)%22/%3E%3C/svg%3E'); background-size: 200px;"
			aria-hidden="true"
		></div>

		<!-- Wax seal icon -->
		<div class="relative mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-full" style="background: radial-gradient(circle at 35% 35%, rgba(180, 60, 40, 0.45), rgba(140, 30, 20, 0.55) 50%, rgba(100, 20, 15, 0.45)); box-shadow: inset 0 2px 4px rgba(255, 200, 150, 0.12), 0 2px 8px rgba(0, 0, 0, 0.3);">
			<span style="font-family: 'Playfair Display', serif; color: rgba(255, 220, 180, 0.45); font-size: 18px;">G</span>
			<div class="absolute inset-1 rounded-full" style="border: 1px solid rgba(255, 200, 150, 0.08);"></div>
			<div class="absolute inset-2.5 rounded-full" style="border: 1px solid rgba(255, 200, 150, 0.05);"></div>
		</div>

		<h1
			class="relative text-center text-2xl tracking-tight"
			style="font-family: 'Playfair Display', serif; color: rgba(220, 190, 130, 0.85);"
		>
			Begin Your Chronicle
		</h1>
		<p
			class="relative mt-1 text-center text-sm"
			style="font-family: 'Cormorant Garamond', serif; color: rgba(160, 140, 100, 0.4);"
		>Create your writing sanctuary</p>

		<form onsubmit={handleSubmit} class="relative mt-8 space-y-4">
			{#if error}
				<div
					class="rounded-sm px-4 py-3 text-sm"
					style="border: 1px solid rgba(180, 60, 40, 0.2); background: rgba(180, 60, 40, 0.06); color: rgba(220, 120, 100, 0.8);"
					role="alert"
				>{error}</div>
			{/if}

			<div>
				<label for="name" class="sr-only">Name</label>
				<input
					id="name"
					type="text"
					placeholder="Name"
					autocomplete="name"
					required
					bind:value={name}
					class="auth-input w-full rounded-sm px-4 py-3 text-sm outline-none transition-all duration-300"
					style="border: 1px solid rgba(160, 130, 70, 0.12); background: rgba(15, 12, 8, 0.6); color: rgba(220, 190, 130, 0.8); font-family: 'Cormorant Garamond', serif;"
				/>
			</div>

			<div>
				<label for="email" class="sr-only">Email</label>
				<input
					id="email"
					type="email"
					placeholder="Email"
					autocomplete="email"
					required
					bind:value={email}
					class="auth-input w-full rounded-sm px-4 py-3 text-sm outline-none transition-all duration-300"
					style="border: 1px solid rgba(160, 130, 70, 0.12); background: rgba(15, 12, 8, 0.6); color: rgba(220, 190, 130, 0.8); font-family: 'Cormorant Garamond', serif;"
				/>
			</div>

			<div class="relative">
				<label for="password" class="sr-only">Password</label>
				<input
					id="password"
					type={showPassword ? 'text' : 'password'}
					placeholder="Password"
					autocomplete="new-password"
					required
					bind:value={password}
					class="auth-input w-full rounded-sm px-4 py-3 pr-10 text-sm outline-none transition-all duration-300"
					style="border: 1px solid rgba(160, 130, 70, 0.12); background: rgba(15, 12, 8, 0.6); color: rgba(220, 190, 130, 0.8); font-family: 'Cormorant Garamond', serif;"
				/>
				<button
					type="button"
					class="absolute right-3 top-1/2 -translate-y-1/2 transition-colors"
					style="color: rgba(160, 140, 100, 0.3);"
					aria-label={showPassword ? 'Hide password' : 'Show password'}
					onclick={() => showPassword = !showPassword}
				>
					{#if showPassword}
						<svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21" /></svg>
					{:else}
						<svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path stroke-linecap="round" stroke-linejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
					{/if}
				</button>
			</div>

			<p
				class="text-center text-xs"
				style="font-family: 'Cormorant Garamond', serif; color: rgba(160, 140, 100, 0.3);"
			>
				By continuing, you agree to our
				<a href="/terms" class="underline underline-offset-2 transition-colors" style="color: rgba(200, 170, 110, 0.4);">Terms</a>
				and
				<a href="/privacy" class="underline underline-offset-2 transition-colors" style="color: rgba(200, 170, 110, 0.4);">Privacy Policy</a>
			</p>

			<Button type="submit" disabled={loading} variant="brown" showArrow={!loading}>
				{loading ? 'Creating account...' : 'Continue'}
			</Button>
		</form>

		<p
			class="relative mt-6 text-center text-sm"
			style="font-family: 'Cormorant Garamond', serif; color: rgba(160, 140, 100, 0.35);"
		>
			Already have an account?
			<a href="/login" class="underline underline-offset-2 transition-colors" style="color: rgba(220, 190, 130, 0.6);">Log in</a>
		</p>

		<!-- Handwritten note -->
		<p
			class="relative mt-4 text-center text-xs italic"
			style="font-family: 'Dancing Script', cursive; color: rgba(190, 160, 100, 0.5); transform: rotate(-1deg);"
			aria-hidden="true"
		>
			every great story begins with a single word...
		</p>
	</div>
</div>

<style>
	.auth-input::placeholder {
		color: rgba(160, 140, 100, 0.25);
		font-family: 'Cormorant Garamond', serif;
	}

	.auth-input:focus {
		border-color: rgba(180, 140, 60, 0.3);
		box-shadow: 0 0 0 2px rgba(180, 140, 60, 0.08);
	}
</style>
