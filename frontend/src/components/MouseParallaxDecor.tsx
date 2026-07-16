import { useEffect, useState, useRef } from 'react';

interface Shape {
  id: number;
  type: 'circle' | 'ring' | 'diamond' | 'dot';
  x: number; // 0-1 屏幕横向比例
  y: number; // 0-1 屏幕纵向比例
  size: number;
  speed: number;
  opacity: number;
  rotate?: number;
}

// 左右两侧各 6 个几何图形
function shapesForSide(side: 'left' | 'right'): Shape[] {
  const xBase = 0;
  return [
    { id: 1, type: 'circle', x: xBase, y: 0.12, size: 100, speed: 0.08, opacity: 0.18 },
    { id: 2, type: 'ring', x: xBase, y: 0.28, size: 72, speed: 0.14, opacity: 0.22 },
    { id: 3, type: 'diamond', x: xBase, y: 0.48, size: 44, speed: 0.20, opacity: 0.25, rotate: 15 },
    { id: 4, type: 'circle', x: xBase, y: 0.65, size: 120, speed: 0.06, opacity: 0.15 },
    { id: 5, type: 'dot', x: xBase, y: 0.35, size: 10, speed: 0.25, opacity: 0.45 },
    { id: 6, type: 'diamond', x: xBase, y: 0.80, size: 34, speed: 0.18, opacity: 0.22, rotate: -10 },
    { id: 7, type: 'ring', x: xBase, y: 0.55, size: 52, speed: 0.12, opacity: 0.18 },
    { id: 8, type: 'dot', x: xBase, y: 0.72, size: 7, speed: 0.22, opacity: 0.40 },
  ];
}

export default function MouseParallaxDecor() {
  const [mouse, setMouse] = useState({ x: 0.5, y: 0.5 });
  const targetRef = useRef({ x: 0.5, y: 0.5 });
  const currentRef = useRef({ x: 0.5, y: 0.5 });
  const rafRef = useRef<number>(0);

  const leftShapes = useRef(shapesForSide('left'));
  const rightShapes = useRef(shapesForSide('right'));

  useEffect(() => {
    const handleMove = (e: MouseEvent) => {
      targetRef.current = {
        x: e.clientX / window.innerWidth,
        y: e.clientY / window.innerHeight,
      };
    };

    const animate = () => {
      const c = currentRef.current;
      const t = targetRef.current;
      c.x += (t.x - c.x) * 0.05;
      c.y += (t.y - c.y) * 0.05;
      setMouse({ x: c.x, y: c.y });
      rafRef.current = requestAnimationFrame(animate);
    };

    window.addEventListener('mousemove', handleMove, { passive: true });
    rafRef.current = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('mousemove', handleMove);
      cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const renderShapes = (shapes: Shape[], side: 'left' | 'right') =>
    shapes.map((shape) => {
      const dx = (mouse.x - 0.5) * shape.speed * 400;
      const dy = (mouse.y - 0.5) * shape.speed * 250;

      const baseStyle: React.CSSProperties = {
        position: 'fixed',
        left: side === 'left' ? `${56 + dx}px` : 'auto',
        right: side === 'right' ? `${4 - dx}px` : 'auto',
        top: `calc(${shape.y * 100}% + ${dy}px)`,
        zIndex: 20,
        pointerEvents: 'none' as const,
        transform: shape.rotate
          ? `translate(-50%, -50%) rotate(${shape.rotate + dx * 0.1}deg)`
          : `translate(-50%, -50%)`,
      };

      switch (shape.type) {
        case 'circle':
          return (
            <div
              key={`${side}-${shape.id}`}
              style={{
                ...baseStyle,
                width: shape.size,
                height: shape.size,
                borderRadius: '50%',
                background: `radial-gradient(circle at 40% 40%, rgba(210,155,90,${shape.opacity * 1.8}) 0%, rgba(180,130,70,${shape.opacity * 0.7}) 60%, transparent 100%)`,
              }}
            />
          );

        case 'ring':
          return (
            <div
              key={`${side}-${shape.id}`}
              style={{
                ...baseStyle,
                width: shape.size,
                height: shape.size,
                borderRadius: '50%',
                border: `2px solid rgba(190, 135, 75, ${shape.opacity * 1.5})`,
                background: 'transparent',
              }}
            />
          );

        case 'diamond':
          return (
            <div
              key={`${side}-${shape.id}`}
              style={{
                ...baseStyle,
                width: shape.size,
                height: shape.size,
                background: `rgba(190, 135, 75, ${shape.opacity * 1.0})`,
                transform: baseStyle.transform?.toString().replace('translate(-50%, -50%)', 'translate(-50%, -50%) rotate(45deg)'),
                borderRadius: 4,
              }}
            />
          );

        case 'dot':
          return (
            <div
              key={`${side}-${shape.id}`}
              style={{
                ...baseStyle,
                width: shape.size,
                height: shape.size,
                borderRadius: '50%',
                background: `rgba(210, 155, 90, ${shape.opacity * 1.2})`,
              }}
            />
          );

        default:
          return null;
      }
    });

  return (
    <>
      {renderShapes(leftShapes.current, 'left')}
      {renderShapes(rightShapes.current, 'right')}
    </>
  );
}
