export const INVENTORY_ALERT_SETUP_KEY = "po_inventory_alert_setup";
export const INVENTORY_BATCH_CONFIGS_KEY = "po_inventory_batches";
export const INVENTORY_CONFIG_EVENT = "po_inventory_config_updated";

export const DEFAULT_INVENTORY_ALERT_SETUP = {
  expiryAlertEnabled: true,
  expiryWarningDays: 30,
  criticalExpiryDays: 7,
  defaultShelfLifeMonths: 6,
  lowStockAlertEnabled: true,
  outOfStockAlertEnabled: true,
  defaultLowStockThreshold: 10,
  alertRecipientPhone: "",
  restockLeadNote: "",
};

export function loadInventoryAlertSetup() {
  try {
    const raw = localStorage.getItem(INVENTORY_ALERT_SETUP_KEY);
    if (!raw) return { ...DEFAULT_INVENTORY_ALERT_SETUP };
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_INVENTORY_ALERT_SETUP,
      ...(parsed && typeof parsed === "object" ? parsed : {}),
    };
  } catch {
    return { ...DEFAULT_INVENTORY_ALERT_SETUP };
  }
}

export function saveInventoryAlertSetup(nextSetup) {
  const merged = {
    ...DEFAULT_INVENTORY_ALERT_SETUP,
    ...nextSetup,
    expiryWarningDays: Math.max(1, Number(nextSetup?.expiryWarningDays ?? DEFAULT_INVENTORY_ALERT_SETUP.expiryWarningDays)),
    criticalExpiryDays: Math.max(1, Number(nextSetup?.criticalExpiryDays ?? DEFAULT_INVENTORY_ALERT_SETUP.criticalExpiryDays)),
    defaultShelfLifeMonths: Math.max(1, Number(nextSetup?.defaultShelfLifeMonths ?? DEFAULT_INVENTORY_ALERT_SETUP.defaultShelfLifeMonths)),
    defaultLowStockThreshold: Math.max(0, Number(nextSetup?.defaultLowStockThreshold ?? DEFAULT_INVENTORY_ALERT_SETUP.defaultLowStockThreshold)),
  };
  try {
    localStorage.setItem(INVENTORY_ALERT_SETUP_KEY, JSON.stringify(merged));
    window.dispatchEvent(new CustomEvent(INVENTORY_CONFIG_EVENT, { detail: { setup: merged } }));
  } catch (err) {
    console.warn("Failed to save inventory alert setup:", err);
  }
  return merged;
}

export function loadInventoryBatchConfigs() {
  try {
    const raw = localStorage.getItem(INVENTORY_BATCH_CONFIGS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export function saveInventoryBatchConfigs(nextConfigs) {
  try {
    localStorage.setItem(INVENTORY_BATCH_CONFIGS_KEY, JSON.stringify(nextConfigs || {}));
    window.dispatchEvent(new CustomEvent(INVENTORY_CONFIG_EVENT, { detail: { batches: nextConfigs } }));
  } catch (err) {
    console.warn("Failed to save inventory batch configs:", err);
  }
  return nextConfigs;
}

export function getBatchKey(productId, variant, index = 0) {
  const varKey = variant?.id ?? variant?.sku ?? variant?.variant_name ?? `v${index}`;
  return `${productId}__${String(varKey)}`;
}

export function addMonthsToDateStr(dateStr, months) {
  if (!dateStr || !months) return "";
  const d = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(d.getTime())) return "";
  const numMonths = Number(months);
  if (!Number.isFinite(numMonths) || numMonths <= 0) return "";
  d.setMonth(d.getMonth() + numMonths);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function getDaysRemainingUntil(expDateStr) {
  if (!expDateStr) return null;
  const exp = new Date(`${expDateStr}T00:00:00`);
  if (Number.isNaN(exp.getTime())) return null;
  const now = new Date();
  const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffMs = exp.getTime() - todayMidnight.getTime();
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
}

export function getVariantLowStockThreshold(variant, product, setup = DEFAULT_INVENTORY_ALERT_SETUP) {
  if (variant && variant.low_stock_threshold !== undefined && variant.low_stock_threshold !== null && variant.low_stock_threshold !== "") {
    return Math.max(0, Number(variant.low_stock_threshold));
  }
  if (product && product.low_stock_threshold !== undefined && product.low_stock_threshold !== null && product.low_stock_threshold !== "") {
    return Math.max(0, Number(product.low_stock_threshold));
  }
  return Math.max(0, Number(setup?.defaultLowStockThreshold ?? 10));
}

export function buildInventoryItems(products = [], batchConfigs = {}, setup = DEFAULT_INVENTORY_ALERT_SETUP) {
  if (!Array.isArray(products) || products.length === 0) return [];

  const warningDays = Math.max(1, Number(setup?.expiryWarningDays ?? 30));
  const criticalDays = Math.max(1, Number(setup?.criticalExpiryDays ?? 7));
  const items = [];

  products.forEach((p) => {
    const vars =
      Array.isArray(p.variants) && p.variants.length > 0
        ? p.variants
        : [
            {
              id: null,
              variant_name: p.unit || "Standard",
              quantity: p.total_stock ?? p.stock_quantity ?? p.stock ?? 0,
              price: p.price ?? p.base_price ?? 0,
              low_stock_threshold: p.low_stock_threshold,
              mfg_date: p.mfg_date,
              expiry_date: p.expiry_date,
              batch_id: p.batch_id,
              shelf_life_months: p.shelf_life_months,
            },
          ];

    vars.forEach((v, vIdx) => {
      const batchKey = getBatchKey(p.id, v, vIdx);
      const saved = batchConfigs[batchKey] || {};
      const mfgDate = saved.mfgDate ?? v.mfg_date ?? "";
      const shelfLifeMonths = Number(saved.shelfLifeMonths ?? v.shelf_life_months ?? setup?.defaultShelfLifeMonths ?? 6);
      const directExp = saved.expDate ?? v.expiry_date ?? v.exp_date ?? "";
      const expDate = directExp || (mfgDate ? addMonthsToDateStr(mfgDate, shelfLifeMonths) : "");
      const batchId =
        saved.batchId ||
        v.batch_id ||
        v.sku ||
        `BATCH-${String(p.id).padStart(3, "0")}${v.id ? `-${v.id}` : ""}`;

      const units = Math.max(0, Number(v.quantity ?? p.total_stock ?? p.stock_quantity ?? p.stock ?? 0));
      const lowStockThreshold =
        saved.lowStockThreshold !== undefined && saved.lowStockThreshold !== ""
          ? Math.max(0, Number(saved.lowStockThreshold))
          : getVariantLowStockThreshold(v, p, setup);

      const daysRemaining = getDaysRemainingUntil(expDate);

      let expiryStatus = "Unconfigured";
      if (daysRemaining !== null) {
        if (daysRemaining <= 0) expiryStatus = "Expired";
        else if (daysRemaining <= criticalDays) expiryStatus = "Critical";
        else if (daysRemaining <= warningDays) expiryStatus = "Expiring Soon";
        else expiryStatus = "Fresh";
      }

      let stockStatus = "Healthy";
      if (units <= 0) stockStatus = "Out of Stock";
      else if (units <= lowStockThreshold) stockStatus = "Low Stock";

      items.push({
        batchKey,
        batchId,
        productId: p.id,
        product: p,
        variant: v,
        variantIndex: vIdx,
        variantName: v.variant_name || "Standard",
        productName: `${p.name || p.title || "Unnamed Product"} (${v.variant_name || "Standard"})`,
        category: p.category || "Organic Harvest",
        mfgDate,
        expDate,
        shelfLifeMonths,
        daysRemaining,
        expiryStatus,
        units,
        lowStockThreshold,
        stockStatus,
        notes: saved.notes || "",
      });
    });
  });

  return items;
}
