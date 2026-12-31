<script lang="ts">
	import { onMount } from 'svelte';

	let canvas: HTMLCanvasElement | undefined = $state();

	onMount(() => {
		if (!canvas) return;
		const ctx = canvas.getContext('2d', { willReadFrequently: true });
		if (!ctx) return;

		const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

		const scale = 6;
		let w = 0;
		let h = 0;
		let animId = 0;

		function resize(): void {
			w = Math.ceil(window.innerWidth / scale);
			h = Math.ceil(window.innerHeight / scale);
			canvas!.width = w;
			canvas!.height = h;
		}
		resize();
		window.addEventListener('resize', resize);

		const blobs = [
			{ x: 0.28, y: 0.40, r: 0.30, phase: 0, dx: 0.04, dy: 0.03 },
			{ x: 0.35, y: 0.68, r: 0.21, phase: 1.8, dx: 0.03, dy: 0.045 },
			{ x: 0.72, y: 0.13, r: 0.11, phase: 3.2, dx: 0.025, dy: 0.02 },
			{ x: 0.67, y: 0.58, r: 0.075, phase: 4.8, dx: 0.02, dy: 0.035 },
		];

		function render(t: number): void {
			const time = prefersReduced ? 0 : t * 0.00025;
			const minDim = Math.min(w, h);

			const imgData = ctx!.createImageData(w, h);
			const data = imgData.data;

			const bs = blobs.map((b) => {
				const breathe = 1 + Math.sin(time * 0.4 + b.phase * 2) * 0.06;
				return {
					cx: (b.x + Math.sin(time * 0.8 + b.phase) * b.dx) * w,
					cy: (b.y + Math.cos(time * 0.6 + b.phase + 0.5) * b.dy) * h,
					rSq: (b.r * minDim * breathe) ** 2,
				};
			});

			for (let y = 0; y < h; y++) {
				for (let x = 0; x < w; x++) {
					let field = 0;
					for (const b of bs) {
						const dx = x - b.cx;
						const dy = y - b.cy;
						field += b.rSq / (dx * dx + dy * dy + 1);
					}

					const idx = (y * w + x) * 4;
					if (field > 1.0) {
						const intensity = Math.min((field - 1.0) * 1.5, 1.0);
						const alpha = Math.floor(intensity * intensity * 30);
						// Warm amber/gaslight tones for Old London theme
						data[idx] = 180;      // R
						data[idx + 1] = 130;  // G
						data[idx + 2] = 50;   // B
						data[idx + 3] = alpha;
					}
				}
			}

			ctx!.putImageData(imgData, 0, 0);
			animId = requestAnimationFrame(render);
		}

		animId = requestAnimationFrame(render);

		return () => {
			cancelAnimationFrame(animId);
			window.removeEventListener('resize', resize);
		};
	});
</script>

<canvas
	bind:this={canvas}
	class="pointer-events-none absolute inset-0"
	style="width: 100%; height: 100%; filter: blur(30px);"
	aria-hidden="true"
></canvas>
