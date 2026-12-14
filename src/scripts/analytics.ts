/**
 * Capa fina de métricas. Los componentes llaman a track() y no saben nada de PostHog.
 * Mientras PostHog no esté cargado, los eventos quedan en cola.
 */
type Props = Record<string, unknown>;
type Sink = (event: string, props?: Props) => void;

const queue: [string, Props | undefined][] = [];
let sink: Sink | null = null;

export function track(event: string, props?: Props) {
  const withVariant = { hero_variant: (window as any).__heroVariant ?? document.documentElement.dataset.hero, ...props };
  if (sink) sink(event, withVariant);
  else queue.push([event, withVariant]);
}

export function setSink(fn: Sink) {
  sink = fn;
  while (queue.length) {
    const [e, p] = queue.shift()!;
    fn(e, p);
  }
}
