// Prices are stored in pence (2499), so divide by 100 to show pounds (£24.99).
const priceFormatter = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" });

export function formatPrice(pence) {
    return priceFormatter.format(pence / 100);
}

const dateFormatter = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short" });

export function formatDate(value) {
    return dateFormatter.format(new Date(value));
}

export function formatOrderNumber(id) {
    return `#${String(id).padStart(5, "0")}`;
}
