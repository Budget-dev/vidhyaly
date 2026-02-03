import { LoadingTextAnimation } from '@/components/ui/loading-text-animation';

export function LoadingAnimation() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[400px]">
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
