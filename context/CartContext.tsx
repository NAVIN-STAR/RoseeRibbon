"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import {
  CartItem,
  CategoryId,
  CustomHamperDetails,
  CustomHamperLineItem,
  DeliveryAddress,
  Product,
  ProductVariant,
} from "@/types/product";
import { products, HAMPER_PACKAGING_OPTIONS } from "@/data/products";

interface CartContextType {
  items: CartItem[];
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addToCart: (
    product: Product,
    variant?: ProductVariant,
    quantity?: number,
    customCardMessage?: string
  ) => void;
  addCustomHamper: (details: CustomHamperDetails, totalPrice: number) => void;
  removeFromCart: (productId: string, variantId?: string) => void;
  updateQuantity: (productId: string, quantity: number, variantId?: string) => void;
  clearCart: () => void;
  totalItems: number;
  subtotal: number;
  deliveryFee: number;
  orderTotal: number;
  isFreeDelivery: boolean;
  freeDeliveryRemaining: number;
  customMessage: string;
  setCustomMessage: (msg: string) => void;
  pincode: string;
  setPincode: (pin: string) => void;
  deliveryAddress: DeliveryAddress;
  setDeliveryAddress: React.Dispatch<React.SetStateAction<DeliveryAddress>>;
  updateDeliveryAddress: (field: keyof DeliveryAddress, value: string) => void;
  
  // Custom Hamper Builder Modal State
  isHamperBuilderOpen: boolean;
  openHamperBuilder: () => void;
  closeHamperBuilder: () => void;

  // Active Catalog Category Filter (Syncs Navbar with Catalog)
  activeCategory: CategoryId;
  setActiveCategory: (cat: CategoryId) => void;

  // Global QuickView & Catalog Search
  quickViewProduct: Product | null;
  quickViewVariant?: ProductVariant;
  openQuickView: (product: Product, initialVariant?: ProductVariant) => void;
  closeQuickView: () => void;
  catalogSearchQuery: string;
  setCatalogSearchQuery: (query: string) => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const CART_STORAGE_KEY = "rosee_ribbon_cart_v1";
const ADDRESS_STORAGE_KEY = "rosee_ribbon_address_v1";
const MESSAGE_STORAGE_KEY = "rosee_ribbon_message_v1";

/**
 * Syncs a saved custom hamper line item (id format: `productId` or `productId__variantId`)
 * against the latest catalog data, returning null if the product/variant was removed or out of stock.
 */
function syncHamperLineItem(line: CustomHamperLineItem): CustomHamperLineItem | null {
  if (!line?.item?.id || typeof line.quantity !== "number" || line.quantity <= 0) {
    return null;
  }
  const [productId, variantIdFromKey] = line.item.id.split("__");
  const liveProduct = products.find((p) => p.id === productId);
  if (!liveProduct) return null;

  const variantId = line.item.variantId || variantIdFromKey;
  if (variantId) {
    const liveVariant = liveProduct.variants?.find((v) => v.id === variantId);
    if (!liveVariant || !liveVariant.inStock) return null;
    return {
      quantity: line.quantity,
      item: {
        ...line.item,
        id: `${liveProduct.id}__${liveVariant.id}`,
        name: `${liveProduct.name} (${liveVariant.name})`,
        price: liveVariant.price,
        image: liveVariant.image || liveProduct.image,
        tag: liveVariant.name,
        color: liveVariant.name,
        variantId: liveVariant.id,
        variantName: liveVariant.name,
      },
    };
  }

  return {
    quantity: line.quantity,
    item: {
      ...line.item,
      id: liveProduct.id,
      name: liveProduct.name,
      price: liveProduct.basePrice,
      image: liveProduct.image,
    },
  };
}

/**
 * Reconciles persisted localStorage cart items against the live product catalog
 * so prices, titles, images, and availability are always up to date.
 */
function syncCartWithCatalog(rawItems: unknown): CartItem[] {
  if (!Array.isArray(rawItems)) return [];

  const synced: CartItem[] = [];

  for (const raw of rawItems) {
    const item = raw as CartItem;
    if (!item?.product?.id || typeof item.quantity !== "number" || item.quantity <= 0) {
      continue;
    }

    // 1. Custom Curated Hamper
    if (item.customHamperDetails) {
      const h = item.customHamperDetails;
      const livePackaging =
        HAMPER_PACKAGING_OPTIONS.find((pkg) => pkg.id === h.packaging?.id) || h.packaging;
      if (!livePackaging) continue;

      const syncedCandles = (h.candles || [])
        .map(syncHamperLineItem)
        .filter((x): x is CustomHamperLineItem => x !== null);
      const syncedFlowers = (h.crochetFlowers || [])
        .map(syncHamperLineItem)
        .filter((x): x is CustomHamperLineItem => x !== null);
      const syncedAddons = (h.addons || []).filter(
        (a) => a?.item?.id && typeof a.quantity === "number" && a.quantity > 0
      );

      const candleCount = syncedCandles.reduce((s, c) => s + c.quantity, 0);
      const flowerCount = syncedFlowers.reduce((s, f) => s + f.quantity, 0);
      const addonCount = syncedAddons.reduce((s, a) => s + a.quantity, 0);
      if (candleCount + flowerCount + addonCount === 0) continue;

      const summaries: string[] = [];
      if (candleCount > 0) summaries.push(`${candleCount} ${candleCount === 1 ? "Candle" : "Candles"}`);
      if (flowerCount > 0) summaries.push(`${flowerCount} ${flowerCount === 1 ? "Bloom" : "Blooms"}`);
      if (addonCount > 0) summaries.push(`${addonCount} ${addonCount === 1 ? "Extra" : "Extras"}`);

      const updatedTotal =
        livePackaging.price +
        syncedCandles.reduce((s, c) => s + c.item.price * c.quantity, 0) +
        syncedFlowers.reduce((s, f) => s + f.item.price * f.quantity, 0) +
        syncedAddons.reduce((s, a) => s + a.item.price * a.quantity, 0);

      synced.push({
        ...item,
        product: {
          ...item.product,
          name: `Custom Hamper (${livePackaging.name})`,
          basePrice: updatedTotal,
          shortDescription: `Curated with ${summaries.join(", ")}.`,
          image: livePackaging.image || item.product.image,
        },
        customHamperDetails: {
          ...h,
          packaging: livePackaging,
          candles: syncedCandles,
          crochetFlowers: syncedFlowers,
          addons: syncedAddons,
        },
      });
      continue;
    }

    // 2. Standard Catalog Product
    const liveProduct = products.find((p) => p.id === item.product.id);
    if (!liveProduct) continue;

    let syncedVariant = item.selectedVariant;
    if (syncedVariant) {
      const liveVariant = liveProduct.variants?.find((v) => v.id === syncedVariant?.id);
      if (liveVariant) {
        if (!liveVariant.inStock) continue;
        syncedVariant = liveVariant;
      } else if (liveProduct.category === "hampers") {
        // Pre-built hampers store custom color combinations as dynamic variants
        syncedVariant = {
          ...syncedVariant,
          price: liveProduct.basePrice,
          image: liveProduct.image,
        };
      } else {
        continue;
      }
    }

    synced.push({
      ...item,
      product: liveProduct,
      selectedVariant: syncedVariant,
    });
  }

  return synced;
}

const defaultDeliveryAddress: DeliveryAddress = {
  fullName: "",
  email: "",
  phoneNumber: "",
  flatBuilding: "",
  streetArea: "",
  pincode: "",
  cityState: "",
};

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isHamperBuilderOpen, setIsHamperBuilderOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<CategoryId>("all");
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [quickViewVariant, setQuickViewVariant] = useState<ProductVariant | undefined>(undefined);
  const [catalogSearchQuery, setCatalogSearchQuery] = useState("");
  const [customMessage, setCustomMessage] = useState("");
  const [pincode, setPincode] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState<DeliveryAddress>(defaultDeliveryAddress);
  const [mounted, setMounted] = useState(false);

  // Load from localStorage on mount and sync with live catalog
  useEffect(() => {
    setMounted(true);
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        setItems(syncCartWithCatalog(parsed));
      }
      const savedAddr = localStorage.getItem(ADDRESS_STORAGE_KEY);
      if (savedAddr) {
        const parsed = JSON.parse(savedAddr);
        setDeliveryAddress({ ...defaultDeliveryAddress, ...parsed });
        if (parsed.pincode) setPincode(parsed.pincode);
      }
      const savedMsg = localStorage.getItem(MESSAGE_STORAGE_KEY);
      if (savedMsg) {
        setCustomMessage(savedMsg);
      }
    } catch {
      // Ignore errors reading localStorage
    }
  }, []);

  // Save to localStorage
  useEffect(() => {
    if (!mounted) return;
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore errors writing to localStorage
    }
  }, [items, mounted]);

  // Save cart card message to localStorage
  useEffect(() => {
    if (!mounted) return;
    try {
      localStorage.setItem(MESSAGE_STORAGE_KEY, customMessage);
    } catch {
      // Ignore errors writing to localStorage
    }
  }, [customMessage, mounted]);

  // Save address to localStorage
  useEffect(() => {
    if (!mounted) return;
    try {
      localStorage.setItem(ADDRESS_STORAGE_KEY, JSON.stringify(deliveryAddress));
    } catch {
      // Ignore errors writing to localStorage
    }
  }, [deliveryAddress, mounted]);

  const updateDeliveryAddress = (field: keyof DeliveryAddress, value: string) => {
    setDeliveryAddress((prev) => ({ ...prev, [field]: value }));
    if (field === "pincode") setPincode(value);
  };

  const openCart = () => setIsOpen(true);
  const closeCart = () => setIsOpen(false);

  const openHamperBuilder = () => setIsHamperBuilderOpen(true);
  const closeHamperBuilder = () => setIsHamperBuilderOpen(false);

  const addToCart = (
    product: Product,
    variant?: ProductVariant,
    quantity: number = 1,
    customCardMessage?: string
  ) => {
    setItems((prev) => {
      const existingIndex = prev.findIndex(
        (item) =>
          item.product.id === product.id &&
          item.selectedVariant?.id === variant?.id &&
          item.customCardMessage === customCardMessage &&
          !item.customHamperDetails
      );

      if (existingIndex > -1) {
        return prev.map((item, idx) =>
          idx === existingIndex
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      } else {
        return [...prev, { product, quantity, selectedVariant: variant, customCardMessage }];
      }
    });
    setIsOpen(true);
  };

  /**
   * Bundles customer's selections into 1 single Custom Hamper CartItem
   */
  const addCustomHamper = (details: CustomHamperDetails, totalPrice: number) => {
    const customId = `custom-hamper-${Date.now()}`;
    
    // Construct dynamic description
    const candleCount = details.candles.reduce((s, c) => s + c.quantity, 0);
    const flowerCount = details.crochetFlowers.reduce((s, f) => s + f.quantity, 0);
    const addonCount = details.addons.reduce((s, a) => s + a.quantity, 0);

    const summaries: string[] = [];
    if (candleCount > 0) summaries.push(`${candleCount} ${candleCount === 1 ? "Candle" : "Candles"}`);
    if (flowerCount > 0) summaries.push(`${flowerCount} ${flowerCount === 1 ? "Bloom" : "Blooms"}`);
    if (addonCount > 0) summaries.push(`${addonCount} ${addonCount === 1 ? "Extra" : "Extras"}`);

    const summaryText = summaries.length > 0 ? summaries.join(", ") : "Custom curated items";

    const customProduct: Product = {
      id: customId,
      slug: customId,
      name: `Custom Hamper (${details.packaging.name})`,
      category: "hampers",
      categoryLabel: "Custom Curated Hamper",
      basePrice: totalPrice,
      shortDescription: `Curated with ${summaryText}.`,
      description: "Custom bespoke hamper assembled with signature Rosee Ribbon satin bow.",
      image: details.packaging.image || "https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=800&q=80",
      tags: ["custom", "bespoke", "hamper"],
    };

    setItems((prev) => [
      ...prev,
      {
        product: customProduct,
        quantity: 1,
        customHamperDetails: details,
      },
    ]);

    setIsHamperBuilderOpen(false);
    setIsOpen(true);
  };

  const removeFromCart = (productId: string, variantId?: string) => {
    setItems((prev) =>
      prev.filter(
        (item) =>
          !(item.product.id === productId && item.selectedVariant?.id === variantId)
      )
    );
  };

  const updateQuantity = (productId: string, quantity: number, variantId?: string) => {
    if (quantity <= 0) {
      removeFromCart(productId, variantId);
      return;
    }
    setItems((prev) =>
      prev.map((item) => {
        if (item.product.id === productId && item.selectedVariant?.id === variantId) {
          return { ...item, quantity };
        }
        return item;
      })
    );
  };

  const clearCart = () => setItems([]);

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);

  const subtotal = items.reduce((sum, item) => {
    const price = item.selectedVariant ? item.selectedVariant.price : item.product.basePrice;
    return sum + price * item.quantity;
  }, 0);

  const deliveryFee = items.length === 0 ? 0 : subtotal >= 999 ? 0 : 100;
  const orderTotal = subtotal + deliveryFee;
  const isFreeDelivery = subtotal >= 999;
  const freeDeliveryRemaining = Math.max(0, 999 - subtotal);

  return (
    <CartContext.Provider
      value={{
        items,
        isOpen,
        openCart,
        closeCart,
        addToCart,
        addCustomHamper,
        removeFromCart,
        updateQuantity,
        clearCart,
        totalItems,
        subtotal,
        deliveryFee,
        orderTotal,
        isFreeDelivery,
        freeDeliveryRemaining,
        customMessage,
        setCustomMessage,
        pincode,
        setPincode,
        deliveryAddress,
        setDeliveryAddress,
        updateDeliveryAddress,
        isHamperBuilderOpen,
        openHamperBuilder,
        closeHamperBuilder,
        activeCategory,
        setActiveCategory,
        quickViewProduct,
        quickViewVariant,
        openQuickView: (p: Product, initialVariant?: ProductVariant) => {
          setQuickViewProduct(p);
          setQuickViewVariant(initialVariant);
        },
        closeQuickView: () => {
          setQuickViewProduct(null);
          setQuickViewVariant(undefined);
        },
        catalogSearchQuery,
        setCatalogSearchQuery,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
