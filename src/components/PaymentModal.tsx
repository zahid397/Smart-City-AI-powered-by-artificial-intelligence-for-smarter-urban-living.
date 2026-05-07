import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Smartphone, CreditCard, Check, Loader2, Copy, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

export type PaymentMethod = "bkash" | "nagad" | "card";

const MERCHANT_NUMBER = "01787715005";

interface Props {
  open: boolean;
  onClose: () => void;
  planName: string;
  amount: string;
}

export default function PaymentModal({ open, onClose, planName, amount }: Props) {
  const [method, setMethod] = useState<PaymentMethod>("bkash");
  const [trxId, setTrxId] = useState("");
  const [phone, setPhone] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [cardName, setCardName] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvc, setCardCvc] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const reset = () => {
    setTrxId(""); setPhone(""); setCardNumber(""); setCardName("");
    setCardExpiry(""); setCardCvc(""); setSuccess(false); setMethod("bkash");
  };

  const close = () => { onClose(); setTimeout(reset, 300); };

  const copyNumber = async () => {
    try {
      await navigator.clipboard.writeText(MERCHANT_NUMBER);
      toast.success("Number copied");
    } catch { toast.error("Couldn't copy"); }
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (method === "bkash" || method === "nagad") {
      if (!phone.trim() || phone.replace(/\D/g, "").length < 11) {
        toast.error("Enter your 11-digit mobile number"); return;
      }
      if (!trxId.trim() || trxId.length < 6) {
        toast.error("Enter the Transaction ID you got via SMS"); return;
      }
    } else {
      if (cardNumber.replace(/\s/g, "").length < 12) { toast.error("Invalid card number"); return; }
      if (!cardName.trim()) { toast.error("Cardholder name required"); return; }
      if (!/^\d{2}\/\d{2}$/.test(cardExpiry)) { toast.error("Expiry must be MM/YY"); return; }
      if (cardCvc.length < 3) { toast.error("Invalid CVC"); return; }
    }
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setSuccess(true);
      toast.success("Payment received (demo)", {
        description: `${planName} activated successfully`,
      });
    }, 1500);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 z-[110] flex items-end sm:items-center justify-center bg-slate-900/70 backdrop-blur-sm p-0 sm:p-4"
          onClick={close}
        >
          <motion.div
            initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 26, stiffness: 220 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-md bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-3xl border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden max-h-[92vh] flex flex-col"
          >
            <div className="bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500 p-5 text-white relative shrink-0">
              <button onClick={close} className="absolute top-3 right-3 h-8 w-8 rounded-full bg-white/20 flex items-center justify-center hover:bg-white/30">
                <X className="h-4 w-4" />
              </button>
              <p className="text-xs uppercase tracking-widest text-white/80">Checkout</p>
              <h2 className="font-bold text-xl">{planName}</h2>
              <p className="text-2xl font-black mt-1">{amount}</p>
            </div>

            {success ? (
              <div className="p-8 text-center flex-1 overflow-y-auto">
                <div className="h-16 w-16 mx-auto rounded-full bg-emerald-100 dark:bg-emerald-500/20 flex items-center justify-center mb-4">
                  <Check className="h-8 w-8 text-emerald-600" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">Payment Successful</h3>
                <p className="text-sm text-slate-500 mt-2">
                  Your <b>{planName}</b> subscription is now active. A receipt has been sent to your account.
                </p>
                <button
                  onClick={close}
                  className="mt-5 h-11 px-6 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 text-white font-semibold text-sm hover:shadow-lg"
                >
                  Done
                </button>
              </div>
            ) : (
              <>
                <div className="p-4 grid grid-cols-3 gap-2 shrink-0">
                  <MethodBtn active={method === "bkash"} onClick={() => setMethod("bkash")} color="from-pink-500 to-rose-600" label="bKash" />
                  <MethodBtn active={method === "nagad"} onClick={() => setMethod("nagad")} color="from-orange-500 to-amber-600" label="Nagad" />
                  <MethodBtn active={method === "card"} onClick={() => setMethod("card")} color="from-indigo-500 to-violet-600" label="Card" icon={<CreditCard className="h-4 w-4" />} />
                </div>

                <form onSubmit={submit} className="px-4 pb-4 space-y-3 overflow-y-auto flex-1">
                  {(method === "bkash" || method === "nagad") && (
                    <>
                      <div className={`rounded-xl p-3 border ${method === "bkash" ? "border-pink-200 bg-pink-50 dark:bg-pink-500/10 dark:border-pink-500/30" : "border-orange-200 bg-orange-50 dark:bg-orange-500/10 dark:border-orange-500/30"}`}>
                        <p className="text-[10px] uppercase tracking-widest text-slate-600 dark:text-slate-400 font-semibold">
                          Send Money to {method === "bkash" ? "bKash" : "Nagad"} (Personal)
                        </p>
                        <div className="flex items-center justify-between mt-1">
                          <p className="text-xl font-black text-slate-900 dark:text-white tracking-wide">{MERCHANT_NUMBER}</p>
                          <button type="button" onClick={copyNumber} className="p-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:scale-105 transition">
                            <Copy className="h-3.5 w-3.5 text-slate-700 dark:text-slate-200" />
                          </button>
                        </div>
                        <ol className="mt-3 text-[11px] text-slate-700 dark:text-slate-300 space-y-1 list-decimal list-inside">
                          <li>Open {method === "bkash" ? "bKash" : "Nagad"} app → Send Money</li>
                          <li>Enter the number above and amount <b>{amount}</b></li>
                          <li>Copy the Transaction ID from the SMS</li>
                          <li>Paste it below and tap Confirm</li>
                        </ol>
                      </div>

                      <Field label="Your mobile number" value={phone} onChange={setPhone} placeholder="01XXXXXXXXX" type="tel" />
                      <Field label="Transaction ID (TrxID)" value={trxId} onChange={(v) => setTrxId(v.toUpperCase())} placeholder="e.g. 9KL3MN5PQR" />
                    </>
                  )}

                  {method === "card" && (
                    <>
                      <Field label="Card number" value={cardNumber} onChange={(v) => setCardNumber(v.replace(/\D/g, "").slice(0, 16).replace(/(\d{4})/g, "$1 ").trim())} placeholder="4242 4242 4242 4242" />
                      <Field label="Cardholder name" value={cardName} onChange={setCardName} placeholder="MD RAHIM" />
                      <div className="grid grid-cols-2 gap-3">
                        <Field label="Expiry" value={cardExpiry} onChange={(v) => {
                          const d = v.replace(/\D/g, "").slice(0, 4);
                          setCardExpiry(d.length > 2 ? `${d.slice(0,2)}/${d.slice(2)}` : d);
                        }} placeholder="MM/YY" />
                        <Field label="CVC" value={cardCvc} onChange={(v) => setCardCvc(v.replace(/\D/g, "").slice(0, 4))} placeholder="123" />
                      </div>
                    </>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full h-12 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 text-white font-bold text-sm hover:shadow-lg hover:shadow-indigo-500/40 transition flex items-center justify-center gap-2 disabled:opacity-60"
                  >
                    {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Verifying…</> : <>Confirm Payment {amount}</>}
                  </button>

                  <div className="flex items-center gap-2 text-[10px] text-slate-500 justify-center pt-1">
                    <ShieldCheck className="h-3 w-3" />
                    Secure demo checkout · No real money will be charged
                  </div>
                </form>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function MethodBtn({ active, onClick, color, label, icon }: { active: boolean; onClick: () => void; color: string; label: string; icon?: React.ReactNode }) {
  return (
    <button type="button" onClick={onClick}
      className={`relative h-14 rounded-xl text-sm font-bold transition-all ${active
        ? `bg-gradient-to-br ${color} text-white shadow-lg scale-[1.02]`
        : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700"}`}>
      <div className="flex items-center justify-center gap-1.5">
        {icon || <Smartphone className="h-4 w-4" />}
        {label}
      </div>
    </button>
  );
}

function Field({ label, value, onChange, placeholder, type = "text" }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string; type?: string }) {
  return (
    <div>
      <label className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold mb-1 block">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full h-11 px-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 dark:focus:ring-indigo-500/30 transition"
      />
    </div>
  );
}
