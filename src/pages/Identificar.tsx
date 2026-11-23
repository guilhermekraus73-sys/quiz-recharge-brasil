import { useState } from 'react';
import { useNavigate, useRouter } from '@tanstack/react-router';
import { useXcodUrl } from '@/hooks/useXcodParam';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ShieldCheck, Loader2, CheckCircle2, User } from 'lucide-react';
import codmBanner from '@/assets/codm-banner.png';
import codmIcon from '@/assets/codm-icon.png';
import codmHeroBanner from '@/assets/codm-hero-main.png.asset.json';
import cpCoin from '@/assets/cp-coin.png';
import cpCoinsStack from '@/assets/cp-coins-new.png';
import paymentNequi from '@/assets/payment-nequi.png';
import paymentYape from '@/assets/payment-yape.png';
import paymentMercadopago from '@/assets/payment-mercadopago.png';
import paymentEfecty from '@/assets/payment-efecty.svg';
import paymentBancolombia from '@/assets/payment-bancolombia.png';
import paymentPaypal from '@/assets/payment-paypal.png';
import paymentPse from '@/assets/payment-pse.png';
import { useImagePreloader, preloadNextPageImages } from '@/hooks/useImagePreloader';
import { usePageTracking } from '@/hooks/usePageTracking';

// All images for this page + next page (Recharge)
const pageImages = [
  codmBanner,
  codmIcon,
  codmHeroBanner.url,
  cpCoin,
];

const nextPageImages = [
  cpCoinsStack,
  paymentNequi,
  paymentYape,
  paymentMercadopago,
  paymentEfecty,
  paymentBancolombia,
  paymentPaypal,
  paymentPse,
];

const Identificar = () => {
  const [playerId, setPlayerId] = useState('');
  const [modalStep, setModalStep] = useState<'idle' | 'searching' | 'found'>('idle');
  const navigate = useNavigate();
  const router = useRouter();
  const { buildUrl } = useXcodUrl();
  const { isLoading, isReady } = useImagePreloader(pageImages, true);
  usePageTracking('identify');

  // Preload next page images when this page is ready
  if (isReady) {
    preloadNextPageImages(nextPageImages);
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!playerId.trim()) return;
    localStorage.setItem('codm_player_id', playerId);
    setModalStep('searching');

    // Pré-carrega a rota /recharge enquanto mostra o modal
    router.preloadRoute({ to: '/recharge' }).catch(() => {});
    preloadNextPageImages(nextPageImages);

    setTimeout(() => {
      setModalStep('found');
      setTimeout(() => {
        window.location.href = buildUrl('/recharge');
      }, 1400);
    }, 2200);
  };

  if (isLoading) {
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
      {/* Header */}
      <header className="bg-[#111] border-b border-gray-800 py-3 px-4">
        <div className="max-w-2xl mx-auto flex items-center gap-2">
          <span className="text-white font-bold text-sm tracking-wide">CALL OF DUTY</span>
          <span className="text-gray-500">|</span>
          <span className="text-gray-400 text-sm">WEB STORE</span>
        </div>
      </header>

      <div className="flex-1 w-full max-w-2xl mx-auto px-4 py-6">
        {/* Hero Banner COD Mobile */}
        <div className="relative rounded-xl overflow-hidden mb-8">
          <img 
            src={codmHeroBanner.url} 
            alt="Call of Duty Mobile" 
            className="w-full h-auto object-cover"
          />
        </div>

        {/* Game Selection Label */}
        <p className="text-gray-400 text-sm mb-3 italic">Selección de Juego</p>
        
        {/* Game Selection Chip */}
        <div className="inline-flex items-center gap-2 bg-[#1a1a1a] border border-primary rounded-full px-4 py-2 mb-4">
          <img src={codmIcon} alt="COD Mobile" className="w-6 h-6 rounded" />
          <span className="text-white font-medium text-sm">Call of Duty Mobile</span>
        </div>

        {/* Game Banner */}
        <div className="relative rounded-xl overflow-hidden mb-8">
          <img 
            src={codmBanner} 
            alt="Call of Duty Mobile - Garena" 
            className="w-full h-auto object-cover"
          />
        </div>

        {/* ID Form Section */}
        <div className="bg-[#141414] border border-gray-800 rounded-xl p-6 mb-6">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-7 h-7 rounded-full bg-primary flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-sm">1</span>
            </div>
            <h2 className="text-white font-semibold text-lg">Ingresar</h2>
          </div>
          
          <form onSubmit={handleSubmit}>
            <div className="mb-5">
              <label className="text-gray-300 text-sm mb-2 block">ID de jugador</label>
              <Input
                type="text"
                placeholder="Introduce el ID del jugador."
                value={playerId}
                onChange={(e) => setPlayerId(e.target.value)}
                className="bg-[#0a0a0a] border-gray-700 text-white placeholder:text-gray-500 rounded-lg h-12"
              />
            </div>

            <Button 
              type="submit" 
              className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold py-6 rounded-lg text-base"
              disabled={!playerId.trim()}
            >
              Iniciar
            </Button>
          </form>
        </div>

        {/* Info Card */}
        <div className="bg-[#141414] border border-gray-800 rounded-xl p-5 flex items-start gap-4">
          <div className="w-14 h-14 flex-shrink-0">
            <img src={cpCoin} alt="CP Coin" className="w-full h-full object-contain" />
          </div>
          <div>
            <p className="text-gray-300 text-sm">
              ¡Inicia sesión con tu ID para ver las recargas disponibles y canjear tu bono!
            </p>
            <p className="text-primary text-sm font-semibold mt-1">
              ¡Recarga de aniversario desbloqueada con hasta un 70% de descuento + 20% de bonificación!
            </p>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-[#111] border-t border-gray-800 py-4 px-4 mt-auto">
        <div className="max-w-2xl mx-auto text-center">
          <p className="text-gray-500 text-xs mb-2">© Activision. Todos los derechos reservados.</p>
          <div className="flex items-center justify-center gap-4 text-xs flex-wrap">
            <a href="#" className="text-gray-500 hover:text-gray-300 transition-colors">Preguntas frecuentes</a>
            <a href="#" className="text-gray-500 hover:text-gray-300 transition-colors">Términos y condiciones</a>
            <a href="#" className="text-gray-500 hover:text-gray-300 transition-colors">Política de privacidad</a>
          </div>
        </div>
      </footer>

      {/* Modal de identificación */}
      {modalStep !== 'idle' && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-[#141414] border border-gray-800 rounded-2xl max-w-sm w-full p-8 text-center shadow-2xl">
            {modalStep === 'searching' ? (
              <>
                <div className="relative w-20 h-20 mx-auto mb-5">
                  <div className="absolute inset-0 rounded-full border-4 border-primary/20" />
                  <div className="absolute inset-0 rounded-full border-4 border-primary border-t-transparent animate-spin" />
                  <User className="absolute inset-0 m-auto w-8 h-8 text-primary" />
                </div>
                <h3 className="text-white font-bold text-lg mb-2">Buscando jugador...</h3>
                <p className="text-gray-400 text-sm">Conectando con los servidores de Call of Duty Mobile</p>
                <p className="text-gray-500 text-xs mt-3">ID: {playerId}</p>
              </>
            ) : (
              <>
                <div className="w-20 h-20 mx-auto mb-5 rounded-full bg-green-500/15 flex items-center justify-center">
                  <CheckCircle2 className="w-12 h-12 text-green-500" strokeWidth={2.5} />
                </div>
                <h3 className="text-white font-bold text-lg mb-2">¡Jugador identificado!</h3>
                <p className="text-gray-400 text-sm">Redirigiendo a las recargas disponibles...</p>
                <p className="text-primary text-xs font-semibold mt-3">ID: {playerId}</p>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Identificar;
