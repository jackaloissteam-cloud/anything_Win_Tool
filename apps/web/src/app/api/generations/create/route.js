import sql from "@/app/api/utils/sql";

export async function POST(request) {
  try {
    const { imageUrl, criteria, prompt, seed, model } = await request.json();
    if (!imageUrl || !criteria) {
      return Response.json(
        { error: "imageUrl and criteria are required" },
        { status: 400 },
      );
    }

    const [generation] = await sql`
      INSERT INTO generations (image_url, criteria, prompt, seed, model)
      VALUES (
        ${imageUrl}, 
        ${JSON.stringify(criteria)},
        ${prompt || null},
        ${seed || null},
        ${model || "stable-diffusion-v3"}
      )
      RETURNING *
    `;

    return Response.json(generation);
  } catch (error) {
    console.error("POST /api/generations/create error:", error);
    return Response.json(
      { error: "Failed to create generation record" },
      { status: 500 },
    );
  }
}
