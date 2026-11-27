import { useRef, type CSSProperties } from 'react';
function Block({ x = 0, y = 0, z = 0, w = 280, d = 220, h = 12, tone = '' }) {
  return <div className={`ml-block ${tone}`} style={{ '--w': `${w}px`, '--d': `${d}px`, '--h': `${h}px`, transform: `translate3d(${x}px, ${y}px, ${z}px)` } as CSSProperties}><i className="ml-face-top" /><i className="ml-face-bottom" /><i className="ml-face-front" /><i className="ml-face-back" /><i className="ml-face-left" /><i className="ml-face-right" /></div>;
}
export default function Architecture() {
  const scene = useRef<HTMLDivElement>(null);
  const gap = 66;
  const rotation = -32;
  return <div className="ml-architecture" onPointerMove={e => {
    if (e.pointerType === 'touch' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    scene.current?.style.setProperty('--turn', `${rotation + ((e.clientX - rect.left) / rect.width - 0.5) * 16}deg`);
    scene.current?.style.setProperty('--tilt', `${62 + ((e.clientY - rect.top) / rect.height - 0.5) * 8}deg`);
  }} onPointerLeave={() => { scene.current?.style.setProperty('--turn', `${rotation}deg`); scene.current?.style.setProperty('--tilt', '62deg'); }}>
    
    <div className="ml-model-stage" role="img" aria-label="Architectural study of a concrete building with steel columns and an open grid roof"><div className="ml-model-scene" ref={scene} style={{ '--turn': `${rotation}deg` } as CSSProperties}>
      <div className="ml-ground" /><div className="ml-model-shadow" /><Block x={-35} y={-30} w={350} d={280} h={15} tone="ml-foundation" />
      {[0, 1, 2].map(level => <div className="ml-model-level" key={level} style={{ transform: `translateZ(${15 + level * gap}px)`, transitionDelay: `${level * 45}ms` }}>
        <Block h={13} tone="ml-slab" />
        {[15, 132, 250].flatMap(x => [16, 190].map(y => <Block key={`${x}-${y}`} x={x} y={y} z={13} w={11} d={11} h={53} tone="ml-column" />))}
        {level === 0 && <><Block x={25} y={40} z={13} w={72} d={105} h={51} tone="ml-wall" />{Array.from({ length: 6 }, (_, i) => <Block key={i} x={170} y={48 + i * 19} z={13} w={46} d={19} h={8 + i * 8} tone="ml-stair" />)}</>}
        {level === 1 && <><Block x={17} y={16} z={13} w={9} d={185} h={47} tone="ml-wall" /><Block x={26} y={16} z={13} w={100} d={9} h={47} tone="ml-wall" /></>}
        {level === 2 && <Block x={15} y={16} z={13} w={250} d={8} h={47} tone="ml-wall" />}
      </div>)}
      <div className="ml-model-level ml-roof" style={{ transform: `translateZ(${15 + gap * 3}px)`, transitionDelay: '135ms' }}>{Array.from({ length: 10 }, (_, i) => <Block key={`a${i}`} x={i * 30} w={4} d={220} h={5} tone="ml-column" />)}{Array.from({ length: 8 }, (_, i) => <Block key={`b${i}`} y={i * 31} w={274} d={4} h={5} tone="ml-column" />)}</div>
    </div></div>
    <div className="ml-model-annotation ml-annotation-one"><span>STEEL</span><i /><b /></div><div className="ml-model-annotation ml-annotation-two"><b /><i /><span>CONCRETE</span></div>
  </div>;
}
