import { getCollection, type CollectionEntry } from 'astro:content';

export type DocEntry = CollectionEntry<'docs'>;

export interface DocNavItem {
  slug: string;
  title: string;
}

export interface DocNavGroup {
  label: string;
  items: DocNavItem[];
}

/** 按 group + order 生成文档侧栏导航（构建期调用一次） */
const GROUP_ORDER = ['入门', '使用', '集成', '维护'];

export async function getDocsNav(): Promise<DocNavGroup[]> {
  const docs = await getCollection('docs');
  const groups = new Map<string, DocEntry[]>();
  for (const doc of docs) {
    const list = groups.get(doc.data.group) ?? [];
    list.push(doc);
    groups.set(doc.data.group, list);
  }
  return [...groups.entries()]
    .sort(
      ([a], [b]) =>
        (GROUP_ORDER.indexOf(a) === -1 ? 99 : GROUP_ORDER.indexOf(a)) -
        (GROUP_ORDER.indexOf(b) === -1 ? 99 : GROUP_ORDER.indexOf(b)),
    )
    .map(([label, entries]) => ({
      label,
      items: entries
        .sort((a, b) => a.data.order - b.data.order)
        .map((d) => ({ slug: d.id, title: d.data.title })),
    }));
}

/** 扁平化后的顺序列表，用于上一篇/下一篇 */
export function flattenNav(nav: DocNavGroup[]): DocNavItem[] {
  return nav.flatMap((g) => g.items);
}
