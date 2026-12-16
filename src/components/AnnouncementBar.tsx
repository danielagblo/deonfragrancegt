export const AnnouncementBar: React.FC = () => {
  const now = new Date();
  const inDecemberPromo = now.getUTCMonth() === 11 && now.getUTCDate() <= 30;

  if (!inDecemberPromo) return null;

  return (
    <a
      href="/sale"
      className="sticky top-0 z-50 block bg-[#D4AF37] px-4 py-2 text-center text-[#1C140C] shadow-xs"
    >
      <span className="font-['Barlow_Condensed',sans-serif] text-[14px] font-semibold uppercase tracking-[0.08em] sm:text-[16px]">
        Promo from 1st to 30th December
      </span>
    </a>
  );
};
