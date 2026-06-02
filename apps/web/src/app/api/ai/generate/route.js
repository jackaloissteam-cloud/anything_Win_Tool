export async function POST(request) {
  try {
    const body = await request.json();
    const {
      criteria,
      seed,
      temperature = 0.7,
      model = "stable-diffusion-v3",
    } = body;

    if (!criteria) {
      return Response.json({ error: "Criteria is required" }, { status: 400 });
    }

    // Build prompt from criteria
    const promptParts = [];
    if (criteria.artStyle) promptParts.push(criteria.artStyle);
    if (criteria.ethnicity) promptParts.push(criteria.ethnicity);
    if (criteria.age) promptParts.push(`${criteria.age} years old`);

    // Stature and Build
    if (criteria.stature) promptParts.push(criteria.stature);
    if (criteria.bellyType) promptParts.push(criteria.bellyType);
    if (criteria.bodyTypeTags && criteria.bodyTypeTags.length > 0) {
      promptParts.push(criteria.bodyTypeTags.join(", "));
    }

    if (criteria.height) promptParts.push(`${criteria.height}cm tall`);
    if (criteria.weight) promptParts.push(`${criteria.weight}kg`);
    if (criteria.clothing) promptParts.push(`wearing ${criteria.clothing}`);
    if (criteria.situationPose) promptParts.push(criteria.situationPose);
    if (criteria.situationFiguration)
      promptParts.push(criteria.situationFiguration);
    if (criteria.situationBehavior)
      promptParts.push(criteria.situationBehavior);
    if (criteria.situationPosing) promptParts.push(criteria.situationPosing);
    if (criteria.environment) promptParts.push(`in ${criteria.environment}`);
    if (criteria.lighting) promptParts.push(`${criteria.lighting} lighting`);
    if (criteria.cameraAngle)
      promptParts.push(`${criteria.cameraAngle} camera angle`);
    if (criteria.cameraLens)
      promptParts.push(`shot with ${criteria.cameraLens}`);
    if (criteria.composition) promptParts.push(criteria.composition);

    const fullPrompt = promptParts.join(", ");

    // Map aspectRatio string to numbers
    let width = 1024;
    let height = 1024;
    if (criteria.aspectRatio === "16:9") {
      width = 1344;
      height = 768;
    } else if (criteria.aspectRatio === "9:16") {
      width = 768;
      height = 1344;
    } else if (criteria.aspectRatio === "3:2") {
      width = 1216;
      height = 832;
    } else if (criteria.aspectRatio === "2:3") {
      width = 832;
      height = 1216;
    }

    const url = new URL(
      `${process.env.NEXT_PUBLIC_CREATE_APP_URL}/integrations/stable-diffusion-v-3/`,
    );
    url.searchParams.append("prompt", fullPrompt);
    url.searchParams.append("width", width.toString());
    url.searchParams.append("height", height.toString());

    // Add seed if provided
    if (seed) {
      url.searchParams.append("seed", seed.toString());
    }

    const response = await fetch(url.toString(), { method: "GET" });
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`AI Generation failed: ${errorText}`);
    }

    const data = await response.json();
    const imageUrl = data.data[0];

    // Return seed for reproducibility
    const usedSeed = seed || Math.floor(Math.random() * 1000000);

    return Response.json({
      imageUrl,
      prompt: fullPrompt,
      seed: usedSeed,
      model,
    });
  } catch (error) {
    console.error("POST /api/ai/generate error:", error);
    return Response.json(
      { error: error.message || "Failed to generate image" },
      { status: 500 },
    );
  }
}
