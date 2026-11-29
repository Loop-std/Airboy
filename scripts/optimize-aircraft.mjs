/**
 * Builds public/models/aircraft.glb from plane-model/source/LooL.glb.
 * The source file is read only and never overwritten.
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import {
  dedup,
  flatten,
  getBounds,
  join,
  meshopt,
  prune,
  textureCompress,
  weld,
} from "@gltf-transform/functions";
import { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } from "meshoptimizer";
import sharp from "sharp";

const root = process.cwd();
const sourcePath = path.join(root, "plane-model", "source", "LooL.glb");
const outputPath = path.join(root, "public", "models", "aircraft.glb");
const calibrationPath = path.join(root, "src", "components", "aircraft", "aircraftCalibration.ts");

const DUPLICATE_MEAN_METRES = 0.01;
const DUPLICATE_MAX_METRES = 0.04;

function applyMatrix(matrix, x, y, z) {
  const w = matrix[3] * x + matrix[7] * y + matrix[11] * z + matrix[15] || 1;
  return [
    (matrix[0] * x + matrix[4] * y + matrix[8] * z + matrix[12]) / w,
    (matrix[1] * x + matrix[5] * y + matrix[9] * z + matrix[13]) / w,
    (matrix[2] * x + matrix[6] * y + matrix[10] * z + matrix[14]) / w,
  ];
}

function triangleCount(document) {
  let triangles = 0;
  for (const mesh of document.getRoot().listMeshes()) {
    for (const primitive of mesh.listPrimitives()) {
      const indices = primitive.getIndices();
      triangles += indices ? indices.getCount() / 3 : 0;
    }
  }
  return Math.round(triangles);
}

function meshNodes(document) {
  return document
    .getRoot()
    .listNodes()
    .filter((node) => node.getMesh());
}

function sampleWorld(node, stride) {
  const primitive = node.getMesh()?.listPrimitives()[0];
  const position = primitive?.getAttribute("POSITION")?.getArray();
  if (!position) return [];
  const world = node.getWorldMatrix();
  const samples = [];
  for (let index = 0; index < position.length; index += 3 * stride) {
    samples.push(applyMatrix(world, position[index], position[index + 1], position[index + 2]));
  }
  return samples;
}

function buildGrid(points, cell) {
  const grid = new Map();
  for (const point of points) {
    const key = `${Math.round(point[0] / cell)}:${Math.round(point[1] / cell)}:${Math.round(point[2] / cell)}`;
    const bucket = grid.get(key);
    if (bucket) bucket.push(point);
    else grid.set(key, [point]);
  }
  return grid;
}

function nearestDistance(point, grid, cell) {
  const gx = Math.round(point[0] / cell);
  const gy = Math.round(point[1] / cell);
  const gz = Math.round(point[2] / cell);
  let best = Infinity;
  for (let x = gx - 1; x <= gx + 1; x += 1) {
    for (let y = gy - 1; y <= gy + 1; y += 1) {
      for (let z = gz - 1; z <= gz + 1; z += 1) {
        const bucket = grid.get(`${x}:${y}:${z}`);
        if (!bucket) continue;
        for (const candidate of bucket) {
          const dx = candidate[0] - point[0];
          const dy = candidate[1] - point[1];
          const dz = candidate[2] - point[2];
          const distance = Math.hypot(dx, dy, dz);
          if (distance < best) best = distance;
        }
      }
    }
  }
  return best;
}

function geometryDelta(a, b) {
  const cell = 0.05;
  const grid = buildGrid(b, cell);
  let total = 0;
  let max = 0;
  let hits = 0;
  for (const point of a) {
    const distance = nearestDistance(point, grid, cell);
    if (!Number.isFinite(distance)) continue;
    total += distance;
    if (distance > max) max = distance;
    hits += 1;
  }
  return { mean: hits ? total / hits : Infinity, max, hits };
}

function materialScore(node) {
  const material = node.getMesh()?.listPrimitives()[0]?.getMaterial();
  if (!material) return 0;
  let score = 0;
  if (material.getBaseColorTexture()) score += 5;
  if (material.getNormalTexture()) score += 2;
  if (material.getExtension("KHR_materials_transmission")) score += 3;
  return score;
}

function isTransmission(node) {
  return node
    .getMesh()
    ?.listPrimitives()
    .some((primitive) => primitive.getMaterial()?.getExtension("KHR_materials_transmission"));
}

async function textureIsOpaque(texture) {
  const image = texture.getImage();
  if (!image) return false;
  const buffer = Buffer.from(image);
  const metadata = await sharp(buffer).metadata();
  const { data, info } = await sharp(buffer)
    .resize(192, 192, { fit: "fill" })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  let minimum = 255;
  for (let index = 3; index < data.length; index += info.channels) {
    if (data[index] < minimum) minimum = data[index];
  }
  return { opaque: minimum > 250, width: metadata.width, height: metadata.height, minimum };
}

function measureAirframe(document) {
  const scene = document.getRoot().getDefaultScene();
  const { min, max } = getBounds(scene);
  const size = min.map((value, index) => max[index] - value);
  const samples = [];
  for (const node of meshNodes(document)) {
    if (isTransmission(node)) continue;
    samples.push(...sampleWorld(node, 80));
  }
  const z0 = min[2];
  const z1 = max[2];
  const bins = Array.from({ length: 16 }, () => ({ count: 0, maxY: -Infinity, maxAbsX: 0 }));
  for (const point of samples) {
    let bin = Math.floor(((point[2] - z0) / (z1 - z0 || 1)) * bins.length);
    bin = Math.max(0, Math.min(bins.length - 1, bin));
    bins[bin].count += 1;
    bins[bin].maxY = Math.max(bins[bin].maxY, point[1]);
    bins[bin].maxAbsX = Math.max(bins[bin].maxAbsX, Math.abs(point[0]));
  }
  let wingBin = 0;
  bins.forEach((bin, index) => {
    if (bin.maxAbsX > bins[wingBin].maxAbsX) wingBin = index;
  });
  const wingZ = z0 + ((wingBin + 0.5) * (z1 - z0)) / bins.length;
  const noseIsPositiveZ = bins[0].maxY > bins[bins.length - 1].maxY;
  const pivot = [(min[0] + max[0]) / 2, min[1] + size[1] * 0.4, wingZ];
  return { min, max, size, pivot, noseIsPositiveZ, tailMaxY: bins[0].maxY, noseMaxY: bins[bins.length - 1].maxY };
}

async function main() {
  await MeshoptEncoder.ready;
  await MeshoptDecoder.ready;
  const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
    "meshopt.encoder": MeshoptEncoder,
    "meshopt.decoder": MeshoptDecoder,
  });

  const sourceBytes = (await readFile(sourcePath)).length;
  const document = await io.read(sourcePath);
  const before = measureAirframe(document);
  const beforeTriangles = triangleCount(document);
  const removed = [];

  const candidates = meshNodes(document)
    .map((node) => ({
      node,
      triangles: node
        .getMesh()
        .listPrimitives()
        .reduce((sum, primitive) => sum + (primitive.getIndices()?.getCount() ?? 0) / 3, 0),
    }))
    .filter((entry) => entry.triangles > 20000)
    .sort((a, b) => b.triangles - a.triangles);

  const consumed = new Set();
  for (let i = 0; i < candidates.length; i += 1) {
    if (consumed.has(candidates[i].node)) continue;
    const left = sampleWorld(candidates[i].node, 25);
    for (let j = i + 1; j < candidates.length; j += 1) {
      if (consumed.has(candidates[j].node)) continue;
      const right = sampleWorld(candidates[j].node, 25);
      const forward = geometryDelta(left, right);
      const backward = geometryDelta(right, left);
      const mean = Math.max(forward.mean, backward.mean);
      const max = Math.max(forward.max, backward.max);
      if (mean >= DUPLICATE_MEAN_METRES || max >= DUPLICATE_MAX_METRES) continue;
      const drop = materialScore(candidates[i].node) >= materialScore(candidates[j].node) ? candidates[j] : candidates[i];
      const keep = drop === candidates[i] ? candidates[j] : candidates[i];
      removed.push({
        dropped: drop.node.getName(),
        kept: keep.node.getName(),
        mean: Number(mean.toFixed(4)),
        max: Number(max.toFixed(4)),
        triangles: Math.round(drop.triangles),
      });
      drop.node.dispose();
      consumed.add(drop.node);
    }
  }

  const alphaChanges = [];
  for (const material of document.getRoot().listMaterials()) {
    if (material.getAlphaMode() !== "BLEND" || !material.getBaseColorTexture()) continue;
    if (material.getExtension("KHR_materials_transmission")) continue;
    const result = await textureIsOpaque(material.getBaseColorTexture());
    if (!result.opaque) continue;
    material.setAlphaMode("OPAQUE");
    alphaChanges.push({ material: material.getName(), ...result });
  }

  for (const node of document.getRoot().listNodes()) {
    if (!node.getMesh() && !node.listChildren().length) node.dispose();
  }

  await document.transform(
    dedup(),
    prune(),
    flatten(),
    weld(),
    join({
      keepNamed: false,
      filter: (node) => !isTransmission(node),
    }),
    prune(),
  );

  const joinedTriangles = triangleCount(document);
  if (joinedTriangles > 180000) {
    const { simplify } = await import("@gltf-transform/functions");
    await document.transform(
      simplify({
        simplifier: MeshoptSimplifier,
        ratio: 0.2,
        error: 0.0015,
        lockBorder: false,
      }),
      prune(),
    );
  }

  const simplifiedTriangles = triangleCount(document);
  const textured = measureAirframe(document);

  await document.transform(
    textureCompress({
      encoder: sharp,
      targetFormat: "webp",
      resize: [4096, 4096],
      quality: 90,
      slots: /^baseColorTexture$/,
    }),
    textureCompress({
      encoder: sharp,
      targetFormat: "webp",
      resize: [2048, 2048],
      quality: 88,
      slots: /^(?!baseColorTexture|normalTexture).*$/,
    }),
    textureCompress({
      encoder: sharp,
      targetFormat: "webp",
      resize: [2048, 2048],
      quality: 92,
      slots: /^normalTexture$/,
    }),
    meshopt({ encoder: MeshoptEncoder, level: "high" }),
  );

  await mkdir(path.dirname(outputPath), { recursive: true });
  await io.write(outputPath, document);
  const outputBytes = (await readFile(outputPath)).length;

  const verified = await io.read(outputPath);
  const after = textured;
  const glass = verified
    .getRoot()
    .listMaterials()
    .filter((material) => material.getExtension("KHR_materials_transmission"))
    .map((material) => material.getName());

  const sizeDrift = before.size.map((value, index) => Math.abs(value - after.size[index]));
  if (sizeDrift.some((value) => value > 0.08)) {
    throw new Error(`Optimised bounds drifted from the source: ${sizeDrift.join(", ")}`);
  }
  if (before.noseIsPositiveZ !== after.noseIsPositiveZ) {
    throw new Error("Optimised model flipped the nose axis.");
  }
  if (glass.length === 0) {
    throw new Error("Transmission glass materials were lost.");
  }

  const calibration = {
    source: "plane-model/source/LooL.glb",
    pivot: after.pivot.map((value) => Number(value.toFixed(4))),
    correctionYaw: Math.PI,
    noseAxis: "-Z",
    bounds: {
      min: after.min.map((value) => Number(value.toFixed(4))),
      max: after.max.map((value) => Number(value.toFixed(4))),
    },
  };

  await mkdir(path.dirname(calibrationPath), { recursive: true });
  await writeFile(
    calibrationPath,
    `/** Generated by scripts/optimize-aircraft.mjs. Do not edit by hand. */\nexport const aircraftCalibration = ${JSON.stringify(calibration, null, 2)} as const;\n`,
  );

  const report = {
    sourceBytes,
    outputBytes,
    beforeTriangles,
    joinedTriangles,
    simplifiedTriangles,
    outputTriangles: triangleCount(verified),
    removed,
    alphaChanges,
    glass,
    beforeSize: before.size.map((value) => Number(value.toFixed(3))),
    afterSize: after.size.map((value) => Number(value.toFixed(3))),
    pivot: calibration.pivot,
    noseBefore: before.noseIsPositiveZ ? "+Z" : "-Z",
    materials: verified.getRoot().listMaterials().length,
    meshes: verified.getRoot().listMeshes().length,
    textures: verified.getRoot().listTextures().map((texture) => ({
      name: texture.getName(),
      mime: texture.getMimeType(),
      bytes: texture.getImage()?.byteLength ?? 0,
    })),
  };
  console.log(JSON.stringify(report, null, 2));
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
