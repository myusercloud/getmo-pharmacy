import "server-only";
import { cache } from "react";
import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/db";

export type NavCategory = { id: string; name: string; slug: string };

const loadNavCategories = unstable_cache(
  async (): Promise<NavCategory[]> => {
    try {
      return await prisma.category.findMany({
        where: { isActive: true },
        orderBy: [{ position: "asc" }, { name: "asc" }],
        select: { id: true, name: true, slug: true },
      });
    } catch {
      return [];
    }
  },
  ["nav-categories"],
  { revalidate: 300, tags: ["nav-categories"] },
);

/** Cross-request cached navigation categories (invalidated by category actions). */
export const getNavCategories = cache(loadNavCategories);
