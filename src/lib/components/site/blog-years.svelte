<script lang="ts">
  import { onMount } from "svelte";
  import { scrollFade } from "$lib/attachments/scroll-fade";
  import type { YearSummary } from "$lib/types";
  import { yearSectionId } from "$lib/utils";

  interface Props {
    years: YearSummary[];
  }

  let { years }: Props = $props();

  const READ_LINE = 128;

  const displayYear = (year: string) => (/^\d{4}$/.test(year) ? year : "Ø");
  const firstYear = $derived(years[0]?.year ?? "");
  let activeYear = $state<string>();
  let currentYear = $derived(activeYear ?? firstYear);
  let progress = $state(0);
  let listElement = $state<HTMLUListElement>();

  onMount(() => {
    const yearAnchors = years
      .map(({ year }) => document.getElementById(yearSectionId(year)))
      .filter((anchor): anchor is HTMLElement => anchor !== null);

    if (yearAnchors.length === 0 || !listElement) return;

    const links = Array.from(
      listElement.querySelectorAll<HTMLAnchorElement>("a[data-year]"),
    );
    let frame: number | undefined;
    let currentIndex = 0;
    let hashLockUntil = 0;

    const activate = (index: number) => {
      activeYear = years[index]?.year ?? "";

      const activeLink = links[index];
      if (!activeLink) return;

      progress = activeLink.offsetTop + activeLink.offsetHeight;
    };

    const updateActiveYear = () => {
      frame = undefined;

      let nextIndex = 0;

      for (let index = 0; index < yearAnchors.length; index += 1) {
        if (yearAnchors[index].getBoundingClientRect().top <= READ_LINE) {
          nextIndex = index;
        } else {
          break;
        }
      }

      if (
        window.scrollY > 0 &&
        window.scrollY + window.innerHeight >=
          document.documentElement.scrollHeight - 2
      ) {
        nextIndex = yearAnchors.length - 1;
      }

      if (performance.now() < hashLockUntil) {
        nextIndex = currentIndex;
      } else {
        currentIndex = nextIndex;
      }

      activate(nextIndex);
    };

    const scheduleUpdate = () => {
      if (frame !== undefined) return;
      frame = requestAnimationFrame(updateActiveYear);
    };

    const syncToHash = () => {
      const id = window.location.hash.slice(1);
      const index = years.findIndex(({ year }) => yearSectionId(year) === id);
      if (index === -1) return;

      currentIndex = index;
      activate(index);
      hashLockUntil = performance.now() + 400;
    };

    const releaseHashLock = () => {
      hashLockUntil = 0;
    };

    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);
    window.addEventListener("hashchange", syncToHash);
    window.addEventListener("wheel", releaseHashLock, { passive: true });
    window.addEventListener("touchstart", releaseHashLock, { passive: true });
    window.addEventListener("keydown", releaseHashLock);

    const resizeObserver = new ResizeObserver(scheduleUpdate);
    const archive = document.getElementById("blog-archive");
    if (archive) resizeObserver.observe(archive);

    syncToHash();
    updateActiveYear();

    return () => {
      if (frame !== undefined) cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      window.removeEventListener("hashchange", syncToHash);
      window.removeEventListener("wheel", releaseHashLock);
      window.removeEventListener("touchstart", releaseHashLock);
      window.removeEventListener("keydown", releaseHashLock);
    };
  });
</script>

{#if years.length > 1}
  <aside class="side-rail">
    <div class="side-rail__sticky">
      <nav aria-label="Archive years" class="flex min-h-0 flex-col">
        <p class="m-0 shrink-0 text-base font-medium text-foreground">
          Archive
        </p>
        <div
          {@attach scrollFade}
          class="toc-scroll relative mt-3 min-h-0 flex-1 overflow-y-auto overscroll-contain"
        >
          <ul
            bind:this={listElement}
            class="m-0 flex list-none flex-col border-s border-border p-0"
          >
            {#each years as item (item.year)}
              <li>
                <a
                  href={`#${yearSectionId(item.year)}`}
                  data-year={item.year}
                  data-active={currentYear === item.year}
                  aria-current={currentYear === item.year
                    ? "location"
                    : undefined}
                  aria-label={`${item.year}, ${item.count} ${item.count === 1 ? "post" : "posts"}`}
                  class="flex items-baseline gap-2.5 py-1.5 pe-1 ps-4 text-muted-foreground/75 no-underline transition-colors hover:text-foreground data-[active=true]:text-foreground"
                >
                  <span
                    class="w-11 shrink-0 font-sans text-lg font-medium leading-6 tracking-[-0.01em] tabular-nums"
                  >
                    {displayYear(item.year)}
                  </span>
                  <span
                    data-active={currentYear === item.year}
                    class="w-6 shrink-0 text-end font-mono text-meta leading-none tabular-nums text-muted-foreground/60 data-[active=true]:text-primary"
                  >
                    {item.count}
                  </span>
                </a>
              </li>
            {/each}
          </ul>
          <span
            aria-hidden="true"
            class="pointer-events-none absolute start-0 top-0 w-px bg-foreground motion-safe:transition-[height] motion-safe:duration-300 motion-safe:ease-out"
            style={`height: ${progress}px;`}
          ></span>
        </div>
      </nav>
    </div>
  </aside>
{/if}

