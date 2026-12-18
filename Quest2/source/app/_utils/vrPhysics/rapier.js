/*------------------------------------------------------------------
  Rapier physics layer  (replaces the BVH raycast / capsule code)

  What it replaces
    - CapsuleCollide / MoveCollide / WallCollision  -> character controller (slide + auto-step)
    - the 5-probe ground rays + head ray + NearMeshes + refreshNearby  -> Rapier broad-phase
    - three-mesh-bvh (computeBoundsTree on every mesh)  -> static trimesh colliders

  How it works
    - every static mesh (land, chairs, doors, props) becomes a trimesh collider baked in WORLD space
    - "hide it to open it" still works: a collider is enabled only while its whole parent chain is
      visible (and it is not suppressed), exactly like the old visible check in CapsuleCollide
    - the player is ONE capsule collider driven by a KinematicCharacterController
    - NPCs have no collider: they only need the ground height, so they use a single Rapier ray

  Everything runs on the CPU, no WebGL / rendering work is touched here.
------------------------------------------------------------------*/

/* set to true if some wall / fence looks invisible from one side after the change
   (the old code forced DoubleSide on every material only because three.js raycasts ignore back faces) */
export const FORCE_DOUBLE_SIDE = false;

let RAPIER = null;

export const loadRapier = async () => {
  if (RAPIER) return RAPIER;
  const mod = await import('@dimforge/rapier3d-compat');
  const R = mod.default ?? mod;
  await R.init();
  RAPIER = R;
  return R;
};

const SLOPE_CLIMB = (50 * Math.PI) / 180;
const SLOPE_SLIDE = (60 * Math.PI) / 180;

/*------------------------------------------------------------------
  createPhysics
    THREE : window.AFRAME.THREE
    R     : the module returned by loadRapier()
    cfg   : radius  - body radius (a doorway must be wider than 2 * radius)
            height  - head height above the feet
            stepUp  - highest ledge / stair step the player walks onto
            snap    - distance the player is glued down to the ground (stairs / slopes going down)
------------------------------------------------------------------*/
export const createPhysics = (THREE, R, { radius = 0.25, height = 1.7, stepUp = 0.45, snap = 0.4 } = {}) => {
  const world = new R.World({ x: 0, y: 0, z: 0 });
  const entries = new Set();
  let dirty = false;

  const _v = new THREE.Vector3();
  const _p = { x: 0, y: 0, z: 0 };
  const _d = { x: 0, y: 0, z: 0 };

  const chainVisible = (o) => {
    for (; o; o = o.parent) if (!o.visible) return false;
    return true;
  };

  /* one mesh -> triangle soup in world space (scale / rotation of the node are baked in) */
  const trimeshDesc = (mesh, fixEdges) => {
    const pos = mesh.geometry?.attributes?.position;
    if (!pos || pos.count < 3) return null;

    const verts = new Float32Array(pos.count * 3);
    for (let i = 0; i < pos.count; i++) {
      _v.fromBufferAttribute(pos, i).applyMatrix4(mesh.matrixWorld);
      verts[i * 3] = _v.x;
      verts[i * 3 + 1] = _v.y;
      verts[i * 3 + 2] = _v.z;
    }

    const index = mesh.geometry.index;
    let indices;
    if (index) {
      indices = Uint32Array.from(index.array);
    } else {
      indices = new Uint32Array(pos.count);
      for (let i = 0; i < pos.count; i++) indices[i] = i;
    }
    const whole = indices.length - (indices.length % 3);
    if (whole < 3) return null;
    if (whole !== indices.length) indices = indices.subarray(0, whole);

    const flags = fixEdges ? R.TriMeshFlags?.FIX_INTERNAL_EDGES : undefined;
    return flags !== undefined ? R.ColliderDesc.trimesh(verts, indices, flags) : R.ColliderDesc.trimesh(verts, indices);
  };

  /*  addStatic(root) - every mesh under `root` becomes a static collider.
      returns { suppress(bool), remove() }
        suppress(true)  : switch the collider off while the object stays visible (an animated door that is open)
        remove()        : delete the colliders for good (a picked-up item)                                   */
  const addStatic = (root, { fixEdges = false } = {}) => {
    root.updateMatrixWorld(true);
    const entry = { root, colliders: [], enabled: true, suppressed: false };

    root.traverse((o) => {
      if (!o.isMesh || o.isSkinnedMesh) return;
      const desc = trimeshDesc(o, fixEdges);
      if (desc) entry.colliders.push(world.createCollider(desc));
    });

    entries.add(entry);
    dirty = true;

    return {
      suppress: (v) => {
        entry.suppressed = !!v;
      },
      remove: () => {
        if (!entries.delete(entry)) return;
        entry.colliders.forEach((c) => world.removeCollider(c, false));
        entry.colliders.length = 0;
        dirty = true;
      },
    };
  };

  const addBox = (root, box) => {
    const c = box.getCenter(new THREE.Vector3());
    const s = box.getSize(new THREE.Vector3());
    const entry = {
      root,
      colliders: [world.createCollider(R.ColliderDesc.cuboid(s.x / 2, s.y / 2, s.z / 2).setTranslation(c.x, c.y, c.z))],
      enabled: true,
      suppressed: false,
    };
    entries.add(entry);
    dirty = true;

    return {
      suppress: (v) => { entry.suppressed = !!v; },
      remove: () => {
        if (!entries.delete(entry)) return;
        entry.colliders.forEach((col) => world.removeCollider(col, false));
        entry.colliders.length = 0;
        dirty = true;
      },
    };
  };

  /* ---------- player: one capsule + a kinematic character controller ---------- */
  const half = Math.max(height / 2 - radius, 0.01);
  const centerY = height / 2;
  const collider = world.createCollider(R.ColliderDesc.capsule(half, radius));

  const cc = world.createCharacterController(0.01);
  cc.setUp({ x: 0, y: 1, z: 0 });
  cc.setSlideEnabled(true);
  cc.enableAutostep(stepUp, 0.1, false);
  cc.setMaxSlopeClimbAngle(SLOPE_CLIMB);
  cc.setMinSlopeSlideAngle(SLOPE_SLIDE);

  const place = (pos) => {
    _p.x = pos.x;
    _p.y = pos.y + centerY;
    _p.z = pos.z;
    collider.setTranslation(_p);
  };

  /*  fall  - gravity + jump + ground snap  (replaces the ground rays + GravityAndWithJump for the player)
      pos : the FEET position (object3D.position), changed in place
      phys: { vy, onGround }                                                                              */
  const fall = (pos, phys, dt, gravity) => {
    phys.vy -= gravity * dt;
    const dy = phys.vy * dt;

    if (phys.onGround && dy <= 0) cc.enableSnapToGround(snap);
    else cc.disableSnapToGround();

    place(pos);
    _d.x = 0;
    _d.y = dy;
    _d.z = 0;
    cc.computeColliderMovement(collider, _d);
    const m = cc.computedMovement();
    pos.x += m.x;
    pos.y += m.y;
    pos.z += m.z;

    const grounded = cc.computedGrounded() && dy <= 0;
    if (grounded) phys.vy = 0;
    else if (dy > 0 && m.y < dy - 1e-4) phys.vy = 0; // head hit a ceiling
    phys.onGround = grounded;
  };

  /*  move  - walls + stairs  (replaces MoveCollide)
      mx / mz : wanted displacement this frame (already multiplied by speed * dt)
      returns : true if something blocked the move                                                        */
  const move = (pos, mx, mz) => {
    cc.disableSnapToGround();
    place(pos);
    _d.x = mx;
    _d.y = 0;
    _d.z = mz;
    cc.computeColliderMovement(collider, _d);
    const m = cc.computedMovement();
    pos.x += m.x;
    pos.y += m.y; // auto-step can lift the player onto a ledge
    pos.z += m.z;
    return Math.abs(m.x - mx) + Math.abs(m.z - mz) > 1e-4;
  };

  /* ---------- ground height for anything without a collider (NPCs, the escape cutscene) ---------- */
  const ray = new R.Ray({ x: 0, y: 0, z: 0 }, { x: 0, y: -1, z: 0 });

  /* highest surface under (x, z) that starts below `y` within `far` metres, or null */
  const groundY = (x, y, z, far) => {
    ray.origin.x = x;
    ray.origin.y = y;
    ray.origin.z = z;
    const hit = world.castRay(ray, far, false, undefined, undefined, collider);
    if (!hit) return null;
    return y - (hit.timeOfImpact ?? hit.toi);
  };

  /* distance to the first wall / solid along ONE horizontal ray (x/z plane) from (x, y, z) in direction (dx, dz), or Infinity if nothing within `far` */
  const wallRay = new R.Ray({ x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 });
  const wallDist = (x, y, z, dx, dz, far) => {
    wallRay.origin.x = x;
    wallRay.origin.y = y;
    wallRay.origin.z = z;
    wallRay.dir.x = dx;
    wallRay.dir.z = dz;
    const hit = world.castRay(wallRay, far, false, undefined, undefined, collider);
    return hit ? (hit.timeOfImpact ?? hit.toi) : Infinity;
  };

  /*  update - call ONCE per frame before any query:
      turns colliders on / off when their object was shown / hidden, then refreshes the broad-phase
      only if something changed (the world has no moving bodies, so step() is almost free)           */
  const update = () => {
    entries.forEach((e) => {
      const want = !e.suppressed && chainVisible(e.root);
      if (want === e.enabled) return;
      e.enabled = want;
      e.colliders.forEach((c) => c.setEnabled(want));
      dirty = true;
    });
    if (dirty) {
      dirty = false;
      world.step();
    }
  };

  const dispose = () => {
    entries.clear();
    world.free();
  };

    return { world, addStatic, addBox, update, fall, move, groundY, wallDist, dispose };
};
