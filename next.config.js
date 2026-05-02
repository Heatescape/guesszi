/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  experimental: {
    // Don't bundle @xenova/transformers on the server — it's only ever loaded
    // dynamically inside browser-side useEffect.
    serverComponentsExternalPackages: ["@xenova/transformers"],
  },
  webpack: (config, { isServer }) => {
    if (!isServer) {
      // Don't try to bundle Node-only modules into the client bundle.
      config.resolve.alias = {
        ...config.resolve.alias,
        sharp$: false,
        "onnxruntime-node$": false,
      };
    } else {
      // On the server: skip transformers entirely (it's a client-only dep).
      config.externals = [...(config.externals || []), "@xenova/transformers"];
    }
    return config;
  },
};

module.exports = nextConfig;
