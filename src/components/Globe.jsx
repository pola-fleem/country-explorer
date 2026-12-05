import { useCallback, useEffect, useRef } from "react";
import gsap from "gsap";
import { geoContains, geoDistance, geoGraticule10, geoOrthographic, geoPath } from "d3-geo";
import { feature, mesh } from "topojson-client";
import world from "world-atlas/countries-110m.json";
import { prefersReduced } from "../lib/motion.js";

const LAND = feature(world, world.objects.countries).features;
const BORDERS = mesh(world, world.objects.countries, (firstFeature, secondFeature) => firstFeature !== secondFeature);
const GRATICULE = geoGraticule10();
const BYID = new Map(LAND.map((feature) => [String(feature.id).padStart(3, "0"), feature]));
export const hasCountryGeometry = (id) => BYID.has(String(id).padStart(3, "0"));

let last = { lon: 25, lat: 20 };
const clampLat = (latitude) => Math.max(-75, Math.min(75, latitude));

export function render(context, size, rotation, highlightId, marker, countryColors = {}) {
  const globeRadius = size / 2 - 3;
  const projection = geoOrthographic().translate([size / 2, size / 2]).scale(globeRadius).clipAngle(90).rotate([-rotation.lon, -rotation.lat]);
  const drawPath = geoPath(projection, context);
  context.clearRect(0, 0, size, size);

  const sea = context.createRadialGradient(size * 0.38, size * 0.32, size * 0.05, size / 2, size / 2, globeRadius * 1.05);
  sea.addColorStop(0, "#17485a");
  sea.addColorStop(1, "#08202a");
  context.beginPath(); drawPath({ type: "Sphere" }); context.fillStyle = sea; context.fill();

  context.beginPath(); drawPath(GRATICULE); context.strokeStyle = "rgba(255,255,255,0.09)"; context.lineWidth = 0.6; context.stroke();

  context.beginPath(); LAND.forEach((feature) => drawPath(feature)); context.fillStyle = "#6c9ea0"; context.fill();

  const highlightedFeature = highlightId ? BYID.get(String(highlightId).padStart(3, "0")) : null;
  if (highlightedFeature) { context.beginPath(); drawPath(highlightedFeature); context.fillStyle = "#f2a51d"; context.fill(); }

  for (const [countryId, color] of Object.entries(countryColors)) {
    const countryFeature = BYID.get(String(countryId).padStart(3, "0"));
    if (countryFeature) { context.beginPath(); drawPath(countryFeature); context.fillStyle = color; context.fill(); }
  }

  context.beginPath(); drawPath(BORDERS); context.strokeStyle = "rgba(8,32,42,0.85)"; context.lineWidth = 0.5; context.stroke();
  context.beginPath(); drawPath({ type: "Sphere" }); context.strokeStyle = "rgba(255,255,255,0.28)"; context.lineWidth = 1; context.stroke();

  if (marker && geoDistance(marker, [rotation.lon, rotation.lat]) < Math.PI / 2 - 0.02) {
    const [markerX, markerY] = projection(marker);
    context.beginPath(); context.arc(markerX, markerY, 9, 0, Math.PI * 2); context.strokeStyle = "rgba(255,255,255,0.65)"; context.lineWidth = 1.5; context.stroke();
    context.beginPath(); context.arc(markerX, markerY, 4, 0, Math.PI * 2); context.fillStyle = "#fff"; context.fill();
    context.strokeStyle = "#08202a"; context.lineWidth = 1.5; context.stroke();
  }
}


export default function Globe({ focus, highlight, marker, label, interactive = true, idleSpin = true, className = "", onCountryClick, countryColors }) {
  const box = useRef(null);
  const canvas = useRef(null);
  const drawFrame = useRef(0);
  const globeState = useRef({ ...last, size: 0, dpr: 1, dragging: false });
  const props = useRef({});
  props.current = { highlight, marker, onCountryClick, countryColors };

  const draw = useCallback(() => {
    const canvasElement = canvas.current;
    const currentGlobe = globeState.current;
    if (!canvasElement || !currentGlobe.size) return;
    const context = canvasElement.getContext("2d");
    context.setTransform(currentGlobe.dpr, 0, 0, currentGlobe.dpr, 0, 0);
    render(context, currentGlobe.size, currentGlobe, props.current.highlight, props.current.marker, props.current.countryColors);
  }, []);

  const scheduleDraw = useCallback(() => {
    if (drawFrame.current) return;
    drawFrame.current = requestAnimationFrame(() => {
      drawFrame.current = 0;
      draw();
    });
  }, [draw]);

  useEffect(() => {
    const container = box.current;
    const resizeObserver = new ResizeObserver(([entry]) => {
      const size = Math.round(entry.contentRect.width);
      if (!size) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      globeState.current.size = size; globeState.current.dpr = dpr;
      canvas.current.width = size * dpr; canvas.current.height = size * dpr;
      draw();
    });
    resizeObserver.observe(container);
    return () => {
      resizeObserver.disconnect();
      if (drawFrame.current) cancelAnimationFrame(drawFrame.current);
      drawFrame.current = 0;
    };
  }, [draw]);

  useEffect(() => {
    if (!focus) return undefined;
    const currentGlobe = globeState.current;
    const toLon = currentGlobe.lon + ((((focus.lon - currentGlobe.lon) % 360) + 540) % 360 - 180);
    const tween = gsap.to(currentGlobe, {
      lon: toLon, lat: clampLat(focus.lat), duration: prefersReduced() ? 0 : 1.4, ease: "power3.inOut", overwrite: true,
      onUpdate: () => { last = { lon: currentGlobe.lon, lat: currentGlobe.lat }; draw(); },
      onComplete: () => { last = { lon: currentGlobe.lon, lat: currentGlobe.lat }; draw(); },
    });
    return () => tween.kill();
  }, [focus?.lon, focus?.lat, draw]);

  useEffect(() => { draw(); }, [highlight, marker?.[0], marker?.[1], countryColors, draw]);

  useEffect(() => {
    if (focus || !idleSpin || prefersReduced()) return undefined;
    const currentGlobe = globeState.current;
    const tick = (_time, deltaTime) => {
      if (currentGlobe.dragging || document.hidden) return;
      currentGlobe.lon += (deltaTime / 1000) * 5;
      last = { lon: currentGlobe.lon, lat: currentGlobe.lat };
      draw();
    };
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, [focus, idleSpin, draw]);

  const drag = useRef(null);
  const down = (pointerEvent) => {
    if (!interactive) return;
    drag.current = { x: pointerEvent.clientX, y: pointerEvent.clientY, startX: pointerEvent.clientX, startY: pointerEvent.clientY, moved: false };
    globeState.current.dragging = true;
    gsap.killTweensOf(globeState.current);
    pointerEvent.currentTarget.setPointerCapture(pointerEvent.pointerId);
  };
  const move = (pointerEvent) => {
    const gesture = drag.current;
    if (!gesture) return;
    const currentGlobe = globeState.current;
    if (Math.hypot(pointerEvent.clientX - gesture.startX, pointerEvent.clientY - gesture.startY) > 7) gesture.moved = true;
    currentGlobe.lon -= (pointerEvent.clientX - gesture.x) * 0.35;
    currentGlobe.lat = clampLat(currentGlobe.lat + (pointerEvent.clientY - gesture.y) * 0.35);
    gesture.x = pointerEvent.clientX;
    gesture.y = pointerEvent.clientY;
    last = { lon: currentGlobe.lon, lat: currentGlobe.lat };
    scheduleDraw();
  };
  const up = (pointerEvent) => {
    const gesture = drag.current;
    drag.current = null;
    globeState.current.dragging = false;
    if (!gesture) return;
    if (drawFrame.current) cancelAnimationFrame(drawFrame.current);
    drawFrame.current = 0;
    draw();
    if (gesture.moved || !props.current.onCountryClick || !globeState.current.size) return;
    const rect = canvas.current.getBoundingClientRect();
    const pointX = (pointerEvent.clientX - rect.left) * globeState.current.size / rect.width;
    const pointY = (pointerEvent.clientY - rect.top) * globeState.current.size / rect.height;
    const globeRadius = globeState.current.size / 2 - 3;
    if (Math.hypot(pointX - globeState.current.size / 2, pointY - globeState.current.size / 2) > globeRadius) return;
    const point = geoOrthographic().translate([globeState.current.size / 2, globeState.current.size / 2]).scale(globeRadius).clipAngle(90).rotate([-globeState.current.lon, -globeState.current.lat]).invert([pointX, pointY]);
    if (!point) return;
    const country = LAND.find((feature) => geoContains(feature, point));
    if (country) props.current.onCountryClick(String(country.id).padStart(3, "0"));
  };

  return (
    <div ref={box} className={className} style={{ aspectRatio: "1 / 1", filter: "drop-shadow(0 18px 24px rgba(12,42,51,0.28))" }}>
      <canvas
        ref={canvas}
        role="img"
        aria-label={label || "Globe"}
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
        className={`h-full w-full ${interactive ? "cursor-grab active:cursor-grabbing" : ""}`}
        style={{ touchAction: interactive ? "none" : "pan-y", display: "block" }}
      />
    </div>
  );
}
