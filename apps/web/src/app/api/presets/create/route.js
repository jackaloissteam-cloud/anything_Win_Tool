import sql from "@/app/api/utils/sql";

export async function POST(request) {
  try {
    const { name, criteria } = await request.json();
    if (!name || !criteria) {
      return Response.json(
        { error: "Name and criteria are required" },
        { status: 400 },
      );
    }

    const [preset] = await sql`
      INSERT INTO presets (name, criteria)
      VALUES (${name}, ${JSON.stringify(criteria)})
      RETURNING *
    `;

    return Response.json(preset);
  } catch (error) {
    console.error("POST /api/presets/create error:", error);
    return Response.json({ error: "Failed to create preset" }, { status: 500 });
  }
}
