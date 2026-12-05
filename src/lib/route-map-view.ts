type Point = { x: number; y: number };

const zoomStep = 1.5;
const maxZoom = 12;
const scaleDistances = [50, 25, 10, 5, 2, 1];

export function enhanceRouteMap(root: HTMLElement) {
  const viewport = root.querySelector<HTMLElement>('[data-map-viewport]');
  const svg = root.querySelector<SVGSVGElement>('[data-map-geometry]');
  const picture = root.querySelector<HTMLElement>('[data-map-raster] picture');
  const controls = root.querySelector<HTMLElement>('[data-map-controls]');
  const scale = root.querySelector<SVGPathElement>('[data-map-scale]');
  const scaleLabel = root.querySelector<SVGTextElement>('[data-map-scale-label]');
  const help = root.querySelector<HTMLElement>('[data-map-help]');
  if (!viewport || !svg || !picture || !controls || !scale || !scaleLabel || !help) return;

  const { width, height } = svg.viewBox.baseVal;
  const originalScale = Number(scale.dataset.mapScale);
  const format = new Intl.NumberFormat(document.documentElement.lang);
  const pins = Array.from(svg.querySelectorAll<SVGGElement>('[data-map-pin]'), (element) => ({
    element,
    position: element.getAttribute('transform'),
  }));
  const zoomIn = controls.querySelector<HTMLButtonElement>('[data-map-in]');
  const zoomOut = controls.querySelector<HTMLButtonElement>('[data-map-out]');
  const reset = controls.querySelector<HTMLButtonElement>('[data-map-reset]');
  const pointers = new Map<number, Point>();
  const center = { x: width / 2, y: height / 2 };
  let origin = { x: 0, y: 0 };
  let zoom = 1;
  let loadedDetail = false;

  function draw() {
    origin.x = Math.min(Math.max(origin.x, 0), width - width / zoom);
    origin.y = Math.min(Math.max(origin.y, 0), height - height / zoom);
    svg!.setAttribute('viewBox', `${origin.x} ${origin.y} ${width / zoom} ${height / zoom}`);
    picture!.style.transform = `translate(${(-origin.x * zoom * 100) / width}%, ${(-origin.y * zoom * 100) / height}%) scale(${zoom})`;
    for (const { element, position } of pins) {
      element.setAttribute('transform', `${position} scale(${1 / zoom})`);
    }
    viewport!.toggleAttribute('data-map-zoomed', zoom > 1);
    viewport!.toggleAttribute('data-map-detail', zoom >= 2);
    zoomOut?.setAttribute('aria-disabled', String(zoom === 1));
    zoomIn?.setAttribute('aria-disabled', String(zoom === maxZoom));
    reset?.setAttribute('aria-disabled', String(zoom === 1));

    const distance = scaleDistances.find((value) => value * zoom <= 50) ?? 1;
    scale!.setAttribute('d', `M 0 -4 v 4 H ${(originalScale * zoom * distance) / 50} v -4`);
    scaleLabel!.textContent = `${format.format(distance)} ${scaleLabel!.dataset.mapScaleLabel}`;

    if (zoom >= 1.5 && !loadedDetail) {
      loadedDetail = true;
      for (const image of picture!.querySelectorAll('img, source')) {
        image.setAttribute('sizes', `${width * 2}px`);
      }
    }
  }

  function transform(nextZoom: number, before: Point, after = before) {
    const clampedZoom = Math.min(Math.max(nextZoom, 1), maxZoom);
    origin = {
      x: origin.x + before.x / zoom - after.x / clampedZoom,
      y: origin.y + before.y / zoom - after.y / clampedZoom,
    };
    zoom = clampedZoom;
    draw();
  }

  function localPoint({ clientX, clientY }: MouseEvent): Point {
    const rect = svg!.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) * width) / rect.width,
      y: ((clientY - rect.top) * height) / rect.height,
    };
  }

  zoomIn?.addEventListener('click', () => transform(zoom * zoomStep, center));
  zoomOut?.addEventListener('click', () => transform(zoom / zoomStep, center));
  reset?.addEventListener('click', () => transform(1, center));

  viewport.addEventListener('dblclick', (event) =>
    transform(zoom * zoomStep, localPoint(event), center),
  );
  viewport.addEventListener(
    'wheel',
    (event) => {
      if (!event.ctrlKey) return;
      event.preventDefault();
      transform(zoom * Math.exp(-event.deltaY * 0.01), localPoint(event));
    },
    { passive: false },
  );

  viewport.addEventListener('pointerdown', (event) => {
    if (event.button !== 0 || pointers.size === 2) return;
    pointers.set(event.pointerId, localPoint(event));
    viewport.setPointerCapture(event.pointerId);
  });
  viewport.addEventListener('pointermove', (event) => {
    const previous = pointers.get(event.pointerId);
    if (!previous) return;
    const next = localPoint(event);
    pointers.set(event.pointerId, next);
    const other = [...pointers].find(([id]) => id !== event.pointerId)?.[1];
    if (other) {
      const oldDistance = Math.hypot(previous.x - other.x, previous.y - other.y);
      const newDistance = Math.hypot(next.x - other.x, next.y - other.y);
      if (oldDistance < 1) return;
      transform(
        (zoom * newDistance) / oldDistance,
        { x: (other.x + previous.x) / 2, y: (other.y + previous.y) / 2 },
        { x: (other.x + next.x) / 2, y: (other.y + next.y) / 2 },
      );
    } else if (zoom > 1) {
      transform(zoom, previous, next);
    }
  });
  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) {
    viewport.addEventListener(event, ({ pointerId }) => pointers.delete(pointerId));
  }

  viewport.addEventListener('keydown', (event) => {
    const step = 40;
    switch (event.key) {
      case '+':
      case '=':
        transform(zoom * zoomStep, center);
        break;
      case '-':
        transform(zoom / zoomStep, center);
        break;
      case 'Home':
        transform(1, center);
        break;
      case 'ArrowLeft':
        if (zoom === 1) return;
        transform(zoom, { x: 0, y: 0 }, { x: step, y: 0 });
        break;
      case 'ArrowRight':
        if (zoom === 1) return;
        transform(zoom, { x: step, y: 0 }, { x: 0, y: 0 });
        break;
      case 'ArrowUp':
        if (zoom === 1) return;
        transform(zoom, { x: 0, y: 0 }, { x: 0, y: step });
        break;
      case 'ArrowDown':
        if (zoom === 1) return;
        transform(zoom, { x: 0, y: step }, { x: 0, y: 0 });
        break;
      default:
        return;
    }
    event.preventDefault();
  });

  viewport.tabIndex = 0;
  viewport.setAttribute('role', 'group');
  viewport.setAttribute('aria-labelledby', 'route-map');
  viewport.setAttribute('aria-describedby', help.id);
  viewport.toggleAttribute('data-map-ready', true);
  help.hidden = false;
  controls.hidden = false;
}
