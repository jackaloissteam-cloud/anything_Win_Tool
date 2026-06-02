import sql from "@/app/api/utils/sql";

export async function GET() {
  try {
    const generations =
      await sql`SELECT * FROM generations ORDER BY created_at DESC`;
    return Response.json(generations);
  } catch (error) {
    console.error("GET /api/generations/list error:", error);
    return Response.json(
      { error: "Failed to fetch generations" },
      { status: 500 },
    );
  }
}
