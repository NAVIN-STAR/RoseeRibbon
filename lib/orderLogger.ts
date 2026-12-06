import { CartItem, DeliveryAddress } from "@/types/product";
import { formatOrderItemsSummary } from "./whatsapp";

/**
 * Optional Google Apps Script Web App URL configured via GitHub Actions Variable
 * (NEXT_PUBLIC_GOOGLE_SCRIPT_URL) or .env.local.
 */
const GOOGLE_SCRIPT_URL = process.env.NEXT_PUBLIC_GOOGLE_SCRIPT_URL || "";

interface OrderLogPayload {
  orderId: string;
  createdAt: string;
  customerName: string;
  email: string;
  phoneNumber: string;
  address: string;
  itemsSummary: string;
  subtotal: number;
  deliveryFee: number;
  orderTotal: number;
  cardMessage: string;
}

/**
 * Silently logs a WhatsApp checkout order into Google Sheets without blocking
 * navigation to WhatsApp. Uses text/plain + no-cors so Google Apps Script accepts
 * the POST without CORS preflight failures.
 */
export function logOrderToGoogleSheet(params: {
  orderId: string;
  items: CartItem[];
  customCardMessage: string;
  deliveryAddress: DeliveryAddress;
  subtotal: number;
  deliveryFee: number;
  orderTotal: number;
}): void {
  if (!GOOGLE_SCRIPT_URL) return;

  const { orderId, items, customCardMessage, deliveryAddress, subtotal, deliveryFee, orderTotal } =
    params;

  const fullAddress = [
    deliveryAddress.flatBuilding,
    deliveryAddress.streetArea,
    deliveryAddress.cityState,
    deliveryAddress.pincode ? `PIN: ${deliveryAddress.pincode}` : "",
  ]
    .map((part) => part?.trim())
    .filter(Boolean)
    .join(", ");

  // Strip WhatsApp markdown asterisks so the spreadsheet cells stay clean and readable
  const plainItemsSummary = formatOrderItemsSummary(items).replace(/\*/g, "");

  const payload: OrderLogPayload = {
    orderId,
    createdAt: new Date().toISOString(),
    customerName: deliveryAddress.fullName.trim(),
    email: deliveryAddress.email.trim(),
    phoneNumber: deliveryAddress.phoneNumber.trim(),
    address: fullAddress,
    itemsSummary: plainItemsSummary,
    subtotal,
    deliveryFee,
    orderTotal,
    cardMessage: customCardMessage.trim(),
  };

  try {
    void fetch(GOOGLE_SCRIPT_URL, {
      method: "POST",
      mode: "no-cors",
      keepalive: true,
      headers: {
        "Content-Type": "text/plain;charset=utf-8",
      },
      body: JSON.stringify(payload),
    }).catch(() => {
      // Non-blocking: WhatsApp checkout still succeeds even if logging fails
    });
  } catch {
    // Ignore client network restrictions
  }
}
