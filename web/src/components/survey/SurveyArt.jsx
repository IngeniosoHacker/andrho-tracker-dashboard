// One flat illustration per kind of survey question (signup.html), also on
// the welcome back, the articles and the industry pages. Drawn by
// scripts/redes-svg.py in AndRho's style: Corporate Memphis in space, no
// background, only the site's palette. Each scene carries an implicit
// message: what rises toward the saucer (AndRho) is safe and grows; paper,
// tangles and the T-rex stay below, under the meteor.
// One per screen (signup.jsx, STEP_ART and SCREEN_ART); the older names
// (orbit, puzzle…) still work: they're kept as copies.
const SCENES = new Set([
  'elegir', 'rapida', 'marca', 'logo', 'colores', 'datos', 'personas', 'accesos', 'paquetes', 'complementos', 'cuenta', 'final',
  'sectores', 'tamano', 'como-vendes', 'vencimientos', 'pedidos', 'inventario', 'agenda', 'produccion', 'envios', 'expedientes',
  'tu-negocio', 'no-se-vende', 'sitio-web', 'redes', 'mensajeria', 'administras', 'software', 'satisfaccion', 'por-que',
  'te-frena', 'mejorar', 'modulos', 'esperas', 'presupuesto', 'hasta-donde', 'contacto',
  'orbit', 'crew', 'channels', 'scan', 'beacon', 'paper', 'gauge', 'tangle', 'puzzle', 'target', 'fleet', 'aboard', 'boarding',
])

export default function SurveyArt({ scene, className = '' }) {
  const name = SCENES.has(scene) ? scene : 'sectores'
  const [w, h] = name === 'boarding' || name === 'cuenta' ? [620, 440] : [480, 400]
  return <img src={`/images/registro/${name}.svg`} alt="" aria-hidden="true" width={w} height={h} draggable="false" className={`object-contain ${className}`} />
}
