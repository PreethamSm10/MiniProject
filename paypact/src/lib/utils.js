import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
export function cn(...inputs) {
    return twMerge(clsx(inputs));
}
export function formatCurrency(amount, currency = "INR") {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency,
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(amount);
}
export function formatNumber(num) {
    return new Intl.NumberFormat("en-IN").format(num);
}
export function truncate(str, length) {
    if (str.length <= length)
        return str;
    return str.slice(0, length).trim() + "…";
}
export function generateId() {
    return Math.random().toString(36).substring(2, 11);
}
