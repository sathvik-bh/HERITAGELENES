/**
 * HeritageLens — Virtual Museum Room Layout, Minimap & 3D Educational Object Builder
 */
window.HLMuseumRooms = [
  { id: 'lobby', name: 'Entrance Lobby', short: 'Lobby', x: 0, z: 18, color: '#C9A227', desc: 'Grand Sandstone Atrium & Orientation Plinth' },
  { id: 'ancient', name: 'Ancient Indian History', short: 'Ancient India', x: -16, z: 0, color: '#D8C3A5', desc: 'Indus Seals, Mauryan Capitals, Gupta Reliefs & Chola Bronzes' },
  { id: 'karnataka', name: 'Karnataka Heritage', short: 'Karnataka', x: 16, z: 0, color: '#CD7F32', desc: 'Badami Caves, Aihole, Pattadakal, Shravanabelagola & Mysuru' },
  { id: 'hoysala', name: 'Hoysala Art & Architecture', short: 'Hoysala', x: -16, z: -20, color: '#C9A227', desc: 'Belur, Halebidu & Somanathapura Chloritic Schist Masterpieces' },
  { id: 'vijayanagara', name: 'Vijayanagara Empire', short: 'Vijayanagara', x: 16, z: -20, color: '#E2C04D', desc: 'Hampi Stone Chariot, Narasimha, Lotus Mahal & Hazara Rama' },
  { id: 'coins-inscriptions', name: 'Coins & Inscriptions', short: 'Epigraphy', x: 0, z: -36, color: '#B08D57', desc: 'Ashokan Edicts, Halmidi Kannada Stele, Gold Dinars & Manuscripts' }
];

window.HLMuseumBuilder = {
  /**
   * Creates a clearly labeled procedural digital reconstruction mesh for the 3D Artifact Viewer.
   */
  createReconstructionMesh(THREE, modelType) {
    const group = new THREE.Group();
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xc9a227, metalness: 0.72, roughness: 0.28 });
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0xd2b895, roughness: 0.65, metalness: 0.1 });
    const schistMat = new THREE.MeshStandardMaterial({ color: 0x4b4a52, roughness: 0.42, metalness: 0.22 });
    const bronzeMat = new THREE.MeshStandardMaterial({ color: 0x8c5b32, metalness: 0.78, roughness: 0.25 });

    if (modelType === 'coin') {
      const coin = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 0.16, 48), goldMat);
      coin.rotation.x = Math.PI / 2;
      const rim = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.06, 16, 48), goldMat);
      const emblem = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), goldMat);
      emblem.scale.z = 0.25;
      group.add(coin, rim, emblem);
    } else if (modelType === 'pillar' || modelType === 'pillarCapital') {
      const base = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.28, 1.4), stoneMat);
      base.position.y = -1.2;
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.52, 1.6, 24), schistMat);
      shaft.position.y = -0.25;
      const ring1 = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.08, 12, 28), schistMat);
      ring1.rotation.x = Math.PI / 2;
      ring1.position.y = 0.2;
      const lotus = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.45, 0.45, 16), goldMat);
      lotus.position.y = 0.75;
      const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(0.52, 0), goldMat);
      crown.position.y = 1.3;
      group.add(base, shaft, ring1, lotus, crown);
    } else if (modelType === 'temple' || modelType === 'pavilion' || modelType === 'chariot') {
      const plinth = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.65, 0.3, 12), stoneMat);
      plinth.position.y = -0.95;
      group.add(plinth);
      for (let i = 0; i < 4; i++) {
        const tier = new THREE.Mesh(
          new THREE.CylinderGeometry(1.1 - i * 0.22, 1.25 - i * 0.22, 0.38, modelType === 'temple' ? 12 : 4),
          i % 2 === 0 ? stoneMat : schistMat
        );
        tier.position.y = -0.58 + i * 0.4;
        group.add(tier);
      }
      const finial = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.55, 16), goldMat);
      finial.position.y = 1.05;
      group.add(finial);
      if (modelType === 'chariot') {
        [-1.1, 1.1].forEach(wx => {
          [-0.65, 0.65].forEach(wz => {
            const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.06, 10, 24), stoneMat);
            wheel.rotation.y = Math.PI / 2;
            wheel.position.set(wx, -0.78, wz);
            group.add(wheel);
          });
        });
      }
    } else if (modelType === 'stele' || modelType === 'manuscript' || modelType === 'painting') {
      const base = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.25, 0.8), schistMat);
      base.position.y = -1.0;
      const slab = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.75, 0.22), modelType === 'painting' ? goldMat : stoneMat);
      slab.position.y = 0;
      const archTop = new THREE.Mesh(new THREE.CylinderGeometry(0.57, 0.57, 0.22, 24, 1, false, 0, Math.PI), stoneMat);
      archTop.rotation.z = Math.PI / 2;
      archTop.rotation.y = Math.PI / 2;
      archTop.position.y = 0.88;
      group.add(base, slab, archTop);
    } else if (modelType === 'pottery' || modelType === 'latheCraft') {
      const pot = new THREE.Mesh(new THREE.LatheGeometry([
        new THREE.Vector2(0.01, -1.0),
        new THREE.Vector2(0.55, -0.95),
        new THREE.Vector2(0.95, -0.2),
        new THREE.Vector2(0.48, 0.55),
        new THREE.Vector2(0.68, 0.95),
        new THREE.Vector2(0.6, 1.0)
      ], 32), modelType === 'latheCraft' ? goldMat : bronzeMat);
      group.add(pot);
    } else {
      // Bronze / Stone Sculpture educational reconstruction
      const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.05, 0.35, 24), schistMat);
      pedestal.position.y = -1.1;
      const aureole = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.07, 14, 48), goldMat);
      aureole.position.y = 0.2;
      const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.95, 16), bronzeMat);
      torso.position.y = 0.05;
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 20, 20), bronzeMat);
      head.position.y = 0.72;
      group.add(pedestal, aureole, torso, head);
    }
    return group;
  }
};
