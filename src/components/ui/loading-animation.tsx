import { LoadingTextAnimation } from '@/components/ui/loading-text-animation';

export function LoadingAnimation() {
  return (
    <div className="flex flex-col items-center justify-center">
      <div className="modelViewPort">
        <div className="eva">
          <div className="head">
            <div className="eyeChamber">
              <div className="eye" />
              <div className="eye" />
            </div>
          </div>
          <div className="body">
            <div className="hand" />
            <div className="hand" />
            <div className="scannerThing" />
            <div className="scannerOrigin" />
          </div>
        </div>
      </div>
      <LoadingTextAnimation />
    </div>
  );
}
