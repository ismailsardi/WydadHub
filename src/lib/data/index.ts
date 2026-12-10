import "server-only";
import type { Repository } from "../types";
import { jsonRepository } from "./json-repository";

let repo: Repository | undefined;

export async function getRepository(): Promise<Repository> {
  if (repo) return repo;
  if (process.env.DATABASE_URL) {
    const { prismaRepository } = await import("./prisma-repository");
    repo = prismaRepository;
  } else {
    repo = jsonRepository;
  }
  return repo;
}
