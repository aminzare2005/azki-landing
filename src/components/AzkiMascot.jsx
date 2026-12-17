import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { Rive, RuntimeLoader } from '@rive-app/canvas';

RuntimeLoader.setWasmUrl('/rive.wasm');

let cachedRivPromise = null;
function getRivBuffer() {
  if (!cachedRivPromise) {
    cachedRivPromise = fetch('/azki-mascot.riv').then((res) => {
      if (!res.ok) throw new Error(`Failed to fetch /azki-mascot.riv: ${res.status}`);
      return res.arrayBuffer();
    });
  }
  return cachedRivPromise;
}

const AzkiMascot = forwardRef(function AzkiMascot(
  { className = '', width = 440, height = 440, onEnter, onLeave, onCelebrate },
  ref
) {
  const canvasRef = useRef(null);
  const inputsRef = useRef({ hovered: null, celebrate: null, lookX: null, lookY: null });
  const callbacksRef = useRef({ onEnter, onLeave, onCelebrate });
  callbacksRef.current = { onEnter, onLeave, onCelebrate };

  useImperativeHandle(ref, () => ({
    celebrate() {
      inputsRef.current.celebrate?.fire();
      callbacksRef.current.onCelebrate?.();
    },
  }));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    let instance = null;
    let disposed = false;

    getRivBuffer()
      .then((buf) => {
        if (disposed) return;
        instance = new Rive({
          buffer: buf.slice(0),
          canvas,
          autoplay: true,
          stateMachine: 'SM',
          onLoad: () => {
            if (disposed || !instance) return;
            instance.resizeDrawingSurfaceToCanvas();
            const inputs = instance.stateMachineInputs('SM');
            if (inputs) {
              inputsRef.current = {
                hovered: inputs.find((i) => i.name === 'hovered') || null,
                celebrate: inputs.find((i) => i.name === 'celebrate') || null,
                lookX: inputs.find((i) => i.name === 'lookX') || null,
                lookY: inputs.find((i) => i.name === 'lookY') || null,
              };
            }
          },
        });
      })
      .catch((err) => {
        console.error(err);
      });

    const handleWindowMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const nx = (e.clientX - cx) / Math.max(window.innerWidth * 0.45, 220);
      const ny = (e.clientY - cy) / Math.max(window.innerHeight * 0.45, 220);
      const { lookX, lookY } = inputsRef.current;
      if (lookX) lookX.value = Math.max(-1, Math.min(1, nx));
      if (lookY) lookY.value = Math.max(-1, Math.min(1, ny));
    };

    const handleDocLeave = () => {
      const { hovered, lookX, lookY } = inputsRef.current;
      if (hovered) hovered.value = false;
      if (lookX) lookX.value = 0;
      if (lookY) lookY.value = 0;
      callbacksRef.current.onLeave?.();
    };

    const handleEnter = () => {
      if (inputsRef.current.hovered) inputsRef.current.hovered.value = true;
      callbacksRef.current.onEnter?.();
    };

    const handleLeave = () => {
      if (inputsRef.current.hovered) inputsRef.current.hovered.value = false;
      callbacksRef.current.onLeave?.();
    };

    const handleMouseDown = () => {
      inputsRef.current.celebrate?.fire();
      callbacksRef.current.onCelebrate?.();
    };

    const handleResize = () => {
      instance?.resizeDrawingSurfaceToCanvas();
    };

    window.addEventListener('mousemove', handleWindowMove, { passive: true });
    window.addEventListener('resize', handleResize);
    document.addEventListener('mouseleave', handleDocLeave);
    canvas.addEventListener('mouseenter', handleEnter);
    canvas.addEventListener('mouseleave', handleLeave);
    canvas.addEventListener('mousedown', handleMouseDown);

    return () => {
      disposed = true;
      window.removeEventListener('mousemove', handleWindowMove);
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('mouseleave', handleDocLeave);
      canvas.removeEventListener('mouseenter', handleEnter);
      canvas.removeEventListener('mouseleave', handleLeave);
      canvas.removeEventListener('mousedown', handleMouseDown);
      instance?.cleanup();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      width={width}
      height={height}
      aria-label="کاراکتر تعاملی ازکی"
    />
  );
});

export default AzkiMascot;
