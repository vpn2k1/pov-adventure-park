const { getDefaultConfig } = require('expo/metro-config');
const config=getDefaultConfig(__dirname);
for(const ext of ['glb','gltf','webp','wav']) if(!config.resolver.assetExts.includes(ext)) config.resolver.assetExts.push(ext);
// Một bản three duy nhất: mặc định Metro nạp ESM cho mã ta và CJS cho R3F -> 2 constructor Vector3 khác nhau, R3F gán thẳng `position=` và lỗi.
const three=require('path').join(__dirname,'node_modules/three/build/three.cjs');
const resolveDefault=config.resolver.resolveRequest;
config.resolver.resolveRequest=(ctx,name,platform)=>name==='three'?{type:'sourceFile',filePath:three}:(resolveDefault??ctx.resolveRequest)(ctx,name,platform);
module.exports=config;
