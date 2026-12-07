export const MAX_ORDER_ITEM_QUANTITY = 20;
export const MIN_DELIVERY_ADDRESS_LENGTH = 10;
export const MAX_DELIVERY_ADDRESS_LENGTH = 500;

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function isValidEmail(value: string): boolean {
  return (
    value.length <= 254 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
  );
}

export function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
    value
  );
}

export function isOrderItem(
  value: unknown
): value is { id: string; qty: number } {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    isUuid(value.id) &&
    typeof value.qty === "number" &&
    Number.isInteger(value.qty) &&
    value.qty >= 1 &&
    value.qty <= MAX_ORDER_ITEM_QUANTITY
  );
}
