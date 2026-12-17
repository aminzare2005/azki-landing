/**
 * Adapted from VibeFarsi `gradient-mesh` background component.
 * Three soft, blurred blue and purple gradient orbs drifting slowly across the hero canvas.
 */
export default function GradientMeshBackground() {
  return (
    <div aria-hidden="true" className="gradient-mesh-bg">
      <span className="mesh-orb mesh-orb-blue" />
      <span className="mesh-orb mesh-orb-purple" />
      <span className="mesh-orb mesh-orb-cyan" />
      <span className="mesh-dots" />
    </div>
  );
}
