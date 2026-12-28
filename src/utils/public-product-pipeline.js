import "server-only";

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function getSortStage(sort) {
  switch (sort) {
    case "price-asc":
      return {
        minPrice: 1,
        _id: 1,
      };

    case "price-desc":
      return {
        minPrice: -1,
        _id: 1,
      };

    case "discount":
      return {
        discountPercentage: -1,
        createdAt: -1,
        _id: -1,
      };

    case "newest":
      return {
        createdAt: -1,
        _id: -1,
      };

    case "featured":
    default:
      return {
        isFeatured: -1,
        createdAt: -1,
        _id: -1,
      };
  }
}

export function buildPublicProductPipeline(query) {
  const {
    page = 1,
    limit = 12,
    search,
    category,
    categories,
    minPrice,
    maxPrice,
    inStock,
    discounted,
    featured,
    sort = "featured",
    productIds,
  } = query;

  const selectedCategories = categories ?? (category ? [category] : []);

  const skip = (page - 1) * limit;

  const productMatch = {
    status: "ACTIVE",
    deletedAt: null,
  };

  if (productIds !== undefined) {
    productMatch._id = {
      $in: productIds.map((id) => ({ $oid: id })),
    };
  }

  if (featured !== undefined) {
    productMatch.isFeatured = featured;
  }

  if (search) {
    const safeSearch = escapeRegex(search);

    productMatch.$or = [
      {
        name: {
          $regex: safeSearch,
          $options: "i",
        },
      },
      {
        brand: {
          $regex: safeSearch,
          $options: "i",
        },
      },
    ];
  }

  const variantConditions = [{ $eq: ["$$variant.isActive", true] }];

  if (inStock === true) {
    variantConditions.push({
      $gt: ["$$variant.stock", 0],
    });
  }

  if (discounted === true) {
    variantConditions.push({
      $lt: ["$$variant.effectivePrice", "$$variant.price"],
    });
  }

  if (minPrice !== undefined) {
    variantConditions.push({
      $gte: ["$$variant.effectivePrice", minPrice],
    });
  }

  if (maxPrice !== undefined) {
    variantConditions.push({
      $lte: ["$$variant.effectivePrice", maxPrice],
    });
  }

  return [
    {
      $match: productMatch,
    },

    {
      $lookup: {
        from: "Category",
        localField: "categoryId",
        foreignField: "_id",
        as: "category",
      },
    },

    {
      $unwind: "$category",
    },

    {
      $match: {
        "category.isActive": true,

        ...(selectedCategories.length > 0
          ? {
              "category.slug": {
                $in: selectedCategories,
              },
            }
          : {}),
      },
    },

    {
      $lookup: {
        from: "ProductVariant",
        localField: "_id",
        foreignField: "productId",
        as: "variants",
      },
    },

    {
      $set: {
        variants: {
          $filter: {
            input: "$variants",
            as: "variant",
            cond: {
              $eq: ["$$variant.isActive", true],
            },
          },
        },
      },
    },

    {
      $set: {
        variants: {
          $map: {
            input: "$variants",
            as: "variant",

            in: {
              $mergeObjects: [
                "$$variant",
                {
                  effectivePrice: {
                    $ifNull: ["$$variant.discountPrice", "$$variant.price"],
                  },
                },
              ],
            },
          },
        },
      },
    },

    {
      $set: {
        matchingVariants: {
          $filter: {
            input: "$variants",
            as: "variant",
            cond: {
              $and: variantConditions,
            },
          },
        },
      },
    },

    {
      $match: {
        "matchingVariants.0": {
          $exists: true,
        },
      },
    },

    {
      $set: {
        availableMatchingVariants: {
          $filter: {
            input: "$matchingVariants",
            as: "variant",
            cond: {
              $gt: ["$$variant.stock", 0],
            },
          },
        },
      },
    },

    {
      $set: {
        pricingVariants: {
          $cond: [
            {
              $gt: [
                {
                  $size: "$availableMatchingVariants",
                },
                0,
              ],
            },

            "$availableMatchingVariants",

            "$matchingVariants",
          ],
        },
      },
    },

    {
      $set: {
        minPrice: {
          $min: "$pricingVariants.effectivePrice",
        },

        maxPrice: {
          $max: "$pricingVariants.effectivePrice",
        },

        totalStock: {
          $sum: "$variants.stock",
        },

        matchedStock: {
          $sum: "$matchingVariants.stock",
        },

        discountPercentage: {
          $max: {
            $map: {
              input: "$pricingVariants",
              as: "variant",

              in: {
                $cond: [
                  {
                    $gt: ["$$variant.price", 0],
                  },

                  {
                    $round: [
                      {
                        $multiply: [
                          {
                            $divide: [
                              {
                                $subtract: [
                                  "$$variant.price",
                                  "$$variant.effectivePrice",
                                ],
                              },
                              "$$variant.price",
                            ],
                          },
                          100,
                        ],
                      },
                      0,
                    ],
                  },

                  0,
                ],
              },
            },
          },
        },
      },
    },

    {
      $set: {
        displayVariant: {
          $arrayElemAt: [
            {
              $sortArray: {
                input: "$pricingVariants",

                sortBy: {
                  effectivePrice: 1,
                  _id: 1,
                },
              },
            },
            0,
          ],
        },
      },
    },

    {
      $facet: {
        products: [
          {
            $sort: getSortStage(sort),
          },

          {
            $skip: skip,
          },

          {
            $limit: limit,
          },

          {
            $project: {
              _id: 0,

              id: {
                $toString: "$_id",
              },

              name: 1,
              slug: 1,
              description: 1,
              brand: 1,
              images: 1,
              isFeatured: 1,

              createdAt: {
                $toString: "$createdAt",
              },

              minPrice: 1,
              maxPrice: 1,
              totalStock: 1,
              matchedStock: 1,
              discountPercentage: 1,

              category: {
                id: {
                  $toString: "$category._id",
                },
                name: "$category.name",
                slug: "$category.slug",
              },

              displayVariantId: {
                $toString: "$displayVariant._id",
              },

              matchingVariantIds: {
                $map: {
                  input: "$matchingVariants",
                  as: "variant",
                  in: {
                    $toString: "$$variant._id",
                  },
                },
              },

              variants: {
                $map: {
                  input: "$variants",
                  as: "variant",

                  in: {
                    id: {
                      $toString: "$$variant._id",
                    },

                    sku: "$$variant.sku",
                    name: "$$variant.name",
                    color: "$$variant.color",
                    size: "$$variant.size",
                    image: "$$variant.image",
                    price: "$$variant.price",

                    discountPrice: {
                      $ifNull: ["$$variant.discountPrice", null],
                    },

                    stock: "$$variant.stock",

                    effectivePrice: "$$variant.effectivePrice",
                  },
                },
              },
            },
          },
        ],

        metadata: [
          {
            $count: "total",
          },
        ],
      },
    },
  ];
}
