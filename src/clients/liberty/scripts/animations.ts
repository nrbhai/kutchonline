import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

const root = document.documentElement;
const is3D = root.classList.contains('is-3d');
const stage = document.querySelector<HTMLElement>('[data-stage]')!;
const world = document.querySelector<HTMLElement>('[data-world]')!;
const rooms = [...document.querySelectorAll<HTMLElement>('[data-room]')];
const N = rooms.length;

/* ---------- HUD refs ---------- */
const hudNo = document.querySelector<HTMLElement>('[data-hud-no]')!;
const hudName = document.querySelector<HTMLElement>('[data-hud-name]')!;
const fill = document.querySelector<HTMLElement>('[data-map-fill]')!;
const dots = [...document.querySelectorAll<HTMLElement>('[data-dot]')];
const doors = [...document.querySelectorAll<HTMLElement>('[data-door]')];

/* ---------- Paint-on reveal for a room (runs once per room) ---------- */
const painted = new Set<number>();
function paintRoom(i: number) {
  if (painted.has(i) || !rooms[i]) return;
  painted.add(i);
  const room = rooms[i];
  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
  // wall lettering is "rolled on" left → right like fresh paint
  tl.fromTo(room.querySelectorAll('[data-paint]'),
    { clipPath: 'inset(-40% 100% -40% -5%)', opacity: 1 },
    { clipPath: 'inset(-40% -40% -40% -5%)', duration: 1.1, stagger: 0.14, ease: 'power2.inOut', clearProps: 'clipPath' });
  // embossed sign: letters "mount" onto the wall — they start flat, then gain depth and shadow
  const sign = room.querySelector<HTMLElement>('[data-sign]');
  if (sign) {
    tl.fromTo(sign,
      { opacity: 0, y: -24, scale: 1.04 },
      { opacity: 1, y: 0, scale: 1, duration: 1.3, ease: 'expo.out', clearProps: 'opacity,transform' }, 0);
  }
  // posters / boards drop onto their nails and swing
  tl.fromTo(room.querySelectorAll('[data-hang]'),
    { y: -60, opacity: 0, rotate: -8 },
    { y: 0, opacity: 1, rotate: 0, duration: 1.2, stagger: 0.12, ease: 'elastic.out(1, 0.55)', clearProps: 'rotate' }, 0.3);
  // count-ups
  room.querySelectorAll<HTMLElement>('[data-count]').forEach((el) => {
    const end = Number(el.dataset.count); const o = { v: 0 };
    tl.to(o, { v: end, duration: 1.8, ease: 'power2.out', onUpdate: () => (el.textContent = String(Math.round(o.v))) }, 0.4);
  });
}

function setActive(i: number) {
  hudNo.textContent = String(i + 1).padStart(2, '0');
  hudName.textContent = rooms[i].getAttribute('aria-label') || '';
  dots.forEach((d, j) => d.classList.toggle('is-active', j === i));
}

if (is3D) {
  /* ---------- Smooth scroll ---------- */
  const lenis = new Lenis({ lerp: 0.075, wheelMultiplier: 0.9, touchMultiplier: 1.4 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);

  // hide lettering/posters of every room until we walk in
  rooms.forEach((r) => {
    gsap.set(r.querySelectorAll('[data-paint]'), { clipPath: 'inset(-40% 100% -40% -5%)' });
    gsap.set(r.querySelectorAll('[data-sign]'), { opacity: 0 });
    gsap.set(r.querySelectorAll('[data-hang]'), { opacity: 0 });
  });

  /* ---------- The walk: vertical scroll → sideways through rooms ---------- */
  const SPEED = 1.15; // scroll px per px walked (higher = slower walk)
  let current = -1;
  const st = ScrollTrigger.create({
    trigger: stage,
    start: 'top top',
    end: () => '+=' + (N - 1) * window.innerWidth * SPEED,
    pin: true,
    anticipatePin: 1,
    invalidateOnRefresh: true,
    snap: {
      snapTo: 1 / (N - 1),
      duration: { min: 0.35, max: 0.9 },
      delay: 0.12,
      ease: 'power2.inOut',
    },
    onUpdate: (self) => {
      const p = self.progress;
      const pos = p * (N - 1);                    // 0 … N-1
      const seg = pos - Math.floor(pos);          // 0 … 1 inside a doorway transition
      const k = parseFloat(getComputedStyle(root).getPropertyValue('--k')) || 0.64;
      const x = Math.round(pos * window.innerWidth * k);
      // step back a little while passing through the doorway, step in when you arrive
      const z = 0; // no dolly: keeps the white ceiling & floor filling the screen while walking
      const bob = Math.sin(pos * Math.PI * 4) * 2.5; // tiny head-bob while walking
      world.style.transform = `translate3d(${-x}px, ${bob.toFixed(1)}px, ${z.toFixed(1)}px)`;
      // the light shifts as you walk, so wall-letter shadows swing slightly
      stage.style.setProperty('--sx', (seg - 0.5).toFixed(3));
      fill.style.transform = `scaleX(${p})`;
      // glass doors swing open as you walk through them
      doors.forEach((d) => {
        const o = Math.max(0, 1 - Math.abs(pos - (Number(d.dataset.door) - 0.5)) * 2.2);
        d.style.setProperty('--open', (o * o * (3 - 2 * o)).toFixed(3));
      });
      const i = Math.round(pos);
      if (i !== current) { current = i; setActive(i); }
      // start painting the next room just before you arrive
      if (seg > 0.55) paintRoom(Math.ceil(pos)); else paintRoom(Math.floor(pos));
    },
  });

  const goTo = (i: number) => {
    const i2 = Math.max(0, Math.min(N - 1, i));
    const y = st.start + (st.end - st.start) * (i2 / (N - 1));
    lenis.scrollTo(y, { duration: 1.2 + Math.abs(i2 - current) * 0.25 });
  };
  document.querySelectorAll<HTMLElement>('[data-goto]').forEach((el) =>
    el.addEventListener('click', (e) => { e.preventDefault(); goTo(Number(el.dataset.goto)); }));

  // ← → keys move one room
  window.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); goTo(current + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(current - 1); }
  });

  // subtle mouse "look around" (desktop)
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const po = { x: 50, y: 50 };
    const apply = () => (stage.style.perspectiveOrigin = `${po.x}% ${po.y}%`);
    window.addEventListener('mousemove', (e) => {
      gsap.to(po, {
        x: 50 + (e.clientX / innerWidth - 0.5) * 8,
        y: 50 + (e.clientY / innerHeight - 0.5) * 6,
        duration: 1.2, ease: 'power3.out', onUpdate: apply,
      });
    });
  }

  // intro: fade in from black, then paint the reception wall
  gsap.from(stage, { opacity: 0, duration: 1.2, ease: 'power2.out' });
  gsap.delayedCall(0.35, () => paintRoom(0));
  setActive(0);

  window.addEventListener('load', () => ScrollTrigger.refresh());
} else {
  // Reduced motion / fallback: rooms are stacked; just keep the HUD in sync.
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) setActive(Number((en.target as HTMLElement).dataset.room)); });
  }, { threshold: 0.5 });
  rooms.forEach((r) => io.observe(r));
  document.querySelectorAll<HTMLElement>('[data-goto]').forEach((el) =>
    el.addEventListener('click', (e) => { e.preventDefault(); rooms[Number(el.dataset.goto)].scrollIntoView(); }));
}
