
import { LoadingTextAnimation } from '@/components/ui/loading-text-animation';

export function LoadingAnimation() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[400px]">
      <style dangerouslySetInnerHTML={{ __html: `
        .robot-viewport {
          perspective: 1000px;
          width: 12rem;
          aspect-ratio: 1;
          border-radius: 50%;
          display: flex;
          justify-content: center;
          align-items: center;
          background: #0A0E27;
          overflow: hidden;
          position: relative;
          box-shadow: 0 0 40px rgba(139, 92, 246, 0.3);
          border: 4px solid rgba(255, 255, 255, 0.1);
        }
        .eva {
          --EVA-ROTATION-DURATION: 4s;
          transform-style: preserve-3d;
          animation: eva-rotate var(--EVA-ROTATION-DURATION) linear infinite alternate;
        }
        .eva-head {
          position: relative;
          width: 4rem;
          height: 3rem;
          border-radius: 48% 53% 45% 55% / 79% 79% 20% 22%;
          background: linear-gradient(to right, white 45%, #94a3b8);
        }
        .eva-eye-chamber {
          width: 3rem;
          height: 1.8rem;
          position: relative;
          left: 50%;
          top: 55%;
          border-radius: 45% 53% 45% 48% / 62% 59% 35% 34%;
          background-color: #0c203c;
          box-shadow: 0px 0px 2px 2px white, inset 0px 0px 0px 2px black;
          transform: translate(-50%, -50%);
        }
        .eva-eye {
          width: 0.8rem;
          height: 1rem;
          position: absolute;
          border-radius: 50%;
          background: repeating-linear-gradient(65deg, #9bdaeb 0px, #9bdaeb 1px, white 2px);
          box-shadow: 0 0 10px #0bdaeb;
        }
        .eva-eye:first-child { left: 8px; top: 20%; transform: rotate(-65deg); }
        .eva-eye:nth-child(2) { right: 8px; top: 20%; transform: rotate(65deg); }
        
        .eva-body {
          width: 4rem;
          height: 5.5rem;
          position: relative;
          margin-top: 0.2rem;
          border-radius: 47% 53% 45% 55% / 12% 9% 90% 88%;
          background: linear-gradient(to right, white 35%, #94a3b8);
        }
        .eva-scanner {
          width: 0;
          height: 0;
          position: absolute;
          left: 60%;
          top: 10%;
          border-top: 120px solid rgba(155, 218, 235, 0.4);
          border-left: 150px solid transparent;
          border-right: 150px solid transparent;
          transform-origin: top left;
          mask: linear-gradient(to right, white, transparent 35%);
          animation: eva-glow 2s ease-in-out infinite;
        }
        @keyframes eva-rotate { from { transform: rotateY(-15deg); } to { transform: rotateY(15deg); } }
        @keyframes eva-glow { 0%, 100% { opacity: 0; transform: rotate(-15deg); } 50% { opacity: 1; transform: rotate(5deg); } }
      ` }} />
      
      <div className="robot-viewport mb-12">
        <div className="eva">
          <div className="eva-head">
            <div className="eva-eye-chamber">
              <div className="eva-eye" />
              <div className="eva-eye" />
            </div>
          </div>
          <div className="eva-body">
            <div className="eva-scanner" />
          </div>
        </div>
      </div>
      
      <div className="mt-8">
        <LoadingTextAnimation />
      </div>
    </div>
  );
}
