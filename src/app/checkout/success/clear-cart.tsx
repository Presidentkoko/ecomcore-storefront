"use client";

import { useEffect } from "react";
import { cartActions } from "@/lib/cart-store";

export function ClearCart() {
  useEffect(() => {
    cartActions.clear();
  }, []);
  return null;
}
