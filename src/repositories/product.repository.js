import "server-only";
import { prisma } from "@/lib/prisma";
import { buildPublicProductPipeline } from "@/utils/public-product-pipeline";
const notDeleted = {
  OR: [{ deletedAt: null }, { deletedAt: { isSet: false } }],
};
const publicProductSelect = {
  id: true,
  name: true,
  slug: true,
  description: true,
  brand: true,
  images: true,
  isFeatured: true,
  createdAt: true,

  category: {
    select: {
      id: true,
      name: true,
      slug: true,
    },
  },

  variants: {
    where: {
      isActive: true,
    },
    select: {
      id: true,
      sku: true,
      name: true,
      color: true,
      size: true,
      image: true,
      price: true,
      discountPrice: true,
      stock: true,
    },
  },
};

export const productRepository = {
  create: (data, db = prisma) =>
    db.product.create({
      data,
      include: {
        variants: true,
        category: true,
      },
    }),

  findMany: (options = {}, db = prisma) => db.product.findMany(options),

  findById: (id, db = prisma) =>
    db.product.findFirst({
      where: {
        id,
        ...notDeleted,
      },
      include: {
        category: true,
        variants: true,
      },
    }),

  findBySlug: (slug, db = prisma) =>
    db.product.findUnique({
      where: {
        slug,
      },
    }),

  update: (id, data, db = prisma) =>
    db.product.update({
      where: {
        id,
        ...notDeleted,
      },
      data,
      include: {
        category: true,
        variants: true,
      },
    }),

  softDelete: (id, db = prisma) =>
    db.product.update({
      where: {
        id,
        ...notDeleted,
      },
      data: {
        deletedAt: new Date(),
        status: "ARCHIVED",
        isFeatured: false,
      },
    }),

  count: (where = {}, db = prisma) =>
    db.product.count({
      where,
    }),
  findPublicProducts: ({ where, skip, take }) =>
    prisma.product.findMany({
      where,
      skip,
      take,
      select: publicProductSelect,
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    }),

  findPublicProductBySlug: (slug, where) =>
    prisma.product.findFirst({
      where: {
        ...where,
        slug,
      },
      select: publicProductSelect,
    }),

  async findPublicProductsAdvanced(query) {
    const pipeline = buildPublicProductPipeline(query);

    const result = await prisma.product.aggregateRaw({
      pipeline,
      options: {
        allowDiskUse: true,
      },
    });

    const data = result?.[0];

    return {
      products: data?.products ?? [],
      total: data?.metadata?.[0]?.total ?? 0,
    };
  },
};
