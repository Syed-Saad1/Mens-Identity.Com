"use client";
import { useState, useEffect, useMemo } from "react";
import {
  DEFAULT_PRODUCT_FILTERS,
  PRODUCT_SEARCH_DELAY,
} from "@/constants/storefront.constants";
import {
  buildProductQueryParams,
  validatePriceRange,
  getActiveProductFilters,
} from "../utils/product-filter.utils";

export function useProductFilters(
  categories = [],
  initialFilters = DEFAULT_PRODUCT_FILTERS,
) {
  const [filters, setFilters] = useState(() => ({
    ...DEFAULT_PRODUCT_FILTERS,
    ...initialFilters,
  }));

  const [searchInput, setSearchInput] = useState(
    () => initialFilters.search ?? "",
  );
  const [priceInput, setPriceInput] = useState({
    min: "",
    max: "",
  });

  const [priceError, setPriceError] = useState(null);
  useEffect(() => {
    const timer = setTimeout(() => {
      const search = searchInput.trim();

      setFilters((previous) => {
        if (previous.search === search) {
          return previous;
        }

        return {
          ...previous,
          search,
          page: 1,
        };
      });
    }, PRODUCT_SEARCH_DELAY);

    return () => clearTimeout(timer);
  }, [searchInput]);
  function toggleCategory(slug) {
    setFilters((previous) => {
      const exists = previous.categories.includes(slug);

      const categories = exists
        ? previous.categories.filter((item) => item !== slug)
        : [...previous.categories, slug];

      return {
        ...previous,
        categories,
        page: 1,
      };
    });
  }
  function updatePriceInput(field, value) {
    setPriceInput((previous) => ({
      ...previous,
      [field]: value,
    }));

    setPriceError(null);
  }

  function applyPriceFilter() {
    const { min, max } = priceInput;

    const error = validatePriceRange(min, max);

    if (error) {
      setPriceError(error);
      return false;
    }

    setPriceError(null);

    setFilters((previous) => ({
      ...previous,
      minPrice: min,
      maxPrice: max,
      page: 1,
    }));

    return true;
  }

  function toggleInStock() {
    setFilters((previous) => ({
      ...previous,
      inStock: !previous.inStock,
      page: 1,
    }));
  }

  function toggleDiscounted() {
    setFilters((previous) => ({
      ...previous,
      discounted: !previous.discounted,
      page: 1,
    }));
  }

  function changeSort(sort) {
    setFilters((previous) => ({
      ...previous,
      sort,
      page: 1,
    }));
  }

  function changePage(page) {
    if (!Number.isInteger(page) || page < 1) {
      return;
    }

    setFilters((previous) => ({
      ...previous,
      page,
    }));
  }

  function removeFilter(filter) {
    if (filter.type === "price") {
      setPriceInput({
        min: "",
        max: "",
      });

      setPriceError(null);
    }

    setFilters((previous) => {
      const next = {
        ...previous,
        page: 1,
      };

      switch (filter.type) {
        case "category":
          next.categories = previous.categories.filter(
            (slug) => slug !== filter.value,
          );
          break;

        case "price":
          next.minPrice = "";
          next.maxPrice = "";
          break;

        case "inStock":
          next.inStock = false;
          break;

        case "discounted":
          next.discounted = false;
          break;

        default:
          return previous;
      }

      return next;
    });
  }

  function resetFilters() {
    setFilters(DEFAULT_PRODUCT_FILTERS);

    setSearchInput("");

    setPriceInput({
      min: "",
      max: "",
    });

    setPriceError(null);
  }

  const queryParams = useMemo(
    () => buildProductQueryParams(filters),
    [filters],
  );

  const activeFilters = useMemo(
    () => getActiveProductFilters(filters, categories),
    [filters, categories],
  );

  return {
    filters,
    queryParams,

    searchInput,
    setSearchInput,

    priceInput,
    priceError,
    updatePriceInput,

    toggleCategory,
    toggleInStock,
    toggleDiscounted,

    changeSort,
    changePage,

    activeFilters,
    activeFilterCount: activeFilters.length,

    applyPriceFilter,
    removeFilter,
    resetFilters,
  };
}
