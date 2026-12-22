// One flat illustration per kind of survey question (signup.html), also on
// the welcome back, the articles and the industry pages. Drawn by
// scripts/redes-svg.py in AndRho's style: Corporate Memphis in space, no
// background, only the site's palette. Each scene carries an implicit
// message: what rises toward the saucer (AndRho) is safe and grows; paper,
// tangles and the T-rex stay below, under the meteor.
const SCENES = ['orbit', 'crew', 'channels', 'scan', 'beacon', 'paper', 'gauge', 'tangle', 'puzzle', 'target', 'fleet', 'aboard', 'boarding']

export default function SurveyArt({ scene, className = '' }) {
  const name = SCENES.includes(scene) ? scene : 'orbit'
  const [w, h] = name === 'boarding' ? [620, 440] : [480, 400]
  return <img src={`/images/registro/${name}.svg`} alt="" aria-hidden="true" width={w} height={h} draggable="false" className={`object-contain ${className}`} />
}
