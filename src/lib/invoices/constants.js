export const DOC_TYPES = [
  "Tax Invoice",
  "Credit Note",
  "Debit Note",
  "RCM Invoice",
  "Non-GST Bill",
  "Proforma Invoice",
  "Expense Receipt",
];

export const GST_RATES = [0, 5, 12, 18, 28];

export const CATEGORIES = [
  "Business cards",
  "Apparels",
  "Corporate Gifts",
  "Promotional Products",
  "Office Stationary",
  "Signs & Display",
  "Writing instruments",
  "Dtf Printing",
  "Screen Printing",
  "Embroidery",
  "UV Printing",
  "Sublimation Printing",
];

export const STATUS = {
  CHECK_NEEDED: "check_needed",
  PROBLEM: "problem",
  DONE: "done",
  ARCHIVED: "archived",
};

export const STATUS_LABEL = {
  [STATUS.CHECK_NEEDED]: "Check needed",
  [STATUS.PROBLEM]: "Problem",
  [STATUS.DONE]: "Done",
  [STATUS.ARCHIVED]: "Archived",
};

export const STATUS_DOT_CLASS = {
  [STATUS.CHECK_NEEDED]: "bg-amber-500",
  [STATUS.PROBLEM]: "bg-red-500",
  [STATUS.DONE]: "bg-emerald-500",
  [STATUS.ARCHIVED]: "bg-zinc-400",
};

export const STATUS_BADGE_CLASS = {
  [STATUS.CHECK_NEEDED]: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-200",
  [STATUS.PROBLEM]: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300",
  [STATUS.DONE]: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-200",
  [STATUS.ARCHIVED]: "bg-zinc-100 text-zinc-600 dark:bg-white/10 dark:text-zinc-400",
};
