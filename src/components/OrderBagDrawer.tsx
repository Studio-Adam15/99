import {useEffect, useState} from 'react';
import {AnimatePresence, motion, useReducedMotion} from 'motion/react';
import {Check, Copy, ExternalLink, Minus, PhoneCall, Plus, Trash2, X} from 'lucide-react';
import {AMMAN_BRANCHES, BRAND_INFO, MenuItem} from '../data/brandData';
import {ResilientImage} from '../motion';

export interface CartEntry {
  item: MenuItem;
  quantity: number;
}

export function OrderBagDrawer({
  isOpen,
  onClose,
  items,
  onUpdateQty,
  onRemove,
  onClear,
}: {
  isOpen: boolean;
  onClose: () => void;
  items: CartEntry[];
  onUpdateQty: (id: string, delta: number) => void;
  onRemove: (id: string) => void;
  onClear: () => void;
}) {
  const [selectedBranchId, setSelectedBranchId] = useState(AMMAN_BRANCHES[0].id);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [copied, setCopied] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      window.addEventListener('keydown', onKey);
    }
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  const fixedPriceTotal = items.reduce(
    (sum, entry) => sum + (entry.item.priceJod ?? 0) * entry.quantity,
    0
  );
  const hasBranchPricedItem = items.some((entry) => entry.item.priceJod === null);
  const selectedBranch =
    AMMAN_BRANCHES.find((b) => b.id === selectedBranchId) ?? AMMAN_BRANCHES[0];

  const handleCopySummary = async () => {
    if (items.length === 0) return;
    if (customerPhone.trim() && customerPhone.trim().length < 7) {
      setFormError('Please enter a valid Jordan contact number (e.g. 079xxxxxxx).');
      return;
    }
    setFormError(null);

    const lines = [
      `99Grill Jordan Order Summary`,
      `Branch: ${selectedBranch.name} (${selectedBranch.area})`,
      customerName.trim() ? `Customer: ${customerName.trim()}` : null,
      customerPhone.trim() ? `Phone: ${customerPhone.trim()}` : null,
      `---`,
      ...items.map(
        (entry) =>
          `${entry.quantity}x ${entry.item.name} (${entry.item.priceLabel})`
      ),
      `---`,
      `Estimated Fixed-Price Total: ${fixedPriceTotal.toFixed(2)} JOD${
        hasBranchPricedItem ? ' + branch-priced items' : ''
      }`,
      `Direct Kitchen Line: ${BRAND_INFO.phoneDisplay}`,
    ].filter(Boolean);

    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setFormError('Clipboard access unavailable. You can call 0797299950 directly.');
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{opacity: 0}}
            animate={{opacity: 1}}
            exit={{opacity: 0}}
            onClick={onClose}
            className="fixed inset-0 z-[75] bg-black/70 backdrop-blur-sm"
          />

          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="99Grill Order Bag"
            initial={shouldReduceMotion ? {opacity: 0} : {x: '100%'}}
            animate={shouldReduceMotion ? {opacity: 1} : {x: 0}}
            exit={shouldReduceMotion ? {opacity: 0} : {x: '100%'}}
            transition={{duration: 0.3, ease: [0.22, 1, 0.36, 1]}}
            className="fixed top-0 right-0 bottom-0 z-[80] w-full max-w-md bg-[#151311] text-[#F5F2EB] border-l border-white/15 shadow-2xl flex flex-col"
          >
            {/* Header */}
            <div className="px-6 py-5 border-b border-white/10 flex items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-xl font-bold text-white">Your Order Bag</h2>
                <p className="text-xs text-[#F5F2EB]/60">
                  Prepare your order to call {BRAND_INFO.phoneShort} or copy for pickup
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close order bag"
                className="w-10 h-10 rounded-xl border border-white/15 bg-white/5 hover:bg-white/15 flex items-center justify-center text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
              {items.length === 0 ? (
                <div className="py-16 text-center space-y-3">
                  <p className="font-display text-lg font-bold text-white">Your order bag is empty</p>
                  <p className="text-sm text-[#F5F2EB]/65">
                    Add Smoked Beef, Black Brisket, Shelby, or Crispy Chicken items from the menu.
                  </p>
                </div>
              ) : (
                <>
                  {/* Line Items */}
                  <ul className="space-y-3">
                    {items.map(({item, quantity}) => (
                      <li
                        key={item.id}
                        className="p-3.5 rounded-xl bg-[#0B0A09] border border-white/10 flex items-center gap-3.5"
                      >
                        <div className="w-16 h-16 rounded-lg overflow-hidden shrink-0 bg-[#151311]">
                          <ResilientImage
                            src={item.image}
                            alt={item.imageAlt}
                            fallbackTitle={item.name}
                            className="w-full h-full object-cover"
                          />
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-semibold text-white truncate">
                            {item.name}
                          </div>
                          <div className="text-xs font-mono-tabular text-[#F59E0B] mt-0.5">
                            {item.priceLabel}
                          </div>
                          <div className="mt-2 flex items-center gap-2">
                            <button
                              type="button"
                              aria-label={`Decrease quantity of ${item.name}`}
                              onClick={() => onUpdateQty(item.id, -1)}
                              className="w-8 h-8 rounded-lg border border-white/15 flex items-center justify-center hover:bg-white/10 cursor-pointer"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="font-mono-tabular text-xs w-6 text-center">
                              {quantity}
                            </span>
                            <button
                              type="button"
                              aria-label={`Increase quantity of ${item.name}`}
                              onClick={() => onUpdateQty(item.id, 1)}
                              className="w-8 h-8 rounded-lg border border-white/15 flex items-center justify-center hover:bg-white/10 cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <button
                          type="button"
                          aria-label={`Remove ${item.name}`}
                          onClick={() => onRemove(item.id)}
                          className="p-2 text-[#F5F2EB]/50 hover:text-[#EA580C] transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </li>
                    ))}
                  </ul>

                  {/* Preferred Branch & Optional Customer Details */}
                  <div className="space-y-3 pt-4 border-t border-white/10">
                    <div>
                      <label
                        htmlFor="order-branch"
                        className="block text-xs font-mono-tabular text-[#F5F2EB]/70 mb-1.5"
                      >
                        Preferred Amman Branch
                      </label>
                      <select
                        id="order-branch"
                        value={selectedBranchId}
                        onChange={(e) => setSelectedBranchId(e.target.value)}
                        className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl bg-[#0B0A09] border border-white/15 text-sm text-white focus:outline-none focus:border-[#EA580C]"
                      >
                        {AMMAN_BRANCHES.map((b) => (
                          <option key={b.id} value={b.id}>
                            {b.name} — {b.area}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label
                          htmlFor="order-name"
                          className="block text-xs font-mono-tabular text-[#F5F2EB]/70 mb-1.5"
                        >
                          Name (Optional)
                        </label>
                        <input
                          id="order-name"
                          type="text"
                          value={customerName}
                          onChange={(e) => setCustomerName(e.target.value)}
                          placeholder="Your name"
                          className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl bg-[#0B0A09] border border-white/15 text-sm text-white placeholder:text-white/35 focus:outline-none focus:border-[#EA580C]"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="order-phone"
                          className="block text-xs font-mono-tabular text-[#F5F2EB]/70 mb-1.5"
                        >
                          Phone (Optional)
                        </label>
                        <input
                          id="order-phone"
                          type="tel"
                          value={customerPhone}
                          onChange={(e) => setCustomerPhone(e.target.value)}
                          placeholder="079xxxxxxx"
                          className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl bg-[#0B0A09] border border-white/15 text-sm text-white placeholder:text-white/35 focus:outline-none focus:border-[#EA580C]"
                        />
                      </div>
                    </div>

                    {formError && (
                      <p className="text-xs text-[#F59E0B]" role="alert">
                        {formError}
                      </p>
                    )}
                  </div>
                </>
              )}
            </div>

            {/* Footer Actions */}
            {items.length > 0 && (
              <div className="p-6 border-t border-white/10 bg-[#0B0A09] space-y-4">
                <div className="flex items-baseline justify-between gap-4">
                  <span className="text-sm text-[#F5F2EB]/75">
                    Subtotal{hasBranchPricedItem ? ' (verified fixed items)' : ''}
                  </span>
                  <span className="font-mono-tabular text-xl font-bold text-[#F59E0B]">
                    {fixedPriceTotal.toFixed(2)} JOD
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => void handleCopySummary()}
                    className="inline-flex items-center justify-center gap-2 px-4 py-3 min-h-[44px] rounded-xl bg-white/10 hover:bg-white/15 text-sm font-semibold text-white transition-colors cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                        <span>Summary Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" aria-hidden="true" />
                        <span>Copy Summary</span>
                      </>
                    )}
                  </button>

                  <a
                    href={BRAND_INFO.phoneHref}
                    className="inline-flex items-center justify-center gap-2 px-4 py-3 min-h-[44px] rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-sm font-semibold text-white transition-colors"
                  >
                    <PhoneCall className="w-4 h-4" aria-hidden="true" />
                    <span>Call {BRAND_INFO.phoneShort}</span>
                  </a>
                </div>

                <div className="flex items-center justify-between text-xs text-[#F5F2EB]/60 pt-1">
                  <a
                    href={BRAND_INFO.talabatUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 hover:text-white underline"
                  >
                    <span>Order on Talabat</span>
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>
                  <button
                    type="button"
                    onClick={onClear}
                    className="hover:text-[#EA580C] transition-colors cursor-pointer"
                  >
                    Clear Bag
                  </button>
                </div>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
