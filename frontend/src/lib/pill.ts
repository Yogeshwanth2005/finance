// Pill buttons: at least 44px tall, and free to wrap so long translations never overflow.
const pill = "inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-6 py-2 text-center font-semibold transition-colors";

export const pillDark = `${pill} bg-[#141414] text-white hover:bg-[#333333]`;
export const pillSoft = `${pill} bg-[#f2f2f2] text-[#141414] hover:bg-[#e8e8e8]`;
export const pillLight = `${pill} bg-white text-[#141414] hover:bg-[#ececec]`;
export const pillOutline = `${pill} border border-[#e2e2e2] bg-white text-[#141414] hover:bg-[#f5f5f5]`;
