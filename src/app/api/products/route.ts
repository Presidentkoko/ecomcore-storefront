import { NextResponse } from "next/server";
import { getProducts } from "@/lib/products";

// Mock product API. The pages read the same data directly on the server; this
// endpoint exists so the catalog can be inspected or consumed by other clients.
export async function GET() {
  return NextResponse.json(await getProducts());
}
