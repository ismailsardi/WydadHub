import "server-only";
import { DEFAULT_LOCALE, dir, type Locale } from "@/i18n/config";
import type { Repository } from "../types";
import { jsonRepository } from "./json-repository";
import { loadTranslations, localizeRepository } from "./localize";

let base: Repository | undefined;
const localized = new Map<Locale, Repository>();

async function baseRepository(): Promise<Repository> {
  if (base) return base;
  if (process.env.DATABASE_URL) {
    const { prismaRepository } = await import("./prisma-repository");
    base = prismaRepository;
  } else {
    base = jsonRepository;
  }
  return base;
}

/**
 * The data source for a page. Pass the page's locale to get translated text (trophy names, facts,
 * legend bios); numbers, slugs and names are the same in every language.
 */
export async function getRepository(locale: Locale = DEFAULT_LOCALE): Promise<Repository> {
  const repo = await baseRepository();
  if (locale === DEFAULT_LOCALE) return repo;
  let l = localized.get(locale);
  if (!l) {
    l = localizeRepository(repo, await loadTranslations(locale), dir(locale) === "rtl");
    localized.set(locale, l);
  }
  return l;
}
