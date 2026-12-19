/** Decorative, local-only pet. No requests, storage, canvas, or dependencies. */
/** @typedef {'idle'|'walk'|'turn'|'wave'|'hop'|'sit'|'sleep'} PetState */
/** Row, frame count, fps, loop — one entry per atlas row.
 *  @type {Readonly<Record<PetState, readonly [number, number, number, boolean]>>} */
export const animations = Object.freeze({
	idle: [0, 4, 6, true],
	walk: [1, 6, 10, true],
	turn: [2, 2, 8, false],
	wave: [3, 3, 8, false],
	hop: [4, 4, 10, false],
	sit: [5, 2, 4, true],
	sleep: [6, 2, 3, true]
});
/**
 * @param {HTMLElement} track
 * @param {{ imageUrl: string, speed?: number }} [options]
 */
export function mountDigipet(
	track,
	{ imageUrl, speed = 16 }
) {
	const doc = track.ownerDocument,
		win = /** @type {Window & typeof globalThis} */ (doc.defaultView);
	const position = doc.createElement('span'),
		facing = doc.createElement('span'),
		sprite = doc.createElement('span');
	position.className = 'digipet-position';
	facing.className = 'digipet-facing';
	sprite.className = 'digipet-sprite';
	track.setAttribute('aria-hidden', 'true');
	track.classList.add('digipet-track');
	facing.append(sprite);
	position.append(facing);
	track.append(position);
	sprite.style.setProperty('--pet-image', `url(${JSON.stringify(imageUrl)})`);
	const motion = win.matchMedia('(prefers-reduced-motion: reduce)');
	let x = 0,
		max = 0,
		dir = 1,
		state = 'sit',
		phase = 0,
		inactivity = 0,
		last = 0,
		raf = 0,
		visible = false,
		destroyed = false;
	/** @type {PetState} */
	let resume = 'idle';
	/** @param {PetState} next */
	function setState(next) {
		state = next;
		phase = 0;
		const [row, frames, fps, loop] = animations[next];
		sprite.dataset.animated = 'false';
		sprite.style.setProperty('--pet-row', `${-row * 48}px`);
		sprite.style.setProperty('--pet-end', `${-frames * 48}px`);
		sprite.style.setProperty('--pet-duration', `${frames / fps}s`);
		sprite.style.setProperty('--pet-frames', String(frames));
		sprite.style.setProperty('--pet-repeat', loop ? 'infinite' : '1');
		sprite.style.backgroundPosition = `0 ${-row * 48}px`;
		// Restart the finite CSS cycle; lifecycle owns when it ends (no empty atlas cell flashes).
		void sprite.offsetWidth;
		sprite.dataset.animated = String(!motion.matches);
		track.dataset.petState = next;
	}
	function paint() {
		position.style.transform = `translateX(${Math.round(x)}px)`;
		facing.style.setProperty('--pet-direction', String(dir));
	}
	function bounds() {
		max = Math.max(0, track.clientWidth - 48);
		x = Math.max(0, Math.min(x, max));
		paint();
	}
	function active() {
		return (
			!destroyed && visible && !doc.hidden && !motion.matches && track.getClientRects().length > 0
		);
	}
	/** @param {number} now */
	function tick(now) {
		raf = 0;
		if (!active()) return;
		const dt = last ? Math.min((now - last) / 1000, 0.1) : 0;
		last = now;
		phase += dt;
		inactivity += dt;
		if (inactivity >= 120 && state !== 'sleep') setState('sleep');
		else if (inactivity >= 60 && inactivity < 120 && !['sit', 'sleep'].includes(state))
			setState('sit');
		else if (state === 'walk') {
			x = Math.max(0, Math.min(max, x + dir * speed * dt));
			paint();
			if ((dir === 1 && x >= max) || (dir === -1 && x <= 0)) {
				resume = 'turn';
				setState('idle');
			} else if (phase >= 4.8) {
				resume = 'walk';
				setState('idle');
			}
		} else if (state === 'idle' && phase >= 1.5) setState(max === 0 ? 'sit' : resume);
		else if (state === 'turn' && phase >= 0.25) {
			dir *= -1;
			paint();
			setState('walk');
		} else if ((state === 'wave' && phase >= 0.375) || (state === 'hop' && phase >= 0.4)) {
			resume = 'walk';
			setState('idle');
		}
		raf = win.requestAnimationFrame(tick);
	}
	function sync() {
		if (raf) win.cancelAnimationFrame(raf);
		raf = 0;
		last = 0;
		if (motion.matches) {
			setState('sit');
			return;
		}
		sprite.style.animationPlayState = active() ? 'running' : 'paused';
		if (active()) raf = win.requestAnimationFrame(tick);
	}
	/** @param {PetState} [next] */
	function interact(next = 'wave') {
		if (destroyed || motion.matches) return;
		inactivity = 0;
		setState(next);
		sync();
	}
	function wake() {
		inactivity = 0;
		if (['sit', 'sleep'].includes(state) && !motion.matches) {
			resume = 'walk';
			setState('idle');
			sync();
		}
	}
	const hover = () => interact('wave'),
		tap = () => interact('wave'),
		happy = () => interact('hop');
	const preference = () => {
		inactivity = 0;
		resume = 'walk';
		setState(motion.matches ? /** @type {PetState} */ ('sit') : 'idle');
		sync();
	};
	const resize = new win.ResizeObserver(() => {
		bounds();
		sync();
	});
	resize.observe(track);
	const intersection = new win.IntersectionObserver(
		/** @param {IntersectionObserverEntry[]} entries */ (entries) => {
			visible = entries[0].isIntersecting;
			sync();
		}
	);
	intersection.observe(track);
	position.addEventListener('pointerenter', hover);
	position.addEventListener('pointerdown', tap);
	doc.addEventListener('visibilitychange', sync);
	motion.addEventListener('change', preference);
	win.addEventListener('pointerdown', wake, { passive: true });
	win.addEventListener('keydown', wake);
	win.addEventListener('scroll', wake, { passive: true });
	track.addEventListener('digipet:happy', happy);
	bounds();
	x = Math.round(max * 0.45);
	paint();
	resume = 'walk';
	setState(motion.matches ? /** @type {PetState} */ ('sit') : 'idle');
	sync();
	return {
		/** @param {string} name */
		play(name) {
			if (name === 'wave' || name === 'hop') interact(name);
		},
		getState() {
			return {
				state,
				x,
				max,
				direction: dir,
				reducedMotion: motion.matches,
				active: active(),
				inactivity
			};
		},
		destroy() {
			destroyed = true;
			if (raf) win.cancelAnimationFrame(raf);
			resize.disconnect();
			intersection.disconnect();
			position.remove();
			doc.removeEventListener('visibilitychange', sync);
			motion.removeEventListener('change', preference);
			win.removeEventListener('pointerdown', wake);
			win.removeEventListener('keydown', wake);
			win.removeEventListener('scroll', wake);
			track.removeEventListener('digipet:happy', happy);
			delete track.dataset.petState;
		}
	};
}
