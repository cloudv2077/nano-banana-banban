--be14462524b9b02cfb47c49b2fc05b23a256e9f6baf3a7b5333b15258a4d
Content-Disposition: form-data; name="worker.js"

var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// src/worker.js
var worker_default = {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/api/")) {
      return handleAPI(request, env);
    }
    if (url.pathname === "/") {
      const indexRequest = new Request(new URL("/index.html", request.url), request);
      return env.ASSETS.fetch(indexRequest);
    }
    return env.ASSETS.fetch(request);
  }
};
async function handleAPI(request, env) {
  const url = new URL(request.url);
  if (url.pathname === "/api/generate" && request.method === "POST") {
    return handleGenerate(request, env);
  }
  return new Response("API endpoint not found", { status: 404 });
}
__name(handleAPI, "handleAPI");
async function handleGenerate(request, env) {
  try {
    const body = await request.json();
    const { prompt, width = 1024, height = 1024, steps = 20, guidance = 7.5 } = body;
    if (!prompt) {
      return new Response(JSON.stringify({ error: "\u8BF7\u63D0\u4F9B\u56FE\u7247\u63CF\u8FF0" }), {
        status: 400,
        headers: { "Content-Type": "application/json" }
      });
    }
    const aiRequest = {
      prompt: `${prompt}, banana, high quality, detailed, 4k`,
      width: parseInt(width),
      height: parseInt(height),
      num_inference_steps: parseInt(steps),
      guidance_scale: parseFloat(guidance)
    };
    const response = await env.AI.run(
      "@cf/stabilityai/stable-diffusion-xl-base-1.0",
      aiRequest
    );
    const imageBuffer = response;
    const base64Image = btoa(String.fromCharCode(...new Uint8Array(imageBuffer)));
    return new Response(JSON.stringify({
      success: true,
      image: `data:image/png;base64,${base64Image}`,
      prompt: aiRequest.prompt
    }), {
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*"
      }
    });
  } catch (error) {
    console.error("\u751F\u6210\u56FE\u7247\u65F6\u51FA\u9519:", error);
    return new Response(JSON.stringify({
      success: false,
      error: "\u56FE\u7247\u751F\u6210\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5"
    }), {
      status: 500,
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*"
      }
    });
  }
}
__name(handleGenerate, "handleGenerate");
export {
  worker_default as default
};
//# sourceMappingURL=worker.js.map

--be14462524b9b02cfb47c49b2fc05b23a256e9f6baf3a7b5333b15258a4d--
