import type { CollectionEntry } from "astro:content"

export type DocsPage = CollectionEntry<"docs">

export type DocsPageLike = {
  id: string
  data: {
    title: string
    component?: boolean | undefined
    new?: boolean | undefined
  }
}

export type ComponentLink = {
  title: string
  href: string
  isNew: boolean
}

export type DocsNavigationGroup = {
  title: string
  links: { title: string; href: string; isNew?: boolean }[]
}

/**
 * Docs navigation links take their shape from the style's SidebarMenuButton.
 * Hover stays a muted gray, so it doesn't look like the active link.
 */
export const docsNavLinkClass =
  "cn-sidebar-menu-button cn-sidebar-menu-button-variant-default cn-sidebar-menu-button-size-default flex w-full min-w-0 items-center gap-2 overflow-hidden outline-hidden not-data-active:hover:bg-muted not-data-active:hover:text-foreground"

export type ComponentListVariant = "all" | "new"

export type DocsCollectionLoader = () => Promise<DocsPage[]>

export type PageNeighbors<T> = {
  previous: T | null
  next: T | null
}

const DOC_EXTENSION_PATTERN = /\.mdx?$/
const docsSections = [
  { title: "Introduction", routeId: "" },
  { title: "Installation", routeId: "installation" },
  { title: "CLI", routeId: "cli" },
  { title: "Migration", routeId: "migration" },
  { title: "Components", routeId: "components" },
  { title: "Forms", routeId: "forms" },
  { title: "AI Elements", routeId: "ai-elements" }
]

export function toRouteId(id: string) {
  const routeId = id.replace(DOC_EXTENSION_PATTERN, "")

  if (routeId === "index") {
    return ""
  }

  if (routeId.endsWith("/index")) {
    return routeId.slice(0, -"/index".length)
  }

  return routeId
}

export function toDocsPath(routeId: string) {
  const normalizedId = toRouteId(routeId)
  return normalizedId ? `/docs/${normalizedId}` : "/docs"
}

// Links end with a slash: Cloudflare redirects a page URL without one.
export function toDocsHref(routeId: string) {
  return `${toDocsPath(routeId)}/`
}

export function sortDocsPages<T extends DocsPageLike>(pages: readonly T[]) {
  const order = new Map(
    docsSections.map(({ routeId }, index) => [routeId, index])
  )
  // AI patterns, framework guides and form libraries sort with their
  // section; component pages come last.
  const sectionOrder = (id: string) =>
    order.get(id) ??
    (/^(?:ai-elements|forms|installation)\//.test(id)
      ? order.get(id.split("/")[0]!)!
      : order.size)
  return pages.toSorted((a, b) => {
    const aRouteId = toRouteId(a.id)
    const bRouteId = toRouteId(b.id)
    return (
      sectionOrder(aRouteId) - sectionOrder(bRouteId) ||
      aRouteId.localeCompare(bRouteId) ||
      a.id.localeCompare(b.id)
    )
  })
}

export function findNeighbors<T extends DocsPageLike>(
  pages: readonly T[],
  currentId: string
): PageNeighbors<T> {
  const sortedPages = sortDocsPages(pages)
  const normalizedCurrentId = toRouteId(currentId)
  const index = sortedPages.findIndex(
    (page) => toRouteId(page.id) === normalizedCurrentId
  )

  if (index === -1) {
    return { previous: null, next: null }
  }

  return {
    previous: sortedPages[index - 1] ?? null,
    next: sortedPages[index + 1] ?? null
  }
}

export function findComponentNeighbors<T extends DocsPageLike>(
  pages: readonly T[],
  currentId: string
) {
  return findNeighbors(
    pages.filter((page) => page.data.component),
    currentId
  )
}

export function createComponentLinks(
  pages: readonly DocsPageLike[],
  variant: ComponentListVariant = "all"
): ComponentLink[] {
  return pages
    .filter(
      (page) => page.data.component && (variant === "all" || page.data.new)
    )
    .map((page) => ({
      title: page.data.title,
      href: toDocsHref(page.id),
      isNew: Boolean(page.data.new)
    }))
    .toSorted(
      (a, b) => a.title.localeCompare(b.title) || a.href.localeCompare(b.href)
    )
}

export function createDocsNavigation(
  pages: readonly DocsPageLike[]
): DocsNavigationGroup[] {
  return [
    {
      title: "Sections",
      links: docsSections.map(({ title, routeId }) => ({
        title,
        href: toDocsHref(routeId)
      }))
    },
    { title: "Components", links: createComponentLinks(pages) },
    {
      title: "AI Elements",
      links: sortDocsPages(pages)
        .filter((page) => toRouteId(page.id).startsWith("ai-elements/"))
        .map((page) => ({ title: page.data.title, href: toDocsHref(page.id) }))
    }
  ]
}

export async function getDocsPages(
  loadDocs: DocsCollectionLoader
): Promise<DocsPage[]> {
  return sortDocsPages(await loadDocs())
}

export async function getNeighbors(id: string, loadDocs: DocsCollectionLoader) {
  return findNeighbors(await getDocsPages(loadDocs), id)
}

export async function getComponentNeighbors(
  id: string,
  loadDocs: DocsCollectionLoader
) {
  return findComponentNeighbors(await getDocsPages(loadDocs), id)
}

export async function getComponentLinks(
  loadDocs: DocsCollectionLoader,
  variant: ComponentListVariant = "all"
) {
  return createComponentLinks(await getDocsPages(loadDocs), variant)
}

// MDX tags that stand for registry code: an example preview or a source file.
export const registryCodeTag = /<Component(?:Preview|Source)\b([^>]*?)\/>/g

export const tagAttribute = (attributes: string, key: string) =>
  attributes.match(new RegExp(`\\b${key}=["']([^"']+)["']`))?.[1]
