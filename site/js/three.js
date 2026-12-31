// The parts of three.js this world uses. boot.js fetches the library first, because it may come from either of two places.
export const {
  BackSide, Box3, BufferAttribute, BufferGeometry, Camera, CanvasTexture, CatmullRomCurve3, Color, CustomBlending,
  Data3DTexture, DataTexture, DataUtils, DepthTexture, DirectionalLight, DoubleSide, DynamicDrawUsage, Euler,
  Float32BufferAttribute, FloatType, Fog, FrontSide, HalfFloatType, InstancedBufferAttribute,
  InstancedBufferGeometry, Group, InstancedInterleavedBuffer, InstancedMesh, InterleavedBufferAttribute, LessEqualCompare,
  LinearFilter, LinearMipmapLinearFilter, LinearSRGBColorSpace, Matrix4, Mesh, MeshDepthMaterial,
  MeshStandardMaterial, NearestFilter, NoColorSpace, NoToneMapping, Object3D, OneFactor, OneMinusSrcAlphaFactor,
  PCFShadowMap, PMREMGenerator, PerspectiveCamera, PlaneGeometry, Points, Quaternion, RGBADepthPacking, RGBAFormat,
  RedFormat, RepeatWrapping, SRGBColorSpace, Scene, ShaderChunk, ShaderMaterial, ShapeUtils, Sphere, SphereGeometry, StaticDrawUsage,
  Texture, UnsignedByteType, UnsignedIntType, Vector2, Vector3, Vector4, WebGLArrayRenderTarget, WebGLRenderTarget,
  WebGLRenderer
} = globalThis.three170;
