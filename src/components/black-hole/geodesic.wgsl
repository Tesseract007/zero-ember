// Shared Schwarzschild-like ray integration used by the bake and refinement passes.

export const HORIZON: f32 = 1.0;

export const ISCO: f32 = 3.0;

export const MAX_STEPS: i32 = 512;

export struct TraceResult {
  hit1Plane: vec2f,
  hit1Direction: vec2f,
  hit2Plane: vec2f,
  hit2Direction: vec2f,
  hitCount: i32,
  swallowed: f32,
  escaped: f32,

  finalVelocity: vec3f,
}

export struct CameraRay {
  position: vec3f,
  velocity: vec3f,
}

export fn escapeRadiusFor(orbitRadius: f32) -> f32 {
  return max(60.0, orbitRadius + 8.0);
}

export fn encodeDirection(direction: vec3f) -> vec2f {
  return vec2f(direction.y, atan2(direction.z, direction.x));
}

// The disk is oblique to the observer's orbit axes. Horizontal orbit therefore
// changes both its apparent inclination and its near/far-side projection.
fn diskFrame(v: vec3f) -> vec3f {
  let tilt = 0.55;
  return vec3f(cos(tilt) * v.x - sin(tilt) * v.y,
    sin(tilt) * v.x + cos(tilt) * v.y, v.z);
}

export fn cameraRay(
  uv: vec2f,
  resolution: vec2f,
  yaw: f32,
  pitch: f32,
  orbitRadius: f32,
  fov: f32,
  centerX: f32,
  centerY: f32,
  roll: f32,
) -> CameraRay {
  let aspect = resolution.x / max(resolution.y, 1.0);
  let ndc = vec2f(uv.x * 2.0 - 1.0, 1.0 - uv.y * 2.0);
  let screenPlane = (ndc - vec2f(centerX, centerY)) * vec2f(aspect, 1.0);
  let cosine = cos(roll);
  let sine = sin(roll);
  let screen = vec2f(
    screenPlane.x * cosine - screenPlane.y * sine,
    screenPlane.x * sine + screenPlane.y * cosine,
  );

  let clampedPitch = clamp(pitch, -1.319, 1.319);
  let cameraPosition = vec3f(
    sin(yaw) * cos(clampedPitch) * orbitRadius,
    sin(clampedPitch) * orbitRadius,
    cos(yaw) * cos(clampedPitch) * orbitRadius,
  );
  let forward = normalize(vec3f(0.0) - cameraPosition);
  let right = normalize(cross(forward, vec3f(0.0, 1.0, 0.0)));
  let up = cross(right, forward);

  var ray: CameraRay;
  ray.position = diskFrame(cameraPosition);
  ray.velocity = diskFrame(normalize(forward * fov + right * screen.x + up * screen.y));
  return ray;
}

// Schwarzschild null geodesic in its invariant orbital plane. Integrating
// u = 1/r over angle avoids hundreds of 3D vector steps per camera update.
fn acceleration(u: f32) -> f32 { return 1.5 * u * u - u; }

export fn traceRay(cameraPosition: vec3f, initialVelocity: vec3f, diskOuter: f32, escapeRadius: f32) -> TraceResult {
  let cameraRadius = length(cameraPosition);
  let radial = cameraPosition / cameraRadius;
  let along = dot(initialVelocity, radial);
  let sideways = initialVelocity - along * radial;
  let sine = length(sideways);
  var result: TraceResult;
  if (sine < 0.00001) {
    result.swallowed = 1.0;
    return result;
  }
  let tangent = sideways / sine;
  let impact = cameraRadius * sine / sqrt(1.0 - HORIZON / cameraRadius);
  var u = 1.0 / cameraRadius;
  var du = sqrt(max(1.0 / (impact * impact) - u * u + u * u * u, 0.0));
  du *= select(1.0, -1.0, along > 0.0);
  var phi = 0.0;
  var nextCrossing = atan2(-radial.y, tangent.y);
  if (nextCrossing <= 0.000001) { nextCrossing += 3.14159265359; }
  let h = 0.035;
  for (var stepIndex = 0; stepIndex < MAX_STEPS; stepIndex++) {
    let oldU = u;
    let oldDu = du;
    // Fourth-order integration keeps the turning point and critical rays stable.
    let k1u = du;
    let k1v = acceleration(u);
    let k2u = du + 0.5 * h * k1v;
    let k2v = acceleration(u + 0.5 * h * k1u);
    let k3u = du + 0.5 * h * k2v;
    let k3v = acceleration(u + 0.5 * h * k2u);
    let k4u = du + h * k3v;
    let k4v = acceleration(u + h * k3u);
    u += h * (k1u + 2.0 * k2u + 2.0 * k3u + k4u) / 6.0;
    du += h * (k1v + 2.0 * k2v + 2.0 * k3v + k4v) / 6.0;
    if (phi + h >= nextCrossing && result.hitCount < 2) {
      let t = clamp((nextCrossing - phi) / h, 0.0, 1.0);
      // Hermite interpolation at the exact plane crossing avoids step-sized seams.
      let t2 = t * t;
      let t3 = t2 * t;
      let hitU = (2.0*t3-3.0*t2+1.0)*oldU + (t3-2.0*t2+t)*h*oldDu
        + (-2.0*t3+3.0*t2)*u + (t3-t2)*h*du;
      let radius = 1.0 / max(hitU, 0.00001);
      if (radius >= ISCO && radius <= diskOuter && hitU > 0.0) {
        let er = cos(nextCrossing) * radial + sin(nextCrossing) * tangent;
        let et = -sin(nextCrossing) * radial + cos(nextCrossing) * tangent;
        let direction = encodeDirection(normalize(-mix(oldDu, du, t) * er + hitU * et));
        if (result.hitCount == 0) {
          result.hit1Plane = (radius * er).xz;
          result.hit1Direction = direction;
        } else {
          result.hit2Plane = (radius * er).xz;
          result.hit2Direction = direction;
        }
        result.hitCount += 1;
      }
      nextCrossing += 3.14159265359;
    }
    phi += h;
    if (u >= 1.0 / HORIZON) { result.swallowed = 1.0; break; }
    if (u <= 0.0 && du < 0.0) {
      // Interpolate to infinity, not an arbitrary far sphere.
      let exitPhi = phi - h + h * oldU / max(oldU - u, 0.000001);
      result.finalVelocity = cos(exitPhi) * radial + sin(exitPhi) * tangent;
      result.escaped = 1.0;
      break;
    }
  }
  return result;
}
