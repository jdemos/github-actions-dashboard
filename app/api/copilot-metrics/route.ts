import { NextResponse } from "next/server";

export async function GET() {
  const token = process.env.GITHUB_TOKEN;
  const enterprise = process.env.GITHUB_ENTERPRISE;

  if (!token || !enterprise) {
    return NextResponse.json(
      { error: "Missing GITHUB_TOKEN or GITHUB_ENTERPRISE environment variable" },
      { status: 500 }
    );
  }

  const baseUrl = process.env.GITHUB_API_BASE_URL ?? "https://api.github.com";
  const url = `${baseUrl}/enterprises/${encodeURIComponent(enterprise)}/copilot/metrics`;

  let response: Response;
  try {
    response = await fetch(url, {
      headers: {
        Accept: "application/vnd.github+json",
        Authorization: `Bearer ${token}`,
        "X-GitHub-Api-Version": "2022-11-28",
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to connect to GitHub API" },
      { status: 502 }
    );
  }

  if (!response.ok) {
    return NextResponse.json(
      { error: `GitHub API returned ${response.status}` },
      { status: response.status }
    );
  }

  const data: unknown = await response.json();
  return NextResponse.json(data);
}
