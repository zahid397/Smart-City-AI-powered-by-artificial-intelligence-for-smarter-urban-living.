import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ShieldCheck, AlertCircle, X } from "lucide-react";

const STORAGE_KEY = "smartlife_terms_v1";

const TERMS = [
  "The platform uses medically trained AI and rule-based logic, but suggestions are not 100% accurate.",
  "The target audience is users above 18 years old. Keep away from children.",
  "The platform should be used as a suggestion tool, not as prescribed medical advice.",
  "Data is updated regularly, but rapidly changing information cannot be guaranteed to be 100% accurate.",
];

export default function TermsModal() {
  const [open, setOpen] = useState(false);
  const [refused, setRefused] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (!stored) setOpen(true);
    } catch {
      setOpen(true);
    }
  }, []);

  const agree = () => {
    try { localStorage.setItem(STORAGE_KEY, "agreed"); } catch { /* */ }
    setOpen(false);
    setRefused(false);
  };

  const decline = () => {
    setRefused(true);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center bg-slate-900/70 backdrop-blur-sm p-0 sm:p-4"
        >
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 26, stiffness: 220 }}
            className="w-full sm:max-w-lg bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-3xl border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden"
          >
            <div className="bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500 p-5 text-white relative">
              <div className="flex items-center gap-3">
                <div className="h-11 w-11 rounded-2xl bg-white/15 backdrop-blur flex items-center justify-center">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-bold text-lg">Terms & Conditions</h2>
                  <p className="text-xs text-white/80">Please read before continuing</p>
                </div>
              </div>
            </div>

            <div className="p-5 space-y-3 max-h-[55vh] overflow-y-auto">
              {refused && (
                <div className="rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 p-3 flex gap-2 text-sm text-amber-800 dark:text-amber-200">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  <p>You must agree to the terms to use SmartLife AI safely. Please review and tap <b>Agree</b>.</p>
                </div>
              )}
              <ul className="space-y-3">
                {TERMS.map((t, i) => (
                  <li key={i} className="flex gap-3 text-sm text-slate-700 dark:text-slate-300">
                    <span className="h-6 w-6 shrink-0 rounded-full bg-indigo-100 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 text-xs font-bold flex items-center justify-center">
                      {i + 1}
                    </span>
                    <span className="leading-relaxed">{t}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-4 border-t border-slate-200 dark:border-slate-700 flex gap-3 bg-slate-50 dark:bg-slate-900/60">
              <button
                onClick={decline}
                className="flex-1 h-11 rounded-xl border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 font-semibold text-sm hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              >
                Not Agreed
              </button>
              <button
                onClick={agree}
                className="flex-1 h-11 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 text-white font-semibold text-sm hover:shadow-lg hover:shadow-indigo-500/40 transition"
              >
                Agree
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
