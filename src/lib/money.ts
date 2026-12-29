/**
 * Dinheiro: formatar preços (por exemplo "85 000 Kz") e somar o carrinho.
 * Não usa as funções de formatação do browser de propósito, para o preço
 * sair exatamente igual no servidor e no telemóvel do cliente.
 */
export interface Money {
  amount: string;
  currencyCode: string;
}

function groupThousands(whole: string): string {
  return whole.replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0");
}

/** Formats a price the same way on the server and in the browser. */
export function formatPrice(amount: number | string, currencyCode: string): string {
  const value = typeof amount === "string" ? Number.parseFloat(amount) : amount;
  const safe = Number.isFinite(value) ? value : 0;
  const [whole = "0", cents = "00"] = safe.toFixed(2).split(".");
  const number = cents === "00" ? groupThousands(whole) : `${groupThousands(whole)},${cents}`;
  return currencyCode === "AOA" ? `${number}\u00a0Kz` : `${number}\u00a0${currencyCode}`;
}

export function cartTotal(items: Array<{ price: Money; quantity: number }>): number {
  return items.reduce((sum, item) => sum + Number.parseFloat(item.price.amount) * item.quantity, 0);
}

export function cartCount(items: Array<{ quantity: number }>): number {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}
