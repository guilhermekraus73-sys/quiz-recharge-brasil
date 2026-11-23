import { useEffect, useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useXcodUrl } from '@/hooks/useXcodParam';
import { Check, Loader2, ShoppingCart } from 'lucide-react';
import codmBanner from '@/assets/codm-banner.png';
import codmIcon from '@/assets/codm-icon.png';
import codmHeroBanner from '@/assets/codm-hero-main.png.asset.json';
import cpBox from '@/assets/cp-box-2x.png';
import { initUTMTracking, trackPageView } from '@/lib/utmify';
import { usePageTracking } from '@/hooks/usePageTracking';

interface CpPackage {
  id: number;
  name: string;
  emoji: string;
  cp: number;
  bonus: number;
  price: number;
  checkoutUrl: string;
  badge?: { label: string; icon: string };
}

const cpPackages: CpPackage[] = [
  { id: 1, name: 'OPERADOR', emoji: '🎖️', cp: 1800, bonus: 1800, price: 9.90, checkoutUrl: 'https://qhqaey-1b.myshopify.com/cart/57699000877400:1?channel=buy_button' },
  { id: 2, name: 'ELITE', emoji: '🔥', cp: 3750, bonus: 3750, price: 16.90, checkoutUrl: 'https://qhqaey-1b.myshopify.com/cart/57699000910168:1?channel=buy_button', badge: { label: 'MÁS POPULAR', icon: '⭐' } },
  { id: 3, name: 'COMANDANTE', emoji: '👑', cp: 7500, bonus: 7500, price: 19.90, checkoutUrl: 'https://qhqaey-1b.myshopify.com/cart/57699000942936:1?channel=buy_button', badge: { label: 'MEJOR VALOR', icon: '🔥' } },
  { id: 4, name: 'BLACK OPS', emoji: '💀', cp: 11250, bonus: 11250, price: 25.00, checkoutUrl: 'https://qhqaey-1b.myshopify.com/cart/57699000975704:1?channel=buy_button', badge: { label: 'EDICIÓN LIMITADA', icon: '🚀' } },
];

const formatN = (n: number) => n.toLocaleString('es-ES').replace(/,/g, '.');

const Recharge = () => {
  const navigate = useNavigate();
  const { buildUrl } = useXcodUrl();
  const [playerId, setPlayerId] = useState<string | null>(null);
  const [selectedPackage, setSelectedPackage] = useState<number>(1);
  usePageTracking('recharge');

  useEffect(() => {
    initUTMTracking();
    trackPageView('recharge');
    const storedId = localStorage.getItem('codm_player_id');
    if (!storedId) {
      navigate({ to: '/identificar' });
    } else {
      setPlayerId(storedId);
    }
  }, [navigate]);

  const selectedPkg = cpPackages.find((p) => p.id === selectedPackage)!;

  const handleContinue = () => {
    window.location.href = selectedPkg.checkoutUrl;
  };

  if (!playerId) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-10 h-10 text-primary animate-spin mx-auto mb-4" />
          <p className="text-gray-400 text-sm">Cargando...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex flex-col">
      <header className="bg-[#111] border-b border-gray-800 py-3 px-4">
        <div className="max-w-5xl mx-auto flex items-center gap-2">
          <span className="text-white font-bold text-sm tracking-wide">CALL OF DUTY</span>
          <span className="text-gray-500">|</span>
          <span className="text-gray-400 text-sm">WEB STORE</span>
        </div>
      </header>

      <div className="flex-1 w-full max-w-5xl mx-auto px-4 py-6">
        <div className="relative rounded-xl overflow-hidden mb-6">
          <img src={codmHeroBanner.url} alt="Call of Duty Mobile" className="w-full h-auto object-cover" />
        </div>

        <p className="text-gray-400 text-sm mb-3 italic">Selección de Juego</p>
        <div className="inline-flex items-center gap-2 bg-[#1a1a1a] border border-primary rounded-full px-4 py-2 mb-4">
          <img src={codmIcon} alt="COD Mobile" className="w-6 h-6 rounded" />
          <span className="text-white font-medium text-sm">Call of Duty Mobile</span>
        </div>

        <div className="relative rounded-xl overflow-hidden mb-6">
          <img src={codmBanner} alt="Call of Duty Mobile - Garena" className="w-full h-auto object-cover" />
        </div>

        {/* Cuenta */}
        <div className="bg-[#141414] border border-gray-800 rounded-xl p-5 mb-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-7 h-7 rounded-full bg-primary flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-sm">1</span>
            </div>
            <h2 className="text-white font-semibold text-lg">Cuenta</h2>
          </div>
          <div className="bg-[#1a1a1a] border border-gray-700 rounded-lg p-4 flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-green-500/20 flex items-center justify-center">
              <Check className="w-5 h-5 text-green-500" />
            </div>
            <div>
              <p className="text-white font-medium">Jugador identificado</p>
              <p className="text-primary text-sm">Desbloqueado 70% de descuento</p>
            </div>
          </div>
        </div>

        {/* Valor de Recarga */}
        <div className="bg-[#141414] border border-gray-800 rounded-xl p-5 mb-6">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-7 h-7 rounded-full bg-primary flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-sm">2</span>
            </div>
            <h2 className="text-white font-semibold text-lg">Valor de Recarga</h2>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
            {cpPackages.map((pkg) => {
              const isActive = selectedPackage === pkg.id;
              const cajas = pkg.id === 1 ? '20' : pkg.id === 2 ? '35' : pkg.id === 3 ? '75' : '150';
              return (
                <button
                  key={pkg.id}
                  onClick={() => setSelectedPackage(pkg.id)}
                  className={`relative rounded-xl text-center transition-all flex flex-col overflow-hidden ${
                    isActive
                      ? 'bg-[#1a1a1a] border-2 border-primary shadow-[0_0_25px_hsl(45_100%_50%/0.35)]'
                      : 'bg-[#1a1a1a] border border-gray-700 hover:border-primary/50'
                  }`}
                >
                  {pkg.badge && (
                    <div className="absolute top-0 left-0 right-0 bg-primary text-primary-foreground text-[9px] sm:text-xs font-bold py-1 text-center tracking-wide z-10 leading-tight">
                      {pkg.badge.icon} {pkg.badge.label}
                    </div>
                  )}

                  <div className={`flex flex-col flex-1 px-2.5 sm:px-4 pb-3 sm:pb-4 ${pkg.badge ? 'pt-7 sm:pt-8' : 'pt-3 sm:pt-4'}`}>
                    <div className="font-display font-bold text-white text-sm sm:text-lg leading-tight mb-1">
                      {pkg.emoji} {pkg.name}
                    </div>
                    <div className="text-gray-400 text-[10px] sm:text-xs mb-2 sm:mb-3">Limite: 1</div>

                    <div className="relative mx-auto mb-2 sm:mb-3 w-16 h-16 sm:w-24 sm:h-24 flex items-center justify-center">
                      <img src={cpBox} alt={`${pkg.name} CP Box`} className="w-full h-full object-contain drop-shadow-[0_4px_12px_rgba(168,85,247,0.35)]" />
                      <span className="absolute -top-2 -right-2 bg-primary text-primary-foreground text-[9px] sm:text-[10px] font-bold px-1.5 py-0.5 rounded-md shadow-md">
                        2X CP
                      </span>
                    </div>

                    <div className="text-white font-bold text-sm sm:text-lg leading-tight">{formatN(pkg.cp)} CP</div>
                    <div className="text-primary text-[11px] sm:text-sm font-semibold mt-0.5 sm:mt-1 leading-tight">+ {formatN(pkg.bonus)} CP BONUS</div>
                    <div className="text-gray-500 text-[9px] sm:text-xs mt-0.5">{formatN(pkg.cp + pkg.bonus)} CP TOTAL</div>

                    <div className="mt-2 sm:mt-3 pt-2 sm:pt-3 border-t border-gray-800 text-gray-400 text-[10px] sm:text-xs leading-tight">
                      🎁 {cajas} Cajas<br className="sm:hidden" /> Midnight Sun
                    </div>

                    <div className={`mt-auto pt-2 sm:pt-3`}>
                      <div className={`rounded-lg py-2 ${isActive ? 'bg-primary/15' : 'bg-[#111]'}`}>
                        <div className="font-display font-bold text-primary text-base sm:text-xl leading-tight">US$ {pkg.price.toFixed(2)}</div>
                        <div className="text-gray-500 text-[9px] sm:text-[10px] mt-0.5">Termina: 26d 7h 21m</div>
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>



          <p className="text-gray-400 text-xs mt-5 text-center">
            Tus créditos se acreditarán a tu cuenta de juego tan pronto como recibamos la confirmación del pago.
          </p>
          <p className="text-primary text-xs mt-2 text-center font-medium">
            ¡El importe de la recarga se convertirá automáticamente a tu moneda local!
          </p>
        </div>

        {/* Total + CTA */}
        <div className="bg-[#141414] border border-gray-800 rounded-xl p-5 mb-4 text-center">
          <p className="text-white text-base sm:text-lg">
            Total: <span className="text-primary font-bold">US$ {selectedPkg.price.toFixed(2)}</span>{' '}
            <span className="text-gray-400">por</span>{' '}
            <span className="text-white font-bold">{formatN(selectedPkg.cp)} CP</span>{' '}
            <span className="text-gray-400">({selectedPkg.name})</span>
          </p>
        </div>

        <button
          onClick={handleContinue}
          className="go-to-checkout btn-tactical w-full py-4 rounded-xl text-lg flex items-center justify-center gap-2 animate-pulse-gold"
        >
          <ShoppingCart className="w-5 h-5 relative z-10" />
          <span className="relative z-10">Comprar ahora</span>
        </button>
      </div>
    </div>
  );
};

export default Recharge;
